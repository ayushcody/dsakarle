"""listen5.py <short>:<beat> ...: Gemini hears a disputed inbox clip five times (script never sent). A line is clear when at least four pass."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import voice_check as V
F = Path(__file__).resolve().parents[1]


def one(a):
    s, b = a.split(":")
    text = next(q["narration"] for c in json.loads((F / f"_shorts/{s}/storyboard.json").read_text())["scenes"] for q in c["beats"] if q["id"] == b)
    hs = [V.gemini_heard(F / f"_review/voice-scripts/inbox-gemini/{s}/{b}.wav") for _ in range(5)]
    ok = [V.text_check(text, h)[0] != "FIX" if h else False for h in hs]
    return f"{a}: {sum(ok)}/5 {'CLEAR' if sum(ok) >= 4 else 'RE-RECORD'}\n   " + "\n   ".join(sorted({h[:170] for h, k in zip(hs, ok) if not k}))


with ThreadPoolExecutor(4) as p:
    print(*p.map(one, sys.argv[1:]), sep="\n")
