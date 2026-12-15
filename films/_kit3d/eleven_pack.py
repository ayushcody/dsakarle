"""Write the ElevenLabs voice-over pack: one paste-ready script per locked film, for Eleven v4 (or v3) with audio tags.

    python3 films/_kit3d/eleven_pack.py [slug ...]      (default: every film in films/_review/voice-scripts/ready.txt)
    python3 films/_kit3d/check_eleven_pack.py           (always run after: the spoken words must equal the storyboard)

Writes films/_review/voice-scripts/elevenlabs/<slug>.md. README.md in the same folder is written by hand.
Each clip gets its target length (the stand-in rule: 155 wpm plus 0.32 s of edge silence, counted on the words as spoken),
a plain delivery note (the storyboard's own, or OVR below), pronunciation notes, and the text to paste: the storyboard
narration with SAY_AS respellings (from check_eleven_pack.py), small punctuation fixes and a few delivery tags.
Tags come from the delivery note (auto_tag) unless OVR gives them. OVR holds the hand edits per clip:
  tags:  [(anchor, tag), ...]  tag goes before the first occurrence of anchor ("^" = start); [] means no tag
  edits: [(old, new), ...]     punctuation only (the checker fails any word change); each old must occur exactly once
  delivery / say:              replace the delivery note / add a pronunciation note
"""
import re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_eleven_pack import (PACK, SEPARATOR, V3_LIMIT, load_beats, ready_films, say_as, spoken_count, strip_tags, target,  # noqa: E402
                               film_dir, TAGS, REPO, tokens)

TITLES = {}  # filled from the storyboards

# ---------------------------------------------------------------------------------------------------------------- tags
def auto_tag(speaker: str, delivery: str, text: str):
    d = re.split(r"[;.]", delivery.lower())[0]
    has = lambda *ws: any(w in d for w in ws)
    if speaker == "Narrator":
        if re.match(r"(\[[^\]]*\] )?Pause the video", text):
            return "gently"
        if "warm" in d and has("reflective", "wind", "recap", "dusk", "settl", "golden", "send-off", "satisfied"):
            return "warmly"
        for words, tag in ((("hush", "almost a whisper"), "softly"), (("playful",), "playfully"), (("wonder", "awe"), "with wonder"),
                           (("pleased", "satisfied reveal", "bright reveal", "triumph"), "pleased"), (("curious",), "curious"),
                           (("thoughtful", "reflective"), "thoughtful"), (("reassur",), "reassuring"), (("impressed",), "impressed"),
                           (("amused",), "amused"), (("excited",), "excited")):
            if has(*words):
                return tag
        return None
    if speaker == "Tara":
        for words, tag in ((("alarm", "worried", "panic", "uh oh", "dismay"), "worried"), (("surpris", "astonish", "amazed"), "surprised"),
                           (("cheeky", "teasing"), "playfully"), (("proud", "triumph"), "proudly"),
                           (("excited", "thrilled", "delighted", "eager"), "excited"), (("puzzled", "confused", "unsure"), "puzzled"),
                           (("curious", "wondering", "asking"), "curious"), (("thoughtful", "working it out", "thinking"), "thoughtful"),
                           (("playful",), "playfully")):
            if has(*words):
                return tag
        return "curious" if "?" in text else "cheerfully"
    for words, tag in ((("cheeky", "mischiev", "teasing"), "mischievously"), (("playful",), "playfully"),
                       (("confident", "sure"), "confident"), (("excited", "thrilled"), "excited"), (("impressed",), "impressed"),
                       (("surpris",), "surprised"), (("thoughtful", "thinking"), "thoughtful"), (("proud",), "proudly"),
                       (("worried",), "worried")):
        if has(*words):
            return tag
    return "playfully"


def put_tags(text: str, tags) -> str:
    for anchor, tag in sorted(tags, key=lambda at: -1 if at[0] == "^" else text.find(at[0]), reverse=True):
        assert tag in TAGS, f"tag [{tag}] is not in check_eleven_pack.TAGS"
        if anchor == "^":
            text = f"[{tag}] {text}"
        else:
            i = text.find(anchor)
            assert i >= 0, f"anchor {anchor!r} not in {text!r}"
            text = f"{text[:i]}[{tag}] {text[i:]}"
    return text


# ------------------------------------------------------------------------------------------------------- pronunciation
LETTER = {"A": "ay", "B": "bee", "C": "see", "D": "dee", "E": "ee", "F": "ef", "G": "jee", "H": "aitch", "J": "jay", "K": "kay",
          "L": "el", "M": "em", "N": "en", "O": "oh", "P": "pee", "Q": "queue", "R": "ar", "S": "ess", "T": "tee", "U": "you",
          "V": "vee", "W": "double-you", "X": "ex", "Y": "why", "Z": "zed"}
