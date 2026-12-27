#!/usr/bin/env bash
set -euo pipefail
out=${1:-review-T59}
mkdir -- "$out"
node week/T59/scene.mjs
FAST=1 LP_NUM_THREADS=3 PIPE=1 node engine/weekly-ring.cjs 540 all "$out/frames" "$PWD/week/T59/project.json" 2> "$out/render.log" | ffmpeg -v error -threads 1 -y -f rawvideo -s 540x960 -pix_fmt rgba -r 60 -i - -filter_threads 1 -vf 'vflip,format=yuv420p,eq=saturation=1.17:contrast=1.085,scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,ass=week/T59/captions.ass' -an -c:v libx264 -threads 2 -preset veryfast -crf 16 -g 120 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -y "$out/T59-picture.mp4"
ffprobe -v error -show_entries stream=width,height,nb_frames,r_frame_rate,duration -of csv=p=0 "$out/T59-picture.mp4" | grep '1080,1920,60/1,38.000000,2280'
