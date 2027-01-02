#!/bin/bash
# Makes public/models/boy.glb and boy.json from nothing. About 50 minutes on two cores, nearly all of it cloth.
#   ./build.sh            everything
#   ./build.sh fit        from a step on: parts, still, takes, fit, asset, export
set -e
cd "$(dirname "$0")"
export BOY_LAB=${BOY_LAB:-/home/user/lab/boy} BOY_NODE=${BOY_NODE:-/home/user/lab/boy/web} BOY_OUT=${BOY_OUT:-$PWD/../../public/models} PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2
PY=${BOY_PY:-/home/user/lab/py/bin/python}; CORES=${BOY_CORES:-0,1}; W=$BOY_LAB/work; FROM=${1:-parts}; on=0; mkdir -p "$W" "$BOY_OUT"
run() { echo "== $* ($(date +%T))"; nice -n 5 taskset -c $CORES "$PY" "$@" 2>&1 | { grep -v 'CUEW\|^Fra:\|^$' || true; }; test ${PIPESTATUS[0]} -eq 0; }
step() { if [ "$1" = "$FROM" ]; then on=1; fi; [ $on = 1 ]; }
if step parts; then run parts.py; fi                                          # body, head, patka, boots: work/parts.pkl
if step still; then run drape.py relaxed; run drape.py pull; fi              # clothes for the two still poses: resting pose of the file, rope on the shoulder
if step takes; then for t in pull work brace run; do run sims.py $t; done; fi # clothes for all clips: work/sim_*.npz
if step fit; then run fit.py; fi                                              # cloth -> extra joints and weights: work/fit.pkl
if step asset; then run asset.py final; fi                                    # low meshes, atlas, normal map: work/asset_final.pkl
if step export; then
  run export.py final; node pack.mjs "$W/boy_raw.glb" "$W/boy.glb" | tail -1
  cp "$W/boy.glb" "$BOY_OUT/boy.glb"; run about.py; fi
[ $on = 1 ] || { echo "no such step: $FROM"; exit 1; }