LOWER = {"i": "eye", "j": "jay", "k": "kay", "n": "en", "h": "aitch", "r": "ar", "g": "jee", "m": "em"}
A_BEFORE = {"the", "for", "value", "then", "and", "letter", "walks", "follows", "reuses", "of", "from"}
GLOSS = [  # (regex on the spoken text, note)
    (r"\bO of\b", "“O of …” is big-O: the letter O, said “oh of …” (O of n = “oh of en”). Never “zero of”."),
    (r"\blo\b|\bLo\b|\bhi\b|\bHi\b", "lo = “low”, hi = “high”: two variable names."),
    (r"\bnums\b", "nums = “nums” (rhymes with drums), one word."),
    (r"\bdp\b", "dp = the two letters “dee pee”."),
    (r"\btry\b|\bTry\b", "“try” is the trie: say it exactly like the word try."),
    (r"\bdeck\b", "“deck” is the deque (double-ended queue): say “deck”."),
    (r"\b[Dd]equeue\b", "dequeue = “dee-Q”."),
    (r"\b[Ee]nqueue\b", "enqueue = “en-Q”."),
    (r"\bDijkstra\b", "Dijkstra = “DIKE-struh”."),
    (r"\bKruskal\b", "Kruskal = “KRUS-kul”."),
    (r"\bKahn's\b", "Kahn's = “KAAN's”."),
    (r"\bFibonacci\b", "Fibonacci = “fib-oh-NAA-chee”."),
    (r"\bMemoization\b", "Memoization = “memo-ization”, with no r: not “memorization”."),
    (r"\bAVL\b", "AVL = the letters “ay vee el”."),
    (r"\bBFS\b|\bDFS\b|\bBST\b", "BFS, DFS and BST are said letter by letter."),
    (r"\bLIFO\b", "LIFO = “LIE-foh”, one word."),
    (r"\bLeetCode\b", "LeetCode = “leet code”."),
    (r"\bheap-Q\b", "heap-Q = “heap Q” (Python's heapq)."),
    (r"\bint\b", "int = “int”, as in print; not spelled out."),
    (r"\bin-degree\b", "in-degree = “in degree”."),
    (r"\bnagaram\b", "nagaram = “nuh-GAA-rum”: a made-up word, the letters of anagram shuffled."),
    (r"\bRacecar\b", "Racecar = “race car”, said as one word."),
    (r"\bamortised\b", "amortised = “AM-er-tized”."),
    (r"\bun-choose\b|\bUn-choose\b", "un-choose = “un choose”."),
    (r"\b[Kk]-th\b", "K-th = “kay-th”."),
    (r"\bN-th\b", "N-th = “enth”."),
    (r"\bN-Queens\b", "N-Queens = “en queens”."),
    (r"\bC-A\b", "C-A = the two letters “see, ay”."),
    (r"\bA's\b", "A's = “ays”, more than one letter A."),
    (r"\btwo-D\b", "two-D = “two dee” (2D)."),
    (r"\bIndex Error\b", "Index Error is Python's IndexError, spaced so it's read as two plain words."),
    (r"\bRecursion Error\b", "Recursion Error is Python's RecursionError, spaced so it's read as two plain words."),
    (r"\bString Builder\b", "String Builder is Java's StringBuilder, spaced so it's read as two plain words."),
    (r"\bPriority Queue\b", "Priority Queue is Java's PriorityQueue, spaced so it's read as two plain words."),
    (r"\bcurr\b", "curr = “cur” (short for current), one syllable."),
    (r"\bdot next\b", "“dot next”: read it as written, the code curr.next or node.next."),
    (r"\bC plus plus\b", "C plus plus = the language C++."),
    (r"\bmod\b", "mod = “mod” (remainder)."),
    (r"\bPriya\b", "Priya = “PREE-yaa”."), (r"\bMeera\b", "Meera = “MEE-raa”."), (r"\bDivya\b", "Divya = “DIV-yaa”."),
    (r"\bHari\b", "Hari = “HUH-ree”."),
    (r"\bUh oh\b", "“Uh oh” is scripted: both syllables must be heard."),
    (r"\bOoh\b", "“Ooh” is scripted: it must be heard."),
    (r"\bControl Z\b", "Control Z = “control zed” (Indian English says zed)."),
    (r"\bLog\b|\blog\b", "log = “log”, as in log en."),
]


