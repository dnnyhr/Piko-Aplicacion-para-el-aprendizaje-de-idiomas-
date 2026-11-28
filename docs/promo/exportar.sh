#!/bin/sh
# Exporta bits-and-builds.html a PNG de 1080×1080 con Chrome sin ventana.
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1080,1080 --virtual-time-budget=4000 \
  --screenshot="$PWD/piko-bits-and-builds.png" "file://$PWD/bits-and-builds.html"
