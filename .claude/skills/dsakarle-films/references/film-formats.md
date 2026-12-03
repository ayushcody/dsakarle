# Film formats, beats and voice

Every film follows the site's promise: the learner should understand **what this is, when to reach for it, and why it
works** before code. Films are concrete before abstract, and one idea per sentence.

## Algorithm short (one per tracer, 60–120 s)
| # | Beat | Length | What's on screen | Source |
|---|---|---|---|---|
| 1 | **Problem in one line** | 6–10 s | title card, then the preset input appears on graph paper | track label, preset |
| 2 | **The picture and its rules** | 10–15 s | scene settles; rule rail writes in rule by rule as they're named | `anchors` |
| 3 | **Watch it run** | 35–70 s | the guided preset, frame by frame; the active rule lights; vars update; 2–4 chapters | `frames`, `ruleRuns` |
| 4 | **Predict pause** | 4–6 s | the film stops on a decision frame: "Expand or shrink? Pause and guess." (the site overlays the real question here) | `predicts` (1, at most 2) |
| 5 | **Result + cost** | 8–12 s | `found` marks the answer; time/space as a simple bar | `result`, lesson `template.time/space` |
| 6 | **Your turn** | 3–4 s | end card | — |
- Compress long runs: show the first full pass of each rule at full pace, then fast-forward repeats (several frames per sentence
  with a visible step counter "step 9 → 14"). Never skip the frame that holds the answer.
- Chapters are 2–4 named moments, for example "Fill the first window", "Slide", "The best one". Each chapter maps to a frame range.

## Lesson film (one per lesson, 3–5 min)
| # | Beat | Length | Content | Source |
|---|---|---|---|---|
| 1 | **Hook question** | 15–20 s | the question the learner can't answer quickly yet; slow push on the data | `hook.question`, `hook.paragraphs` |
| 2 | **Why it matters** | 15–25 s | where this shows up for real (verified uses: e.g. LRU caches for hash maps + linked lists); the problem it removes (from O(n·k) to O(n)) | research, `template` |
| 3 | **Mental model** | 25–35 s | the everyday metaphor drawn in simple line art with Caveat notes; the `click` sentence lands on screen | `mentalModel` |
| 4 | **The picture** | 20–30 s | the lesson's `shape` scene builds part by part; each `callout` writes on as it is named | `shape` |
| 5 | **Watch it run** | 60–90 s | the main track, condensed (as in the short), with 1 predict pause | main track `trace.json` |
| 6 | **Recognise it** | 25–35 s | 3–4 problem cards sorted into "reach for it" and "not this" piles | `recognise.useWhen/notWhen/quiz` |
| 7 | **Traps** | 15–25 s | 1–2 common mistakes shown failing (error role), then fixed (found role) | research + lesson notes |
| 8 | **Cost** | 10–15 s | time and space, shown as growth (n doubles → work doubles) | `template.time/space` |
| 9 | **Recap + your turn** | 15–20 s | three lines, one self-test question, end card | — |
- Other tracks of the lesson get one sentence each ("The variable-size window is in its own short") rather than a full run.

## Narration voice
- **Like the site:** friendly, precise, short. Second person. One idea per sentence. Use the UI's words: *window*, *pointer*,
  *bucket*, *node*, *rule*. Name concrete values ("2 plus 1 plus 5 is 8"), never "step 4".
- Expand each frame's `say` into speech; don't read it word for word. The film narration is richer, but it must agree with the Stage text.
- Write for the ear. Spell out symbols: "nums of right", "k equals 3", "big O of n". Spell out risky numbers so
  the TTS can't misread them, and diff every transcript.
- Pace: 150–165 wpm. Leave 0.4–0.8 s of air after a key result.
- **One narrator for the whole site.** The pilot picks the voice (Charon is the default candidate; compare 2–3 Gemini voices on the
  pilot short and let the user choose). Once chosen, it never changes.
- Honest hedges: "usually", "on average", "in the worst case". No invented statistics, and no "most popular interview question" unless sourced.

## The learner character (optional, lesson films only)
The site has no mascot, so keep it rare. A learner may appear in **at most 2 beats per lesson film**: the mental-model question
and the trap ("Wait, why not just check every window?"). It is never in shorts and never explains definitions.
- Drawn in the site's line style: 3 px `--ink` strokes, flat `--paper-raised` fill, one `--coral` accent (a scarf or pencil), and
  the same sketch wobble. No gradients. It sits in a lower corner and points at the scene.
- It has its own Gemini voice (Puck by default) and profile in the storyboard's `character` block. Lip sync comes from
  `LV/scripts/mouth_env.py`.
- The rig can start from `LV/templates/character/character.js`, re-skinned to these tokens. Build it once in the kit.

## Truth checklist (every film)
- [ ] Every number, pointer and window on screen matches `trace.json`
- [ ] Every rule name matches `anchors`, and the time/space claims match `template`
- [ ] Each extra fact has a source in `research.md`
- [ ] The transcript diff is clean (no misread numbers, no style notes read aloud)
