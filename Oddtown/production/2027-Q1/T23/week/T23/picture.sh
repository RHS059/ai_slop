#!/bin/bash
# Run from a built Oddtown studio. Captions are burned in after the grade.
set -euo pipefail
out="${1:-week/T23/picture.mp4}"
node week/T23/scene.mjs
export PIPE=1 FAST=1 LP_NUM_THREADS=2
node engine/weekly-ring.cjs 540 all "$(dirname "$out")" "$PWD/week/T23/project.json" \
 | ffmpeg -nostdin -v error -n -f rawvideo -s 540x960 -pix_fmt rgba -r 60 -i - \
   -filter_threads 2 -vf 'vflip,format=yuv420p,eq=saturation=1.17:contrast=1.085,scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,ass=week/T23/captions.ass' \
   -c:v libx264 -threads 3 -preset superfast -crf 17 -maxrate 14500k -bufsize 16M -g 120 \
   -color_primaries bt709 -colorspace bt709 -color_trc bt709 -metadata title="I Ordered a Little Rain" \
   -metadata artist="Oddtown" -movflags +faststart "$out"
