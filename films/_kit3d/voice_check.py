"""Checks for voice-over clips: the library behind import_voice.py (it has no CLI of its own).

The clip rules are the user's (~/.claude/CLAUDE.md) and the audio code reuses the reference implementation,
~/.claude/skills/learn-video/scripts/gemini_tts.py: decode_audio, clean, normalize, check_edges, duration.
This file adds only what the reference can't do on its own:

  decode_file    Any format to mono PCM. A WAV goes through decode_audio (data chunk only: no header click, no C2PA
                 noise); MP3/M4A go through ffmpeg, which applies the MP3's LAME gapless header (encoder delay and
                 padding removed sample-exactly). An MP3 without that header keeps ~25 ms of encoder delay and some
                 padding as digital silence, which clean()'s silence trim removes.
  repair         Before clean(): silences an isolated click or noise burst before the first or after the last sound,
                 and fades a source that starts or ends mid-sound. Without this, clean() trims to the artifact and
                 re-pads around it (it keeps it), and pads digital silence in front of a hard edge it never fades.
  edge_problems  check_edges, plus what it can't see once clean() has re-padded a clip (found 2026-12-09: a 0.6-amplitude
                 start click and a 130 ms tail burst both passed check_edges): an isolated click or burst at either
                 end, a click in the silent pads, a hard onset/offset next to digital silence, noise glued to the
                 first/last word.
  text_check     Exact-text diff against the storyboard. Numbers compare by value (7,342 = seven thousand three
                 hundred and forty-two; 117 vs 170 is a FIX), contractions fold (she is = she's), read-aloud tags and
                 directions ([curious], "warmly") and fillers are FIX, sound-alikes (Tara/Dara, four/for) are LISTEN.
  cue_misses     The scene cue phrases build.mjs will look for in this beat's words, with build.mjs's own matching.
  Voices         Speaker embeddings for the consistency gate: ECAPA-TDNN with the speechbrain spkrec-ecapa-voxceleb
                 weights from the local Hugging Face cache, run in plain torch (offline; nothing to install).
  judge_voices   Flags a clip whose voice doesn't match the same speaker's other clips (accent/voice drift), a speaker
                 that splits into groups, and a clip that sounds like another character.
  source_of      Tells an ElevenLabs MP3 from a Gemini / AI Studio WAV, so a film never mixes the two.
"""
import difflib, hashlib, json, math, os, re, shutil, struct, subprocess, sys, tempfile, wave
from pathlib import Path

import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import resample_poly, welch

REF = Path("~/.claude/skills/learn-video/scripts").expanduser()
sys.path.insert(0, str(REF))
import gemini_tts as G  # noqa: E402  (importing it reads no key; only synthesize/transcribe would)

LEAD, TAIL, FADE_IN, FADE_OUT, SILENCE_DB = G.LEAD_PAD, G.TAIL_PAD, G.FADE_IN, G.FADE_OUT, G.SILENCE_DB
MAX_WPM, SLOW_TO = 175, 160          # above MAX_WPM suggest slow_clip.py at the tempo that lands near SLOW_TO
MIN_WPM = 100                        # below: long pauses or a dragged read, listen
FLAT_BURST, FLAT_GLUED = 0.5, 0.8    # spectral flatness: real speech edges <= 0.63, white noise ~0.96
CLICK_PEAK, BURST_PEAK = -24, -30    # dBFS: a header/metadata click peaks near 0; a natural lip or "t" sound at -35..-28
PAD_JUMP = 0.05                      # sample-to-sample jump (full scale 1.0) that counts as a click in a silent pad


# ----------------------------------------------------------------------------------------------- decoding & source
def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)],
                       capture_output=True, text=True)
    if r.returncode:
        raise ValueError(f"ffprobe can't read it ({r.stderr.strip()[-160:]})")
    j = json.loads(r.stdout)
    st = next((s for s in j.get("streams", []) if s.get("codec_type") == "audio"), None)
    if st is None:
        raise ValueError("no audio stream")
    fm = j.get("format", {})
    return {"codec": st.get("codec_name", "?"), "rate": int(st.get("sample_rate") or 0), "channels": int(st.get("channels") or 0),
            "bit_rate": int(st.get("bit_rate") or fm.get("bit_rate") or 0), "start": float(st.get("start_time") or 0),
            "tags": {**fm.get("tags", {}), **st.get("tags", {})}}


def _riff_chunks(blob):
    ids, pos = [], 12
    while pos + 8 <= len(blob):
        size = struct.unpack("<I", blob[pos + 4:pos + 8])[0]
        ids.append(blob[pos:pos + 4].decode("latin-1").strip().upper())
        pos += 8 + size + (size & 1)
    return ids


def source_of(path, info, override=None):
    """(family, evidence, format): family is 'elevenlabs', 'gemini' (API or AI Studio) or 'unknown'."""
    blob = Path(path).read_bytes()
    wav = blob[:4] == b"RIFF" and blob[8:12] == b"WAVE"
    fmt = f"{info['codec']} {info['rate']} Hz {'mono' if info['channels'] == 1 else str(info['channels']) + ' ch'}" \
          + (f" {round(info['bit_rate'] / 1000)} kb/s" if info["bit_rate"] and not wav else "")
    tags = " ".join(f"{k}={v}" for k, v in info["tags"].items()).lower()
    if override:
        return override, f"--source {override}", fmt
    if b"elevenlabs" in blob.lower() or "elevenlabs" in tags:
        return "elevenlabs", "ElevenLabs tag in the file", fmt
    if wav and "C2PA" in _riff_chunks(blob):
        return "gemini", "WAV with a C2PA chunk (Gemini / AI Studio)", fmt
    if info["codec"] in ("mp3", "aac"):
        return "elevenlabs", f"{info['codec'].upper()} (the ElevenLabs workflow)", fmt
    if wav and info["rate"] == 24000 and info["channels"] == 1:
        return "gemini", "24 kHz mono WAV (Gemini TTS / AI Studio)", fmt
    return "unknown", "matches neither workflow", fmt


def manifest_family(entry):
    """Source family of a clip already in a film, from its manifest entry."""
    s = entry.get("source")
    if entry.get("placeholder"):
        return "stand-in"
    if s in ("elevenlabs", "gemini", "unknown"):
        return s
    return "gemini"  # no source: make_audio.py (Gemini API); "imported": the old AI Studio import


