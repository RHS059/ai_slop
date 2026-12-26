#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p work
export LP_NUM_THREADS="${LP_NUM_THREADS:-2}" PIPE=1 WIDTH=540
jobs="${JOBS:-3}"
run_segment() {
    local first=$1 last=$2 file="work/part-$1"
    if [[ -s "$file.mp4" ]]; then return 0; fi
    node render.mjs "$first:$last" 2>"$file.log" | ffmpeg -v error -xerror -nostdin -threads 1 -f rawvideo -s 540x960 -pix_fmt rgba -r 60 -i - -filter_threads 1 -vf 'vflip,format=yuv444p' -threads 1 -c:v libx264 -preset superfast -crf 15 -g 60 -y "$file.part.mp4"
    test "$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$file.part.mp4")" -eq "$((last-first))"
    mv "$file.part.mp4" "$file.mp4"
    tail -1 "$file.log"
}
export -f run_segment
: >work/segments.txt
for ((f=0; f<2340; f+=180)); do
  printf "file 'part-%s.mp4'\n" "$f" >>work/segments.txt
  printf '%s %s\n' "$f" "$((f+180>2340?2340:f+180))"
done | xargs -n 2 -P "$jobs" bash -euo pipefail -c 'run_segment "$1" "$2"' _
