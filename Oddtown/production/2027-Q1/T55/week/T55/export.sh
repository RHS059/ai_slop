#!/usr/bin/env bash
set -euo pipefail
out=${1:-review-T55}
mkdir -- "$out"
node week/T55/scene.mjs
FAST=1 LP_NUM_THREADS=3 PIPE=1 node engine/weekly-ring.cjs 540 all "$out/frames" "$PWD/week/T55/project.json" 2> "$out/render.log" | ffmpeg -v error -threads 1 -y -f rawvideo -s 540x960 -pix_fmt rgba -r 60 -i - -filter_threads 1 -vf 'vflip,format=yuv420p,eq=saturation=1.17:contrast=1.085' -an -c:v libx264 -threads 2 -preset veryfast -crf 12 -g 90 -movflags +faststart "$out/color.mp4"
ffprobe -v error -show_entries stream=nb_frames,r_frame_rate,duration -of csv=p=0 "$out/color.mp4" | grep '60/1,39.000000,2340'
ffmpeg -threads 1 -v error -i "$out/color.mp4" -filter_threads 2 -vf 'scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,ass=week/T55/captions.ass' -an -c:v libx264 -threads 3 -preset veryfast -crf 15 -g 120 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -y "$out/T55-picture.mp4"
ffprobe -v error -show_entries stream=width,height,nb_frames,r_frame_rate,duration -of csv=p=0 "$out/T55-picture.mp4" | grep '1080,1920,60/1,39.000000,2340'
