#!/usr/bin/env python3
"""auto_cues.py <film_dir> < build_output

Fixes CUE WARNINGS the way they were fixed by hand: a warning means the transcriber spelled the cue phrase differently
("seat two" -> "seed two", "five hundred" -> "500"). For each warned cue it finds the closest span of the same length
(+/-1 word) in that beat's transcript (build/words/<beat>.json) and adds that span as an alternative phrase in the
film's scenes/*.cues.json. Only close matches are added (similarity >= 0.62 after folding digits to words), so a cue whose
words were really not spoken stays a warning and the film still stops.
"""
import json, re, sys, glob
from difflib import SequenceMatcher
from pathlib import Path

film = Path(sys.argv[1])
warn = re.findall(r'^(s\d\d[a-z]): cue "(.+?)"#\d+ not in transcript', sys.stdin.read(), re.M)
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = {"2": "twenty", "3": "thirty", "4": "forty", "5": "fifty", "6": "sixty", "7": "seventy", "8": "eighty", "9": "ninety"}


def say(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[str(n)[0]] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + say(n % 100))
    if n < 1_000_000: return say(n // 1000) + " thousand" + ("" if n % 1000 == 0 else " " + say(n % 1000))
    return str(n)


def norm(t):
    t = re.sub(r"(\d),(\d{3})", r"\1\2", t.lower())
    t = re.sub(r"\d+", lambda m: say(m.group(0)), t)
    return " ".join(re.findall(r"[a-z0-9']+", t))


added = 0
for beat, phrase in warn:
    wf = film / "build/words" / f"{beat}.json"
    if not wf.exists():
        continue
    d = json.load(open(wf)); w = d["words"] if isinstance(d, dict) else d
    words = [x.get("text", x.get("word", "")) for x in w]
    n = len(phrase.split()); target = norm(phrase)
    best = (0, None)
    for L in range(1, n + 2):   # 1: a number token can stand for several words
        for i in range(0, len(words) - L + 1):
            span = " ".join(words[i:i + L]).strip(" ,.;:!?")
            r = SequenceMatcher(None, target, norm(span)).ratio()
            if r > best[0] + 1e-9 or (abs(r - best[0]) < 1e-9 and best[1] and len(span) < len(best[1])):
                best = (r, span)
    if best[0] < 0.62:
        print(f"auto_cues: {beat} \"{phrase}\": no close match (best {best[0]:.2f} \"{best[1]}\"), left as a warning")
        continue
    alt = best[1]
    for f in glob.glob(str(film / "scenes/*.cues.json")):
        c = json.load(open(f)); ch = False
        for k, v in c.items():
            if not isinstance(v, list) or len(v) < 2:
                continue
            ph = v[1]; ph = [ph] if isinstance(ph, str) else ph
            if phrase in ph and alt not in ph:
                v[1] = ph + [alt]; ch = True
        if ch:
            json.dump(c, open(f, "w"), indent=2); added += 1
            print(f"auto_cues: {beat} \"{phrase}\" -> also \"{alt}\" ({best[0]:.2f})")
print(f"auto_cues: {added} alternative(s) added")
