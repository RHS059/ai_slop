#!/bin/sh
set -eu
cd "$(dirname "$0")"
g++ -std=c++17 -O2 -fPIC -shared bridge.cpp -o bridge.node -l:libEGL.so.1
node -e 'const g=require("./bridge.node"); console.log(g.init(540,960),g.getParameter(0x0d33),g.getError());'