def decode_file(path, info):
    """(samples float32 mono, sample_rate, notes)."""
    blob = Path(path).read_bytes()
    notes = []
    if blob[:4] == b"RIFF" and blob[8:12] == b"WAVE":
        try:
            x, sr = G.decode_audio(blob)
            return x, sr, notes
        except ValueError:
            pass  # 24-bit or float WAV: ffmpeg below
    elif info["codec"] == "mp3":
        notes.append("mp3: LAME header applied by ffmpeg (encoder delay/padding removed)" if info["start"] > 0 else
                     "mp3 without a LAME header: ~25 ms of encoder delay is trimmed as silence")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-map", "0:a:0", "-ac", "1", "-f", "f32le",
                          "-c:a", "pcm_f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").astype(np.float32), info["rate"], notes


def read_wav(path):
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768.0, w.getframerate()


# ----------------------------------------------------------------------------------------------- edges
def _env_db(x, sr, win=0.005):
    return 10 * np.log10(uniform_filter1d(x.astype(np.float64) ** 2, max(1, int(win * sr)), mode="constant") + 1e-24)


def _db(s):
    return float(20 * np.log10(np.sqrt(np.mean(s.astype(np.float64) ** 2)) + 1e-12)) if len(s) else -240.0


def islands(x, sr, bridge=0.05):
    """Sample ranges where the 5 ms envelope is above clean()'s own silence level, gaps under `bridge` s joined."""
    on = np.concatenate([[0], (_env_db(x, sr) > SILENCE_DB).astype(np.int8), [0]])
    idx = np.flatnonzero(np.diff(on))
    out = []
    for a, b in zip(idx[::2], idx[1::2]):
        if out and a - out[-1][1] < bridge * sr:
            out[-1] = (out[-1][0], b)
        else:
            out.append((a, b))
    return out


def flatness(seg, sr):
    """Spectral flatness 100 Hz-11 kHz (Welch): white noise ~0.96, vowels ~0.01, real word edges <= 0.63."""
    seg = np.pad(seg, (0, max(0, 256 - len(seg))))
    f, p = welch(seg, sr, nperseg=min(512, len(seg)))
    p = p[(f >= 100) & (f <= min(11000, 0.45 * sr))] + 1e-30
    return float(np.exp(np.mean(np.log(p))) / np.mean(p))


def edge_artifacts(x, sr):
    """Isolated clicks or noise bursts before the first / after the last sound: [(kind, a, b, where)]."""
    isl = islands(x, sr)

    def kind(i, gap):
        a, b = isl[i]
        if gap < 0.10:
            return None
        peak = 20 * np.log10(np.abs(x[a:b]).max() + 1e-12)
        if b - a <= 0.03 * sr and peak >= CLICK_PEAK:
            return "click"
        if b - a <= 0.40 * sr and peak >= BURST_PEAK and flatness(x[a:b], sr) >= FLAT_BURST:
            return "noise burst"
        return None

    found, i, j = [], 0, len(isl) - 1
    while i < j and (k := kind(i, (isl[i + 1][0] - isl[i][1]) / sr)):
        found.append((k, *isl[i], "before the first word")); i += 1
    while j > i and (k := kind(j, (isl[j][0] - isl[j - 1][1]) / sr)):
        found.append((k, *isl[j], "after the last word")); j -= 1
    return found


def repair(x, sr):
    """Fix what clean() can't (see the module notes). Returns (samples, notes); every change is reported."""
    x = (x - float(np.mean(x))).astype(np.float32)
    notes = []
    for k, a, b, where in edge_artifacts(x, sr):
        p = int(0.005 * sr)
        x[max(0, a - p):b + p] = 0.0
        notes.append(f"removed a {(b - a) / sr * 1000:.0f} ms {k} {where} (at {a / sr:.2f} s)")
    n5, fi, fo = int(0.005 * sr), int(FADE_IN * sr), int(FADE_OUT * sr)
    if _db(x[:n5]) > -50:
        x[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
        notes.append("source starts mid-sound: faded in before padding")
    if _db(x[-n5:]) > -50:
        x[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
        notes.append("source ends mid-sound: faded out before padding")
    return x, notes


def process(x, sr, out_path):
    """The reference chain, step by step (gemini_tts.finish without its raise): clean -> two-pass linear loudnorm."""
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d) / "clean.wav"
        G._write_wav(tmp, G.clean(x, sr), sr)
        G.normalize(tmp, out_path)
    return G.duration(out_path)


def pad_clicks(x, sr):
    """Clicks too short to count as sound (< -45 dB over 5 ms) in the silent lead and tail pads: a sample jump over
    PAD_JUMP. Faint natural tails jump <= 0.03; a header read as audio jumps 0.3-1. (Inside speech a jump test can't
    tell a click from a glottal pulse, so it isn't run there.)"""
    isl, m = islands(x, sr), int(0.025 * sr)  # keep 25 ms off the speech: its own soft onset isn't a click
    a, b = (isl[0][0], isl[-1][1]) if isl else (len(x), len(x))
    out = []
    for lo, hi, where in ((0, a - m, "lead"), (b + m, len(x), "tail")):
        d = np.abs(np.diff(x[lo:hi].astype(np.float64)))
        if len(d) and d.max() > PAD_JUMP:
            out.append(f"click in the silent {where} at {(lo + int(np.argmax(d))) / sr:.2f} s")
    return out


def hard_edges(x, sr):
    """Sound that starts or stops abruptly next to digital silence (padding glued to a mid-waveform edge)."""
    z = np.concatenate([[0], (np.abs(x) < 3e-5).astype(np.int8), [0]])
    idx = np.flatnonzero(np.diff(z))
    out, ms = [], int(0.001 * sr)
    for a, b in zip(idx[::2], idx[1::2]):
        if b - a < 0.005 * sr:
            continue
        if b < len(x) and np.abs(x[b:b + ms]).max(initial=0) > 0.1:
            out.append(f"hard onset after digital silence at {b / sr:.2f} s")
        if a > 0 and np.abs(x[max(0, a - ms):a]).max(initial=0) > 0.1:
            out.append(f"hard stop into digital silence at {a / sr:.2f} s")
    return out


def edge_problems(path):
    """Everything that must be quiet and smooth about a finished clip. Empty list = pass."""
    probs = list(G.check_edges(path))  # first/last 30 ms < -50 dB, first/last sample ~0, tail burst
    x, sr = read_wav(path)
    for k, a, b, where in edge_artifacts(x, sr):
        probs.append(f"{k} {where}: {(b - a) / sr * 1000:.0f} ms at {a / sr:.2f} s")
    probs += pad_clicks(x, sr)
    probs += hard_edges(x, sr)[:2]
    isl = islands(x, sr)
    if isl:
        n = int(0.10 * sr)
        for seg, where in ((x[isl[0][0]:isl[0][0] + n], "start"), (x[isl[-1][1] - n:isl[-1][1]], "end")):
            if len(seg) == n and _db(seg) > -35 and flatness(seg, sr) >= FLAT_GLUED:
                probs.append(f"noise glued to the {where} of the speech")
    return probs


def pads(path):
    """(lead, tail) seconds of quiet around the sound in a finished clip."""
    x, sr = read_wav(path)
    isl = islands(x, sr)
    return (isl[0][0] / sr, (len(x) - isl[-1][1]) / sr) if isl else (0.0, 0.0)


def clipped_runs(x):
    """Runs of 3+ samples at full scale in the source (the take itself is distorted)."""
    c = np.concatenate([[0], (np.abs(x) >= 0.999).astype(np.int8), [0]])
    idx = np.flatnonzero(np.diff(c))
    return int(sum(1 for a, b in zip(idx[::2], idx[1::2]) if b - a >= 3))


# ----------------------------------------------------------------------------------------------- transcription
def transcribe_words(wav_path, lead=0.0, tempo=1.0):
    """Word timings from the local transcriber (the command words.py runs; transcribe_local without the timings lost)."""
    with tempfile.TemporaryDirectory() as d:
        src = Path(d) / "clip.wav"
        if lead:
            x, sr = read_wav(wav_path)
            G._write_wav(src, np.concatenate([np.zeros(int(lead * sr), np.float32), x, np.zeros(int(0.3 * sr), np.float32)]), sr)
        else:
            shutil.copy(wav_path, src)
        if tempo != 1.0:   # a slowed copy, only for listening; the times are scaled back below
            slow = Path(d) / "slow.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", f"atempo={tempo}", str(slow)], check=True)
            src = slow
        r = subprocess.run(["npx", "hyperframes", "transcribe", str(src), "--json", "--language", "en"],
                           cwd=d, capture_output=True, text=True, timeout=600)
        if r.returncode or not (Path(d) / "transcript.json").exists():
            raise RuntimeError(f"transcriber failed: {(r.stderr or r.stdout).strip()[-200:]}")
        words = json.loads((Path(d) / "transcript.json").read_text())
        for w in words if lead or tempo != 1.0 else []:
            w["start"], w["end"] = (round(max(0.0, w[k] * tempo - lead), 3) for k in ("start", "end"))
        return words


