#!/usr/bin/env bash
# Apply the stills' original OIDN 1.x finishing settings.
set -euo pipefail
src=$(cd "$(dirname "$0")" && pwd)
case "${1:-}" in
    04) retain=.12 ;;
    05) retain=.065 ;;
    06) retain=.092 ;;
    *) echo 'Usage: OIDN_LIB=/path/to/libOpenImageDenoise.so.1.4.3 bash finish.sh 05 input.png output.png' >&2; exit 2;;
esac
: "${OIDN_LIB:?Set OIDN_LIB to the library file}"
[ ! -e "$3" ] || { echo 'Output already exists.' >&2; exit 1; }
work=$(mktemp -d)
trap 'rm -f "$work/libOpenImageDenoise.so.1" "$work/denoise"; rmdir "$work"' EXIT
ln -s "$(realpath "$OIDN_LIB")" "$work/libOpenImageDenoise.so.1"
g++ -std=c++17 -O2 "$src/finish.cpp" "$OIDN_LIB" -o "$work/denoise"
export LD_LIBRARY_PATH="$work:${LD_LIBRARY_PATH:-}"
read -r w h < <(identify -format '%w %h\n' "$2")
convert "$2" -alpha off -depth 8 rgb:- | "$work/denoise" "$w" "$h" "$retain" "$1" | convert -size "${w}x${h}" -depth 8 rgb:- -colorspace sRGB -define png:color-type=2 "$3"