def letter_note(spoken: str):
    found, a_ctx = [], None
    for m in re.finditer(r"(?<![\w'’-])([A-HJ-Z])(?![\w'’]|-th\b)", spoken):
        ch = m.group(1)
        if ch == "O" and re.match(r"O of\b", spoken[m.start():]):
            continue
        if ch == "A":
            nxt = spoken[m.end():m.end() + 1]
            prev = re.findall(r"[A-Za-z]+", spoken[:m.start()])
            pair = re.match(r"\s+(and|to|or)\s+[A-Z]\b", spoken[m.end():])
            if not (nxt in ",.?!:;…-" or pair or (prev and prev[-1].lower() in A_BEFORE)):
                continue  # the article
            if a_ctx is None:  # a few words around it, within its sentence
                head = re.split(r"[.?!—]\s", spoken[:m.start()])[-1]
                tail = re.split(r"(?<=[^.])[.?!—](\s|$)", spoken[m.start():])[0]
                a_ctx = " ".join(re.findall(r"\S+", head)[-2:] + re.findall(r"\S+", tail)[:3]).strip(" ,;:")
        if ch not in found:
            found.append(ch)
    for m in re.finditer(r"(?<![\w'’-])([ijknhrgm])(?![\w'’]|-th\b)", spoken):
        if m.group(1) not in found and m.group(1).upper() not in found:
            found.append(m.group(1))
    if not found:
        return None
    parts = [f"{c} “{LETTER.get(c) or LOWER[c]}”" + (f" where it names the letter (“{a_ctx}”), never “uh”" if c == "A" else "")
             for c in found]
    return "Letters by name: " + ", ".join(parts) + "."


def say_notes(spoken: str, extra=None):
    notes = [n for pat, n in GLOSS if re.search(pat, spoken)]
    ln = letter_note(spoken)
    if ln:
        notes.append(ln)
    if extra:
        notes.append(extra)
    return notes


# --------------------------------------------------------------------------------------------------------- punctuation
def tune(text: str) -> str:
    text = text.replace("…", "...")
    text = re.sub(r"\s*\.\.\.\s*", "... ", text).replace("... ,", "...,").strip()
    text = re.sub(r"\.\.\. ([,.?!])", r"...\1", text)
    return re.sub(r"\s+", " ", text)


# -------------------------------------------------------------------------------------------------------------- write
def clip_text(slug, b):
    o = OVR.get(slug, {}).get(b["id"], {})
    text = tune(say_as(b["narration"]))
    for old, new in o.get("edits", []):
        assert text.count(old) == 1, f"{slug}/{b['id']}: edit {old!r} occurs {text.count(old)} times in {text!r}"
        text = text.replace(old, new)
    if "tags" in o:
        tags = o["tags"]
    else:
        t = auto_tag(b["speaker"], o.get("delivery") or b["delivery"], text)
        tags = [("^", t)] if t else []
    return put_tags(text, tags)


def fmt_s(x):
    return f"{x:.1f}"


