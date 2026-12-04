#!/usr/bin/env bash
# Builds the GitHub Pages site into _site/:
#   /            → website/index.html (home page)
#   /brand/      → docs/brand/ (logos, tokens)
#   /screenshots → docs/screenshot-*.png
#   /app/        → the JAPT web app from the repository root
#   /live-demo/  → redirect to /app/ (old URL)
# Test locally:  ./website/build.sh && python3 -m http.server 8080 -d _site
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:-_site}"
rm -rf "$OUT"
mkdir -p "$OUT/brand" "$OUT/screenshots" "$OUT/app" "$OUT/live-demo"

cp website/index.html "$OUT/"
cp docs/brand/favicon.ico "$OUT/"
cp -r docs/brand/. "$OUT/brand/"
cp docs/screenshot-*.png "$OUT/screenshots/"

for f in index.html manifest.webmanifest sw.js LICENSE THIRD-PARTY-NOTICES.md; do
  cp "$f" "$OUT/app/"
done
for d in css js icons vendor; do
  cp -r "$d" "$OUT/app/"
done

# old URL /live-demo/ → /app/ (keeps existing links working)
cat > "$OUT/live-demo/index.html" <<'HTML'
<!doctype html>
<meta charset="utf-8">
<title>JAPT</title>
<meta http-equiv="refresh" content="0; url=../app/">
<link rel="canonical" href="../app/">
<script>location.replace('../app/' + location.search + location.hash);</script>
<a href="../app/">JAPT web app</a>
HTML

touch "$OUT/.nojekyll"
echo "Site built in $OUT/"
