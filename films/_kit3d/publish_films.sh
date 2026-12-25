#!/usr/bin/env bash
# publish_films.sh: put the finished films online from the Oracle server, start to finish. Safe to re-run.
#   1. check the DNS record   2. upload new or changed media   3. install the web server block if it changed
#   4. check every file from the public address   5. point content/films at it   6. npm run check, then a build
# It stops at the first problem and never commits, pushes or merges. The website itself deploys from main on Vercel.
set -euo pipefail
cd "$(dirname "$0")/../.."
NAME=dsakarle-media.ayushchougula.in; IP=130.210.20.132; BASE=https://$NAME
CONF=films/_kit3d/oracle-media.caddy
SSH=(ssh -o BatchMode=yes -o ConnectTimeout=15 -o StrictHostKeyChecking=yes -o "UserKnownHostsFile=$HOME/.ssh/known_hosts")

echo "== 1. DNS"
got=$(dig +short "$NAME" @1.1.1.1 | tr '\n' ' ')
if [[ "$got" != "$IP " ]]; then
  echo "$NAME points to: ${got:-nothing}"
  echo "In Cloudflare DNS for ayushchougula.in add: type A, name dsakarle-media, address $IP, proxy OFF (DNS only)."
  exit 1
fi

echo "== 2. Upload"
python3 films/_kit3d/oracle_media.py

echo "== 3. Web server"
"${SSH[@]}" pawsos-oracle 'mkdir -p ~/dsakarle && cat > ~/dsakarle/oracle-media.caddy' < "$CONF"
# The live Caddyfile also serves PawsOS: back it up, validate, reload, check PawsOS, and put it back on any failure.
"${SSH[@]}" pawsos-oracle 'bash -s' <<'R'
set -eu
new=~/dsakarle/oracle-media.caddy; dst=/etc/caddy/dsakarle-media.caddy; main=/etc/caddy/Caddyfile
line="import $dst"
if sudo cmp -s "$new" "$dst" && sudo grep -qxF "$line" "$main"; then echo "already installed"; exit 0; fi
bak=/etc/caddy/Caddyfile.bak-$(date -u +%Y%m%dT%H%M%SZ)
sudo cp -p "$main" "$bak"
had=0; if sudo test -e "$dst"; then had=1; sudo cp -p "$dst" "$dst.prev"; fi
before=$(curl -s -m 10 -o /dev/null -w '%{http_code}' https://goa.ayushchougula.in/ || true)
undo() {
  echo "Problem: putting the old web server settings back"
  sudo cp -p "$bak" "$main"
  if [ $had = 1 ]; then sudo cp -p "$dst.prev" "$dst"; else sudo rm -f "$dst"; fi
  sudo systemctl reload caddy || true
  exit 1
}
sudo install -m 644 "$new" "$dst"
sudo grep -qxF "$line" "$main" || printf '\n%s\n' "$line" | sudo tee -a "$main" >/dev/null
sudo bash -c 'set -a; . /etc/default/caddy; set +a; caddy adapt --adapter caddyfile --config /etc/caddy/Caddyfile >/dev/null' || undo
sudo systemctl reload caddy || undo
sleep 2
after=$(curl -s -m 10 -o /dev/null -w '%{http_code}' https://goa.ayushchougula.in/ || true)
[ "$before" = "$after" ] || undo
echo "installed (backup $bak); PawsOS answers $after as before"
R
for i in $(seq 1 12); do curl -sf -m 10 -o /dev/null "$BASE/arrays/light-720.mp4" -r 0-9 && break; [ "$i" = 12 ] && { echo "No answer on $BASE yet (certificate?)"; exit 1; }; sleep 5; done

echo "== 4. Check every file"
python3 films/_kit3d/oracle_media.py --verify "$BASE"

echo "== 5. Links"
node films/_kit3d/media_base.mjs "$BASE"

echo "== 6. Site checks"
npm run check
npm run build
echo "Ready: commit content/films, open the pull request into main, check the Vercel preview, merge."
