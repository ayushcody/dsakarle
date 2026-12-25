"""Check the ElevenLabs voice-over pack against the locked storyboards.

    python3 films/_kit3d/check_eleven_pack.py [slug ...]     (default: every film in films/_review/voice-scripts/ready.txt)

For every clip in films/_review/voice-scripts/elevenlabs/<slug>.md it takes the paste-ready text, strips the [audio tags],
and compares what will be SPOKEN with the beat's narration in the film's storyboard.json. Both sides are normalised the
same way: SAY_AS respellings (curr.next -> curr dot next, trie -> try, ...), digits spelled out the way the pack says them
(7,342 -> seven thousand three hundred and forty-two), lower case, and every space, hyphen and punctuation mark dropped.
So only punctuation, spacing, hyphens, case and the listed respellings may differ; any added, dropped or changed word fails.

It also checks that the pack has exactly one clip per beat, in storyboard order, with the right speaker and target; that the
paste text has only known delivery tags (no sound tags such as [laughs], no clip ids), no digits and no code symbols; and
that every long-pass block is exactly its clips joined by the [long pause] separator, under the v3 limit of 5,000 characters.
Prints one line per film and exits 1 if anything is wrong. Run it after any edit to the pack.
"""
import json, re, sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
VS = REPO / "films/_review/voice-scripts"
PACK = VS / "elevenlabs"
DEFAULT_DIR = {"sliding-window": "films/_lessons/sliding-window/3d-v2"}  # the same rule as voice_scripts.py
WPM, EDGE = 155.0, 0.32          # the stand-in rule (placeholder_voice.py): 155 wpm plus 0.12 s lead and 0.20 s tail
TOL, MIN_HALF = 0.15, 0.5        # target range: +/-15 %, never narrower than +/-0.5 s
V3_LIMIT = 5000                  # Eleven v3 characters per generation (v4 allows 100,000)
SEPARATOR = "[long pause]"       # the only tag allowed between clips in a long-pass block

# Delivery tags the pack may use. Emotion and manner only: none of them makes a sound that a transcript would turn into words.
TAGS = {
    "warmly", "gently", "softly", "reassuring", "thoughtful", "curious", "curiously", "quizzically", "playfully",
    "mischievously", "excited", "surprised", "delighted", "pleased", "impressed", "amused", "proudly", "confident",
    "confidently", "worried", "puzzled", "earnest", "with wonder", "serious", "relieved", "teasing", "cheerfully",
    "eagerly", "hopeful", "determined", "firmly", "matter-of-fact", "encouraging", "inviting", "conspiratorial",
    "triumphant", "dramatic", "dramatically", "awed", "sheepish", "sheepishly", "calm", "measured", "lively", "unimpressed",
}
# Tags that make non-word sounds (laughter, breaths) or change the voice itself. They break word timing or the accent lock.
BANNED = re.compile(r"laugh|giggl|chuckl|sigh|exhal|inhal|gasp|breath|cough|clears? throat|whisper|shout|scream|"
                    r"\bsings?\b|\bsinging\b|accent|voice|pause|sound|music|applause|clap|snort|crying|\bsob", re.I)

