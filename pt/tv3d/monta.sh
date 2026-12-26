#!/bin/bash
# Malhas STL -> modelo.js -> tv3d.js -> site
cd "$(dirname "$0")"; node malha.mjs "${1:-modelo/stl}" | tail -1; npx esbuild cena.js --bundle --minify --format=iife --global-name=Tv3d --outfile=tv3d.js 2>&1 | grep -i "error\|kb"; cd "$([ -d ../v3 ] && echo ../v3 || echo ..)" && node montar.mjs