def retime(words, first, wav_path):
    """A second listen (lead-in silence, slowed copy) reads the words better but its times can drift by a second or more.
    Take each word's time from the first listen where both heard the same word, spread the others between their neighbours,
    and keep everything inside the speech."""
    lead, tail = pads(wav_path); end = G.duration(wav_path) - tail
    key = lambda w: re.sub(r"[^a-z0-9]", "", w["text"].lower())  # noqa: E731
    out = [dict(w) for w in words]; fixed = {}
    for i, j, n in difflib.SequenceMatcher(None, [key(w) for w in words], [key(w) for w in first], autojunk=False).get_matching_blocks():
        for k in range(n):
            fixed[i + k] = (first[j + k]["start"], first[j + k]["end"])
    i = 0
    while i < len(out):
        if i in fixed:
            out[i]["start"], out[i]["end"] = fixed[i]; i += 1; continue
        j = i
        while j < len(out) and j not in fixed:
            j += 1
        a = fixed[i - 1][1] if i else lead
        z = fixed[j][0] if j < len(out) else end
        z = max(z, a); total = sum(len(key(w)) + 1 for w in out[i:j]); t = a
        for w in out[i:j]:
            d = (z - a) * (len(key(w)) + 1) / total; w["start"], w["end"] = t, t + d; t += d
        i = j
    for w in out:
        w["start"], w["end"] = (round(min(max(w[k], 0.0), end + 0.1), 3) for k in ("start", "end"))
    return out


# ----------------------------------------------------------------------------------------------- exact text
UNIT = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen "
                                   "fourteen fifteen sixteen seventeen eighteen nineteen".split())}
TENS = {w: 10 * (i + 2) for i, w in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split())}
SCALE = {"hundred": 100, "thousand": 1000, "million": 10 ** 6, "billion": 10 ** 9}
ORD = {"first": "one", "second": "two", "third": "three", "fifth": "five", "eighth": "eight", "ninth": "nine", "twelfth": "twelve"}
CONTR = {"i'm": "i am", "it's": "it is", "that's": "that is", "there's": "there is", "here's": "here is", "what's": "what is",
         "where's": "where is", "who's": "who is", "how's": "how is", "he's": "he is", "she's": "she is", "let's": "let us",
         "can't": "can not", "cannot": "can not", "won't": "will not", "shan't": "shall not", "ain't": "is not"}
SUFFIX = (("n't", " not"), ("'re", " are"), ("'ve", " have"), ("'ll", " will"), ("'d", " would"))
SPELL = {"right": "write", "ctrl": "control", "too": "to", "rights": "writes", "hi": "high", "lo": "low", "curr": "cur", "breadth": "breath", "okay": "ok", "feb": "fib", "scene": "seen", "some": "sum", "weights": "waits", "alright": "all right", "oh": "o", "color": "colour", "center": "centre", "meter": "metre"}
FILLERS = {"um", "umm", "uh", "uhm", "er", "erm", "ah", "hmm", "mm", "mhm", "huh"}
FUNCTION = set("a an the and of to in on at is it so but or that this for as by with be are was its then just now well "
               "o ok yes".split())
NUM_SOUNDS = {0: {"o", "zero", "owe"}, 1: {"won"}, 2: {"to", "too"}, 4: {"for", "fore"}, 8: {"ate"}}
LETTERS = {"n": {"en", "and", "end", "in", "an"}, "o": {"owe", "of"}, "i": {"eye", "aye", "i"}, "x": {"ex"}, "y": {"why"},
           "u": {"you"}, "c": {"see", "sea"}, "b": {"be", "bee"}, "t": {"tea", "tee"}, "r": {"are"}, "q": {"queue", "cue"},
           "k": {"kay"}, "j": {"jay"}, "cur": {"ker", "kher", "kur", "car", "kar"}}
# ElevenLabs v3 audio tags and common acting words: heard but not in the script = read aloud
TAGS = set("""laughs laughing laugh chuckles chuckle giggles sighs sigh whispers whispering whisper excited excitedly curious
curiously sarcastic sarcastically happy happily sad sadly angry angrily calm calmly thoughtful thoughtfully warm warmly softly
gently cheerful cheerfully pause pauses breath breathes inhales exhales gasps crying mischievously playfully playful serious
seriously confident confidently surprised amazed impressed encouraging patiently dramatic dramatically emphasis slowly
teasing cheeky proud pleased smiling nervous hesitant hesitates reassuring wonder awe brightly firmly tag""".split())
LEAK = ("teacher from", "audio profile", "director", "words per minute", "accent", "transcript", "style", "this line")