SAY_AS = [  # written form in the storyboard -> the words the pack writes and the voice must say
    (r"C\+\+'s", "C plus plus's"),
    (r"\bcurr\.next\b", "curr dot next"),
    (r"\bnode\.next\b", "node dot next"),
    (r"\b2D\b", "two-D"),
    (r"\btrie\b", "try"), (r"\bTrie\b", "Try"),      # the film says "a trie, said like try"
    (r"\bdeque\b", "deck"),                          # double-ended queue, said "deck"
]
ONES = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen "
        "eighteen nineteen").split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def number_words(n: int) -> str:
    """Indian (and British) English, with "and": 7342 -> seven thousand three hundred and forty-two."""
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000:
        return ONES[n // 100] + " hundred" + (" and " + number_words(n % 100) if n % 100 else "")
    for div, name in ((10 ** 9, "billion"), (10 ** 6, "million"), (1000, "thousand")):
        if n >= div:
            hi, lo = divmod(n, div)
            return number_words(hi) + " " + name + ("" if not lo else (" and " if lo < 100 else " ") + number_words(lo))
    raise ValueError(n)


def say_as(text: str) -> str:
    for pat, rep in SAY_AS:
        text = re.sub(pat, rep, text)
    return re.sub(r"\d{1,3}(?:,\d{3})+(?!\d)|\d+", lambda m: number_words(int(m.group().replace(",", ""))), text)


TAG_RE = re.compile(r"\[[^\[\]]*\]")


def strip_tags(text: str) -> str:
    return re.sub(r"\s+", " ", TAG_RE.sub(" ", text)).strip()


def tokens(text: str) -> list:
    """Spoken words, for counting and for readable diffs (hyphens and dots split words, like a transcript would)."""
    return re.findall(r"[a-z0-9]+", say_as(strip_tags(text)).lower().replace("'", ""))


def key(text: str) -> str:
    return "".join(tokens(text))


def spoken_count(narration: str) -> int:
    """Words as the stand-in counted them (whitespace-split), after respelling: '7,342' counts as six words."""
    return len(say_as(narration).split())


def target(narration: str):
    t = EDGE + spoken_count(narration) * 60 / WPM
    half = max(TOL * t, MIN_HALF)
    return round(t, 1), round(t - half, 1), round(t + half, 1)


def film_dir(slug: str) -> Path:
    return REPO / DEFAULT_DIR.get(slug, f"films/_lessons/{slug}/3d")


def ready_films() -> list:
    return (VS / "ready.txt").read_text().split()


def load_beats(slug: str) -> list:
    sb = json.loads((film_dir(slug) / "storyboard.json").read_text())
    chars = sb.get("characters") or {}
    out = []
    for si, s in enumerate(sb["scenes"], 1):
        for b in s["beats"]:
            out.append({"id": b["id"], "speaker": b.get("speaker") if b.get("speaker") in chars else "Narrator",
                        "narration": b["narration"], "delivery": b.get("delivery", ""), "scene": s["title"],
                        "scene_no": si, "gap_before": b.get("gap_before")})
    return out


CLIP_RE = re.compile(r"^### (s\d+[a-z]+) · (Narrator|Tara|Arjun)\s*$", re.M)
LONG_RE = re.compile(r"^### Long pass · (Narrator|Tara|Arjun) · part (\d+) of (\d+)\s*$", re.M)
BLOCK_RE = re.compile(r"```text\n(.*?)\n```", re.S)
TARGET_RE = re.compile(r"\*\*Target ([\d.]+) s\*\* \(([\d.]+)–([\d.]+) s\)")
CUT_RE = re.compile(r"^\d+\. `(s\d+[a-z]+)`", re.M)


def parse_pack(md: str):
    """-> (clips, longs). clips: [{id, speaker, text, target}], longs: [{speaker, part, parts, ids, text}]"""
    heads = sorted([(m.start(), "clip", m) for m in CLIP_RE.finditer(md)] + [(m.start(), "long", m) for m in LONG_RE.finditer(md)],
                   key=lambda x: x[0])
    clips, longs = [], []
    for i, (pos, kind, m) in enumerate(heads):
        end = heads[i + 1][0] if i + 1 < len(heads) else len(md)
        sec = md[pos:end]
        blk = BLOCK_RE.search(sec)
        text = blk.group(1) if blk else None
        if kind == "clip":
            tm = TARGET_RE.search(sec)
            clips.append({"id": m.group(1), "speaker": m.group(2), "text": text,
                          "target": tuple(float(x) for x in tm.groups()) if tm else None, "blocks": len(BLOCK_RE.findall(sec))})
        else:
            longs.append({"speaker": m.group(1), "part": int(m.group(2)), "parts": int(m.group(3)),
                          "ids": CUT_RE.findall(sec[: blk.start()] if blk else sec), "text": text})
    return clips, longs


def lint(text: str, in_long=False) -> list:
    probs = []
    for t in TAG_RE.findall(text):
        name = t[1:-1].strip().lower()
        if t == SEPARATOR and in_long:
            continue
        if re.fullmatch(r"s\d+[a-z]+", name):
            probs.append(f"clip id {t} inside the paste text (it would be read aloud)")
        elif BANNED.search(name):
            probs.append(f"banned tag {t}")
        elif name not in TAGS:
            probs.append(f"unknown tag {t}")
    body = TAG_RE.sub(" ", text)
    if re.search(r"\d", body):
        probs.append("digits left in the text (spell numbers out)")
    if re.search(r"[+=<>/\\_*#%&@(){}|^~`]", body):
        probs.append("symbol in the text: " + "".join(sorted(set(re.findall(r"[+=<>/\\_*#%&@(){}|^~`]", body)))))
    if re.search(r"[A-Za-z]\.[A-Za-z]", body):
        probs.append("dotted name left in the text (write 'dot')")
    if "[" in body or "]" in body:
        probs.append("unbalanced bracket")
    return probs


def word_diff(want: str, got: str) -> str:
    import difflib
    a, b = tokens(want), tokens(got)
    ops = [(o, " ".join(a[i1:i2]), " ".join(b[j1:j2])) for o, i1, i2, j1, j2 in
           difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes() if o != "equal"]
    return "; ".join(f"{o}: '{x}' -> '{y}'" for o, x, y in ops[:6]) or "(differs only in joined spelling)"


def check(slug: str) -> list:
    path = PACK / f"{slug}.md"
    if not path.exists():
        return [f"missing {path.relative_to(REPO)}"]
    beats = load_beats(slug)
    clips, longs = parse_pack(path.read_text())
    errs = []
    if [c["id"] for c in clips] != [b["id"] for b in beats]:
        have, want = [c["id"] for c in clips], [b["id"] for b in beats]
        errs.append(f"clip list differs from the storyboard: missing {sorted(set(want) - set(have))}, "
                    f"extra {sorted(set(have) - set(want))}, or out of order")
    by_id = {c["id"]: c for c in clips}
    for b in beats:
        c = by_id.get(b["id"])
        if not c:
            continue
        tag = f"{b['id']}"
        if c["text"] is None:
            errs.append(f"{tag}: no ```text block"); continue
        if c["blocks"] != 1:
            errs.append(f"{tag}: {c['blocks']} text blocks (want exactly 1)")
        if c["speaker"] != b["speaker"]:
            errs.append(f"{tag}: speaker {c['speaker']}, storyboard says {b['speaker']}")
        if key(c["text"]) != key(b["narration"]):
            errs.append(f"{tag}: WORDS DIFFER: {word_diff(b['narration'], c['text'])}")
        if c["target"] != target(b["narration"]):
            errs.append(f"{tag}: target {c['target']} should be {target(b['narration'])}")
        errs += [f"{tag}: {p}" for p in lint(c["text"])]
    for sp in ("Narrator", "Tara", "Arjun"):
        want = [b["id"] for b in beats if b["speaker"] == sp]
        parts = sorted((l for l in longs if l["speaker"] == sp), key=lambda l: l["part"])
        got = [i for l in parts for i in l["ids"]]
        if got != want:
            errs.append(f"long pass {sp}: cut order {got[:4]}... does not list the {len(want)} {sp} clips in order")
        if parts and [l["part"] for l in parts] != list(range(1, len(parts) + 1)) or any(l["parts"] != len(parts) for l in parts):
            errs.append(f"long pass {sp}: part numbers are wrong")
        for l in parts:
            name = f"long pass {sp} part {l['part']}"
            if l["text"] is None:
                errs.append(f"{name}: no ```text block"); continue
            if len(l["text"]) > V3_LIMIT:
                errs.append(f"{name}: {len(l['text'])} characters, over the v3 limit of {V3_LIMIT}")
            segs = [s.strip() for s in l["text"].split(SEPARATOR)]
            exp = [by_id[i]["text"].strip() for i in l["ids"] if i in by_id and by_id[i]["text"]]
            if segs != exp:
                errs.append(f"{name}: text is not exactly its clips joined by {SEPARATOR}")
            errs += [f"{name}: {p}" for p in lint(l["text"], in_long=True)]
    return errs


def main(argv):
    films = argv or ready_films()
    bad, n_clips = 0, 0
    for slug in films:
        errs = check(slug)
        n = len(load_beats(slug))
        n_clips += n
        mism = sum("WORDS DIFFER" in e for e in errs)
        print(f"{'OK  ' if not errs else 'FAIL'} {slug:24s} {n:3d} clips, {mism} word mismatches, {len(errs)} problems")
        for e in errs[:40]:
            print("     ", e)
        bad += len(errs)
    print(f"\n{len(films)} films, {n_clips} clips: {bad} problems" + (" (0 mismatches)" if not bad else ""))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
