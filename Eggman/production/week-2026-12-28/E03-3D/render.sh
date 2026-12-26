#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -e paint.so || paint.cpp -nt paint.so || atmosphere.hpp -nt paint.so || ! -e meshes/knuckles.npz || ! -e meshes/model.npz || ! -e meshes/props.npz ]]; then
  bash build.sh
fi
python3 run.py E03 0 2700 "${WORKERS:-4}"
if [[ -f mix.wav ]]; then
  sound=(-i mix.wav)
else
  sound=(-f lavfi -i anullsrc=r=48000:cl=stereo:d=45)
fi
ffmpeg -hide_banner -loglevel error -nostdin -y \
  -framerate 60 -i renders/E03/%04d.png "${sound[@]}" -t 45 \
  -vf "scale=1080:1920:flags=lanczos:out_color_matrix=bt709,setsar=1,format=yuv420p,ass=captions.ass" \
  -c:v libx264 -preset fast -threads 4 -crf 16 -g 120 -color_primaries bt709 -colorspace bt709 \
  -color_trc bt709 -c:a aac -ar 48000 -ac 2 -b:a 192k -movflags +faststart E03.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,nb_frames,duration,r_frame_rate -of json E03.mp4
