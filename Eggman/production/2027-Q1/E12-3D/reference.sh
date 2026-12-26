#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p proof
export WIDTH=540 LP_NUM_THREADS=2
node --input-type=module -e 'import {cuts} from "./scene.mjs";console.log(JSON.stringify(cuts,null,2))' > shots.json
node render.mjs "$(python3 - <<'PY'
import json,math
q=[math.ceil(t*60-.0001) for t,n in json.load(open("shots.json"))]+[2460]
frames={min(2459,i+j) for i in range(0,2460,180) for j in (0,60,179)}
for i,j in zip(q,q[1:]):frames.update([i,j-1,(i+j)//2])
print(','.join(map(str,sorted(frames))))
PY
)"
