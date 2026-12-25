# Cinematic lesson films (format v2)

The user approved this format after the Trapping Rain Water film (`films/_lessons/trapping-rain-water/3d`, Dec 2026).
For **lesson films** it replaces the flat "Stage, narrated" format in `film-formats.md`. Algorithm shorts keep the flat format.

A lesson film is a short animated story set in a small 3D world. A complete beginner follows it with no other help.
It teaches the ideas the lesson needs first, then the lesson itself. Every number in it is still the site's own:
it comes from `trace.json` or a checked `code/examples.py`, never typed by hand. It ends by handing the learner to the live Stage.
The quality bar is **better than Trapping Rain Water**: everything TRW does well, without the faults listed under *Lessons from TRW*.

## The cast (one series, one world family)
- **Narrator:** the site voice chosen in `films/_review/voices/` (Gemini, Indian English). The storyboard sets it with
  `"voice"` plus a `"narrator"` block ({profile, notes}; see *Voice*). The narrator explains, and never changes between films.
- **Tara** (teal, Gemini *Leda*, Indian English profile): curious and quick. She asks the beginner's questions and tries things.
- **Arjun** (indigo, her older brother, Gemini *Puck* or the second character voice): appears where a second actor helps,
  such as a second pointer, the other end, the queue's back, or a rival guess.
- The characters ask and act; the narrator explains. At most 6 character lines per film, each under 20 words.
  A character never states a definition.
- They live in the same village and valley in every film. A new film may visit a new place (the market, the station,
  the library, the hill fort), but the cast, the palette and the camera language carry over, so the 23 films feel like one series.

## Story arc (6–8 min; beats are clips of 40–130 words)
| # | Beat | Length | What happens |
|---|---|---|---|
| 1 | **Cold open** | 20–35 s | The lesson's `hook.question` happens in the world as a real problem for Tara. Show it within 1 s and leave the question unanswered. |
| 2 | **What you need first** | 30–75 s | One "tool" per prerequisite in `curriculum.json` (`prereqs`), each taught in a single picture, with a callback to the film that taught it ("remember the lockers?"). Tool cards drop into Tara's satchel and come back at the recap. Skip any tool the lesson doesn't use. |
| 3 | **The idea, in the world** | 40–60 s | `mentalModel.metaphor` as a lived moment; the `click` sentence lands on screen. |
| 4 | **Name it** | 25–40 s | The world morphs into the site's picture (`shape`): boxes, indexes, pointers, nodes in role colours, labelled with the **exact words the lesson page uses**, so a learner who switches to the page sees the same picture. |
| 5 | **Watch it run** | 70–110 s | The Stage's main-track preset from `trace.json`, frame by frame, with values on screen. One **predict pause** comes on the trace's predict frame: "Pause. What happens next?", held 2.5 s, then the answer. |
| 6 | **Slow vs smart** | 30–50 s | The naive way and the lesson's way race side by side, with work counters (from code), and the cost lands as big O in plain words. |
| 7 | **The other tracks** | 20–40 s | Each other Stage track gets one vivid shot and one sentence ("Insert has its own short"). |
| 8 | **Traps** | 30–50 s | 2–3 real mistakes, each shown failing (error red), then fixed (found green). |
| 9 | **Spot it** | 20–30 s | The lesson's `examples` titles as cards sorted into "reach for it" and "not this" (`recognise`). |
| 10 | **Recap + self-test** | 30–45 s | Three lines plus the tool cards. The self-test has a held pause (`gap_before` about 2 s), then the answer animates. |
| 11 | **Your turn** | 6–8 s | End card: "Step through it yourself" with the Stage track named. It matches the site's handoff button. |

## Clarity rules (the film is watched inside the site, often small)
The lesson page plays the film about 760 px wide on desktop and 360 px on a phone, which is 0.4× and 0.19× of 1080p. Design for that.
- **Text sizes at 1080p:** captions and labels **≥ 44 px**; key numbers and values **≥ 72 px**; the eyebrow ≥ 30 px; the title ≥ 96 px.
  Names on characters ≥ 36 px with a pill behind them. A 3D-projected label may never render below 40 px. Clamp `pin()` scale so it can't.
- **At most 3 text elements on screen** at once, besides the eyebrow, and each one has at most 8 words.
- **Docked labels:** explanatory text sits in fixed HUD zones: top centre (question or status), bottom centre above the caption
  band (the formula), and the right column (counters). Floating labels mark only the object they name, and always sit on a pill.
- **One subject per moment.** While a sentence explains something, its subject fills 35–60% of the frame and is the sharpest,
  brightest and most saturated thing on screen. Wide shots are only for establishing and transitions, and last 4 s at most.
- **Phone test (Gate 2):** each keyframe is also checked downscaled to 640×360. If a value can't be read there, it fails.
- **Grayscale test (Gate 2):** each keyframe is also checked in grayscale. The subject must stand out without colour.
  Light theme backgrounds stay mid-tone (sky, hills, sand), never near-white, and fog may never wash out the subject.
- **Colour roles never move:** Tara and the left side are teal; Arjun and the right side are indigo; the focus or decision is coral;
  answers are found green; mistakes are error red. Never use colour as the only signal: add a label, an icon or a shape.
