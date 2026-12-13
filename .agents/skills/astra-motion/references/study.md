# Reference study

Use a local clip that the user supplied or authorized. Keep the original untouched. For analysis alone only Python 3.10+, FFmpeg 5.1+ and ffprobe are needed. Run the analyzer from this skill's directory, choosing a separate writable output location.

```sh
python3 assets/starter/inspect.py study /path/reference.mp4 --out /path/study
python3 assets/starter/inspect.py study /path/reference.mp4 --out /path/detail --around 84
```

Read the overview and open both contact sheets. Tile order is recorded in STUDY.md. The second command samples up to twelve consecutive frames centered near zero-based frame 84. The JSON associates decoded frame indices with presentation times if FFprobe reported enough timestamps. For variable-rate video use the reported times. Do not assume frame divided by nominal fps is exact.

The detector ranks large changes in downscaled luma. It can miss chroma-only changes and subtle dissolves. A camera move or flash can dominate. For continuous shots look for changes of purpose, direction and reading focus. The loudness and peak measurements describe the track as a whole. Listen to the source separately for cue placement when audio matters.

For each selected interval, capture the following.

- What actually changes on screen, including scale, direction, subject, layout, words, visible material and which object remains recognizable at the join.
- The starting, intermediate and ending positions of at least one anchor, expressed as fractions of frame size. Check progress at a quarter and three quarters of the move. These support an easing estimate.
- Sound events, leading or trailing offsets, where the voice leaves space, and any visible mismatch. Distinguish what was heard from what was only measured.
- Which ideas transfer to the new brief. Write an original beat, gesture and graphic treatment. Avoid claiming that pixel evidence reveals an exact original prompt, software package or model.

For creative work, finish with a fresh shot plan, including the new copy, durations and end poses. For analysis, supply the measured evidence and a practical explanation. Preserve uncertainty.
