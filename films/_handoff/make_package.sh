#!/usr/bin/env bash
# make_package.sh: build the shorts hand-off package for a collaborator (no media, no secrets, no personal paths).
# Output: films/_handoff/dist/dsakarle-shorts-kit.zip
set -euo pipefail
R=$(cd "$(dirname "$0")/../.." && pwd)
OUT=$R/films/_handoff/dist
ST=$(mktemp -d)/dsakarle
mkdir -p "$ST" "$OUT"
cd "$R"

# 1. The repo: tracked + untracked files git doesn't ignore, minus media, renders, voice inboxes and private docs.
git ls-files -z --cached --others --exclude-standard | tr '\0' '\n' | grep -vE \
  -e '^films/_lessons/[^/]+/[^/]*3d[^/]*/(audio|build|out|video|keyframes|stand-in)/' \
  -e '^films/_lessons/[^/]+/(render|audio)[^/]*\.log$' -e '^films/_lessons/[^/]+/(review|stand-in)/' \
  -e '^films/_review/' -e '^films/_handoff/dist/' -e '^films/_kit3d/out/' -e '__pycache__' \
  -e '^docs/[^/]*$' -e '^dsakarle-films\.bundle$' -e '^\.claude/settings\.local\.json$' \
  -e '\.(mp4|mov|wav|mp3|m4a|zip|log)$' \
  | while IFS= read -r f; do [ -f "$f" ] && echo "$f"; done > "$ST.list"
rsync -a --files-from="$ST.list" "$R/" "$ST/"

mkdir -p "$ST/docs"; cp docs/{DESIGN.md,DESIGN_SYSTEM.md,CONTENT_GUIDE.md} "$ST/docs/"   # style and writing rules only

# 2. The voice tooling and cast (no recordings, no inboxes).
mkdir -p "$ST/films/_review/voice-scripts/gemini-task" "$ST/films/_review/voice-scripts/FOR-GEMINI"
cp films/_review/voice-scripts/gemini-task/{CAST.md,TEMPLATE.md,make_prompt.py} "$ST/films/_review/voice-scripts/gemini-task/"
cp films/_review/voice-scripts/FOR-GEMINI/{README.md,tries-prompt.md} "$ST/films/_review/voice-scripts/FOR-GEMINI/"

# 3. Style references: one poster per lesson film.
mkdir -p "$ST/films/_handoff/reference"
for p in public/films-media/*/poster-light.webp; do s=$(basename "$(dirname "$p")"); [[ $s == *__* ]] || cp "$p" "$ST/films/_handoff/reference/$s.webp"; done

# 4. The learn-video skill (TTS, QA, render lock). The collaborator copies it to ~/.claude/skills/learn-video.
mkdir -p "$ST/tools"
rsync -a --exclude __pycache__ ~/.claude/skills/learn-video/ "$ST/tools/learn-video-skill/"

# 5. Strip personal paths and the Drive location from text files.
grep -rlI --exclude-dir=node_modules -e "/Users/$USER" -e "GoogleDrive-" "$ST" 2>/dev/null | while IFS= read -r f; do
  case $f in *.sh) ROOT='$(cd "$(dirname "$0")/../.." \&\& pwd)';; *) ROOT='<repo root>';; esac
  sed -i '' -e "s#/Users/$USER/Desktop/Ayush/Projects/dsakarle#$ROOT#g" \
            -e "s#/Users/$USER#~#g" \
            -e 's#\$HOME/Library/CloudStorage/GoogleDrive-[^"]*#${FILMS_DRIVE_DIR:-$HOME/DSA-Karle-Films}#g' \
            -e 's#Path.home() / "Library/CloudStorage/GoogleDrive-[^"]*"#Path(os.environ.get("FILMS_DRIVE_DIR", str(Path.home() / "DSA-Karle-Films")))#g' "$f"
done

# 6. Refuse to ship anything that looks personal or secret.
if grep -rIEn --exclude-dir=node_modules -e "/Users/$USER" -e "$USER@" -e 'GoogleDrive-' -e 'quensulting' \
     -e 'AIza[0-9A-Za-z_-]{20}' -e 'sk-[A-Za-z0-9]{20}' -e 'BEGIN [A-Z ]*PRIVATE KEY' "$ST" | grep -v 'make_package.sh'; then
  echo "STOP: personal or secret text found above; package not written"; exit 1
fi

rm -f "$OUT/dsakarle-shorts-kit.zip"
(cd "$(dirname "$ST")" && zip -qr "$OUT/dsakarle-shorts-kit.zip" dsakarle)
echo "wrote $OUT/dsakarle-shorts-kit.zip ($(du -h "$OUT/dsakarle-shorts-kit.zip" | cut -f1), $(wc -l < "$ST.list" | tr -d ' ') repo files)"
