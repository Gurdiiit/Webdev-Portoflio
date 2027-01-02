# The sound of the film

Every sound is calculated by the scripts in this folder. No recordings, no samples, no libraries of sounds.

```
. /home/user/lab/py/bin/activate      # python 3 with numpy, scipy, numba; ffmpeg with libmp3lame on the path
python build.py                       # everything, about 40 seconds on two cores
python build.py --quick               # pack again from the cache
python build.py clunk sun             # make these two again, take the rest from the cache
```

It writes `../public/audio/first.mp3` (all that is needed until the sixth light is on), `rest.mp3`, `wide.mp3`
(stereo: the last plate and the morning music), and puts the place of every sound into the block
`made by audio/build.py` in `../src/sound.js`. Do not edit that block by hand. Together the files stay under 1.8 MB.

| File | What it makes |
|---|---|
| `dsp.py` | noise, filters, modal banks, bubbles, seamless loops, loudness |
| `dhol.py` | two membranes on a barrel, a heavy stick and a cane, falling pitch from skin tension |
| `tumbi.py` | one stiff string over a small skin |
| `steel.py` | relays, lamps, hammer, rope, gate, hull, plates, cup, glass |
| `water.py` | liquid light, jets, the wall of water, the sea, drops, boots |
| `air.py` | city, dog, train, sparrows, koel, scooter, pressure cooker |
| `music.py` | the sunrise music (98 bpm, D), the roof phrases, the held tone of the hold |
| `space.py` | the dock and the bay as rooms. `sound.js` works out the same rooms in the browser |
| `build.py` | trims, levels, packs, encodes |

Loudness: change `G` at the top of `sound.js` for the level of a cue, `LU` in `music.py` for the parts of the music.
