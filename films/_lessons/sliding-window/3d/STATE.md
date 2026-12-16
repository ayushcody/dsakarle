# 3D films: state (Sliding Window pilot)

**Status (2026-12-04):** the pilot is built and rendered in light and dark (`out/light.mp4`, `out/dark.mp4`, git-ignored).
It is waiting for the user to approve the style. The other 97 films (22 lesson films and 75 shorts) have not been started.

## Decisions (from the user)
- The films are **3D motion-graphics explainers** in the site's colours, fonts and style. They are not redraws of the site's
  step-through visualizer, which stays on the site next to the film.
- Narrator: Gemini TTS, **Charon** (keys via `~/.claude/skills/learn-video/scripts/gemini_keys.py`; follow `~/.claude/CLAUDE.md`).
- Pilot first. The other films follow once the user approves this style.
- Hosting: **undecided** (Cloudflare R2 recommended). Videos never go in git.
- Reminders to continue are set for Tue 2026-12-08 and Wed 2026-12-09, 10:00 IST (scheduled tasks `dsakarle-films-reminder-tue/-wed`).

## How it's built
- `storyboard.json`: 7 scenes, 12 beats. The narration is the lesson film's verified script (`../research.md`), with three
  rewordings for the voice: "5, 1 and 3", "Now it's your turn", and "Two traps. First… Second…" (the voice ad-libbed "See, watch for…").
- `scenes/lib.js`: the **paper studio** design system. The background is exactly `--paper` so a film blends into the site's
  player. Matte paper tiles with soft shadows, a graph-paper floor, and colour only for roles: coral window, teal left,
  indigo right, amber best, green found, red error. Fonts: Inter, JetBrains Mono, Caveat, Fraunces. Light and dark.
- `scenes/sNN.js` + `sNN.cues.json`: one module per scene, `create(ctx) → { W, frame(t) }`, pure in t. Cues are spoken phrases.
- `build.mjs`: one page, one WebGL canvas and one paused timeline. It writes `video/` (HyperFrames).
  `ONLY=s03 node build.mjs` builds a single scene; `THEME=dark` makes dark the default for snapshots.
- Every number on screen comes from the tracer traces in `../data/*/trace.json`.

## Commands
```bash
cd films/_lessons/sliding-window/3d
python3 ~/.claude/skills/learn-video/scripts/make_audio.py .        # voice (Charon), then:
python3 ~/.claude/skills/learn-video/scripts/words.py .             # word timings + transcript diff
node build.mjs                                                      # must print no CUE WARNINGS
cd video && npx hyperframes lint
export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
npx hyperframes snapshot --at 12,40,90 --no-end -o ../keyframes/check
npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4
python3 ~/.claude/skills/learn-video/scripts/qa_video.py . ../out/light.mp4
```

## Next, after approval
1. Move `scenes/lib.js` and `build.mjs` into a shared `films/_kit3d/` so every film imports one design system.
2. Batch the remaining films 5 at a time: lesson films first (23), then shorts (75). Each needs its storyboard narration
   (it already exists in `films/<id>/storyboard.json`), a voice pass, 3D scene modules, keyframe review, render and QA.
3. Encode with `films/_kit/scripts/encode.mjs` (ladder, posters, loops, captions, manifest), then pick hosting and upload.
