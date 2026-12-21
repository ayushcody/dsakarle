#!/usr/bin/env python3
"""Upload the site's film media (public/films-media) to a Cloudflare R2 bucket, then check it is served.

    python3 films/_kit3d/r2_upload.py --dry-run           what would go up (no credentials needed)
    python3 films/_kit3d/r2_upload.py                     upload new or changed files (same files are skipped)
    python3 films/_kit3d/r2_upload.py --only arrays       just one film folder (repeatable)
    python3 films/_kit3d/r2_upload.py --verify            fetch every file from the public address: status, size, type, CORS

Credentials live only in ~/.config/r2/dsakarle.env (chmod 600), one KEY=value per line:
    R2_ACCOUNT_ID=...          the account id in the R2 dashboard
    R2_ACCESS_KEY_ID=...       an R2 API token with Object Read & Write on the bucket
    R2_SECRET_ACCESS_KEY=...
    R2_BUCKET=dsakarle-films
    R2_PUBLIC_BASE=https://media.dsakarle.ayushchougula.in
The script never prints, logs or passes a secret on a command line.

Objects keep their paths under public/films-media (arrays/light-1080.mp4 -> <base>/arrays/light-1080.mp4) and are
sent with a long immutable cache header. That is safe because media_base.mjs adds ?v=<content hash> to every URL in
content/films, so a re-rendered film gets a new URL. Standard library only (AWS Signature V4 written out below).
"""
import argparse, datetime, hashlib, hmac, mimetypes, os, stat, sys, urllib.error, urllib.parse, urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
MEDIA = REPO / "public" / "films-media"
CRED = Path.home() / ".config" / "r2" / "dsakarle.env"
CACHE = "public, max-age=31536000, immutable"
TYPES = {".mp4": "video/mp4", ".webm": "video/webm", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png",
         ".vtt": "text/vtt; charset=utf-8", ".json": "application/json"}
ORIGIN = "https://dsakarle.ayushchougula.in"


def files(only):
    out = []
    for p in sorted(MEDIA.rglob("*")):
        if not p.is_file() or p.name.startswith("."):
            continue
        rel = p.relative_to(MEDIA).as_posix()
        if only and rel.split("/")[0] not in only:
            continue
        out.append((rel, p))
    return out


def ctype(p):
    return TYPES.get(p.suffix.lower()) or mimetypes.guess_type(p.name)[0] or "application/octet-stream"


def digest(p, algo):
    h = hashlib.new(algo)
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def creds():
    if not CRED.exists():
        sys.exit(f"No credentials file. Create {CRED} (chmod 600) with the five R2_ lines in this script's header.")
    if stat.S_IMODE(CRED.stat().st_mode) & 0o077:
        sys.exit(f"{CRED} is readable by others. Run: chmod 600 {CRED}")
    env = {}
    for line in CRED.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    need = ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET", "R2_PUBLIC_BASE"]
    missing = [k for k in need if not env.get(k)]
    if missing:
        sys.exit(f"{CRED} is missing: {', '.join(missing)}")
    env["R2_PUBLIC_BASE"] = env["R2_PUBLIC_BASE"].rstrip("/")
    return env


