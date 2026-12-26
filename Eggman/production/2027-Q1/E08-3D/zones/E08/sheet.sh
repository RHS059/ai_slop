#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
master="${1:-E08-Sonic-Needs-You-to-Slow-Down.mp4}"
select=$(python3 -c 'print("+".join("eq(n,%d)"%f for f in (54,138,212,365,476,546,675,799,937,1012,1140,1296,1445,1544,1632,1708,1776,1873,1970,2060,2174,2282,2362,2444)))')
ffmpeg -v error -threads 3 -i "$master" -an -filter_threads 1 -vf "select='$select',scale=243:432:flags=lanczos,tile=6x4:padding=5:margin=6:color=0x162131" -frames:v 1 -q:v 2 -y proof/shot-proof.jpg
