"""Make a stand-in copy of a film so it can be built, rendered and reviewed before its voice-over exists.

    python3 films/_kit3d/placeholder_voice.py <film_3d_dir> [--wpm 155]

Writes <film>/../stand-in/ (a copy of the film without out/, keyframes/ or video/), where every beat that has no real clip
(missing, or recorded for older text) gets a silent WAV sized at --wpm plus evenly spread word timings in
build/words/<beat>.json, so cues land roughly where the real words will. Real clips and their word timings are copied as
they are. The manifest marks stand-ins "placeholder": true. Build and render the copy:

    node films/_kit3d/build.mjs films/_lessons/<slug>/stand-in
    (then render from films/_lessons/<slug>/stand-in/video as usual, to ../out/draft.mp4)

Never publish from the stand-in folder. When the real clips arrive (import_voice.py), run words.py on the real film and
rebuild it; the stand-in folder can then be deleted.
"""
import json, re, shutil, sys, wave
from pathlib import Path

FILM = Path(sys.argv[1]).resolve()
WPM = float(sys.argv[sys.argv.index("--wpm") + 1]) if "--wpm" in sys.argv else 155.0
# a lesson film's stand-in is <lesson>/stand-in; a short's (films/_shorts/<id>) is films/_shorts/<id>.stand-in
OUT = FILM.parent / (f"{FILM.name}.stand-in" if FILM.parent.name == "_shorts" else "stand-in")
RATE = 24000
LEAD, TAIL = 0.12, 0.20

KEEP = {"out", "keyframes", "review"}  # renders and boards survive a refresh
if OUT.exists():
    for p in OUT.iterdir():
        if p.name in KEEP:
            continue
        shutil.rmtree(p) if p.is_dir() else p.unlink()
shutil.copytree(FILM, OUT, ignore=shutil.ignore_patterns("out", "keyframes", "review", "video", "*.log", "node_modules"), dirs_exist_ok=True)
(OUT / "audio").mkdir(exist_ok=True)
(OUT / "build" / "words").mkdir(parents=True, exist_ok=True)

sb = json.loads((FILM / "storyboard.json").read_text())
man_path = FILM / "audio" / "manifest.json"
man = json.loads(man_path.read_text()) if man_path.exists() else {}
real = stand = 0
for b in (b for s in sb["scenes"] for b in s["beats"]):
    bid, text = b["id"], b["narration"]
    if (FILM / "audio" / f"{bid}.wav").exists() and man.get(bid, {}).get("text") == text and (FILM / "build/words" / f"{bid}.json").exists():
        real += 1
        continue
    words = text.split()
    # commas and full stops add small pauses, like a real read
    weights = [len(re.sub(r"\W", "", w)) + 3 + (6 if re.search(r"[.!?]$", w) else 3 if re.search(r"[,;:—–]$", w) else 0) for w in words]
    speech = len(words) / WPM * 60
    t, ws = LEAD, []
    for i, (w, k) in enumerate(zip(words, weights)):
        d = speech * k / sum(weights)
        ws.append({"id": f"w{i}", "text": w, "start": round(t, 3), "end": round(t + d * 0.85, 3)})
        t += d
    dur = round(t + TAIL, 3)
    with wave.open(str(OUT / "audio" / f"{bid}.wav"), "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE); f.writeframes(b"\0\0" * int(dur * RATE))
    (OUT / "build/words" / f"{bid}.json").write_text(json.dumps(ws, indent=1))
    man[bid] = {"file": f"audio/{bid}.wav", "voice": "stand-in", "speaker": b.get("speaker", "narrator"), "text": text,
                "duration_s": dur, "scene_len_s": round(dur + 0.5, 3), "wpm": round(WPM), "placeholder": True}
    stand += 1
(OUT / "audio" / "manifest.json").write_text(json.dumps(man, indent=2, ensure_ascii=False))
total = sum(v["scene_len_s"] for v in man.values())
print(f"{OUT}: {real} real clips, {stand} silent stand-ins at {WPM:.0f} wpm, about {total / 60:.1f} min")
