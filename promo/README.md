# hstack promo

The 42-second promo video, built with Remotion. The footage comes from a run on
[fragrance-discovery-engine#54](https://github.com/thuhoangle/fragrance-discovery-engine/pull/54):
the before/after clips were recorded by a temporary Playwright spec against that repo's e2e mock
backend, following `pr-web-verify`'s steps; `showcase` composed them, and `pr-artifact` wrote the
brief. The terminal in the second scene is drawn text that summarises that run.

Rendering needs macOS: the text uses the SF fonts through `-apple-system`, and another system
falls back to Arial and shifts the layout.

## Render

```bash
npm ci --ignore-scripts
npm run audio      # writes the music and sound effects to public/audio
npm run render     # out/hstack-promo.mp4
```

`npm run studio` opens the Remotion editor for scrubbing the timeline.

## Layout

- `src/theme.ts`: colours and scene timings on the 120 BPM grid (15 frames a beat). Change
  `SCENES` and the sound effect cues follow; pass the new length in seconds to the `audio` script.
- `src/scenes/`: one file per scene. The terminal lines in `Verify.tsx` and the commands in
  `Outro.tsx` are drawn as text; everything that shows an app is the recorded footage.
- `src/sound.tsx`: sound effect cues and the music ducking under them.
- `scripts/make_audio.py`: the synth for the music and effects, standard library only.
- `public/footage/pr-54/`: the clips, the showcase and the brief from the PR run.
  `public/stills/pr-artifact.png` is the brief, shot with headless Chrome at 2x in light mode.
