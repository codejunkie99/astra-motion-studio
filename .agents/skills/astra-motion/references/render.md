# Working with the starter

Create a private, writable project as shown in SKILL.md. Use Node 20+, npm, Python 3.10+, FFmpeg 5.1+ with libx264, AAC, ebur128 and ffprobe. The Node packages include a platform-specific Skia binding and two Latin font families. The first install needs a registry or populated npm cache. Rendering makes no model or network calls.

Run these inside the new project.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
node render.mjs proof film.json
node render.mjs still film.json 218
node render.mjs render film.json
node render.mjs verify film.json
```

Use `study.json` for the vertical example. To start a commission, keep both sample files as test fixtures. Write a new manifest such as `launch.json` and an original scene module in the project root. Run the same commands with the new manifest. Use trusted code only. A scene is executable JavaScript. Do not run an unreviewed scene from an attachment.

## Edit the plan

Use integer frames. The first beat starts at zero, each following start ends the previous beat, and the final frame is `frames - 1`. The output goes to `out/<id>/`. A verified render replaces the previous export with that ID, so use distinct IDs for versions worth keeping.

| Field | Meaning |
| --- | --- |
| id, scene | File-safe name and neighboring .mjs module containing the drawing code |
| width, height, fps, frames | Positive integers, even dimensions and total number of displayed frames |
| sound | `silent` omits the track. `score` uses the included instrument. `file` needs `audio` naming a trusted local premix relative to the plan |
| palette | Values for the scene to interpret. The examples use six-digit hex colors |
| beats | Each entry has `at`, `proof` (a visible frame inside the beat), `copy` and `action`. Add source IDs, sound cues, framing and actor states as useful |

The supplied orbit and print scenes are art-directed examples. Their layouts and cue counts are specific to their aspect ratios. For a new ratio, recompose the scene. Changing the dimensions alone stretches the examples. Copy strings are drawn by your scene. Action notes and named cues document intent, and need matching code.

## Author a new scene

Export a synchronous `draw(g, state)` that paints the complete frame. The module can preload trusted local images with top-level await. Cache static material. Derive animation from `state.f` and `state.t`. The state also includes the plan `p`, beat index `i`, current `beat`, progress `u`, and seconds since entry and until the next beat as `age` and `left`. Scrubbing to a frame must give the same result as playing through.

```js
import {dot, label, out} from './kit.mjs';
export function draw(g, {p, beat, age, left}) {
  const {width:w, height:h, palette:c} = p;
  g.fillStyle=c.paper;
  g.fillRect(0,0,w,h);
  const travel=out(age,0,.58);
  dot(g,w*(.1+.72*travel),h*.38,h*.085,c.accent);
  label(g,beat.copy,w*.1,h*.68,h*.13,c.ink,{max:w*.8});
}
```

Use a fitted type run for short labels and design real line breaks. For other writing systems register an appropriate font, use tracking 0 and inspect shaping. Build spatial scenes using real geometry where perspective, collision or contact matters.

## Listen and review

`score.mjs` uses deterministic stereo synthesis timed to the beat starts. Change the instrument and rhythm for the material. With external audio, measure the premix, round to the nearest frame and check the final word. A duration mismatch fails preflight. Captions and voice recording require separate authoring. Preserve an unmodified source track.

- `proof.jpg` shows intermediate poses. `joins.jpg` includes neighboring frames. `cues.json` records time in seconds.
- `encoded.jpg` samples the decoded MP4 in the order listed in `verification.json`. The verifier checks frame count, duration, dimensions, rate, codec, pixel format, fast start, visible change and planned audio. A long hold or peak above −1 dBTP needs review. A tiny movement can register as a freeze.
- For a sound-led film, listen through the mix, the cut points and the tail at ordinary playback level. A useful starting point is about −16 to −14 LUFS integrated for a web mix. Preserve deliberately quiet moments.
- Technical success cannot certify legibility, style, claim accuracy or perceptual sync. Record concrete fixes with the relevant frames. If the intended file is silent, say so.
