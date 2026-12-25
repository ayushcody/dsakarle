"""Review boards for a rendered film (kit v2, Gate 2).

    python3 films/_kit3d/board.py <film.mp4> <out_dir> [t1 t2 ...]   (default: 16 evenly spaced times)

Writes three contact sheets into <out_dir>:
  board.jpg  frames at 960 px wide (the normal review)
  phone.jpg  the same frames at 640x360 (the "phone test": every value must still be readable)
  gray.jpg   the same frames in grayscale (the subject must stand out without colour)
"""
import subprocess, sys, json
from pathlib import Path

mp4, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
dur = float(json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(mp4)],
                                      capture_output=True, text=True).stdout)["format"]["duration"])
ts = [float(x) for x in sys.argv[3:]] or [dur * (i + 0.5) / 16 for i in range(16)]
tmp = out / "_f"
tmp.mkdir(exist_ok=True)
for f in tmp.glob("*.png"):
    f.unlink()
for i, t in enumerate(ts):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{t:.2f}", "-i", str(mp4), "-frames:v", "1",
                    str(tmp / f"{i:03d}.png")], check=True)
cols = 4
rows = (len(ts) + cols - 1) // cols
for name, vf in (("board", "scale=960:-1"), ("phone", "scale=640:360"), ("gray", "scale=640:-1,hue=s=0")):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", "1", "-i", str(tmp / "%03d.png"),
                    "-vf", f"{vf},tile={cols}x{rows}:padding=6:color=white", "-frames:v", "1", "-q:v", "3", str(out / f"{name}.jpg")], check=True)
print("times:", " ".join(f"{int(t // 60)}:{t % 60:04.1f}" for t in ts))
print("\n".join(str(out / f"{n}.jpg") for n in ("board", "phone", "gray")))
