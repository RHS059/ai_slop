#!/bin/bash
# Run from the studio root and specify an unused output file.
set -euo pipefail
out="${1:-week/T25/T25-picture.mp4}"
node week/T25/scene.mjs
export PIPE=1 FAST=1 LP_NUM_THREADS=3
node engine/weekly-ring.cjs 540 all "$(dirname "$out")" "$PWD/week/T25/project.json" \
 | ffmpeg -nostdin -v error -n -threads 1 -f rawvideo -s 540x960 -pix_fmt rgba -r 60 -i - \
   -filter_threads 2 -vf 'vflip,format=yuv420p,eq=saturation=1.17:contrast=1.085,scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,ass=week/T25/captions.ass' \
   -c:v libx264 -threads 3 -preset superfast -crf 17 -maxrate 14500k -bufsize 16M -g 120 \
   -color_primaries bt709 -colorspace bt709 -color_trc bt709 -metadata title="Sunday on Wheels" \
   -metadata artist="Oddtown" -movflags +faststart "$out"
ffprobe -v error -show_entries stream=nb_frames,r_frame_rate,duration -of csv=p=0 "$out" | grep -F '60/1,40.000000,2400'
