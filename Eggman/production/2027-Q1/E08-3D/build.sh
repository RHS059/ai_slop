#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
(cd studio-film/town/Town-Source && npm ci && bash engine/build.sh)
cd zones/E08
python3 captions.py
node contact-check.mjs
LP_NUM_THREADS=3 node render.mjs 63,273,483,693,903,1113,1323,1533,1743,1953,2163,2373
if [[ ${1:-proof} == render ]]; then
  bash draw.sh
  if [[ -n ${PRIVATE_AUDIO:-} ]]; then
    python3 finish.py --audio "$PRIVATE_AUDIO"
  else
    python3 finish.py
  fi
fi