class R2:
    """Just enough S3 (HEAD and PUT object) for R2, signed with AWS Signature V4."""

    def __init__(self, env):
        self.key_id, self.secret = env["R2_ACCESS_KEY_ID"], env["R2_SECRET_ACCESS_KEY"]
        self.host = f"{env['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com"
        self.bucket = env["R2_BUCKET"]
        self.region = "auto"

    def _sign(self, method, path, headers, payload_hash, now=None):
        now = now or datetime.datetime.now(datetime.timezone.utc)
        amz, day = now.strftime("%Y%m%dT%H%M%SZ"), now.strftime("%Y%m%d")
        headers = {**headers, "host": self.host, "x-amz-date": amz, "x-amz-content-sha256": payload_hash}
        names = sorted(k.lower() for k in headers)
        lower = {k.lower(): str(v).strip() for k, v in headers.items()}
        canon = "\n".join([method, path, "", "".join(f"{n}:{lower[n]}\n" for n in names), ";".join(names), payload_hash])
        scope = f"{day}/{self.region}/s3/aws4_request"
        to_sign = "\n".join(["AWS4-HMAC-SHA256", amz, scope, hashlib.sha256(canon.encode()).hexdigest()])
        k = ("AWS4" + self.secret).encode()
        for part in (day, self.region, "s3", "aws4_request"):
            k = hmac.new(k, part.encode(), hashlib.sha256).digest()
        sig = hmac.new(k, to_sign.encode(), hashlib.sha256).hexdigest()
        headers["Authorization"] = (f"AWS4-HMAC-SHA256 Credential={self.key_id}/{scope}, "
                                    f"SignedHeaders={';'.join(names)}, Signature={sig}")
        return headers

    def _path(self, key):
        return "/" + urllib.parse.quote(self.bucket) + "/" + urllib.parse.quote(key, safe="/")

    def head(self, key):
        path = self._path(key)
        h = self._sign("HEAD", path, {}, hashlib.sha256(b"").hexdigest())
        req = urllib.request.Request(f"https://{self.host}{path}", method="HEAD", headers=h)
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return {"etag": r.headers.get("ETag", "").strip('"'), "size": int(r.headers.get("Content-Length", -1))}
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            raise SystemExit(f"HEAD {key}: HTTP {e.code} (check the token can read the bucket)")

    def put(self, key, p, sha256):
        path = self._path(key)
        size = p.stat().st_size
        h = self._sign("PUT", path, {"content-type": ctype(p), "cache-control": CACHE, "content-length": size}, sha256)
        with open(p, "rb") as f:
            req = urllib.request.Request(f"https://{self.host}{path}", data=f, method="PUT", headers=h)
            try:
                with urllib.request.urlopen(req, timeout=1800) as r:
                    return r.headers.get("ETag", "").strip('"')
            except urllib.error.HTTPError as e:
                body = e.read()[:300].decode("utf-8", "replace")
                raise SystemExit(f"PUT {key}: HTTP {e.code} {body}")


def human(n):
    return f"{n / 1e9:.2f} GB" if n >= 1e9 else f"{n / 1e6:.1f} MB"


def upload(items, dry):
    total = sum(p.stat().st_size for _, p in items)
    print(f"{len(items)} files, {human(total)} in {MEDIA.relative_to(REPO)}")
    if dry:
        for rel, p in items:
            print(f"  {human(p.stat().st_size):>9}  {ctype(p):24} {rel}")
        return
    r2 = R2(creds())
    sent = skipped = 0
    for i, (rel, p) in enumerate(items, 1):
        md5 = digest(p, "md5")
        have = r2.head(rel)
        if have and have["etag"] == md5 and have["size"] == p.stat().st_size:
            skipped += 1
            continue
        etag = r2.put(rel, p, digest(p, "sha256"))
        if etag != md5:
            raise SystemExit(f"{rel}: R2 stored a different checksum ({etag} vs {md5}). Stopped.")
        sent += p.stat().st_size
        print(f"[{i}/{len(items)}] {human(p.stat().st_size):>9}  {rel}", flush=True)
    print(f"done: uploaded {human(sent)}, {skipped} unchanged files skipped")


def verify(items):
    base = creds()["R2_PUBLIC_BASE"]
    bad = 0
    for rel, p in items:
        url = f"{base}/{urllib.parse.quote(rel, safe='/')}"
        req = urllib.request.Request(url, method="HEAD", headers={"Origin": ORIGIN, "User-Agent": "dsakarle-media-check"})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                h = r.headers
                problems = []
                if int(h.get("Content-Length", -1)) != p.stat().st_size:
                    problems.append(f"size {h.get('Content-Length')} != {p.stat().st_size}")
                if h.get("Content-Type", "").split(";")[0] != ctype(p).split(";")[0]:
                    problems.append(f"type {h.get('Content-Type')}")
                if h.get("Access-Control-Allow-Origin") not in ("*", ORIGIN):
                    problems.append("no CORS header (captions and video will fail with crossOrigin)")
        except urllib.error.HTTPError as e:
            problems = [f"HTTP {e.code}"]
        except urllib.error.URLError as e:
            problems = [f"unreachable: {e.reason}"]
        if problems:
            bad += 1
            print(f"FAIL {rel}: {'; '.join(problems)}")
    print(f"{len(items) - bad}/{len(items)} files served correctly from {base}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--verify", action="store_true")
    ap.add_argument("--only", action="append", help="a film folder under public/films-media (repeatable)")
    a = ap.parse_args()
    items = files(set(a.only or []))
    if not items:
        sys.exit("Nothing to upload.")
    verify(items) if a.verify else upload(items, a.dry_run)