def film_md(slug):
    beats = load_beats(slug)
    import json
    sb = json.loads((film_dir(slug) / "storyboard.json").read_text())
    title = sb.get("title", slug)
    TITLES[slug] = title
    man = json.loads((REPO / f"films/_lessons/{slug}/stand-in/audio/manifest.json").read_text())
    texts = {b["id"]: clip_text(slug, b) for b in beats}
    count = {sp: sum(b["speaker"] == sp for b in beats) for sp in ("Narrator", "Tara", "Arjun")}
    secs = sum(target(b["narration"])[0] for b in beats)
    chars = sum(len(t) for t in texts.values())
    names = [n for n, p in (("Tara", "TAA-raa"), ("Arjun", "UR-jun"), ("Meera", "MEE-raa"), ("Priya", "PREE-yaa"),
                            ("Divya", "DIV-yaa"), ("Hari", "HUH-ree")) if any(re.search(rf"\b{n}\b", b["narration"]) for b in beats)]
    rel = film_dir(slug).relative_to(REPO)
    L = [f"# {title}: ElevenLabs voice-over", "",
         f"Film `{slug}` · **{len(beats)} clips** (Narrator {count['Narrator']}, Tara {count['Tara']}, Arjun {count['Arjun']}) · "
         f"about {secs / 60:.1f} min of speech · {chars:,} characters to generate (tags included).", "",
         f"Words locked to `{rel}/storyboard.json` (checked by `films/_kit3d/check_eleven_pack.py`).", "",
         "**Before you start:** the three voices and every setting exactly as in [README.md](README.md) "
         "(Eleven v4, Language English, no audio effects, MP3 44.1 kHz 192 kbps). "
         f"Save each clip as `films/_review/voice-scripts/inbox/{slug}/<clip-id>.mp3`, for example `{beats[0]['id']}.mp3`.", "",
         "Paste **only** what is inside a grey text box. The words in [square brackets] are delivery tags: "
         "they steer the voice and must never be heard. Headings, targets and notes are for you, not for ElevenLabs.", ""]
    if names:
        L += ["Names: " + ", ".join(f"{n} “{p}”" for n, p in (("Tara", "TAA-raa"), ("Arjun", "UR-jun"), ("Meera", "MEE-raa"),
              ("Priya", "PREE-yaa"), ("Divya", "DIV-yaa"), ("Hari", "HUH-ree")) if n in names) +
              ". If “Tara” comes out as “TAIR-uh”, the take has drifted American: generate it again.", ""]
    L += ["## Clips", ""]
    last_scene = None
    for b in beats:
        o = OVR.get(slug, {}).get(b["id"], {})
        if b["scene_no"] != last_scene:
            L += [f"**Scene {b['scene_no']} · {b['scene']}**", ""]
            last_scene = b["scene_no"]
        t, lo, hi = target(b["narration"])
        n = spoken_count(b["narration"])
        stand = man.get(b["id"], {}).get("duration_s")
        extra = ""
        if stand and abs(stand - t) >= 0.5:
            extra = (f" · the earlier Gemini take was {stand:.1f} s" if not man[b["id"]].get("placeholder")
                     else f" · stand-in was {stand:.1f} s (numbers now counted as spoken)")
        L += [f"### {b['id']} · {b['speaker']}",
              f"**Target {fmt_s(t)} s** ({fmt_s(lo)}–{fmt_s(hi)} s) · {n} words at about 155 wpm{extra}" +
              (f" · {b['gap_before']} s of silence before it in the film (do not add it)" if (b.get("gap_before") or 0) > 0 else ""), ""]
        delivery = o.get("delivery") or b["delivery"] or "Natural and clear."
        L.append(f"- **Delivery:** {delivery}")
        notes = say_notes(strip_tags(texts[b["id"]]), o.get("say"))
        if notes:
            L.append("- **Say:** " + " ".join(notes))
        L += ["", "```text", texts[b["id"]], "```", ""]
    # long passes
    L += ["## Long-pass blocks (optional)", "",
          "Use these only if you generate a speaker's lines in one go (see README, *Long passes*). Each block is the same "
          "text as the clips above, in order, separated by `[long pause]` so there is a clear gap to cut at. Cut the audio "
          "at each gap and name the pieces in the cut order shown. The clip ids are not inside the text on purpose: "
          "a bracketed id would be treated as an audio tag and could be spoken.", ""]
    for sp in ("Narrator", "Tara", "Arjun"):
        mine = [b for b in beats if b["speaker"] == sp]
        if not mine:
            continue
        parts, cur, size = [], [], 0
        for b in mine:
            add = len(texts[b["id"]]) + len(SEPARATOR) + 4
            if cur and size + add > 4500 and b["scene_no"] != cur[-1]["scene_no"]:
                parts.append(cur); cur, size = [], 0
            elif cur and size + add > V3_LIMIT - 200:
                parts.append(cur); cur, size = [], 0
            cur.append(b); size += add
        parts.append(cur)
        for pi, part in enumerate(parts, 1):
            L += [f"### Long pass · {sp} · part {pi} of {len(parts)}", "", "Cut order:"]
            for k, b in enumerate(part, 1):
                words = strip_tags(texts[b["id"]]).split()
                head = " ".join(words[:5]) + (" … " + " ".join(words[-3:]) if len(words) > 8 else " " + " ".join(words[5:]))
                L.append(f"{k}. `{b['id']}` {head.strip()} ({fmt_s(target(b['narration'])[0])} s)")
            body = f"\n\n{SEPARATOR}\n\n".join(texts[b["id"]] for b in part)
            L += ["", "```text", body, "```", ""]
    return "\n".join(L).rstrip() + "\n"


OVR = {}  # filled below

if __name__ == "__main__":
    from eleven_pack_ovr import OVR as _O  # noqa: E402
    OVR.update(_O)
    PACK.mkdir(parents=True, exist_ok=True)
    for slug in sys.argv[1:] or ready_films():
        (PACK / f"{slug}.md").write_text(film_md(slug))
        print("wrote", (PACK / f"{slug}.md").relative_to(REPO))
