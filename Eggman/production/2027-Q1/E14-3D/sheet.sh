#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
master="${1:-../E14-Sonic-Waits-for-the-Green-Light.mp4}"
select=$(python3 - <<'PY'
import json
cuts=json.load(open("shots.json"))
print("+".join("eq(n,%d)"%(int(30*(a+b))) for i,((a,name),(b,_)) in enumerate(zip(cuts,cuts[1:]+[[44,'']]))))
PY
)
ffmpeg -nostdin -v error -threads 3 -i "$master" -an -filter_threads 1 -vf "select='$select',scale=243:432:flags=lanczos,tile=6x4:padding=5:margin=6:color=0x162131" -frames:v 1 -q:v 2 -y proof/shot-proof.jpg
