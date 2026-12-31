# Daybreak Labs: three logos

Drawn 1 January 2027. One skeleton for all three: a D in a box 12 wide and 16 high, so any mark fits where another one was.

| Folder | What it looks like | Made for | Letters |
|---|---|---|---|
| `breaking-line` | A solid D with a line of light that runs level, then breaks upward | First light | Mona Sans, width 112, weight 620, single-storey a, the y's tail runs back under "Da" |
| `smooth-over-dots` | A D whose top is one smooth face and whose lower half is 21 dots | Both sides | Geist 600 |
| `two-soft-shapes` | A D made of a pill and a soft bowl | One drop | Onest 700 with softened corners; the mark is the D of the name |

## In each folder
- `logo.svg` the header logo. One colour, takes the text colour (`currentColor`) when it is written into the page. `-on-dark` and `-on-light` are the same with a fixed colour.
- `mark.svg` the D alone, `mark-colour.svg` the D with its light. `name.svg` the name alone. `smooth-over-dots/name-large.svg` is for 300 px and wider: the lower half of the letters is dots.
- `favicon.svg` and `favicon.ico` (16, 32, 48) use a drawing made for 16 px. `icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` (180), `picture-1024.png` for profiles.
- `dots.json` the D on a 16 x 16 and a 24 x 24 grid of dots. 1 is front or lit, 2 is the other side, 0 is dark.

## Size
The middle of every `logo.svg` is the middle of its capitals, so `align-items: center` lines it up with the menu words. For capitals 13 px high (a phone header): `breaking-line` 151 x 21.8 px, `smooth-over-dots` 142 x 20.3 px, `two-soft-shapes` 123 x 20.3 px.
Clear space: the width of the D's stem side, a quarter of the mark's height, on every side.
