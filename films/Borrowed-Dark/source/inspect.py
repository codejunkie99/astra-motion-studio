#!/usr/bin/env python3
"""Study a clip or verify a master. Requires Python 3.10+, FFmpeg and ffprobe."""
import argparse
import json
import math
import re
import struct
import subprocess as sp
from fractions import Fraction
from pathlib import Path


def run(*args):
    return sp.run(args, check=True, stdout=sp.PIPE, text=True).stdout


def probe(src):
    data = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", src))
    video = next((s for s in data["streams"] if s["codec_type"] == "video"), None)
    if not video:
        raise ValueError("No picture stream")
    audio = next((s for s in data["streams"] if s["codec_type"] == "audio"), None)
    return data["format"], video, audio


def fast_start(src):
    with src.open("rb") as f:
        while header := f.read(8):
            size, tag = struct.unpack(">I4s", header)
            head = 8
            if size == 1:
                size, head = struct.unpack(">Q", f.read(8))[0], 16
            if tag == b"moov":
                return True
            if tag == b"mdat" or size < head:
                break
            f.seek(size - head, 1)
    return False


def tile(src, selected, path, aspect, cols=4, longest=420):
    ids = sorted(set(selected))
    if not ids:
        return []
    cols = min(cols, len(ids))
    rows = math.ceil(len(ids) / cols)
    pick = "+".join(f"eq(n\\,{f})" for f in ids)
    scale = f"scale={longest}:-2" if aspect >= 1 else f"scale=-2:{longest}"
    vf = f"select={pick},{scale},setsar=1,tile={cols}x{rows}:nb_frames={len(ids)}:padding=4:margin=4:color=0x393938"
    run("ffmpeg", "-v", "error", "-nostdin", "-xerror", "-y", "-i", src, "-map", "0:v:0",
        "-vf", vf, "-frames:v", "1", "-q:v", "2", "-update", "1", path)
    if not path.exists() or not path.stat().st_size:
        raise ValueError("No frames produced")
    return ids


def scan(src, has_audio):
    # Decode every frame. Small monochrome previews keep the comparison pass bounded.
    opts = ["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-xerror", "-i", src,
            "-map", "0:v:0", "-vf", "blackdetect=d=0.20:pix_th=0.04,freezedetect=n=-63dB:d=0.65,scale=48:32:flags=area,format=gray",
            "-fps_mode", "passthrough", "-f", "rawvideo", "pipe:1"]
    if has_audio:
        opts += ["-map", "0:a:0", "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"]
    prev, changes, means = None, [], []
    from tempfile import TemporaryFile
    with TemporaryFile() as log, sp.Popen(opts, stdout=sp.PIPE, stderr=log) as proc:
        while buf := proc.stdout.read(48 * 32):
            if len(buf) != 48 * 32:
                raise ValueError("Incomplete decoded frame")
            means.append(sum(buf) / len(buf))
            changes.append(0 if prev is None else sum(abs(a-b) for a,b in zip(buf, prev)) / len(buf))
            prev = buf
        code = proc.wait()
        log.seek(0)
        logs = log.read().decode(errors="replace")
    if code or not changes:
        raise ValueError("Decode failed. " + logs[-950:])
    def measurement(pattern):
        values = re.findall(pattern, logs)
        return float(values[-1]) if values and math.isfinite(float(values[-1])) else None
    result = {
        "frames": len(changes),
        "max_step_8bit": round(max(changes), 3),
        "mean_step_8bit": round(sum(changes) / len(changes), 3),
        "luma_range": [round(min(means), 2), round(max(means), 2)],
        "holds_and_black": [l.split("] ")[-1] for l in logs.splitlines() if "black_start:" in l or "freeze_" in l],
        "integrated_lufs": measurement(r"\bI:\s*(-?[\d.]+) LUFS"),
        "true_peak_dbtp": measurement(r"\bPeak:\s*(-?[\d.]+) dBFS"),
    }
    return changes, result


def base_summary(src):
    fmt, v, a = probe(src)
    rate = v.get("avg_frame_rate", "0/0")
    fps = float(Fraction(rate)) if rate not in ("0/0", "N/A") else 0
    changes, obs = scan(src, a is not None)
    obs.update({"video": v["codec_name"], "size": [v["width"], v["height"]], "fps": fps,
                "seconds": float(v.get("duration", fmt.get("duration", 0))), "pixel_format": v.get("pix_fmt"),
                "audio": a and a["codec_name"], "audio_seconds": float(a["duration"]) if a and "duration" in a else None,
                "sample_rate": a and int(a.get("sample_rate", 0)), "channels": a and a.get("channels")})
    return obs, changes


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2, allow_nan=False) + "\n")


