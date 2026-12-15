"""Write the Gemini (Task mode) voice prompt for this short, word for word from storyboard.json.
    python3 code/make_prompt.py  ->  films/_review/voice-scripts/FOR-GEMINI/<id>-prompt.md
The rules block is the series' own (taken from an existing lesson prompt up to "RISKY WORDS"); targets come from the
stand-in timings (155 wpm), allowed range 0.92x-1.15x like the lesson films."""
import json, re
from pathlib import Path
F = Path(__file__).resolve().parent.parent
FILMS = F.parents[1]
sb = json.loads((F / "storyboard.json").read_text())
man = json.loads((FILMS / "_shorts" / f"{F.name}.stand-in" / "audio/manifest.json").read_text())
base = (FILMS / "_review/voice-scripts/FOR-GEMINI/tries-prompt.md").read_text()
rules = base[base.index("CAST AND VOICES"):base.index("RISKY WORDS IN THIS FILM")]
tail = base[base.index("PACE AND LENGTH"):base.index("\nOUTPUT\n") + 1]  # stop before the lesson's own OUTPUT block
beats = [b for s in sb["scenes"] for b in s["beats"]]
n = len(beats)
cnt = {k: sum(1 for b in beats if b.get("speaker", "Narrator") == k) for k in ("Narrator", "Tara", "Arjun")}
rules = re.sub(r"\((\d+) clips?\)", "(N)", rules)
for who in ("Narrator", "Tara", "Arjun"):
    rules = rules.replace(f"- {who}: voice", f"- {who}: voice", 1)
lines = rules.split("\n")
for i, l in enumerate(lines):
    for who in cnt:
        if l.startswith(f"- {who}: voice"):
            lines[i] = l.replace("(N)", f"({cnt[who]} clip{'s' if cnt[who] != 1 else ''})")
rules = "\n".join(lines)
where = lambda w: ", ".join(b["id"] for b in beats if re.search(rf"(?<!\w){w}(?!\w)", b["narration"]))
# risky words per short (the three Sliding Window shorts share this script)
RISKY = {
    "sliding-window__max-sum-k": [('nums', 'NUMZ, one syllable, short for numbers'), ('k is three', 'the letter K ("kay"), then "is three"'),
                                  ('Fixed size, k', '"fixed size", short pause, then the letter K ("kay")')],
    "sliding-window__min-len-target": [('shortest', 'SHOR-test, the final T said clearly'), ('squeezes', 'SKWEE-ziz')],
    "sliding-window__longest-unique": [('a, b, c', 'the letter names: "AY, BEE, SEE", each said on its own'),
                                       ('Is a in', 'the letter name "AY" ("is AY in the window"), never the word "uh"'),
                                       ('another a', 'the letter name: "another AY"'), ('the old a', 'the letter name: "the old AY"'),
                                       ('the new a', 'the letter name: "the new AY"'), ('one b', 'the letter name: "one BEE"'),
                                       ("two b's", 'the letter name in the plural: "two BEEZ"'), ('B is new', '"BEE is new"'), ('C is new', '"SEE is new"'),
                                       ('a tie', 'here "a" is the small word "uh": "uh tie"')],
}
risky = RISKY[F.name]
risk = "\n".join(f'- "{w}" ({where(re.escape(w))}): {how}.' for w, how in risky if where(re.escape(w)))
risk += '\n- "O of n" and "O of one" are big-O: the letter O ("oh"), then "of", then "en" or "one"; never "zero of".'
risk += '\n- Every other number word is said clearly and in full. Final S, T and D sounds are said clearly. Every small word is heard, never swallowed.'
clips = []
for b in beats:
    who = b.get("speaker", "Narrator"); v = {"Narrator": "Charon", "Tara": "Leda", "Arjun": "Puck"}[who]
    d = man[b["id"]]["duration_s"]
    clips.append(f'{b["id"]} · {who} (voice {v}) · target {d:.1f} s (allowed {d*0.92:.1f}–{d*1.15:.1f} s) · {len(b["narration"].split())} words\n'
                 f'Delivery: {b.get("delivery", "Natural and clear.")}\nTEXT: {b["narration"]}\n')
title = f'{sb["title"]}'
out = f'''VOICE-OVER TASK: "{title}", an animated algorithm short ({n} audio clips)

GOAL
Produce the finished voice-over for "{title}", an animated short of about two minutes from DSA Karle, a site that teaches data structures and algorithms to complete beginners. The animation is cued on the spoken words and timed to each clip's length, so every clip must say exactly the words given below, in the right voice, at the pace and length given. Deliver one audio file per clip.

{rules}RISKY WORDS IN THIS FILM (say each one exactly like this)
{risk}

{tail.replace("32", str(n))}CLIPS (in film order)
''' + "\n".join(clips) + f'''
OUTPUT
- {n} MP3 files (24 kHz mono), named exactly <clip-id>.mp3: {beats[0]["id"]}.mp3 to {beats[-1]["id"]}.mp3.
- One ZIP named {F.name}_voiceover.zip containing all {n} files with those same names, and each file attached on its own in the final reply.
- A final table: clip id, speaker, voice, duration in seconds, inside range (yes/no), transcript matches (yes/no).
- If you cannot produce audio files in this task, say so plainly. Don't substitute anything else and don't pretend a file exists.
- You have everything you need in this brief, so please don't stop to ask questions unless something truly blocks you.

FINAL CHECKLIST (check every item yourself before you finish, and report each)
1. {n} files named exactly as listed: none missing, none extra, none misnamed; the ZIP; and each file attached on its own.
2. Every clip's transcript matches its TEXT exactly, numbers by value: no fillers, no spoken labels or instructions.
3. Every risky word above is said the way it says.
4. Narrator uses Charon, Tara uses Leda, Arjun uses Puck, all in en-IN with the same style lines and accent; Arjun clearly not the narrator.
5. Every duration is inside its allowed range: 150 to 160 words per minute, never above 170.
6. Every file starts and ends cleanly, with about 0.1 seconds of silence and no clipped first word.
7. The final table.
'''
dst = FILMS / "_review/voice-scripts/FOR-GEMINI" / f"{F.name}-prompt.md"
dst.write_text(out)
# the exact-words gate: every TEXT line must equal the storyboard narration
got = re.findall(r"^TEXT: (.*)$", out, re.M)
assert got == [b["narration"] for b in beats], "prompt text differs from the storyboard"
print(f"wrote {dst.relative_to(FILMS.parent)}: {n} clips, words match the storyboard")
