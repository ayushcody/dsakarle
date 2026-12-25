# Brief: make one cinematic lesson film (kit v2)

You make ONE DSA Karle lesson film from start to finish in `films/_lessons/<slug>/3d/`. Repo root: the dsakarle repo.
The user has approved the format, the narrator (Charon, Indian English) and the plan. They asked us to keep going without
stopping at each gate, so you **self-review** at every gate instead of waiting. Be your own harshest critic: the bar is
"better than Trapping Rain Water".

## Read first (all of it)
1. `.claude/skills/dsakarle-films/references/cinematic-lesson-film.md`: format, clarity rules, craft, voice, lessons from TRW.
2. Your film's entry in `.claude/skills/dsakarle-films/references/series-plan.md`.
3. `content/topics/<slug>.json` (hook, mentalModel, shape, stage tracks, recognise, examples, template) and the lesson in
   `content/curriculum.json` (prereqs).
4. `films/_lessons/<slug>/data/` (lesson.json and `<track>/trace.json` from the site's real tracers) and `research.md`.
5. The exemplar: `films/_lessons/trapping-rain-water/3d/`: `storyboard.json`, `scenes/s01.js`–`s09.js` and `*.cues.json`,
   `scenes/sky.js` (a film-specific module), `code/examples.py`, `verified_facts.md`.
6. The kit: `films/_kit3d/lib.js` and `cine.js` (read every exported function), `build.mjs`, `board.py`, `publish.mjs`,
   `storyboard.template.json`.

## Light theme only (user's decision, Dec 2026)
Render, review and publish the **light** version only. No dark drafts, no dark boards, no `out/dark.mp4`. Wherever this
brief or a STATE.md says "light and dark" or "both themes", read "light". `encode.sh` and `publish.mjs` handle a missing
dark render: the site's dark slot plays the light film.

## When the user records the voice (current mode, Dec 2026: ElevenLabs MP3s)
The user records every clip in ElevenLabs and saves it as `films/_review/voice-scripts/inbox/<slug>/<beat>.mp3` (e.g.
`s01a.mp3`; WAV/M4A also work). Never run make_audio.py or any TTS yourself. Step by step:
1. **Before recording.** Give every beat a `"delivery"` field (one line of acting direction: emotion, pace, the word to stress,
   where to pause) and write narration with punctuation that drives delivery. `python3 films/_kit3d/placeholder_voice.py
   <film_dir>` → `<slug>/stand-in/` (silent clips at 155 wpm plus word timings): build, render and review that folder; never
   publish from it. `python3 films/_kit3d/voice_scripts.py` (lead only) writes `films/_review/voice-scripts/<slug>.md`.
2. **Check the inbox, writing nothing:** `python3 films/_kit3d/import_voice.py films/_lessons/<slug>/3d --dry-run`. It prints
   one row per clip (RESULT PASS / LISTEN / FIX), the reason under every row that isn't PASS, then a FILM block.
3. **What it checks** (every clip, automatically; thresholds in `films/_kit3d/voice_check.py`):
   - EDGES: ffmpeg decode (an MP3's encoder delay/padding is removed), repair (an isolated click or burst before the first or
     after the last word is silenced, a source that starts/ends mid-sound is faded; every repair is printed), then the clip
     rules: DC removed, 0.12 s lead / 0.20 s tail, 10 ms / 30 ms fades, two-pass linear loudnorm to −16 LUFS / −1.5 dBTP;
     then first/last 30 ms < −50 dB, first/last sample ~0, no click or burst outside the speech, no click in the silent pads,
     no hard edge next to digital silence. An EDGES failure is never imported.
   - TEXT: local transcript (Parakeet) vs the storyboard. FIX: added or dropped words, tags or directions read aloud
     (`[curious]`, "warmly"), fillers, misread numbers (compared by value, so 7,342 = "seven thousand three hundred and
     forty-two"). LISTEN: sound-alikes the transcriber can't tell apart (Tara/Dara, four/for).
   - VOICE: speaker embedding (ECAPA, offline) vs the same speaker in this film and in the other films of the same source.
     FIX: narrator drift (accent or voice change), a speaker splitting into two voice groups, a line in another character's
     voice. Tara/Arjun lines are short, so for them similarity is only a LISTEN. If the model is missing it says SKIPPED.
   - PACE and LENGTH: each clip vs its stand-in, and the film's new length. Over 175 wpm it prints the slow_clip.py command.
   - CUES: the cue phrases build.mjs will look for in that beat are in the transcript (else a CUE WARNING at build).
   - FILM: one source per film. ElevenLabs and Gemini / AI Studio clips never mix: `MIXED` lists the old beats to re-record.
4. **Tell the user** which clips to re-record and why (the FIX lines), and which to listen to (LISTEN). Only if the user has
   listened and says a TEXT or VOICE FIX is fine, add `--accept <beat>` (recorded in the manifest).
5. **Import:** `python3 films/_kit3d/import_voice.py films/_lessons/<slug>/3d` writes the PASS / LISTEN (and accepted) clips
   to `audio/` with their manifest entries (source, format, checks) and `build/words/<beat>.json`, and moves those sources to
   `inbox/<slug>/done/`. FIX clips stay in the inbox; run it again when the user drops replacements. Don't run words.py
   after an import (the word timings are already written), only after slowing a clip.
6. **Slow only what's flagged:** `python3 ~/.claude/skills/learn-video/scripts/slow_clip.py <film_dir> <beat> <tempo>` with the
   printed tempo, then `words.py <film_dir>`. Don't stretch a clip that's in range: cues re-time from the word timings.
7. **Before final renders:** `python3 films/_kit3d/import_voice.py <film_dir> --audit` must show no FIX, `sources elevenlabs
   only` and 0 missing beats. Then build (no CUE WARNINGS), render, QA and publish as below.
The arrays film's five old Gemini clips must be re-recorded (one source per film); the audit also shows s02a and s03a drifted
away from the series narrator (0.52 against 8 other films).

## Rules
- **Truth:** every number on screen comes from `trace.json` or your own `code/examples.py` → `code/examples.json` → `scenes/data.js`.
  Check every extra claim on the web (primary sources), and write `verified_facts.md` and `sources.md`.
- **Voice:** only `python3 ~/.claude/skills/learn-video/scripts/make_audio.py <film_3d_dir>` (Gemini; keys through `gemini_keys.py`;
  never print, log or echo a key). Copy the `voice`, `narrator` and `characters` blocks from `films/_kit3d/storyboard.template.json` exactly.
  A beat with `"speaker": "Tara"` or `"Arjun"` uses that character's voice. If no Gemini key works, STOP and report it.
  Do not use any other TTS.
- Then `python3 ~/.claude/skills/learn-video/scripts/words.py <dir>` and read every transcript diff. Fix misreads by rewording,
  then `make_audio.py <dir> --force <beat>`. Slow anything above 170 wpm with `slow_clip.py`. Don't start a clip with a bare label.
- **Never edit `films/_kit3d/`.** Put film-only helpers in your own `scenes/<name>.js` (like TRW's `sky.js`). If the kit truly
  needs a change, describe it in your report.
- **Build:** `node films/_kit3d/build.mjs films/_lessons/<slug>/3d`. It must print no CUE WARNINGS, no CAMERA WARNINGS and
  no CAMERA NOTES, and `cd video && npx hyperframes lint` must report 0 errors. Every `frame(t)` must be pure (no Math.random, Date or rAF).
- **No warping lines** (`.claude/skills/dsakarle-films/references/production.md`): the picture moves at most 24 px per frame
  (camRig enforces it, but it can't see shelves or walls beside the camera or the far background in a swing: pass close to
  those, or swing over ~20°/s across a busy background, only by cutting; restage any move it reports). Go far by cutting
  (`cut: true` key), never by a whip, rush or warp; no streaks or speed lines; no two surfaces in one plane and no two
  characters in one spot; gear teeth and spokes turn under a third of their spacing per frame; shader noise only from pixel
  coordinates plus `mod(frame, 251.)`.
- **Render** (always through the shared lock, never two at once):
  ```bash
  cd films/_lessons/<slug>/3d/video && export HYPERFRAMES_BROWSER_PATH=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1255/*/chrome-headless-shell)
  python3 ~/.claude/skills/learn-video/scripts/with_lock.py render-films -- npx hyperframes render --fps 30 --quality draft -o ../out/draft.mp4
  ```
  A 7-minute film renders in about 5 minutes. Use draft renders for review; render the finals with `--quality delivery` to
  `../out/light.mp4`, and with `--variables '{"theme":"dark"}'` to `../out/dark.mp4`.
- **Review:** `python3 films/_kit3d/board.py out/draft.mp4 keyframes/<name> [times…]` makes board.jpg, phone.jpg and gray.jpg.
  LOOK at all three (Read the images). Check that the phone board is readable, the gray board separates the subject,
  nothing overlaps or clips, no shot is empty, the camera is on the subject while it's explained, values are right, and
  characters are in frame while named. Pick times at every scene start, every reveal and the signature moment; take
  at least 16 frames, in BOTH themes. Fix and re-render until you would show it to the user with pride. At least two review rounds.
  Before every review round run `python3 films/_kit3d/motion_check.py out/draft.mp4 --stills out/motion`: every FIX
  (LINES = lines sweeping or strobing, FLICKER = z-fighting, STREAK = speed lines, STRIPES = 1 px stripes from a shader)
  is fixed and re-rendered first.
- **QA:** `python3 ~/.claude/skills/learn-video/scripts/qa_video.py films/_lessons/<slug>/3d out/<theme>.mp4` must print RESULT PASS for both.
- **Publish (local site):** `node films/_kit3d/publish.mjs films/_lessons/<slug>/3d <slug> --track <main track id>`. Then
  `npm run validate` from the repo root, which must pass for your film.
- Don't commit, push, or touch other films' folders, `content/` (except your own `content/films/<slug>.json`) or site code.

## Steps
1. Research, then `code/examples.py`, then `storyboard.json` (6–8 min, the beat arc from the reference, the plan's world,
   opener, signature and traps; at most 6 character lines). Self-review it against the reference, and write a one-screen
   storyboard table into `STATE.md`.
2. Voice, words, diffs.
3. Look test: build 3 key scenes first, draft-render, board, and fix the look before building the rest.
4. All scenes and cues, then build, lint, draft-render, boards in both themes, fixes (2+ rounds).
5. Final renders (light, dark), QA PASS, boards of the finals, publish, validate.
6. Update `STATE.md` (status, files, voice notes, render commands, known issues).

## Report (your final message, under 250 words)
Film length; scenes; QA numbers for both themes; the paths of the final boards (board, phone and gray for light and dark);
anything you corrected from the source; any kit change you need; any known flaw you couldn't fix.