def _tokens(text):
    """[(word, punctuation_follows, surface, position)], lowercased; numerals kept whole (7,342 / 3.5 / 2nd);
    contractions expanded (both parts keep the surface word and its position, so its / it's read as one spelling)."""
    text = re.sub(r"\[[^\]]*\]", " ", text)
    text = re.sub(r"(?<=\d)x(?=\d)", " by ", text)       # "four by four" heard as "4x4"
    text = re.sub(r"\burgent('s)? stall\b", "Arjun's stall", text, flags=re.I)
    text = text.replace("++", " plus plus ").replace("C#", "C sharp")
    text = re.sub(r"(?<=[A-Za-z0-9])\.(?=[A-Za-z])", " dot ", text)  # list.append = "list dot append"
    text = re.sub(r"([a-z])([A-Z])", r"\1 \2", text).replace("’", "'").replace("‘", "'")
    text = re.sub(r"[–—]", " , ", text)
    _scale = {"thousand": 1, "million": 2, "billion": 3}
    def _join(m):  # "two thousand, three hundred" is one number; "500 thousand, 250 thousand" is a list of two
        rest = re.split(r"[,.;:!?]", text[m.end():], 1)[0].lower()
        if any(_scale[w] >= _scale[m.group(1).lower()] for w in re.findall(r"thousand|million|billion", rest)):
            return m.group(0)
        return m.group(1) + " "
    text = re.sub(r"\b(thousand|million|billion),\s+(?=(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|a hundred)\b)",
                  _join, text, flags=re.I)
    text = re.sub(r"\bC plus plus's\b", "C plus plus", text)
    text = re.sub(r"\bC's\b", "C plus plus", text)  # transcribers write C++'s as C's
    text = re.sub(r"\bN ?Q(?=\b|\d|s\b|ed\b|ing\b)", "enqueue ", text)  # transcriber spells en-Q / dee-Q / deck
    text = re.sub(r"\bD ?Q(?=\b|\d|s\b|ed\b|ing\b)", "dequeue ", text)
    text = re.sub(r"\bQ(?=[a-tv-z][a-z]{2,}\b)", "queue ", text)  # "The Qholds" = "the queue holds", run together
    text = re.sub(r"\b[Dd]eck(s?)\b", r"deque\1", text)
    text = re.sub(r"(?<![A-Za-z#+])Q(s?)\b(?!\+)", r"queue\1", text)  # "a Q" = a queue
    text = re.sub(r"\$(\d+)\b", lambda m: m.group(1) + (" dollar" if m.group(1) == "1" else " dollars"), text)  # "$18" = eighteen dollars
    _dw = "zero one two three four five six seven eight nine".split()
    text = re.sub(r"\b(\d)'s\b", lambda m: _dw[int(m.group(1))] + "'s", text)  # transcriber's "0's" = "zero's"
    text = re.sub(r"(?<![\d.,])\b0\d+\b(?![.,]\d)", lambda m: " ".join(_dw[int(c)] for c in m.group(0)), text)  # "0213" = digits read one by one
    out = []
    for m in re.finditer(r"(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(st|nd|rd|th|s)?|([A-Za-z]+(?:'[A-Za-z]+)*'?)|([.,;:!?…])",
                         text):
        if m.group(4):
            if out:
                out[-1] = (out[-1][0], True, out[-1][2], out[-1][3])
            continue
        if m.group(1):
            out.append((m.group(1).replace(",", "") + (m.group(2) or "").lower(), False, m.group(0), m.start()))
            continue
        surface = w = m.group(3).lower().strip("'")
        if w in CONTR:
            w = CONTR[w]
        else:
            for suf, rep in SUFFIX:
                if w.endswith(suf):
                    w = w[: -len(suf)] + rep
                    break
        out += [(p.replace("'", ""), False, surface, m.start()) for p in w.split()]
    return out


def _ord_base(w):
    if w in ORD:
        return ORD[w]
    if w.endswith("ieth") and w[:-4] + "y" in TENS:
        return w[:-4] + "y"
    if w.endswith("th") and (w[:-2] in UNIT or w[:-2] in TENS or w[:-2] in SCALE):
        return w[:-2]
    return None


def _numword(w):
    return w in UNIT or w in TENS or (_ord_base(w) or "") in UNIT or (_ord_base(w) or "") in TENS


def _parse_number(words, i):
    """A spelled-out number at words[i]: (value, ordinal, next_i) or None."""
    total = cur = 0
    last, j, ordinal, last_scale = None, i, False, math.inf
    while j < len(words):
        w, punct = words[j][0], words[j][1]
        base, is_ord = w, False
        if w not in UNIT and w not in TENS and w not in SCALE:
            ob = _ord_base(w)
            if ob:
                base, is_ord = ob, True
            elif w == "and" and last in ("hundred", "scale") and j + 1 < len(words) and _numword(words[j + 1][0]):
                j += 1; last = "and"; continue
            elif w == "a" and last is None and not punct and j + 1 < len(words) and words[j + 1][0] in SCALE:
                cur, last = 1, "unit"; j += 1; continue
            elif w == "point" and last in ("unit", "teen", "tens", "hundred", "scale") and j + 1 < len(words) and words[j + 1][0] in UNIT and UNIT[words[j + 1][0]] < 10:
                k, digits = j + 1, ""
                while k < len(words) and words[k][0] in UNIT and UNIT[words[k][0]] < 10:
                    digits += str(UNIT[words[k][0]]); k += 1
                    if words[k - 1][1]:
                        break
                v = float(f"{total + cur}.{digits}")
                if not words[k - 1][1] and k < len(words) and words[k][0] in SCALE:  # "two point one billion"
                    v *= SCALE[words[k][0]]; k += 1
                return v, False, k
            else:
                break
        if base in UNIT:
            v = UNIT[base]
            if last in (None, "hundred", "scale", "and") or (last == "tens" and v < 10):
                cur += v; last = "unit" if v < 10 else "teen"
            else:
                break
        elif base in TENS:
            if last in (None, "hundred", "scale", "and"):
                cur += TENS[base]; last = "tens"
            else:
                break
        elif base == "hundred":
            if last in ("unit", "teen", "tens") and cur < 100:
                cur *= 100; last = "hundred"
            elif last is None:  # "all hundred"
                cur, last = 100, "hundred"
            else:
                break
        else:  # thousand / million / billion
            if last in ("unit", "teen", "tens", "hundred") and SCALE[base] < last_scale:
                total += cur * SCALE[base]; cur = 0; last = "scale"; last_scale = SCALE[base]
            elif last is None:
                total, last, last_scale = SCALE[base], "scale", SCALE[base]
            else:
                break
        j += 1
        if is_ord:
            ordinal = True; break
        if punct:
            break
    if j == i or last in (None, "and"):
        return None
    return total + cur, ordinal, j


