# Him

The figure for `public/models/boy.glb` and everything needed to make it again. One command:

```sh
./build.sh          # everything, about 50 minutes on two cores, nearly all of it cloth
./build.sh fit      # only from a step on: parts, still, takes, fit, asset, export
```

It writes `public/models/boy.glb` and `public/models/boy.json` (clip lengths, strides, contact frames, edges, joints, masks). Work files go to `$BOY_LAB/work`.

| step | script | what it does |
| --- | --- | --- |
| parts | `body.py` `head.py` `feet.py` `parts.py` `pose.py` | solid stylised body from the free (CC0) MakeHuman mesh, patka and joora, beard, glasses, boots, skeleton, inverse kinematics |
| still | `garments.py` `drape.py` `rope.py` | sewing patterns for shorts, T-shirt and vest, draped with Blender's cloth solver in two still poses |
| takes | `clips.py` `sims.py` | all movements as key curves, then the clothes simulated through them in four long takes |
| fit | `fit.py` | the simulated cloth becomes 43 extra joints and at most four weights per corner |
| asset | `asset.py` `props.py` | low meshes, one atlas with the folds as a normal map, layers kept clear of each other, extra joints settled frame by frame, hammer and tumbler |
| export | `export.py` `pack.mjs` `about.py` | plain GLB (the rope's point on the shoulder follows the clothes in `pull` and `run`), then quantised and meshopt-compressed, then `boy.json` |

To change a movement: edit `clips.py`, run `asset.py pull` once, then look at it with `export.py <clip>` and `pack.mjs` (the clothes hang on the body joints, takes seconds). When it is right, run its take again with `sims.py work|pull|run|brace` (`work` also holds `notice`; `brace` also holds `letgo`, `sit`, `cup` and `sitcup`) and then `./build.sh fit`.

`render_m1.py OUTDIR a,b,c,d,e` renders still pictures with Cycles (`studio.py`): a, b, c show the exported figure in the pull, d and e the relaxed pose after `asset.py relaxed`.

Needs: Python with `bpy` 5.3, numpy, scipy, pillow (`BOY_PY`), a folder with the npm package `gltfpack` (`BOY_NODE`), the MakeHuman base mesh from MPFB (`BOY_MPFB`), a folder for work files (`BOY_LAB`), two processor cores (`BOY_CORES`, for example `2,3`). `BOY_OUT` writes the result somewhere else. Nothing is installed into this repository. No photographs are used anywhere.

Axes in the scripts: x forward (he faces +x), y his left, z up, metres. In the GLB: y up, he faces +x, his left is -z.
