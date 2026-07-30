#!/bin/bash
# 渲染 Chrome 商店素材：HTML → 无头 Chrome → PNG
# 用法：bash store-assets/render.sh
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

if [ ! -x "$CHROME" ]; then
  echo "未找到 Chrome：$CHROME" >&2
  exit 1
fi

render() {
  local html="$1" out="$2" w="$3" h="$4"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=1 --window-size="$w,$h" \
    --screenshot="$DIR/$out" "file://$DIR/html/$html" >/dev/null 2>&1
  echo "✓ $out (${w}x${h})"
}

render screenshot-1-images.html screenshot-1-images.png 1280 800
render screenshot-2-video.html  screenshot-2-video.png  1280 800
render screenshot-3-batch.html  screenshot-3-batch.png  1280 800
render tile-small.html          tile-small.png          440  280
render tile-marquee.html        tile-marquee.png        1400 560

echo "完成，产物位于 $DIR/"