def canon(text):
    """[(key, surface, position)]: words folded for comparison; every number, digits or words, becomes '#<value>'
    ('o' = ordinal)."""
    words, out, i = _tokens(text), [], 0
    while i < len(words):
        w, punct, surf = words[i][:3]
        m = re.fullmatch(r"(\d+(?:\.\d+)?)(st|nd|rd|th|s)?", w)
        if m:
            v = float(m.group(1)) if "." in m.group(1) else int(m.group(1))
            j = i + 1
            while not punct and j < len(words) and words[j][0] in SCALE:  # "7 thousand"
                v *= SCALE[words[j][0]]; punct = words[j][1]; j += 1
            if isinstance(v, int) and v >= 100 and v % 100 == 0 and not punct and j + 1 < len(words) \
                    and words[j][0] == "and" and not words[j][1]:  # "1000 and 2" = one thousand and two
                nxt = words[j + 1][0]
                p = (int(nxt), False, j + 2) if nxt.isdigit() else _parse_number(words, j + 1)
                if p and not p[1] and p[0] < 100:
                    v += p[0]; punct = words[p[2] - 1][1]; j = p[2]
            out.append((f"#{v}{'o' if m.group(2) in ('st', 'nd', 'rd', 'th') else ''}", " ".join(x[2] for x in words[i:j]), words[i][3]))
            i = j; continue
        p = _parse_number(words, i)
        if p:
            v, o, j = p
            out.append((f"#{v}{'o' if o else ''}", " ".join(x[2] for x in words[i:j]), words[i][3]))
            i = j; continue
        k = SPELL.get(w, w)
        k = re.sub(r"(?<=[a-z]{3})our$", "or", k)
        k = re.sub(r"(?<=[a-z]{2})is(e|ed|es|ing)$", r"iz\1", k)
        out.append((k, surf, words[i][3])); i += 1
    return out


def _surface(toks):
    """The words as written, a contraction once (its two parts share one surface word and position)."""
    out, seen = [], set()
    for _, r, pos in toks:
        if pos not in seen:
            seen.add(pos); out.append(r)
    return " ".join(out)


def _fold(w):
    for a, b in (("ph", "f"), ("ck", "k"), ("qu", "kw"), ("x", "ks"), ("c", "k"), ("z", "s"), ("d", "t"), ("b", "p"),
                 ("g", "k"), ("v", "f"), ("y", "i"), ("ee", "i"), ("ea", "i"), ("oo", "u"), ("ou", "u"), ("w", "")):
        w = w.replace(a, b)
    return re.sub(r"(.)\1+", r"\1", w)


def _sounds_alike(a, b):
    if a in LETTERS.get(b, ()) or b in LETTERS.get(a, ()):
        return True
    for n, h in ((a, b), (b, a)):
        if re.fullmatch(r"#\d+", n) and h in NUM_SOUNDS.get(int(n[1:]), ()):
            return True
    if a.startswith("#") or b.startswith("#"):
        return False
    fa, fb = _fold(a), _fold(b)
    return fa == fb or difflib.SequenceMatcher(None, fa, fb).ratio() >= 0.75


def _plural_digits(s):
    """ "4s" -> "fours": transcribers write plural numbers as digits. Same number, other spelling; 5s is still not fours."""
    names = ("zeros", "ones", "twos", "threes", "fours", "fives", "sixes", "sevens", "eights", "nines")
    s = re.sub(r"\bonce children\b", "one's children", s, flags=re.I)   # same sound, and "once children" is in no script
    # "20's" -> "twenty's": the possessive becomes its own token on both sides, so the number is still compared by value
    s = re.sub(r"\b(\d+|(?:" + "|".join([*UNIT, *TENS]) + r"))['’]s\b(?=\s+[a-z])|\b(\d{2,})s\b(?=\s+[a-z])", lambda m: f"{m[1] or m[2]} possessive", s, flags=re.I)
    return re.sub(r"(?<![\w.])(\d)'?s\b", lambda m: names[int(m[1])], s)


# phrases that sound identical, so no listener can tell them apart: (script, heard as)
SAME_SOUND = (("weight four", "wait,? (?:for|four|4)"), ("weight five", "wait,? (?:five|5)"), ("rota", "rotor"), ("twenty's sides", "(?:20|twenty) sides"))


_no_local = False


def gemini_heard(wav):
    """What Gemini hears in a clip (free text quota, keys through gemini_keys, script never sent), or "" when it can't answer."""
    if not hasattr(G, "transcribe"):
        return ""
    global _no_local
    if not _no_local:                   # its own fallback is the transcriber that already failed
        G.transcribe_local = lambda p: ""; _no_local = True
    try:
        t = G.transcribe(wav) or ""
        t = re.sub(r"₹\s*([\d,.]*\d)", r"\1 rupees", t); t = re.sub(r"\bRs\.?\s*(?=\d)", "rupees ", t)     # symbols as the words spoken
        return re.sub(r"(?<=\w)\s*\*\s*(?=\w)", " times ", re.sub(r"(?<=\w)\s*\+\s*(?=\w)", " plus ", t))
    except Exception:  # noqa: BLE001
        return ""


