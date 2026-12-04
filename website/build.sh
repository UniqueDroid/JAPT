#!/usr/bin/env bash
# Builds the GitHub Pages site into _site/:
#   /            → website/index.html (home page)
#   /brand/      → docs/brand/ (logos, tokens)
#   /screenshots → docs/screenshot-*.png
#   /live-demo/  → the real JAPT app from the repository root
# Test locally:  ./website/build.sh && python3 -m http.server 8080 -d _site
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
echo "Site built in $OUT/"
