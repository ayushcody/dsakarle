"""Import recorded voice-over clips into a film after every gate passes: ElevenLabs MP3s (also WAV / M4A).

    python3 films/_kit3d/import_voice.py <film_3d_dir> [<inbox_dir>] [--only s01a s02b ...] [--dry-run] [--keep]
                                          [--accept s03c ...] [--no-repair] [--source elevenlabs|gemini] [--no-series]
    python3 films/_kit3d/import_voice.py <film_3d_dir> --audit [--only ...]   (check the clips already in audio/)

<inbox_dir> defaults to films/_review/voice-scripts/inbox/<slug>/: one file per beat, named <beat>.<ext> (s01a.mp3).
Every clip goes through, in order (the clip rules in ~/.claude/CLAUDE.md, using gemini_tts.py's own functions):
  1 decode   ffmpeg to mono PCM (a WAV keeps only its data chunk). MP3 encoder delay/padding: ffmpeg applies the LAME
             header; without one, the ~25 ms delay is digital silence that the trim removes.
  2 repair   an isolated click/burst before the first or after the last word is silenced; a source that starts or ends
             mid-sound is faded. Every repair is printed. --no-repair turns this off (the clip then fails instead).
  3 clean    DC removed, edges trimmed to 0.12 s lead / 0.20 s tail (digital silence added if speech is too close),
             10 ms fade-in / 30 ms fade-out, two-pass linear loudnorm to -16 LUFS / -1.5 dBTP.
  4 EDGES    first/last 30 ms < -50 dB, first/last sample ~0, no click or burst before the first or after the last
             word, no click in the silent pads, no hard edge next to digital silence. Never --accept-able.
  5 TEXT     local transcript (Parakeet, as words.py) diffed with the storyboard: added or dropped words, tags or
             directions read aloud ("[curious]"), fillers and misread numbers are FIX; sound-alikes are LISTEN.
  6 VOICE    speaker embedding vs the same speaker in this film and in the other films (same source): accent or
             voice drift, a speaker splitting into two voices, or a line in the wrong character's voice is FIX.
  7 PACE     length vs the stand-in and the film's new length; over 175 wpm prints the slow_clip.py command.
  8 CUES     the cue phrases build.mjs looks for in this beat are in the transcript (else a CUE WARNING at build).
  FILM       one source per film: ElevenLabs and Gemini / AI Studio clips never mix (the old ones get re-recorded).
RESULT: PASS, LISTEN (imported; listen to the note) or FIX (not imported, left in the inbox). After listening,
--accept <beat> imports a TEXT or VOICE FIX anyway (recorded in the manifest); an EDGES failure is never imported.
Imported clips go to audio/<beat>.wav with their manifest entry, and build/words/<beat>.json (word timings, so words.py
isn't needed unless a clip is slowed). Sources move to <inbox>/done/ unless --keep. --dry-run checks everything and
writes nothing into the film. Exit code 1 if any clip is FIX or the film mixes sources.
"""
import argparse, hashlib, json, re, shutil, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import voice_check as V  # noqa: E402

ap = argparse.ArgumentParser(description="Gate and import voice-over clips (see the module docstring).")
ap.add_argument("film"); ap.add_argument("inbox", nargs="?")
ap.add_argument("--only", nargs="+", metavar="BEAT"); ap.add_argument("--accept", nargs="+", default=[], metavar="BEAT")
ap.add_argument("--keep", action="store_true", help="leave the sources in the inbox")
ap.add_argument("--dry-run", action="store_true", help="check everything, write nothing into the film")
ap.add_argument("--audit", action="store_true", help="check the clips already in <film>/audio/ (writes nothing)")
ap.add_argument("--no-repair", action="store_true", help="don't silence edge clicks/bursts; fail the clip instead")
ap.add_argument("--source", choices=["elevenlabs", "gemini"], help="override the detected source of every inbox clip")
ap.add_argument("--no-series", action="store_true", help="don't compare voices with the other films")
a = ap.parse_args()

