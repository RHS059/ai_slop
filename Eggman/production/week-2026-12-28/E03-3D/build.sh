#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export OPENBLAS_NUM_THREADS=1
python3 restore_winch.py
${CXX:-g++} -std=c++17 -O3 -ffast-math -fPIC -shared paint.cpp -o paint.so
python3 pair.py knuckles
python3 eggman.py
python3 props.py