def verify(src, out, plan):
    p = json.loads(plan.read_text())
    obs, changes = base_summary(src)
    obs["fast_start"] = fast_start(src)
    seconds = p["frames"]/p["fps"]
    checks = {
        "size": obs["size"] == [p["width"],p["height"]],
        "rate": abs(obs["fps"]-p["fps"]) < .001,
        "duration": abs(obs["seconds"]-seconds) < .5/p["fps"]+.001,
        "frame_count": obs["frames"] == p["frames"],
        "h264_420": obs["video"] == "h264" and obs["pixel_format"] == "yuv420p",
        "front_index": obs["fast_start"],
        "picture_changes": max(changes) > .1,
    }
    if p["sound"] == "silent":
        checks["silent"] = obs["audio"] is None
    else:
        checks.update({
            "mix_format": obs["audio"] == "aac" and obs["channels"] == 2 and obs["sample_rate"] == 48000,
            "audio_sync": obs["audio_seconds"] is not None and abs(obs["audio_seconds"]-seconds) <= max(.024,.5/p["fps"]+.001),
            "signal": obs["integrated_lufs"] is not None and obs["integrated_lufs"] > -65,
        })
    obs["checks"] = checks
    obs["review"] = ["Inspect type, content and cut continuity. Frame indices are zero-based."]
    if obs["true_peak_dbtp"] is not None and obs["true_peak_dbtp"] > -1:
        obs["review"].append("Peak exceeds -1 dBTP. Listen and leave more headroom.")
    if obs["holds_and_black"]:
        obs["review"].append("Compare holds and dark intervals against the plan.")
    if not all(checks.values()):
        print(json.dumps(obs,indent=2))
        raise ValueError("Failed checks: " + ", ".join(k for k,v in checks.items() if not v))
    ratio = p["width"]/p["height"]
    selected = [0, p["frames"]-1] + [b["proof"] for b in p["beats"]]
    for b in p["beats"][1:]:
        selected.extend([b["at"]-1, b["at"], min(p["frames"]-1,b["at"]+1)])
    obs["review_frames"] = tile(src, selected, out/"encoded.jpg", ratio, 4, 380)
    write_json(out/"verification.json",obs)
    print(json.dumps(obs,indent=2))

def study(src, out, around):
    obs, changes = base_summary(src)
    n = len(changes)
    fps = obs["fps"] or 24
    indices = sorted(set(round(j*(n-1)/15) for j in range(16)))
    aspect = obs["size"][0]/obs["size"][1]
    summary = tile(src,indices,out/"overview.jpg",aspect,4,396)
    # Rank local peaks and enforce temporal separation. These are hypotheses, not scene labels.
    picks = []
    for i in sorted(range(1,n), key=changes.__getitem__, reverse=True):
        if len(picks)>=6 or changes[i] < .12:
            break
        if all(abs(i-j) > fps*.48 for j in picks):
            picks.append(i)
    picks.sort()
    if around is not None:
        if not 0 <= around < n:
            raise ValueError("Requested frame outside clip")
        focus = [i for i in range(around-5,around+7) if 0<=i<n]
    else:
        focus = [i+j for i in picks for j in [-1,0,1] if 0<=i+j<n]
    rows = tile(src,focus,out/"detail.jpg",aspect,4 if around is not None else 3,382)
    pts = run("ffprobe","-v","error","-select_streams","v:0","-show_entries",
              "frame=best_effort_timestamp_time","-of","csv=p=0",src).splitlines()
    times = [r.split(",")[0] for r in pts if re.match(r"^-?\d+(?:\.\d+)?(?:,|$)",r)]
    def moment(i):
        return {"frame":i, "pts_s":float(times[i]) if len(times)==n else None,
                "mean_abs_luma_step":round(changes[i],3)}
    obs["overview"] = list(map(moment,summary))
    obs["strong_changes"] = list(map(moment,picks))
    obs["details"] = list(map(moment,rows))
    write_json(out/"study.json",obs)
    text = ["# Motion study", "", f"{n} decoded frames, {obs['size'][0]} × {obs['size'][1]}.",
            "Frame numbers start at zero. Times use decoded timestamps where available.",
            "Changes are ranked by mean absolute luma difference on a 48 × 32 proxy. A fast pan can outrank a cut.",
            "", "## Overview", "", "![Overview](overview.jpg)", "",
            "Tiles in reading order — " + ", ".join(str(i) for i in summary), ""]
    if rows:
        text+=["## Detail", "", "![Detail](detail.jpg)", "",
               "Tiles in reading order — " + ", ".join(str(i) for i in rows), ""]
    text+=["## Inspect these changes", "", "| Frame | Time in seconds | Luma step |", "| --- | --- | --- |"]
    for event in obs["strong_changes"]:
        text.append("| {frame} | {pts_s} | {mean_abs_luma_step} |".format(**event))
    if not picks:
        text+=["", "No strong change found. Review the full sequence for holds or continuous motion."]
    text+=["", "## Interpretation", "",
           "Record visible movement, change of scale, type holds, sound cues and which object survives each transition. Mark inferred easing and origin as estimates. Separate source materials from design references."]
    (out/"STUDY.md").write_text("\n".join(text)+"\n")
    print("Decoded", n, "frames. Review", out/"STUDY.md")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("mode",choices=("verify","study"))
    ap.add_argument("source",type=Path)
    ap.add_argument("--out",type=Path,required=True)
    ap.add_argument("--plan",type=Path)
    ap.add_argument("--around",type=int,help="Inspect a 12-frame window around this frame")
    a = ap.parse_args()
    src = a.source.resolve(strict=True)
    if not src.is_file():
        ap.error("Supply a local video file")
    a.out.mkdir(exist_ok=True,parents=True)
    if a.mode=="study":
        study(src,a.out,a.around)
    elif a.plan:
        verify(src,a.out,a.plan)
    else:
        ap.error("verify requires --plan")


if __name__=="__main__":
    main()
