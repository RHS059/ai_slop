#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"/..
mkdir -p masters
export LP_NUM_THREADS=3 PIPE=1
sha256sum shot13/manifest.json shot13/geometry.bin >masters/shot13.tmp.sha
function render_segment() {
  local begin="$1"
  local output="masters/shot13-$begin"
  node engine/run.mjs shot13 540 "$(seq -s, "$begin" "$((begin+99))")" 2>"$output.log" | ffmpeg -nostdin -v error -threads 1 -f rawvideo -s 540x960 -pix_fmt rgba -r 60 -i - -filter_threads 1 -vf 'vflip,format=yuv444p' -threads 1 -c:v libx264 -preset ultrafast -crf 9 -g 60 -y "$output.mp4"
}
date
for begin in 0 100 200; do render_segment "$begin" & done; wait
printf "file 'shot13-%s.mp4'\n" 0 100 200 >masters/segments.txt
sha256sum --quiet -c masters/shot13.tmp.sha
ffmpeg -nostdin -v error -f concat -safe 1 -i masters/segments.txt -c copy -y masters/shot13.tmp.mp4
python3 - <<'PY'
import json
r=[json.load(open('shot13/timings-%s.json'%n))for n in (0,100,200)]
a=r[0].copy();t=sum([b['drawMS']for b in r],[])
assert len(t)==300
a.update(frames=300,ms=max(q['ms']for q in r),drawMS=t,median=sorted(t)[150],p95=sorted(t)[285],segments=3)
json.dump(a,open('shot13/timings.json','w'))
PY
mv masters/shot13.tmp.mp4 masters/shot13.mp4
mv masters/shot13.tmp.sha masters/shot13.sha
date
