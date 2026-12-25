"""recut.py <take.wav> <short>:<beat>:<from s>:<to s> ...: cut beats out of an AI Studio take by hand, when studio_takes.py put a
cut in the wrong pause. recut.py --tidy <short>:<beat> ...: silence ticks shorter than 60 ms outside the speech of an inbox clip."""
import sys
from pathlib import Path
import voice_check as V
INBOX = Path(__file__).resolve().parents[1] / "_review/voice-scripts/inbox-gemini"


def write(y, sr, short, beat):
    isl = V.islands(y, sr)
    while len(isl) > 1 and isl[0][1] - isl[0][0] < 0.06 * sr and isl[1][0] - isl[0][1] > 0.08 * sr: isl = isl[1:]
    while len(isl) > 1 and isl[-1][1] - isl[-1][0] < 0.06 * sr and isl[-1][0] - isl[-2][1] > 0.08 * sr: isl = isl[:-1]
    y = y.copy(); keep, fade = int(0.05 * sr), int(0.02 * sr)
    i, j = max(0, isl[0][0] - keep), min(len(y), isl[-1][1] + keep)
    r = V.np.linspace(0, 1, fade, dtype=V.np.float32)
    y[:i] = 0; y[i:i + fade] *= r; y[j:] = 0; y[j - fade:j] *= r[::-1]
    V.G._write_wav(INBOX / short / f"{beat}.wav", y, sr)
    print(short, beat, f"speech {(isl[-1][1] - isl[0][0]) / sr:.2f} s")


if sys.argv[1] == "--tidy":
    for a in sys.argv[2:]:
        s, b = a.split(":"); p = INBOX / s / f"{b}.wav"
        x, sr, _ = V.decode_file(p, V.probe(p)); write(x, sr, s, b)
else:
    x, sr, _ = V.decode_file(sys.argv[1], V.probe(sys.argv[1]))
    for a in sys.argv[2:]:
        s, b, t0, t1 = a.split(":"); write(x[int(float(t0) * sr):int(float(t1) * sr)], sr, s, b)
