# Motion graphics with GPT-6.3 Astra

Research and implementation notes, 13 December 2026

## What to build

Give **one Astra session** responsibility for directing the film, writing the code, looking at rendered frames and revising the edit. Give the renderer responsibility for the clock, typography, sound samples and file format. Keep a searchable directory for inspiration outside the working prompt.

The most important unit is a **shot with a visible change**. In [Borrowed Dark](films/Borrowed-Dark/Borrowed-Dark-preview.mp4), the shadow that hides the Sun also provides negative space for the title. A photographed circle becomes a loupe. The loupe becomes a measuring device. The displaced mark turns into a question about the path of light. Each cut inherits a subject and changes what the audience knows.

## What the linked repository contains

I inspected the [entry point](https://github.com/zhenbai123/GPT-code-video-skills/blob/ef323efe68a14e215307f067cc45782fcab9a279/SKILL.md), [benchmark table](https://github.com/zhenbai123/GPT-code-video-skills/blob/ef323efe68a14e215307f067cc45782fcab9a279/references/00-benchmarks-and-opus-showcase.md), [motion directory](https://github.com/zhenbai123/GPT-code-video-skills/blob/ef323efe68a14e215307f067cc45782fcab9a279/references/08-motion-graphics.md), reference-analysis guides 11–13, [catalog](https://github.com/zhenbai123/GPT-code-video-skills/blob/ef323efe68a14e215307f067cc45782fcab9a279/resources/skills_catalog.json), [query script](https://github.com/zhenbai123/GPT-code-video-skills/blob/ef323efe68a14e215307f067cc45782fcab9a279/scripts/query_skills.py), [video probe](https://github.com/zhenbai123/GPT-code-video-skills/blob/ef323efe68a14e215307f067cc45782fcab9a279/scripts/reverse_video_probe.py) and [attribution file](https://github.com/zhenbai123/GPT-code-video-skills/blob/ef323efe68a14e215307f067cc45782fcab9a279/NOTICE). The pinned source is `ef323efe68a14e215307f067cc45782fcab9a279`. The catalog itself is dated December 11.

The package combines three functions. It routes the user to other projects, produces evidence sheets from reference video and instructs the model how to make a new film. The two Python utilities cover search and reference inspection. The model still has to author the actual film and rendering pipeline for a new brief.

### Catalog audit

I counted the rows directly from the JSON. There are 662 distinct repository names. The [offline index](index.html#library) filters those names by category, language, benchmark and original caution flags. The original descriptions and code stay upstream.

| Source category | Entries | Tested flag | Caution flag |
| --- | ---: | ---: | ---: |
| Frameworks & toolkits | 122 | 6 | 6 |
| Promo & demos | 123 | 5 | 5 |
| Explainers | 116 | 2 | 2 |
| Editing | 76 | 1 | 4 |
| Shorts & social | 93 | 0 | 2 |
| Avatars | 11 | 0 | 0 |
| Stories & animation | 44 | 0 | 2 |
| Motion graphics | 45 | 1 | 0 |
| Scripts & learning | 10 | 0 | 0 |
| Music videos | 22 | 0 | 1 |
| **Total** | **662** | **15** | **22** |

- **45** entries fall in the motion category. Only [diffusionstudio/lottie](https://github.com/diffusionstudio/lottie) has the tested flag inside that category. Other relevant work lives in promo, general and explainer. Filtering exclusively by motion would miss valuable techniques.
- **16** benchmark records accompany **15** marked catalog entries. The old [Digital Samba URL](https://github.com/digitalsamba/claude-code-video-toolkit) redirects to [agent-video-toolkit](https://github.com/digitalsamba/agent-video-toolkit), whose current snapshot row lacks the flag. The offline index explicitly accounts for this rename. A historical test does not establish how the current revision performs.
- **154** license values are either absent markers or NOASSERTION. Eight of those are in the motion category. These fields alone cannot settle reuse permissions. The upstream 640 safe labels and 22 caution labels are metadata from another project. I did not audit or execute 662 repositories.

### The benchmark has a ceiling

The [upstream experiment](https://github.com/zhuyansen/awesome-claude-video-skills#tested) used Claude Code with Opus 5.5 on October 11, 2026. It asked for a 15-second, 1080p, 30 fps ad with five specified lines. It checked playback, requested format, readable copy and movement. All 16 runs and the baseline passed. Nine of the skill runs included audio. The [individual Remotion run](https://agentskillshub.top/best-runs/video/remotion-dev__skills.html) shows the rubric.

That result supports basic feasibility. It cannot rank creative quality or predict Astra’s time to finish. The three films here use original briefs. Their local encoding times exclude research, planning, composition, review and revisions. I did not run Claude or claim a head-to-head win.

## Which ideas travel well

| Source inspected | Design decision for Astra Motion |
| --- | --- |
| [Anthropic’s skills architecture](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) and [Claude Code skills](https://code.claude.com/docs/en/skills) | Keep the entry point short, bring in only the relevant production notes, and put repeatable mechanics in code. Omit Claude-specific invocation and subagent features. |
| [OpenAI’s Codex skills guide](https://developers.openai.com/codex/skills/) and [Codex model selection](https://developers.openai.com/codex/models/) | Package a project skill in `.agents/skills/astra-motion`. Put model selection in the launcher. The skill describes behavior and tools. |
| [Remotion’s skills](https://www.remotion.dev/docs/agents/skills) and [animation rules](https://www.remotion.dev/docs/animating-properties) | Derive every visible state from the frame. Keep React-based Remotion for projects that need editable React components. |
| [HyperFrames](https://github.com/heygen-com/hyperframes) and [howseen](https://github.com/howseen-ai/claude-motion-design) | HTML and an explicit seek function work well for existing web compositions. Borrow seekability and proof rendering. The included renderer can run without a browser. |
| [onetake](https://github.com/feitangyuan/onetake) | Keep a recognizable object through a scale change. Check the eye’s landing point across the join. The circular shape in the eclipse film is the example. |
| [motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing/blob/main/SKILL.md) | Inspect rendered evidence. Separate technical failures from editorial judgment and preserve both in the working record. |
| [charlie947’s collection](https://github.com/charlie947/motion-graphics-skills) and [iart’s collection](https://github.com/iart-ai/motion-skills) | Reuse design rules and narrow task guides. Derive a palette, material, motion and sound rule per project. |
| [Motion Video Kit](https://github.com/echris6/motion-video-kit) and [mos-ski](https://github.com/mos-ski/motion-video-skill) | Plan the soundtrack and proof frames alongside the visuals. Use the same Astra session for critique to respect the one-model brief. This loses the independent second opinion. |
| [rea-video](https://github.com/JuneYaooo/rea-video) and [the linked reverse workflow](https://github.com/zhenbai123/GPT-code-video-skills/blob/ef323efe68a14e215307f067cc45782fcab9a279/references/11-video-reverse-workflow.md) | Extract timed evidence, inspect it, then propose an original treatment. Label weak inferences. Pixel changes alone cannot recover a model or the exact original prompt. |
| [Archive Director review](ARCHIVE-REVIEW.md) | Build a small documentary around one physical clue. Keep a source ledger, distinguish drawings from photographs and make a recording the clock when one is supplied. |
| [Research on graphic title sequences](https://www.mdpi.com/2571-9408/8/8/329) and [Dan Perri’s process interview](https://www.artofthetitle.com/feature/dan-perri-a-career-retrospective/) | Let the title interact with the subject and reserve color for a storytelling role. In this film amber fire identifies the interpretation and monochrome identifies the archival image. |

## How the Astra-only workflow works

1. **Session.** Run `./astra "your brief"` from the studio folder. It calls Codex with `--model gpt-6.3-astra` and explicitly requests `$astra-motion`. In the desktop app choose GPT-6.3 Astra and open this project. The [model page](https://developers.openai.com/api/docs/models/gpt-6.3-astra) describes image and audio inputs. Availability of those inputs depends on the host.
2. **Development.** Astra proposes treatments, verifies claims, authors the plan and writes an original scene. For factual work keep time, source, evidence status, visual action, camera end state and cue in the plan. Template copy alone cannot change the structure of an animation.
3. **Render.** Node draws each frame with [Skia Canvas](https://github.com/Brooooooklyn/canvas). Stereo synthesis uses the same timeline. Raw frames stream into FFmpeg. A local premix can replace synthesis. The film is editable as code, with no image, speech or video model call.
4. **Review.** Inspect early poses, cut neighbors and proof frames before export. The Python verifier decodes the MP4, checks format and movement and surfaces black or held sections, audio level and true peak. Read the text in the final frames and judge the timing separately. An intentionally still end mark should survive this process.
5. **Revision.** Revise the scene or cue that caused the defect, render again and preserve approved assets. Use a new output ID for versions that must coexist.

### What the model selection guarantees

The launcher requests only GPT-6.3 Astra. It has no model fallback. The render code contains no model client. A person can still choose another model in Codex or start the project manually. The documented skill metadata does not provide a host-wide model lock. For a strict service deployment, set the model on the server, allow only that model ID, check returned model metadata, disable alternate providers and reject other model requests. That service is a possible deployment step. This package runs in Codex.

## Engineering evidence

| Film | Output | Observations |
| --- | --- | --- |
| [Borrowed Dark](films/Borrowed-Dark/Borrowed-Dark-preview.mp4) | 44 s · 1920 × 960 · 24 fps · 1,056 frames | −15.3 LUFS integrated, −2.5 dBTP. Two archival sources, nine timed sections, one illustrated experiment. [Credits and evidence](films/Borrowed-Dark/CREDITS.md) |
| [Astra Motion](films/Astra-Motion/Astra-Motion.mp4) | 15 s · 1920 × 1080 · 30 fps · 450 frames | −14.9 LUFS integrated, −4.9 dBTP. The end mark holds from about 12.83 seconds. A clean second build on the same Linux host yielded an identical MP4 hash. |
| [Circle to Wave](films/Circle-to-Wave/Circle-to-Wave.mp4) | 10 s · 1080 × 1920 · 30 fps · 300 frames | Silent. A proof revealed that the original curve shifted after one revolution. The fixed graph now keeps its degree scale and only the cursor wraps. |

The seven starter tests cover frame boundaries, invalid plans, deterministic seeking in two scenes, audio length and tail, a mismatched external mix and an actual static export. I decoded the masters on Agent 37 and the Mac, inspected contact sheets and transition frames, and checked the timed captions. These checks do not establish a human preference score, live deployment, playback on every device or performance on arbitrary briefs.

## When to extend it

Use the included engine for precise 2D title work, diagrams, archive composites and short campaigns. For a React product that must share real components, add a Remotion adapter around the same timings. For a UI team with existing HTML and GSAP, choose HyperFrames. For a transparent vector deliverable use an appropriate SVG or Lottie player and test it there. For dimensional contact, lighting and occlusion, render geometry in a 3D engine and carry the same cues into compositing.

The most valuable next experiment would compare the same Astra model with and without the skill on three blinded briefs. Keep prompts, assets and compute constant. Count exact-copy failures and rerenders, then ask viewers what they understood and which transition they remember. That would test whether the skill improves direction as well as file generation.
