#!/usr/bin/env bash
# Baut die GitHub-Pages-Seite nach _site/:
#   /            → website/index.html (Startseite)
#   /brand/      → docs/brand/ (Logos, Tokens)
#   /screenshots → docs/screenshot-*.png
#   /live-demo/  → die echte JAPT-App aus dem Repo-Root
# Lokal testen:  ./website/build.sh && python3 -m http.server 8080 -d _site
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:-_site}"
rm -rf "$OUT"
mkdir -p "$OUT/brand" "$OUT/screenshots" "$OUT/live-demo"

cp website/index.html "$OUT/"
cp docs/brand/favicon.ico "$OUT/"
cp -r docs/brand/. "$OUT/brand/"
cp docs/screenshot-*.png "$OUT/screenshots/"

for f in index.html manifest.webmanifest sw.js LICENSE THIRD-PARTY-NOTICES.md; do
  cp "$f" "$OUT/live-demo/"
done
for d in css js icons vendor; do
  cp -r "$d" "$OUT/live-demo/"
done

touch "$OUT/.nojekyll"
echo "Seite gebaut in $OUT/"