FILM = Path(a.film).resolve()
slug = FILM.parent.name
REPO = Path(__file__).resolve().parents[2]
INBOX = Path(a.inbox).resolve() if a.inbox else REPO / "films/_review/voice-scripts/inbox" / slug
WRITE = not (a.dry_run or a.audit)
EXT = (".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".webm")
HEAD, PAD, EXTRA = 1.0, 0.6, 1.4  # build.mjs: scene head, gap between beats, default scene tail

sb = json.loads((FILM / "storyboard.json").read_text())
order = [b["id"] for s in sb["scenes"] for b in s["beats"]]
beats = {b["id"]: b for s in sb["scenes"] for b in s["beats"]}
scene_of = {b["id"]: s["id"] for s in sb["scenes"] for b in s["beats"]}
chars = sb.get("characters") or {}
man_path = FILM / "audio" / "manifest.json"
man = json.loads(man_path.read_text()) if man_path.exists() else {}
si_path = FILM.parent / "stand-in" / "audio" / "manifest.json"
standin = json.loads(si_path.read_text()) if si_path.exists() else {}
cues = {}
for s in sb["scenes"]:
    f = FILM / "scenes" / f"{s['id']}.cues.json"
    cues[s["id"]] = json.loads(f.read_text()) if f.exists() else {}
speaker = lambda bid: beats[bid].get("speaker") if beats[bid].get("speaker") in chars else "narrator"


def script_tags():
    """[tags] written into this film's voice script, per beat (heard but not in the storyboard = read aloud)."""
    md, out, cur = REPO / "films/_review/voice-scripts" / f"{slug}.md", {}, None
    if md.exists():
        for line in md.read_text().splitlines():
            m = re.match(r"#+\s+(s\d+[a-z]+)\b", line)
            if m:
                cur = m.group(1); continue
            if cur:
                out.setdefault(cur, set()).update(re.findall(r"\[[^\]\n]{1,30}\]", line))
    return out


def valid_real(bid):
    """A clip already in the film that still matches the storyboard text."""
    e = man.get(bid)
    return bool(e) and not e.get("placeholder") and e.get("text") == beats[bid]["narration"] and (FILM / "audio" / f"{bid}.wav").exists()


def standin_len(bid):
    e = standin.get(bid)
    if e and e.get("placeholder"):
        return e["duration_s"]
    return round(V.LEAD + len(beats[bid]["narration"].split()) / 155 * 60 + V.TAIL, 3)  # placeholder_voice.py's size


def film_len(dur):
    total = 0.0
    for s in sb["scenes"]:
        t = HEAD + sum(b.get("gap_before", 0) + dur[b["id"]] + PAD for b in s["beats"]) - PAD
        total += t + cues[s["id"]].get("_extra", EXTRA)
    return total


mmss = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"

# ------------------------------------------------------------------------------------------------ what to check
todo = {}  # bid -> source path
if a.audit:
    for bid in order:
        if man.get(bid) and not man[bid].get("placeholder") and (FILM / "audio" / f"{bid}.wav").exists():
            todo[bid] = FILM / "audio" / f"{bid}.wav"
else:
    if not INBOX.is_dir():
        sys.exit(f"no inbox at {INBOX}")
    for f in sorted(INBOX.iterdir(), key=lambda p: p.stat().st_mtime):
        if not f.is_file() or f.suffix.lower() not in EXT:
            continue
        m = re.match(r"(s\d+[a-z]+)", f.stem.lower())
        bid = f.stem if f.stem in beats else (m.group(1) if m and m.group(1) in beats else None)
        if bid is None:
            print(f"SKIP {f.name}: no beat with that name in the storyboard"); continue
        if bid in todo:
            print(f"NOTE {bid}: several files, using the newest ({f.name})")
        todo[bid] = f
if a.only:
    todo = {b: p for b, p in todo.items() if b in a.only}
if not todo:
    sys.exit(f"nothing to check ({'no clips in ' + str(FILM / 'audio') if a.audit else 'no clips in ' + str(INBOX)})")
todo = dict(sorted(todo.items(), key=lambda kv: order.index(kv[0])))
TMP = Path(tempfile.mkdtemp(prefix="import_voice_"))
tags = script_tags()


def prepare(bid, src):
    r = {"bid": bid, "src": src, "notes": [], "repairs": [], "edges": [], "words": []}
    try:
        if a.audit:
            e = man[bid]
            r["family"], r["why"], r["fmt"] = V.manifest_family(e), "manifest", "wav (in the film)"
            r["wav"] = src
            if e.get("text") != beats[bid]["narration"]:
                r["stale"] = True  # recorded for older text: the storyboard changed since
        else:
            info = V.probe(src)
            r["family"], r["why"], r["fmt"] = V.source_of(src, info, a.source)
            x, sr, notes = V.decode_file(src, info)
            r["notes"] += notes
            if V.clipped_runs(x):
                r["notes"].append(f"the take is clipped in {V.clipped_runs(x)} places (distortion stays after loudnorm)")
            if not a.no_repair:
                x, r["repairs"] = V.repair(x, sr)
            r["wav"] = TMP / f"{bid}.wav"
            V.process(x, sr, r["wav"])
        r["dur"] = V.G.duration(r["wav"])
        r["edges"] = V.edge_problems(r["wav"])
        lead, tail = V.pads(r["wav"])
        if not (0.06 <= lead <= 0.20 and 0.12 <= tail <= 0.32):
            r["notes"].append(f"pads {lead:.2f} s / {tail:.2f} s (rule: 0.12 / 0.20)")
        r["words"] = V.transcribe_words(r["wav"])
    except Exception as e:  # noqa: BLE001  (reported as a FIX, never skipped silently)
        r["error"] = f"{type(e).__name__}: {e}"
    return r


print(f"{'Auditing' if a.audit else 'Checking'} {len(todo)} clip(s) for {slug} ({FILM.relative_to(REPO) if FILM.is_relative_to(REPO) else FILM})"
      f"{'' if WRITE else ' — nothing will be written'}\n")
with ThreadPoolExecutor(max_workers=3) as pool:
    res = {r["bid"]: r for r in pool.map(lambda kv: prepare(*kv), todo.items())}

# ------------------------------------------------------------------------------------------------ text, pace, cues
for bid, r in res.items():
    if "error" in r:
        continue
    b = beats[bid]
    r["heard"] = " ".join(w["text"] for w in r["words"])
    r["text"], r["text_issues"] = V.text_check(b["narration"], r["heard"], tags.get(bid, ()), b.get("delivery", ""))
    if r["text"] == "FIX":  # second opinion: the transcriber can drop a lone first word ("Seven.") when speech starts at once
        for tempo in (1.0, 0.85):
            words2 = V.transcribe_words(r["wav"], lead=0.6, tempo=tempo)
            heard2 = " ".join(w["text"] for w in words2)
            text2, issues2 = V.text_check(b["narration"], heard2, tags.get(bid, ()), b.get("delivery", ""))
            if text2 != "FIX":
                r.update(words=V.retime(words2, r["words"], r["wav"]), heard=heard2, text=text2, text_issues=issues2)
                r["notes"].append(f"first transcript was wrong; passed on another one with lead-in silence, tempo {tempo}")
                break
        else:  # third opinion: Gemini, which is not shown the script; its words must pass the same check
            memo = REPO / "films/_review/voice-scripts/gemini-heard"; memo.mkdir(exist_ok=True)     # the render's import repeats this check:
            memo = memo / f"{hashlib.sha1(Path(r['wav']).read_bytes()).hexdigest()}.txt"            # same audio, same accepted transcript
            check3 = lambda h: V.text_check(b["narration"], h, tags.get(bid, ()), b.get("delivery", ""))   # noqa: E731
            if memo.exists():
                good = [memo.read_text()]
            else:                       # five listens, at least four must be right: one lucky listen proves nothing
                with ThreadPoolExecutor(5) as ears:
                    good = [h for h in ears.map(lambda _: V.gemini_heard(r["wav"]), range(5)) if h and check3(h)[0] != "FIX"]
                good = good if len(good) >= 4 else []
            heard3 = good[0] if good else ""
            text3, issues3 = check3(heard3) if good else ("FIX", [])
            if text3 != "FIX":
                w3 = [{"text": t, "start": 0.0, "end": 0.0, "id": f"w{i}"} for i, t in enumerate(heard3.split())]
                r.update(words=V.retime(w3, r["words"], r["wav"]), heard=heard3, text=text3, text_issues=issues3)
                memo.write_text(heard3)
                r["notes"].append("the local transcriber misheard it; passed on Gemini's transcript, at least 4 of 5 listens (script not shown)")
    r["wpm"] = round(len(b["narration"].split()) / r["dur"] * 60)
    r["cues"] = V.cue_misses(cues[scene_of[bid]], bid, r["words"])

# ------------------------------------------------------------------------------------------------ voices
voices = V.Voices()
voice_res, film_notes = {}, []
if not voices.ok:
    film_notes.append(f"VOICE CHECK SKIPPED: {voices.why}. Consistency is NOT verified; listen to every clip.")
else:
    clips = []
    for bid, r in res.items():
        if "error" not in r:
            e, h = voices.of_file(r["wav"])
            clips.append({"bid": bid, "speaker": speaker(bid), "family": r["family"], "dur": r["dur"], "emb": e, "halves": h, "test": True})
    for bid in order:  # the film's other clips are context (not when this run replaces them)
        if bid not in res and valid_real(bid):
            e, h = voices.of_file(FILM / "audio" / f"{bid}.wav")
            clips.append({"bid": bid, "speaker": speaker(bid), "family": V.manifest_family(man[bid]), "dur": man[bid]["duration_s"], "emb": e, "halves": h})
    series = {}
    if not a.no_series:
        acc = {}
        for mp in sorted(REPO.glob("films/_lessons/*/*/audio/manifest.json")):
            if mp.parents[2].name == slug or mp.parents[1].name == "stand-in":
                continue
            try:
                m2 = json.loads(mp.read_text())
            except ValueError:
                continue
            for bid, e in m2.items():
                wav = mp.parent / f"{bid}.wav"
                if isinstance(e, dict) and not e.get("placeholder") and wav.exists():
                    acc.setdefault((e.get("speaker", "narrator"), V.manifest_family(e)), []).append((mp.parents[2].name, voices.of_file(wav)[0]))
        for k, v in acc.items():
            nf = len({f for f, _ in v})
            if len(v) >= 6 and nf >= 2:
                series[k] = (V._median([e for _, e in v]), len(v), nf)
    voice_res, film_notes = V.judge_voices(clips, series)
    voices.save()

# ------------------------------------------------------------------------------------------------ verdicts
RANK = {"PASS": 0, "LISTEN": 1, "FIX": 2}
for bid, r in res.items():
    reasons = []
    if "error" in r:
        r["verdict"], r["accepted"] = "FIX", []
        continue
    v = r["text"]
    vv = voice_res.get(bid, ("PASS", None, []))
    r["voice"], r["sim"], r["voice_notes"] = vv
    v = max(v, vv[0], key=RANK.get)
    found, total, miss = r["cues"]
    if miss or r["wpm"] < V.MIN_WPM:
        v = max(v, "LISTEN", key=RANK.get)
    if r["edges"] or r.get("stale"):
        v = "FIX"
    r["accepted"] = []
    if v == "FIX" and bid in a.accept and not r["edges"]:
        r["accepted"] = [m for s_, m in r["text_issues"] if s_ == "FIX"] + (r["voice_notes"] if r["voice"] == "FIX" else [])
        v = "ACCEPTED"
    r["verdict"] = v

# ------------------------------------------------------------------------------------------------ report
W = {"PASS": "PASS", "LISTEN": "LISTEN", "FIX": "FIX", "ACCEPTED": "ACCEPT"}
print(f"{'CLIP':6} {'WHO':9} {'SOURCE':11} {'LENGTH s (stand-in -> clip)':28} {'WPM':>4}  {'EDGES':9} {'TEXT':7} {'VOICE':6} {'CUES':5} RESULT")
for bid, r in res.items():
    if "error" in r:
        print(f"{bid:6} {speaker(bid)[:9]:9} {'?':11} {'':28} {'':>4}  {'ERROR':9} {'':7} {'':6} {'':5} FIX")
        continue
    st = standin_len(bid)
    ln = f"{st:5.2f} -> {r['dur']:5.2f} ({r['dur'] - st:+.2f})"
    edges = "FAIL" if r["edges"] else "repaired" if r["repairs"] else "ok"
    sim = f"{r['sim']:.2f}" if r.get("sim") is not None else ("n/a" if voices.ok else "skip")
    vmark = "" if r.get("voice", "PASS") == "PASS" else "!"
    f_, t_, _m = r["cues"]
    print(f"{bid:6} {speaker(bid)[:9]:9} {r['family'][:11]:11} {ln:28} {r['wpm']:>4}  {edges:9} {r['text']:7} {sim + vmark:6} "
          f"{(f'{f_}/{t_}' if t_ else '-'):5} {W[r['verdict']]}")

print()
for bid, r in res.items():
    lines = []
    if "error" in r:
        lines.append(f"   error  {r['error']}")
    else:
        if r.get("stale"):
            lines.append("   text   FIX recorded for older text: the storyboard line changed since (re-record it)")
        lines += [f"   edges  FAIL {p}" for p in r["edges"]]
        lines += [f"   edges  repaired: {p}" for p in r["repairs"]]
        lines += [f"   text   {s_} {m}" for s_, m in r["text_issues"]]
        if r["text_issues"]:
            lines.append(f"   heard  \"{r['heard']}\"")
        lines += [f"   voice  {r['voice']} {n}" for n in r.get("voice_notes", [])]
        if r["wpm"] > V.MAX_WPM:
            tempo = round(max(0.80, min(0.95, V.SLOW_TO / r["wpm"])), 2)
            lines.append(f"   pace   {r['wpm']} wpm: after import, python3 ~/.claude/skills/learn-video/scripts/slow_clip.py "
                         f"{FILM.relative_to(REPO) if FILM.is_relative_to(REPO) else FILM} {bid} {tempo}  (then words.py)")
        elif r["wpm"] < V.MIN_WPM:
            lines.append(f"   pace   {r['wpm']} wpm: slow read, check for long pauses")
        if r["cues"][2]:
            lines.append(f"   cues   build.mjs won't find the phrase for: {', '.join(r['cues'][2])} (re-record, or add an alternative in {scene_of[bid]}.cues.json)")
        lines += [f"   note   {n}" for n in r["notes"]]
        if r["accepted"]:
            lines.append(f"   ACCEPTED with --accept: {'; '.join(r['accepted'])}")
    if lines:
        tail = {"FIX": "  (not imported, left in the inbox)" if not a.audit else "", "ACCEPTED": "  (imported anyway)"}.get(r["verdict"], "")
        print(f"{bid}  {W[r['verdict']]}{tail}  [{r.get('fmt', '?')}: {r.get('why', '')}]")
        print("\n".join(lines))

# film level ----------------------------------------------------------------------------------------------------
ok = {b for b, r in res.items() if r["verdict"] in ("PASS", "LISTEN", "ACCEPTED")}
fam = {}
for bid in order:
    if bid in ok:
        fam[bid] = res[bid]["family"]
    elif bid not in res and valid_real(bid):
        fam[bid] = V.manifest_family(man[bid])
    elif a.audit and bid in res:
        fam[bid] = res[bid].get("family", "?")
families = sorted(set(fam.values()))
print("\nFILM")
if len(families) > 1:
    target = res[next(iter(ok))]["family"] if ok and not a.audit else max(families, key=lambda f: list(fam.values()).count(f))
    old = [b for b, f in fam.items() if f != target]
    print(f"   sources  MIXED: {', '.join(f'{f} {list(fam.values()).count(f)}' for f in families)}. One film, one source: "
          f"re-record in {target} and import: {' '.join(old)}")
else:
    print(f"   sources  {families[0] if families else 'none'} only")
for n in film_notes:
    print(f"   voices   {n}")
dur_before = {b: standin_len(b) if not valid_real(b) else man[b]["duration_s"] for b in order}
dur_after = dict(dur_before)
for b in ok:
    dur_after[b] = res[b]["dur"]
if not a.audit:
    print(f"   length   {mmss(film_len(dur_before))} now -> {mmss(film_len(dur_after))} with these clips "
          f"({film_len(dur_after) - film_len(dur_before):+.1f} s; cues re-time from the word timings at build)")
else:
    allstand = {b: standin_len(b) for b in order}
    print(f"   length   {mmss(film_len(allstand))} all stand-ins -> {mmss(film_len(dur_before))} with the clips in audio/")
have = {b for b in order if valid_real(b)} | (ok if WRITE else set())
missing = [b for b in order if b not in have and not (a.dry_run and b in ok)]
print(f"   beats    {len(order) - len(missing)}/{len(order)} {'would have' if a.dry_run else 'have'} audio. Missing: {' '.join(missing) or 'none'}")

# ------------------------------------------------------------------------------------------------ write
if WRITE and ok:
    (FILM / "audio").mkdir(exist_ok=True)
    (FILM / "build" / "words").mkdir(parents=True, exist_ok=True)
    for bid in [b for b in order if b in ok]:
        r, b = res[bid], beats[bid]
        shutil.copy(r["wav"], FILM / "audio" / f"{bid}.wav")
        (FILM / "build" / "words" / f"{bid}.json").write_text(json.dumps(r["words"], indent=2))
        spk = speaker(bid)
        heard_n, text_n = V.canon(r["heard"]), V.canon(b["narration"])
        man[bid] = {"file": f"audio/{bid}.wav",
                    "voice": "ElevenLabs" if r["family"] == "elevenlabs" else chars.get(spk, {}).get("voice", sb.get("voice", "Charon")),
                    "speaker": spk, "text": b["narration"], "duration_s": round(r["dur"], 3), "scene_len_s": round(r["dur"] + 0.5, 3),
                    "wpm": r["wpm"], "transcript": r["heard"], "word_count_ratio": round(len(heard_n) / max(1, len(text_n)), 2),
                    "source": r["family"], "source_file": r["src"].name, "source_format": r["fmt"],
                    "checks": {"text": r["text"], "voice_sim": None if r.get("sim") is None else round(r["sim"], 3),
                               "voice": r.get("voice", "n/a"), "repairs": r["repairs"], "accepted": r["accepted"]}}
        if not a.keep:
            (INBOX / "done").mkdir(exist_ok=True)
            shutil.move(str(r["src"]), INBOX / "done" / r["src"].name)
    man_path.write_text(json.dumps(man, indent=2, ensure_ascii=False))
    print(f"\nWROTE {len(ok)} clip(s) to {FILM / 'audio'} (+ manifest, build/words){'' if a.keep else '; sources moved to ' + str(INBOX / 'done')}")
rejected = [b for b, r in res.items() if r["verdict"] == "FIX"]
if rejected:
    print(f"{'FIX' if a.audit else 'NOT IMPORTED'}: {' '.join(rejected)}")
shutil.rmtree(TMP, ignore_errors=True)
sys.exit(1 if rejected or len(families) > 1 else 0)
