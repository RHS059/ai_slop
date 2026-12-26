#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
master="${1:-../E09-Someone-Knocked-on-Your-Submarine.mp4}"
select=$(python3 -c 'print("+".join("eq(n,%d)"%f for f in (43,122,237,388,531,641,750,852,963,1053,1165,1236,1372,1455,1613,1742,1876,1968,2152,2262,2319,2410,2550,2675)))')
ffmpeg -nostdin -v error -threads 3 -i "$master" -an -filter_threads 1 -vf "select='$select',scale=243:432:flags=lanczos,tile=6x4:padding=5:margin=6:color=0x162131" -frames:v 1 -q:v 2 -y proof/shot-proof.jpg