- **Sync:** every object and number appears on the word that names it (cues), never before the voice says it.
  Something meaningful moves within 0.5 s of every beat's start. No set is ever empty, and no character is ever off-frame while named.

## Craft (what makes it look made by an artist)
- **A world with weather and time of day.** Each film has a mood arc, for example morning → work → dusk, or a storm and its clearing.
  The mood changes on story turns, not at random.
- **Motivated camera.** Each sentence gets at most one move, and the camera holds still while a number is read.
  Use a match-cut or a morph from world to diagram (beat 4) rather than a plain cut. Keep a slight handheld drift; push in on reveals.
- **Animation principles:** anticipation before big moves, overshoot and settle (`outBack`), stagger for groups,
  and secondary motion (cloth, water, lantern sway). Never a linear tween on a hero object.
- **Light:** bloom only on emissive 3D things (lanterns, sun, sparks). UI cards and plates are DOM overlay and never bloom.
  Bloom threshold ≥ 0.98, plus a vignette and a fine grain.
- **Transitions:** dip through dark (0.22 s), a wipe made of the world's own element (rain curtain, page turn, train passing),
  or a match-cut. Use at most two transition kinds per film.
- **Signature moment:** every film has one shot the viewer remembers (TRW: the rain held in mid-air until the answer).
  Plan it in the storyboard as `"signature"`.

## Voice and sound (clear above everything else)
- **Narrator: Charon** (chosen by the user on 2026-12-06 from `films/_review/voices/`). Every lesson film uses `"voice": "Charon"`.
- **Narrator direction** (storyboard `"narrator"`, read by `make_audio.py`). The selection test used these settings, and all 8 samples came out word-perfect:
  ```json
  "narrator": {"profile": "A calm, friendly computer science teacher from Bengaluru, India.",
               "notes": "Accent: natural Indian English, clear and neutral, crisp consonants.\nStyle: warm and encouraging, explaining to a complete beginner; smile in the voice.\nPace: unhurried, about 150 words per minute, short pauses at commas and full stops."}
  ```
  Give the characters Indian English in their profile too ("…an eleven-year-old from Pune…", "Accent: natural Indian English").
- **Pace:** 145–160 wpm. Slow anything above 170 wpm with `slow_clip.py`. Never place a beat start, a held answer or a pause
  closer than 0.4 s to the next clip.
- **Write for the ear.** Spell out risky numbers. Don't start a clip with "Tool one." or a bare label: the TTS ad-libs "Okay, so…".
  Diff every transcript, and reword rather than fight a misread.
- **Sound design** (optional, recommended): quiet ambience from the world (rain, wind, a market) and soft SFX on
  key actions (a splash, a click, a whoosh on a camera move). Synthesize them or use CC0 sources (list them in `sources.md`).
  Ambience sits ≥ 22 LU under the voice and ducks a further 6 dB while anyone speaks. SFX peak ≤ −12 dBFS.
  No music bed under speech; a short sting on the title and the end card is allowed at about −24 LUFS. Every SFX clip passes the
  same edge rules as the voice (fade in and out, no clicks).
- `qa_video.py` must still print RESULT PASS, with the mix at −16 ± 1 LUFS. Also transcribe a 20 s excerpt of the final mix
  with ambience: if the words don't come back exactly, the ambience is too loud.

## Lessons from TRW (do not repeat)
- Labels were too small for the embedded player: tool cards, index digits, name tags ("Tara" was about 20 px), the "looks" counter
  caption. Use the sizes above.
- The light theme read as beige on beige. Fog and depth of field washed out the subject. Use mid-tone grounds, stronger key light,
  and the grayscale test.
- Bloom flared white cards, so keep UI out of the 3D bloom.
- Some shots had nothing happening: the empty slabs before the walkers, and the s09 opening. Something meaningful must move within 0.5 s.
- Walker value plates showed "−" placeholders. Never show a placeholder; hide the plate until it holds a value.
- Wide shots ran too long during explanations, which made the characters tiny. Push in to the subject.
- Raw masters were 341 MB (light) and 781 MB (dark, because grain and rain compress badly). Always encode the web ladder
  (`production.md`): 1080p H.264 CRF 21 with `-tune film`, target ≤ 120 MB for 7 min; 720p and 480p rungs; a poster.
- Rendering took about 4 minutes per theme at 30 fps for 7 minutes. A full re-render is cheap, so iterate.

## Kit
The 3D kit is `films/_kit3d/`, extracted from TRW's `scenes/lib.js`, `scenes/cine.js` and `build.mjs`. It holds the shared studio,
cinematic post chain, sky, weather, water, village, cast (`walker` → `tara()`, `arjun()`), cards, HUD and cue system.
A film adds only its own `world.js` (props for its place) and `scenes/sNN.js`. Kit changes are made once, by the lead,
and every film in progress is rebuilt after them.

## Gates (unchanged, plus a look test)
1. **Gate 1, storyboard:** the table of beats, story, signature moment, and cast lines.
2. **Gate 1.5, look test:** 3 style frames (the world, the diagram, the signature moment) in both themes, before all the scenes are built.
3. **Gate 2, keyframes:** at least 14 per film in both themes, plus a phone-test board and a grayscale board.
4. **Render** only after a yes. Then QA, frame checks, the encode ladder and the manifest.
