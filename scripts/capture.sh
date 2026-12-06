#!/usr/bin/env bash
# Regenerate social preview images from the live 3D scene (needs `pnpm preview` on :4173 and Google Chrome).
set -euo pipefail
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
URL="${URL:-http://localhost:4173}"
shot() { "$CHROME" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars \
  --window-size="$1" --virtual-time-budget=9000 --screenshot="$2" "$3" >/dev/null 2>&1; }
shot 1200,630 public/og.png "$URL/?t=4&og=1"
echo "wrote public/og.png"
