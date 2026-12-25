#!/usr/bin/env python3
"""Send the site's film media (public/films-media) to the Oracle server, then check what it serves.

    python3 films/_kit3d/oracle_media.py --dry-run              what would go up
    python3 films/_kit3d/oracle_media.py                        upload new or changed files (safe to stop and re-run)
    python3 films/_kit3d/oracle_media.py --only arrays          just one film folder (repeatable)
    python3 films/_kit3d/oracle_media.py --verify <base url>    every file: status, size, type, CORS, byte ranges

Files go to /srv/dsakarle-media on the ssh host "pawsos-oracle", which also runs PawsOS: nothing outside that folder is
touched. Each file is written to a temporary name, its SHA-256 is compared, and only then is it renamed into place, so
a dropped connection never leaves a broken video. Nothing is ever deleted on the server. The server's identity is
checked against ~/.ssh/known_hosts (the ssh config on this Mac turns that check off, so it is turned on here).
"""
import argparse, hashlib, shlex, subprocess, sys, tempfile, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
MEDIA = REPO / "public" / "films-media"
HOST, DEST = "pawsos-oracle", "/srv/dsakarle-media"
TYPES = {".mp4": "video/mp4", ".webp": "image/webp", ".vtt": "text/vtt"}
ORIGIN = "https://dsakarle.ayushchougula.in"
SSH = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=15", "-o", "ServerAliveInterval=15",
       "-o", "StrictHostKeyChecking=yes", "-o", f"UserKnownHostsFile={Path.home()}/.ssh/known_hosts"]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def local(only):
    ps = [p for p in sorted(MEDIA.rglob("*")) if p.is_file() and p.suffix in TYPES]
    out = {p.relative_to(MEDIA).as_posix(): p for p in ps}
    return {r: p for r, p in out.items() if not only or r.split("/")[0] in only}


def remote():
    cmd = f"cd {DEST} && find . -type f ! -name '.up-*' -print0 | xargs -0 -r -P2 -n8 sha256sum"
    r = subprocess.run(SSH + [HOST, cmd], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"Can't read {HOST}:{DEST}: {r.stderr.strip()}")
    return {line[66:].removeprefix("./"): line[:64] for line in r.stdout.splitlines()}


def send(rel, p, want, mux):
    d, name = rel.rsplit("/", 1)
    q = shlex.quote
    tmp, dst = f"{DEST}/{d}/.up-{name}", f"{DEST}/{rel}"
    cmd = (f"mkdir -p {q(DEST + '/' + d)} && cat > {q(tmp)} && "
           f"echo {want}'  '{q(tmp)} | sha256sum -c --quiet - && chmod 644 {q(tmp)} && mv -f {q(tmp)} {q(dst)}")
    err = ""
    for attempt in range(3):
        with open(p, "rb") as f:
            r = subprocess.run(SSH + mux + [HOST, cmd], stdin=f, capture_output=True, text=True)
        if r.returncode == 0:
            return None
        err = r.stderr.strip()[-200:]
        time.sleep(3 * (attempt + 1))
    return f"{rel}: {err}"


def upload(a):
    files = local(a.only)
    with ThreadPoolExecutor(4) as ex:
        fut = ex.submit(remote)
        mine = dict(zip(files, ex.map(sha, files.values())))
        theirs = fut.result()
    todo = sorted((r for r in files if theirs.get(r) != mine[r]), key=lambda r: files[r].stat().st_size)
    size = sum(files[r].stat().st_size for r in todo)
    print(f"{len(files)} files here, {len(files) - len(todo)} already on the server, {len(todo)} to send ({size / 1e9:.2f} GB)", flush=True)
    if a.dry_run or not todo:
        return 0
    bad, done, t0 = [], 0, time.time()
    with tempfile.TemporaryDirectory(dir="/tmp") as td, ThreadPoolExecutor(3) as ex:
        mux = ["-o", "ControlMaster=auto", "-o", f"ControlPath={td}/m", "-o", "ControlPersist=30"]
        subprocess.run(SSH + mux + [HOST, "true"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for i, (r, e) in enumerate(zip(todo, ex.map(lambda r: send(r, files[r], mine[r], mux), todo)), 1):
            done += files[r].stat().st_size
            if e:
                bad.append(e)
            mbps = done / 1e6 / max(time.time() - t0, 1)
            print(f"[{i}/{len(todo)}] {'FAILED ' if e else ''}{r}  {done / 1e9:.2f}/{size / 1e9:.2f} GB  {mbps:.1f} MB/s", flush=True)
        subprocess.run(SSH + mux + ["-O", "exit", HOST], capture_output=True)
    print("\n".join(["FAILED:"] + bad) if bad else "All files sent and checksums match.")
    return 1 if bad else 0


def verify(a):
    base = a.verify.rstrip("/")

    def one(item):
        rel, p = item
        n = p.stat().st_size
        try:
            head = urllib.request.Request(f"{base}/{rel}", method="HEAD", headers={"Origin": ORIGIN, "User-Agent": "media-check"})
            with urllib.request.urlopen(head, timeout=30) as r:
                h = r.headers
                if int(h.get("Content-Length", -1)) != n: return f"{rel}: wrong size"
                if not h.get("Content-Type", "").startswith(TYPES[p.suffix]): return f"{rel}: type {h.get('Content-Type')}"
                if h.get("Access-Control-Allow-Origin") != "*": return f"{rel}: no CORS header"
                if "immutable" not in h.get("Cache-Control", ""): return f"{rel}: no cache header"
            tail = urllib.request.Request(f"{base}/{rel}", headers={"Range": f"bytes={n - 16}-{n - 1}", "User-Agent": "media-check"})
            with urllib.request.urlopen(tail, timeout=30) as r, open(p, "rb") as f:
                f.seek(n - 16)
                if r.status != 206 or r.read() != f.read(): return f"{rel}: byte ranges don't work"
        except Exception as e:
            return f"{rel}: {e}"

    files = local(a.only)
    with ThreadPoolExecutor(8) as ex:
        bad = [b for b in ex.map(one, files.items()) if b]
    print("\n".join(bad[:30]))
    print(f"{len(files) - len(bad)} of {len(files)} files served correctly from {base}")
    return 1 if bad else 0


ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--dry-run", action="store_true")
ap.add_argument("--only", action="append")
ap.add_argument("--verify", metavar="BASE")
a = ap.parse_args()
sys.exit(verify(a) if a.verify else upload(a))