def text_check(script, heard, tags=(), delivery=""):
    """Diff what was heard against the script. Returns (verdict, issues) with verdict PASS / LISTEN / FIX and
    issues [(severity, message)]."""
    for said, wrong in SAME_SOUND:      # only when the script really has the phrase
        if re.search(rf"\b{said}\b", script, re.I):
            heard = re.sub(rf"\b{wrong}\b", said, heard, flags=re.I)
    script, heard = _plural_digits(script), _plural_digits(heard)
    A, B = canon(script), canon(heard)
    ka, kb = [t[0] for t in A], [t[0] for t in B]
    script_words = set(ka)
    readable = {t.lower() for t in TAGS} | {w for t in tags for w in re.findall(r"[a-z]+", t.lower())}
    readable |= {w for w in re.findall(r"[a-z]+", (delivery or "").lower()) if len(w) >= 4 and w not in FUNCTION}
    readable -= script_words
    issues = []
    if not kb:
        return "FIX", [("FIX", "no speech heard")]
    low = " ".join(kb)
    for leak in LEAK:
        if leak in low and leak not in " ".join(ka):
            issues.append(("FIX", f'read the style text aloud: "{leak}"'))
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ka, kb, autojunk=False).get_opcodes():
        if op == "equal":
            continue
        s_raw, h_raw = _surface(A[i1:i2]), _surface(B[j1:j2])
        sk, hk = ka[i1:i2], kb[j1:j2]
        if re.sub(r"[^a-z0-9#.]", "", "".join(sk)) == re.sub(r"[^a-z0-9#.]", "", "".join(hk)) or \
                re.sub(r"[^a-z0-9]", "", s_raw) == re.sub(r"[^a-z0-9]", "", h_raw):
            continue  # same letters, different split or spelling (its / it's, every one / everyone)
        if sk and hk and all(re.fullmatch(r"#\d", w) for w in sk) and len(sk) > 1 and \
                "".join(w[1:] for w in sk) == "".join(w.lstrip("#") for w in hk):
            continue  # "one, two, three, four" written as 1234: digits read one by one
        added_tags = [w for w in hk if w in readable]
        if added_tags:
            issues.append(("FIX", f'read aloud: "{" ".join(added_tags)}"'))
            hk = [w for w in hk if w not in readable]
            if not hk and not sk:
                continue
        if op == "delete" or (sk and not hk):
            symbol = sk in (["plus", "plus"], ["sharp"]) and i1 and ka[i1 - 1] == "c"  # transcribers often write C++ as C
            sev = "LISTEN" if (len(sk) == 1 and sk[0] in FUNCTION) or symbol else "FIX"
            issues.append((sev, f'dropped "{s_raw}"' + (" (the transcriber may have dropped the symbol)" if symbol else "")))
        elif op == "insert" or (hk and not sk):
            if all(w in FILLERS for w in hk):
                issues.append(("FIX", f'added filler "{" ".join(hk)}"'))
            elif len(hk) == 1 and hk[0] in FUNCTION:
                issues.append(("LISTEN", f'added "{h_raw}"'))
            else:
                issues.append(("FIX", f'added "{h_raw}"'))
        else:
            ns = [k for k in sk if k.startswith("#")]
            nh = [k for k in hk if k.startswith("#")]
            alike = (len(sk) == len(hk) and all(_sounds_alike(a, b) for a, b in zip(sk, hk))) or \
                    (not ns and not nh and _sounds_alike("".join(sk), "".join(hk)))
            if (ns or nh) and ns != nh and not alike:
                issues.append(("FIX", f'number misread: "{s_raw}" heard as "{h_raw}"'))
            elif alike:
                issues.append(("LISTEN", f'"{s_raw}" heard as "{h_raw}" (sounds alike: likely the transcriber)'))
            elif len(sk) == len(hk) == 1 and sk[0] in FUNCTION and hk[0] in FUNCTION:
                issues.append(("LISTEN", f'"{s_raw}" heard as "{h_raw}"'))
            else:
                issues.append(("FIX", f'said "{h_raw}" for "{s_raw}"'))
    verdict = "FIX" if any(s == "FIX" for s, _ in issues) else "LISTEN" if issues else "PASS"
    return verdict, issues


# ----------------------------------------------------------------------------------------------- cues (build.mjs logic)
_JS_NUM = {**{w: i for w, i in UNIT.items()}, **TENS}


def _js_tok(w):
    s = re.sub(r"[^a-z0-9]+", "", str(w).lower())
    return str(_JS_NUM[s]) if s in _JS_NUM else s


def _js_norm(s):
    return [t for t in (_js_tok(w) for w in re.split(r"\s+", str(s).replace("-", " "))) if t]


def _js_find(words, phrase, occ):
    ws = [w for w in ({"n": _js_tok(w["text"]), "start": w["start"]} for w in words) if w["n"]]
    want, seen = "".join(_js_norm(phrase)), 0
    for i in range(len(ws)):
        acc, k = "", i
        while k < len(ws) and len(acc) < len(want):
            acc += ws[k]["n"]; k += 1
        if acc == want:
            seen += 1
            if seen == occ:
                return ws[i]["start"]
    wt = _js_norm(phrase)
    if len(wt) >= 4:
        for i in range(len(ws) - len(wt) + 1):
            miss = 0
            for j in range(len(wt)):
                if miss > 1:
                    break
                if ws[i + j]["n"] != wt[j]:
                    miss += 1
            if miss <= 1:
                seen += 1
                if seen == occ:
                    return ws[i]["start"]
    return None


def cue_misses(cues, bid, words):
    """(found, total, [names whose phrase build.mjs won't find in these words])."""
    mine = {n: v for n, v in cues.items() if not n.startswith("_") and isinstance(v, list) and v and v[0] == bid}
    miss = []
    for name, v in mine.items():
        alts = v[1] if isinstance(v[1], list) else [v[1]]
        occ = v[2] if len(v) > 2 else 1
        if all(_js_find(words, p, occ) is None for p in alts):
            miss.append(name)
    return len(mine) - len(miss), len(mine), miss


# ----------------------------------------------------------------------------------------------- speaker embeddings
def _hf_snapshot():
    roots = [os.environ.get("HF_HUB_CACHE"), os.environ.get("HF_HOME") and str(Path(os.environ["HF_HOME"]) / "hub"),
             str(Path("~/.cache/huggingface/hub").expanduser())]
    for r in filter(None, roots):
        for p in sorted(Path(r).glob("models--speechbrain--spkrec-ecapa-voxceleb/snapshots/*/embedding_model.ckpt")):
            return p
    return None


