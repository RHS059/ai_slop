#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"/..
mkdir -p masters
export LP_NUM_THREADS=${LP_NUM_THREADS:-3} PIPE=1
width=${WIDTH:-540}
height=$((width*16/9))
for shot in "$@"; do
  dir=shot$(printf '%02d' "$shot")
  output=masters/$dir
  sha256sum "$dir/manifest.json" "$dir/geometry.bin" > "$output.tmp.sha"
  date
  echo "Rendering $dir"
  node engine/run.mjs "$dir" "$width" all 2>"$output.log" | ffmpeg -nostdin -v error -threads 1 -f rawvideo -s "${width}x${height}" -pix_fmt rgba -r 60 -i - -filter_threads 1 -vf 'vflip,format=yuv444p' -threads 1 -c:v libx264 -preset ultrafast -crf 9 -g 60 -y "$output.tmp.mp4"
  sha256sum --quiet -c "$output.tmp.sha"
  n=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$output.tmp.mp4")
  [ "$n" -eq "$(python3 -c "import json; q=json.load(open('timeline.json'))[$shot-1]; print(q['end']-q['start'])")" ]
  mv "$output.tmp.mp4" "$output.mp4"
  mv "$output.tmp.sha" "$output.sha"
  tail -1 "$output.log"
  date
done
