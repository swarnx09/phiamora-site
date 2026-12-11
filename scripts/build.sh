#!/bin/sh
# production build: minify js/css/html in public/ (runs in CI before deploy)
set -eu
ESBUILD=${ESBUILD:-"npx --yes esbuild@0.28.2"}
cd public

for f in assets/js/render.js assets/js/fx3d.js assets/js/mascot.js assets/js/app.js admin/defaults.js; do
  $ESBUILD "$f" --minify --format=iife --legal-comments=none --log-level=warning --allow-overwrite --outfile="$f"
done
$ESBUILD admin/admin.js --minify --format=esm --legal-comments=none --log-level=warning --allow-overwrite --outfile=admin/admin.js

for f in assets/css/site.css assets/css/tw.css admin/admin.css; do
  $ESBUILD "$f" --minify --legal-comments=none --log-level=warning --allow-overwrite --outfile="$f"
done

for f in index.html 404.html admin/index.html; do
  sed -e 's/^[[:space:]]*//' -e '/^$/d' "$f" > "$f.tmp" && mv "$f.tmp" "$f"
done

echo "build ok"
