#!/bin/sh
# Exporta una página de esta carpeta a PNG con Chrome sin ventana.
#   ./exportar.sh                                       la de Bits & Builds (1080×1080)
#   ./exportar.sh qr-descarga.html piko-qr-descarga.png 1080 1350
cd "$(dirname "$0")"
PAGINA="${1:-bits-and-builds.html}"
SALIDA="${2:-piko-bits-and-builds.png}"
ANCHO="${3:-1080}"
ALTO="${4:-1080}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size="$ANCHO,$ALTO" --virtual-time-budget=4000 \
  --screenshot="$PWD/$SALIDA" "file://$PWD/$PAGINA"
