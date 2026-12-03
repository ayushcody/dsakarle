# Production: voice, render, encode, host, QA

## Folders (`films/` at the repo root; heavy outputs gitignored by `films/.gitignore`)
```
films/
  STATUS.md                         one row per film: exported · storyboard ✔ · voice ✔ · keyframes ✔ · rendered · published
  _kit/                             shared renderer (stage-renderer.md)
  _lessons/<slug>/                  lesson films
  <topic>/<algo>/                   algorithm shorts
    data/trace.json                 from export-frames.ts
    research.md                     sources for any claim beyond the lesson JSON
    storyboard.json
    audio/ build/words/ build/mouth/
    video/                          HyperFrames project
    keyframes/
    out/ light.mp4 dark.mp4 + delivery/ (ladder, loops, posters, vtt) + manifest.partial.json
```

## Voice (Gemini only)
- `python3 ~/.claude/skills/learn-video/scripts/gemini_keys.py` prints only the key count. If it reports none, stop and tell the user.
- `python3 ~/.claude/skills/learn-video/scripts/make_audio.py <film_dir>` → `audio/*.wav` + `audio/manifest.json`
  (it decodes the WAV data chunk only, trims and fades, applies two-pass linear loudnorm to −16 LUFS, and checks the edges).
- `python3 ~/.claude/skills/learn-video/scripts/words.py <film_dir>` writes the word timings and the transcript diff. Read every diff.
- In compositions, `<audio data-volume="0.708">`. Follow every rule in `~/.claude/CLAUDE.md`.

## Render (both themes, same audio)
```bash
cd <film_dir>/video
python3 ~/.claude/skills/learn-video/scripts/with_lock.py film-<slug> -- npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4
```
- Dark uses the same project and audio: `npx hyperframes render --fps 30 --quality delivery --variables '{"theme":"dark"}' -o ../out/dark.mp4`
  (light is the default variable value). Set `HYPERFRAMES_BROWSER_PATH` to a local chrome-headless-shell to skip the browser download;
  `--start/--end` render a slice for checks.
- `python3 ~/.claude/skills/learn-video/scripts/qa_video.py <film_dir> out/light.mp4` must print `RESULT PASS`. Do the same for dark.
- Pull frames at every chapter start in both themes and **look at them**.

## Delivery ladder (ffmpeg)
| File | Settings |
|---|---|
| `<theme>-1080.mp4` | H.264 High, CRF 20, `-preset slow`, `-pix_fmt yuv420p`, `-movflags +faststart`, AAC 128k |
| `<theme>-720.mp4` | scale to 1280×720, CRF 22, same flags |
| `poster-<theme>.webp` | the frame at the first chapter's settled moment, 1280 wide, quality 82 |
| `loop-<name>-<theme>.mp4` | 3–5 s, no audio (`-an`), 960×540, CRF 24, `+faststart`; cut on matching frames so it loops seamlessly |
| `captions.en.vtt` | from the word timings: lines ≤ 42 characters, ≤ 2 lines, 1–6 s each, split on clause boundaries |
- Expected sizes: about 6–10 MB per minute at 1080p, and 0.3–0.8 MB per loop. That is roughly 1.5 GB for all 98 films in both themes.

## Hosting (the user decides; ask before creating any account)
Video files never go in git or `public/`. Vercel deploys and the repo would balloon. Options:
| Option | Why | Cost shape |
|---|---|---|
| **Cloudflare R2 + custom domain** (`media.dsakarle…`) | cheapest; no egress fees; progressive MP4 is enough at these lengths | storage only (pennies per GB) |
| Bunny Stream | adaptive HLS, cheap, simple dashboard | storage + low bandwidth fee |
| Mux | best adaptive player pipeline and analytics | per-minute encode and stream fees |
Recommended default: **R2** with progressive MP4s (two sizes) plus long cache headers (`Cache-Control: public, max-age=31536000, immutable`),
and versioned filenames (`…/v1/light-1080.mp4`). Upload with the user's own `wrangler`/`rclone` login. Never write a token into the repo or a script.
Allow CORS for the site origin (needed for captions and range requests).

## Manifest
Complete `out/manifest.partial.json` with the CDN URLs and write `content/films/<file>.json` in the repo (file name: id with
`/` → `__`, for example `sliding-window__max-sum-k.json`; lesson films `lesson__sliding-window.json`). Then run `npm run validate`.

## QA checklist per film
- [ ] `RESULT PASS` (edges, gaps, loudness, no blank stretch) in both themes
- [ ] Every on-screen value matches `trace.json`; the rule names match `anchors`
- [ ] Transcript diff clean; captions in sync (spot-check 3 points)
- [ ] Frames at chapter starts have nothing clipped, text ≥ 32 px, and correct role colours in light **and** dark
- [ ] `sync` → the "Step through from here" handoff lands on the frame the film shows (check 2 points in the browser)
- [ ] Loops are seamless (the first and last frames match)

## Finishing a film on the Mac (after Gate 1)
The cloud pilot stops before voice. From the repo root on the Mac, for each approved film dir `F` (e.g. `films/sliding-window/max-sum-k`):
1. **Pick the narrator (once):** voice the first beat of the pilot short with Charon and two other Gemini voices
   (see `make_audio.py --help` for how it selects a voice and a single beat; the storyboard's `"voice"` field is what it reads), listen, choose. Set `"voice"` in every storyboard if it isn't Charon.
2. **Voice:** `python3 ~/.claude/skills/learn-video/scripts/make_audio.py F` → `F/audio/*.wav`; then `words.py F` → `F/build/words/`.
   Read every transcript diff; reword and `--force <beat>` on misreads. Keep 150–165 wpm.
3. **Build with real timings:** `node films/_kit/build-film.mjs F` (now `estimated: false`), `cd F/video && npx hyperframes lint && npx hyperframes check`.
4. **Keyframes → Gate 2:** `node films/_kit/scripts/build-stills.mjs F/video F/keyframes --chapters` (light + dark); review board; wait for a yes.
5. **Render:** in `F/video`: `npx hyperframes render --fps 30 --quality delivery -o ../out/light.mp4` and
   `... --variables '{"theme":"dark"}' -o ../out/dark.mp4` (through `with_lock.py`); `qa_video.py F out/<theme>.mp4` → `RESULT PASS`.
6. **Encode + publish:** the ladder, loops, posters and VTT above; upload to the chosen host; write `content/films/<id>.json` from
   `F/out/manifest.partial.json`; `npm run validate`; `node films/_kit/scripts/status.mjs`.
`node films/_kit/scripts/check-all.mjs` and `build-all.mjs` re-check every film after any kit or storyboard change.