def _ecapa():
    """ECAPA-TDNN in plain torch, laid out like speechbrain's so its checkpoint loads with strict=True."""
    import torch, torch.nn as nn, torch.nn.functional as F

    class Conv(nn.Module):  # speechbrain Conv1d: 'same' reflect padding around nn.Conv1d
        def __init__(s, cin, cout, k=1, d=1):
            super().__init__(); s.conv = nn.Conv1d(cin, cout, k, dilation=d); s.pad = d * (k - 1) // 2

        def forward(s, x):
            return s.conv(F.pad(x, (s.pad, s.pad), mode="reflect") if s.pad else x)

    class BN(nn.Module):
        def __init__(s, c):
            super().__init__(); s.norm = nn.BatchNorm1d(c)

        def forward(s, x):
            return s.norm(x)

    class TDNN(nn.Module):
        def __init__(s, cin, cout, k=1, d=1):
            super().__init__(); s.conv = Conv(cin, cout, k, d); s.norm = BN(cout)

        def forward(s, x):
            return s.norm(F.relu(s.conv(x)))

    class Res2Net(nn.Module):
        def __init__(s, c, k, d, scale=8):
            super().__init__(); s.scale = scale
            s.blocks = nn.ModuleList([TDNN(c // scale, c // scale, k, d) for _ in range(scale - 1)])

        def forward(s, x):
            ys, y = [], None
            for i, xi in enumerate(torch.chunk(x, s.scale, dim=1)):
                y = xi if i == 0 else s.blocks[i - 1](xi if i == 1 else xi + y)
                ys.append(y)
            return torch.cat(ys, dim=1)

    class SE(nn.Module):
        def __init__(s, c, se=128):
            super().__init__(); s.conv1 = Conv(c, se); s.conv2 = Conv(se, c)

        def forward(s, x):
            return torch.sigmoid(s.conv2(F.relu(s.conv1(x.mean(dim=2, keepdim=True))))) * x

    class SERes2(nn.Module):
        def __init__(s, cin, cout, k, d):
            super().__init__()
            s.tdnn1, s.res2net_block, s.tdnn2, s.se_block = TDNN(cin, cout), Res2Net(cout, k, d), TDNN(cout, cout), SE(cout)

        def forward(s, x):
            return s.se_block(s.tdnn2(s.res2net_block(s.tdnn1(x)))) + x

    class ASP(nn.Module):  # attentive statistics pooling with global context
        def __init__(s, c, att=128):
            super().__init__(); s.tdnn = TDNN(c * 3, att); s.conv = Conv(att, c)

        def forward(s, x):
            L = x.shape[-1]
            m = x.mean(dim=2, keepdim=True)
            sd = torch.sqrt(((x - m) ** 2).mean(dim=2, keepdim=True).clamp(1e-12))
            w = F.softmax(s.conv(torch.tanh(s.tdnn(torch.cat([x, m.expand(-1, -1, L), sd.expand(-1, -1, L)], 1)))), dim=2)
            mu = (w * x).sum(dim=2)
            sg = torch.sqrt((w * (x - mu.unsqueeze(2)) ** 2).sum(dim=2).clamp(1e-12))
            return torch.cat([mu, sg], dim=1).unsqueeze(2)

    class ECAPA(nn.Module):
        def __init__(s, C=(1024, 1024, 1024, 1024, 3072), K=(5, 3, 3, 3, 1), D=(1, 2, 3, 4, 1)):
            super().__init__()
            s.blocks = nn.ModuleList([TDNN(80, C[0], K[0], D[0])] + [SERes2(C[i - 1], C[i], K[i], D[i]) for i in range(1, 4)])
            s.mfa, s.asp, s.asp_bn, s.fc = TDNN(C[3] * 3, C[4], K[4], D[4]), ASP(C[4]), BN(C[4] * 2), Conv(C[4] * 2, 192)

        def forward(s, feats):
            x, xl = feats.transpose(1, 2), []
            for b in s.blocks:
                x = b(x); xl.append(x)
            return s.fc(s.asp_bn(s.asp(s.mfa(torch.cat(xl[1:], dim=1))))).squeeze(2)

    return torch, ECAPA


class Voices:
    """192-d speaker embeddings (L2-normalised). Cosine similarity: same voice ~0.8, different voices < 0.4."""
    CACHE = Path("~/.cache/dsakarle-films/voiceprints.json").expanduser()  # sha1 of the clip -> embedding

    def __init__(self):
        self.why, self._m, self._dirty = None, None, False
        self.ckpt = _hf_snapshot()
        try:
            self.torch, self._cls = _ecapa()
        except ImportError as e:
            self.why = f"torch is not installed ({e})"
        if self.ckpt is None and not self.why:
            self.why = "speechbrain/spkrec-ecapa-voxceleb is not in the Hugging Face cache"
        try:
            self.cache = json.loads(self.CACHE.read_text()) if self.CACHE.exists() else {}
        except (OSError, ValueError):
            self.cache = {}

    @property
    def ok(self):
        return self.why is None

    def _model(self):
        if self._m is None:
            torch = self.torch
            m = self._cls()
            m.load_state_dict(torch.load(self.ckpt, map_location="cpu", weights_only=True), strict=True)
            self._m = m.eval()
            torch.set_num_threads(max(1, min(8, os.cpu_count() or 4)))
        return self._m

    def embed(self, x, sr):
        torch = self.torch
        g = math.gcd(16000, sr)
        w = torch.as_tensor(resample_poly(x, 16000 // g, sr // g).astype(np.float32))[None]
        # speechbrain Fbank(n_mels=80): 25 ms hamming / 10 ms hop power spectrum, 80 triangular mels, 10*log10 with an
        # 80 dB floor, then per-utterance mean normalisation
        st = torch.stft(w, 400, 160, 400, torch.hamming_window(400), center=True, pad_mode="constant", return_complex=True)
        p = (st.real ** 2 + st.imag ** 2).transpose(1, 2)
        mel = torch.linspace(0, 2595 * math.log10(1 + 8000 / 700), 82)
        hz = 700 * (10 ** (mel / 2595) - 1)
        band, fc = (hz[1:] - hz[:-1])[:-1], hz[1:-1]
        slope = (torch.linspace(0, 8000, 201)[None, :] - fc[:, None]) / band[:, None]
        fb = torch.clamp(torch.minimum(slope + 1, 1 - slope), min=0).T
        db = 10 * torch.log10(torch.clamp(p @ fb, min=1e-10))
        db = torch.maximum(db, db.amax(dim=(-2, -1), keepdim=True) - 80)
        with torch.no_grad():
            e = self._model()(db - db.mean(dim=1, keepdim=True))[0].numpy().astype(np.float64)
        return e / np.linalg.norm(e)

    def of_file(self, path):
        """Embedding of a finished clip, plus its two halves when it is 10 s or longer (drift inside the clip)."""
        key = hashlib.sha1(Path(path).read_bytes()).hexdigest()
        if key not in self.cache:
            x, sr = read_wav(path)
            e = self.embed(x, sr)
            h = None
            if len(x) >= 10 * sr:
                h = [self.embed(x[: len(x) // 2], sr).round(5).tolist(), self.embed(x[len(x) // 2:], sr).round(5).tolist()]
            self.cache[key] = {"e": e.round(5).tolist(), "h": h}
            self._dirty = True
        c = self.cache[key]
        return np.array(c["e"]), (np.array(c["h"][0]), np.array(c["h"][1])) if c["h"] else None

    def save(self):
        if self._dirty:
            self.CACHE.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.CACHE.with_suffix(".tmp")
            tmp.write_text(json.dumps(self.cache))
            tmp.replace(self.CACHE)


def _unit(v):
    return v / (np.linalg.norm(v) + 1e-12)


def _median(es):
    return _unit(np.median(np.stack(es), axis=0))


# calibrated on 110 Gemini clips in 9 films (2026-12-09): same narrator, whole clip >= 0.71 (median 0.82); clips cut to
# 2/3/4/6/8 s keep p1 of 0.42/0.46/0.56/0.62/0.68; another voice <= 0.39; the drifted clips sat at 0.51-0.64
# characters (Tara/Leda, Arjun/Puck: short, acted lines) scored 0.34-0.64 against the same voice in other films, which
# overlaps another voice (<= 0.40): for them similarity is advice (LISTEN), and only "sounds like X" is a FIX
_D, _FIX, _LISTEN = [2, 3, 4, 6, 8, 12], [0.36, 0.40, 0.48, 0.54, 0.57, 0.58], [0.44, 0.50, 0.58, 0.63, 0.66, 0.67]
CHAR_LISTEN, REL_DROP = 0.33, 0.12
GROUP_T, HALF_LISTEN, HALF_FIX = 0.55, 0.62, 0.50


def floors(dur, character=False):
    if character:
        return 0.0, CHAR_LISTEN
    return float(np.interp(dur, _D, _FIX)), float(np.interp(dur, _D, _LISTEN))


def _groups(E, T=GROUP_T):
    """Average-linkage clusters of unit embeddings; merging stops below T."""
    S, gs = E @ E.T, [[i] for i in range(len(E))]
    while len(gs) > 1:
        s, a, b = max((np.mean([S[i, j] for i in gs[a] for j in gs[b]]), a, b)
                      for a in range(len(gs)) for b in range(a + 1, len(gs)))
        if s < T:
            break
        gs[a] += gs.pop(b)
    return gs


def judge_voices(clips, series=None):
    """Consistency of each speaker's clips, within one source family.

    clips: [{bid, speaker, family, dur, emb, halves, test}] (test = being judged now; others are context)
    series: {(speaker, family): (reference embedding, n_clips, n_films)} from the other films
    Returns ({bid: (verdict, sim or None, [notes])}, [film-level notes])."""
    series = series or {}
    out, film = {}, []
    keys = sorted({(c["speaker"], c["family"]) for c in clips})
    refs = {}
    for k in keys:
        mine = [c for c in clips if (c["speaker"], c["family"]) == k]
        if k in series:
            refs[k] = series[k][0]
        elif len(mine) >= 3:
            refs[k] = _median([c["emb"] for c in mine])
    for k in keys:
        spk, fam = k
        mine = [c for c in clips if (c["speaker"], c["family"]) == k]
        ser = series.get(k)
        # groups among the clips long enough to judge (>= 6 s)
        longs = [c for c in mine if c["dur"] >= 6]
        main, split = None, None
        if len(longs) >= 3:
            gs = sorted(_groups(np.stack([c["emb"] for c in longs])), key=len, reverse=True)
            if len(gs) > 1:
                names = [" ".join(longs[i]["bid"] for i in g) for g in gs]
                if ser:
                    main = max(gs, key=lambda g: float(_median([longs[i]["emb"] for i in g]) @ ser[0]))
                    basis = "the series reference"
                elif len(gs[0]) > len(longs) / 2 and len(gs[0]) > len(gs[1]):
                    main, basis = gs[0], "the majority"
                else:
                    basis = None
                split = {longs[i]["bid"] for i in range(len(longs))} - ({longs[i]["bid"] for i in main} if main else set())
                film.append(f"{spk} ({fam}) splits into {len(gs)} voices: " + " | ".join(f"{{{n}}}" for n in names)
                            + (f"; {basis} sides with {{{' '.join(longs[i]['bid'] for i in main)}}}" if main else
                               "; no majority, listen and keep one"))
        char = spk != "narrator"

        def ref_of(c):
            others = [o["emb"] for o in mine if o is not c]
            if ser:
                return ser[0], f"{spk} in {ser[2]} other films ({ser[1]} clips)", len(others)
            if len(others) >= 2:
                return _median(others), f"{spk}'s other {len(others)} clips in this film", len(others)
            return None, None, len(others)

        peer = [float(c["emb"] @ r) for c in mine for r in [ref_of(c)[0]] if r is not None]
        typical = float(np.median(peer)) if len(peer) >= 5 else None
        for c in mine:
            if not c.get("test"):
                continue
            notes, verdict = [], "PASS"
            ref, basis, n_others = ref_of(c)
            sim = float(c["emb"] @ ref) if ref is not None else None
            fix, listen = floors(c["dur"], char)
            if sim is not None:
                weak = not ser and n_others < 4
                if sim < fix:
                    verdict = "LISTEN" if weak else "FIX"
                    notes.append(f"voice doesn't match {basis}: {sim:.2f} (a {c['dur']:.0f} s clip of the same voice scores >= {listen:.2f})")
                elif sim < listen:
                    verdict = "LISTEN"
                    notes.append(f"voice is {'unlike' if char else 'borderline vs'} {basis}: {sim:.2f} (expected >= {listen:.2f})")
                elif not char and typical is not None and sim < typical - REL_DROP:
                    verdict = "LISTEN"
                    notes.append(f"voice is further from {basis} than the other {spk} clips: {sim:.2f} vs a typical {typical:.2f}")
            if split is not None and c["bid"] in split:
                if main is not None:
                    verdict = "FIX"
                    notes.append("in a different voice group from the rest of the " + spk + " clips (see the film notes)")
                elif verdict == "PASS":
                    verdict = "LISTEN"
                    notes.append(f"{spk} splits into groups with no majority (see the film notes)")
            if c.get("halves") is not None:
                hs = float(c["halves"][0] @ c["halves"][1])
                if hs < HALF_FIX:
                    verdict = "FIX"; notes.append(f"voice changes inside the clip (halves {hs:.2f})")
                elif hs < HALF_LISTEN:
                    verdict = "LISTEN" if verdict == "PASS" else verdict
                    notes.append(f"voice may change inside the clip (halves {hs:.2f})")
            for k2, r2 in refs.items():
                if k2[0] != spk and k2[1] == fam:
                    s2 = float(c["emb"] @ r2)
                    if s2 > 0.45 and s2 > (sim if sim is not None else -1) + 0.05:
                        verdict = "FIX"; notes.append(f"sounds like {k2[0]} ({s2:.2f}), not {spk} ({sim if sim is not None else float('nan'):.2f})")
            out[c["bid"]] = (verdict, sim, notes)
    return out, film
