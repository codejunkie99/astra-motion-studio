# Archive Director review

The supplied folder is a compact documentary skill. Its strongest idea is editorial. Start with a real object the viewer can recognize and bring it back at the end with a different meaning. The implementation provides a useful miniature compositing toolkit. Bringing a true story to screen still requires the model to research, script, source, animate and inspect it.

## What I checked

I read all four supplied files, validated the frontmatter and ran the four-second technical study with isolated dependencies. The original folder was left in place. No files from it were installed, rewritten or sent to the rendering host.

| Supplied file | What it actually contributes |
| --- | --- |
| SKILL.md | Story selection, sourcing, narrative rhythm, design, credits, sound, export and review instructions. The model must follow through on these. |
| agents/openai.yaml | Display text and a default invocation. It contains no model selector. |
| references/production.md | An integration example, a smoke test, specific material guidance and a command for manual export checks. |
| scripts/atelier.py | Python compositing, texture, a four-corner perspective transform, pigment reveals, five types of synthesized effects and an FFmpeg exporter. I found no network calls in this helper. |

The local eclipse study decoded to **96 frames, 768 × 432, 24 fps, 4 seconds** with 48 kHz stereo AAC. The largest change in the sampled frames occurs at frame 34, about 1.417 seconds. A rough wipe replaces the printed disk with a lit eclipse. A large pixel change here is a transition inside one continuous idea. The original study and its review files remain outside this repository.

The physical match is more interesting than the effect. The dark disk stays recognizable between the diagram and the sky. A documentary can use that transition to change the viewer’s understanding of a real object.

## Gaps that matter

1. **Sound and picture length.** The helper documents that the caller should supply a correctly timed mix. I passed one second of picture and two seconds of generated audio. The resulting file contained a 1.000-second H.264 stream and a 2.000-second AAC stream. The new renderer preflights external mixes and checks stream length again after encoding.
2. **The demonstration is a quiet effects study.** I measured −32.1 LUFS integrated and −15.3 dBTP. Its levels are appropriate to evaluate as a test stem. A complete film needs a deliberate final mix. The new documentary has a score, an intentional gap and a measured master.
3. **The example proves a narrow capability.** No automatic fact verification, search, source licensing, narration, caption generation or full documentary timeline is implemented in the Python module. The skill gives direction for those steps. I did not treat the bare “Start” instruction in the supplied document as the user’s request.
4. **Perspective has a limit.** A corner pin can convincingly place a flat print. A mechanism with moving, occluding parts needs geometry or a well-labeled diagram. Borrowed Dark uses photographed evidence and separate diagrams with exaggerated shifts.
5. **Rendering and review can diverge.** The study can export without triggering a full decode or human review. Astra Motion puts the decoded-frame and audio checks in the render path and saves a separate contact sheet.

## What I would retain

Keep the investigative discipline, a concrete recurring subject, material-specific sound, clear source credits and the supplied recording as the clock. Let the film choose its own length and structure. The astronomy story benefits from a two-exposure comparison and a visual explanation. A fixed dramatic twist would add little.

In the new [44-second study](films/Borrowed-Dark/Borrowed-Dark-preview.mp4), the seven-star result determines seven musical attacks. The shape of the eclipse determines the title safe area, the loupe and the measurement aperture. The [credit ledger](films/Borrowed-Dark/CREDITS.md) distinguishes the photographs from the interpretation.

The new skill is a separate implementation. Its archival example is available through `new_film.py --archive`. The supplied Python source is outside the distributable skill.
