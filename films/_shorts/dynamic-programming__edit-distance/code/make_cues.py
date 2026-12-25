"""Write scenes/<sid>.cues.json from the storyboard, so every cue sits on a spoken word.
    python3 code/make_cues.py
SPEC: per scene, named cues [beat, phrase, occurrence?, offset?] as build.mjs reads them, plus "_spread":
[beat, first frame, last frame, start phrase, end phrase], which puts cues f<first>..f<last> on words spread evenly from the
start phrase to the end phrase (each cue is the 3 words from that point, with its occurrence counted), so a fast-forward
follows the real voice word by word."""
import json, re
from pathlib import Path
F = Path(__file__).resolve().parent.parent
sb = json.loads((F / "storyboard.json").read_text())
beats = {b["id"]: b for s in sb["scenes"] for b in s["beats"]}
UNITS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
NUM = {w: str(i) for i, w in enumerate(UNITS)}
tok = lambda w: NUM.get(re.sub(r"[^a-z0-9]+", "", w.lower()), re.sub(r"[^a-z0-9]+", "", w.lower()))
def words(bid):
    return [w for w in re.split(r"[\s-]+", beats[bid]["narration"]) if tok(w)]
def index_of(bid, phrase, occ=1):
    ws, want = [tok(w) for w in words(bid)], [tok(w) for w in re.split(r"[\s-]+", phrase) if tok(w)]
    seen = 0
    for i in range(len(ws) - len(want) + 1):
        if ws[i:i + len(want)] == want:
            seen += 1
            if seen == occ: return i
    raise SystemExit(f"{bid}: phrase {phrase!r}#{occ} not in the narration")
def at_word(bid, i, n=3):
    ws = words(bid); ph = ws[i:i + n]; want = [tok(w) for w in ph]
    toks = [tok(w) for w in ws]
    occ = sum(1 for k in range(0, i + 1) if toks[k:k + len(want)] == want)
    return [bid, " ".join(re.sub(r"[^\w']+", "", w) for w in ph), occ] if occ > 1 else [bid, " ".join(re.sub(r"[^\w']+", "", w) for w in ph)]
SPEC = json.loads((F / "code/cues_spec.json").read_text())
for sid, spec in SPEC.items():
    out = {}
    for name, v in spec.items():
        if name == "_spread":
            for bid, fa, fb, p0, p1 in v:
                i0, i1 = index_of(bid, p0), index_of(bid, p1)
                for k in range(fa, fb + 1):
                    wi = round(i0 + (k - fa) * (i1 - i0) / max(1, fb - fa))
                    out[f"f{k}"] = at_word(bid, wi)
        else:
            out[name] = v
    for name, v in out.items():
        if isinstance(v, list): index_of(v[0], v[1], v[2] if len(v) > 2 else 1)  # every phrase must be in the text
    (F / "scenes" / f"{sid}.cues.json").write_text(json.dumps(out, ensure_ascii=False) + "\n")
    print(sid, ", ".join(k for k in out if not k.startswith("_")))
