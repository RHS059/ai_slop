#!/bin/bash
# Captioned, silent picture only. Run the checked Sound workflow for final delivery.
set -euo pipefail
cd "$(dirname "$0")"
tag="${1:-}"
out="${2:-}"
if [[ ! "$tag" =~ ^T(22|23|24)$ || ! -s "week/$tag/project.json" || "$out" != *.mp4 || -e "$out" ]]; then
  echo "Usage: bash picture.sh T23 unused-picture.mp4" >&2
  exit 2
fi
export PIPE=1 FAST=1 LP_NUM_THREADS=2
mkdir -p "$(dirname "$out")"
node engine/weekly-ring.cjs 540 all "$(dirname "$out")" "$PWD/week/$tag/project.json" \
 | ffmpeg -nostdin -v error -n -f rawvideo -s 540x960 -pix_fmt rgba -r 60 -i - \
   -filter_threads 2 -vf "vflip,format=yuv420p,eq=saturation=1.17:contrast=1.085,scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,ass=week/$tag/captions.ass" \
   -c:v libx264 -threads 3 -preset superfast -crf 17 -maxrate 14500k -bufsize 16M -g 120 \
   -color_primaries bt709 -colorspace bt709 -color_trc bt709 -metadata title="$tag (picture draft)" \
   -metadata artist="Oddtown" -movflags +faststart "$out"

