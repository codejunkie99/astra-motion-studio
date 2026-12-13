# Astra Motion

Make motion graphics with GPT-6.3 Astra in Codex. Start with a brief, design a sequence, then render an editable film with JavaScript, Canvas and FFmpeg. The included examples run locally without a model or media API.

[![Nine frames from Borrowed Dark, from the 1919 eclipse to the measurement of starlight](films/Borrowed-Dark/story.jpg)](films/Borrowed-Dark/Borrowed-Dark-preview.mp4)

*Borrowed Dark* · 44 seconds · [Film and photography credits](films/Borrowed-Dark/CREDITS.md)

[Download the studio or standalone skill](https://github.com/codejunkie99/astra-motion-studio/releases/latest) · [Research](RESEARCH.md) · [Archive Director review](ARCHIVE-REVIEW.md)

## Get started

```sh
git clone https://github.com/codejunkie99/astra-motion-studio.git
cd astra-motion-studio
```

Open [index.html](index.html) locally in a browser to play the films and search the 662-project catalog. To render without Codex, follow [Rebuild the examples](#rebuild-the-examples).

## Make something new

Open this directory in Codex, select **GPT-6.3 Astra** and begin with `$astra-motion`. The launcher selects the model for a new Codex CLI session without altering account or global settings.

```sh
./astra "Create a 20-second film about a printing press. Make the first word become the mechanism. Use only code, no voice, and land the last beat in silence. Deliver the edit and MP4."
```

For a documentary, name the topic, any mandatory sources and the intended audience. For a reference, attach the clip and specify whether it supplies timing, style, narration or footage. For example, ask to analyze the transition at 1.4 seconds and explain how to design an original one with the same timing.

The skill is in [SKILL.md](.agents/skills/astra-motion/SKILL.md). Copy the `astra-motion` directory from the skill ZIP into a project's `.agents/skills/` for use elsewhere. The ZIP includes the renderer, creative guides and three editable examples. Keep its folder intact. Using the CLI launcher requires an installed, authenticated Codex CLI with Astra access. Manual sessions can select a different model.

## Watch the films

| Cut | Playing time | Files |
| --- | --- | --- |
| Borrowed Dark | 44 s with a synthesized score | [Screening copy](films/Borrowed-Dark/Borrowed-Dark-preview.mp4) · [Master](https://github.com/codejunkie99/astra-motion-studio/releases/download/v0.1.0/Borrowed-Dark.mp4) · [Storyboard](films/Borrowed-Dark/story.jpg) · [Captions](films/Borrowed-Dark/Borrowed-Dark.en.srt) · [Sources](films/Borrowed-Dark/CREDITS.md) |
| Astra Motion | 15 s with a synthesized score | [MP4](films/Astra-Motion/Astra-Motion.mp4) · [Frames](films/Astra-Motion/encoded.jpg) · [Checks](films/Astra-Motion/verification.json) |
| Circle to Wave | 10 s, vertical, silent | [MP4](films/Circle-to-Wave/Circle-to-Wave.mp4) · [Frames](films/Circle-to-Wave/encoded.jpg) · [Checks](films/Circle-to-Wave/verification.json) |

## Rebuild the examples

Use Node 20+, npm, Python 3.10+, FFmpeg 5.1+ with libx264 and AAC, and ffprobe. The initial install downloads the locked Canvas and font packages. Rendering after installation is local. Run from this directory, choosing new work directories for additional copies.

```sh
python3 .agents/skills/astra-motion/scripts/new_film.py work/my-film
cd work/my-film
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run proof
npm run render
node render.mjs render study.json
```

For the archival project run the following from the studio root.

```sh
python3 .agents/skills/astra-motion/scripts/new_film.py work/my-archive --archive
cd work/my-archive
npm ci --ignore-scripts --no-audit --no-fund
npm run proof
npm run render
```

Look under `out/<film-id>/`. Inspect the proof frames, transition sheet, MP4, decoded frames and verification JSON. The included [renderer notes](.agents/skills/astra-motion/references/render.md) cover custom scenes, audio and verification. Replace the example's concept and drawing code as well as its words for a new commission.

## Inspect a reference

```sh
python3 .agents/skills/astra-motion/assets/starter/inspect.py study films/Astra-Motion/Astra-Motion.mp4 --out work/reference --around 165
```

This generates frame sheets, frame times, audio measurements and a Markdown evidence sheet. The same Astra session interprets the evidence. The tool cannot recover the exact original prompt, identify a generator with certainty or judge artistic merit.

## Scope

Tested on the private Linux host with Node 24.22.3, Python 3.11.2 and FFmpeg 5.1.9. The exported masters were also decoded with FFmpeg 9.1 on the Mac. Node dependencies are pinned. Font rasterization and compressed bytes can vary across platforms. The examples use English intertitles, and no speech is synthesized. Use the accompanying credits when presenting the historical material.
