#!/bin/bash
# 渲染 Chrome 商店素材：HTML → 无头 Chrome → PNG
# 用法：bash store-assets/render.sh
# 多语言：18 种 locale 各渲染 3 张 1280x800 截图，输出到 screenshots/<locale>/；
# tile-small / tile-marquee（商店图标/横幅，非截图）固定渲染中文版。
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

if [ ! -x "$CHROME" ]; then
  echo "未找到 Chrome：$CHROME" >&2
  exit 1
fi

LOCALES="ar de en en_GB es fil fr id it ja ko ms pt_BR ru th vi zh_CN zh_TW"

render() {
  local html="$1" out="$2" w="$3" h="$4"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=1 --window-size="$w,$h" \
    --screenshot="$DIR/$out" "file://$DIR/html/$html" >/dev/null 2>&1
  echo "✓ $out (${w}x${h})"
}

mkdir -p "$DIR/screenshots"

for loc in $LOCALES; do
  mkdir -p "$DIR/screenshots/$loc"
  render "screenshot-1-images.html?lang=$loc" "screenshots/$loc/screenshot-1-images.png" 1280 800
  render "screenshot-2-video.html?lang=$loc"  "screenshots/$loc/screenshot-2-video.png"  1280 800
  render "screenshot-3-batch.html?lang=$loc"  "screenshots/$loc/screenshot-3-batch.png"  1280 800
done

# 顶部保留一份中文版 1280x800 截图（默认语言，兼容旧引用）
render screenshot-1-images.html screenshot-1-images.png 1280 800
render screenshot-2-video.html  screenshot-2-video.png  1280 800
render screenshot-3-batch.html  screenshot-3-batch.png  1280 800

render tile-small.html          tile-small.png          440  280
render tile-marquee.html        tile-marquee.png        1400 560

echo "完成，多语言截图位于 $DIR/screenshots/，其余产物位于 $DIR/"
