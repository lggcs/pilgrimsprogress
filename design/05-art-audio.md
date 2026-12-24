# 05 — Art & Audio

## Resolution

| | |
|---|---|
| Internal canvas | **480 × 270** (16:9), nearest-neighbour |
| Tile | 16 × 16 |
| Character | 16 × 24, feet on row 23 |
| Visible tiles | 30 × 16.9 |
| UI text | 6 × 8 bitmap (5 × 7 ink, 1 px tracking) |
| Presentation | integer scale, letterboxed; 4× fills 1920×1080 exactly |

Why 480×270 rather than 320×180: the game is half reading. At 480 wide a page
holds ~74 characters per line instead of 49, which cuts pagination by a third on
a phone held sideways. 270 is exactly 1080/4, so a 1080p Android phone gets a
clean 4× with no shimmer.

Scaling policy: prefer integer. If the device cannot fit an integer scale
without leaving more than 12% empty, use fractional with
`image-rendering: pixelated`, which looks correct on modern Android compositors.

## Palette

One 32-colour master palette, indexed. Every act is a **remap** of the same
indices, so the art is authored once and graded five ways.

| # | Hex | Ramp | # | Hex | Ramp |
|---|---|---|---|---|---|
| 0 | `#0d0b0f` | ink | 16 | `#1b2a17` | moss |
| 1 | `#171a26` | night | 17 | `#2f4a24` | moss |
| 2 | `#2a2f42` | shadow | 18 | `#4a6f2e` | leaf |
| 3 | `#454b5c` | stone | 19 | `#7d9c3f` | leaf |
| 4 | `#6b7285` | stone | 20 | `#b7c46a` | pale leaf |
| 5 | `#9aa3b3` | stone lit | 21 | `#3a2318` | skin dark |
| 6 | `#e8e6df` | white | 22 | `#7d4f31` | skin |
| 7 | `#c4b9a3` | bone | 23 | `#c08a5e` | skin lit |
| 8 | `#241a12` | soil dark | 24 | `#101c2e` | sky dark |
| 9 | `#45301d` | soil | 25 | `#24405f` | sky |
| 10 | `#6b4a2c` | earth | 26 | `#5d86a8` | sky lit |
| 11 | `#94703f` | clay | 27 | `#a9c3cf` | mist |
| 12 | `#c9a56a` | sand | 28 | `#5e1418` | blood |
| 13 | `#6e4f14` | gold dark | 29 | `#a3262b` | blood lit |
| 14 | `#b8862a` | gold | 30 | `#efe3c8` | parchment |
| 15 | `#f0cf6a` | gold lit | 31 | `#ffffff` | white |

Rules:

- Five-step ramps minimum for anything that gets shaded (stone, soil, leaf,
  skin, sky). No ramp is skipped: a shape uses three adjacent steps, never two
  apart.
- Dithering only with a 2×2 Bayer pattern, and only for sky gradients and the
  shadow valley. Never for character shading.
- No pure black outlines on characters; use index 0 or 1. `#ffffff` is reserved
  for highlights, lantern cores, and the final city.
- Nothing is signalled by hue alone. The gaze meter, the intents, and the path
  edges all carry a shape or a value difference.

### Act grading

| Act | Remap | Feel |
|---|---|---|
| I | −8% saturation, +6% blue, gold pushed to clay | cold dawn, dirt, no comfort |
| II | +4% warm, greens lifted | instruction, growing light |
| III | amber and deep green; interiors +10% warm | house, then two vales of dark |
| IV | +18% saturation, reds pushed toward blood | the fair is louder than it should be |
| V | cold blue-grey → gold by `beulah` | the last road, then the city |

Implemented in the tile/sprite blitter with a 32-entry lookup per act, not with
`globalCompositeOperation`, so the pixel colours stay exact.

## Sprite inventory

| Class | Count | Size | Notes |
|---|---|---|---|
| Christian | 1 sheet, 4 states | 16×24 | burdened / light / armoured / river-wet |
| Major figures | 22 | 16×24 | Obstinate, Pliable, Help, Wiseman, Evangelist, Goodwill, Interpreter, Watchman, Discretion, Piety, Prudence, Charity, Timorous, Mistrust, Simple, Sloth, Presumption, Formalist, Hypocrisy, Faithful, Talkative, Hopeful |
| Late figures | 12 | 16×24 | Demas, Diffidence, Giant Despair, 4 Shepherds, Judge, 3 witnesses, Hopeful-armoured |
| Apollyon | 1 | 64×64 | 3 poses: flatter, accuse, strike |
| Crowd | 12 | 16×24 | buyer, vendor, gawker, official, child, beggar, drunk, preacher, porter, guard, 2 fair-goers |
| Shining Ones | 3 | 16×24 | one with a crown, one with a harp, one with a scroll |
| Busts | 12 | 48×48 | dialogue frames for the figures who argue |

**No separate portrait set for every NPC.** Minor speakers use their 16×24
sprite at 2× inside the dialogue frame, with a 2-frame talk cycle (mouth pixel
alternating, 240 ms). The 12 hand-drawn busts are reserved for the arguments that
carry the game: Christian, Evangelist, Obstinate, Pliable, Wiseman, Goodwill,
Interpreter, Faithful, Talkative, Hopeful, Apollyon, Despair.

### Animation

| Clip | Frames | Rate |
|---|---|---|
| walk (4 dir) | 4 | 8 fps |
| walk-burdened | 4 | 6 fps, shoulders 1 px lower |
| idle | 2 | 2 fps |
| talk | 2 | 4 fps |
| sleep | 2 | 1 fps |
| kneel / pray | 2 | 2 fps |
| struck / waver | 3 | 10 fps, one-shot |

Apollyon: 6-frame wing beat, 4-frame strike, 3-frame recoil.

### Tilesets

13 base sets, each a 128×128 page of 8×8 tiles (64 tiles), extended to 256×128
(128 tiles) where autotiling needs it.

`town`, `plain`, `mire`, `road`, `house-int`, `hill`, `valley`, `shadow`, `fair`,
`castle`, `mountains`, `ground`, `river`.

Each outdoor set includes a 16-piece 4-bit autotile for its dominant ground
(grass, road, water, mud, stone floor) plus a 2-layer parallax strip (sky and
far ridge) of 480×120.

Total authored pixel work: roughly 60 sprite sheets, 13 tile pages, 12 busts, one
font atlas, one UI page. That is a 3–5 month art job for one person, and it is the
second-largest cost after the writing.

## UI

- **Dialogue frame:** 480×76 at the bottom, parchment edge, 1 px ink border, a
  48×48 speaker frame on the left, name plate above the text in 6×8.
- **Choice list:** up to three rows, 40 px tall, full width minus 24 px, an
  intent icon at the left, the line in Christian's voice. A row is a 44 px tap
  target with 6 px of dead space between rows.
- **Stage mode:** the frame expands to fill 480×270, world dimmed to a 20% vignette
  behind it.
- **Gaze meter:** not a bar. It is the number of faces in the crowd that are turned
  toward you, plus a thin row of eye glyphs at the top edge that fills in. Reads at
  a glance, no colour dependence.
- **Journal:** parchment page, 12 entries per spread, a line of text per entry,
  tap to expand with the original Bunyan wording.
- **Map:** the road as a single drawn line with waystones; visited stones lit,
  the current one pulsing, the future drawn as an unfinished sketch.
- **Pause:** three buttons only: resume, settings, journal.

## Font

- **Body:** 6×8, 5×7 ink, designed for this project (not a scaled system font).
  Uppercase 5 px, lowercase 4 px x-height, 1 px tracking.
- **Small:** 5×7 for the name plate, item labels, and the map.
- **Book:** 7×9 serif-ish face for scripture quotes and the Journal's original-text
  view. It is the one place the game is allowed to look like a book.

All three ship as one PNG atlas plus a JS metrics table. Text is drawn per glyph,
never with `fillText`, so kerning and hinting are exact at every scale.

## Pivxel pipeline

The project's own editor is the art tool. Workflow per asset:

1. `create_canvas` at the asset size (16×24 sprite, 16×16 tile, 128×128 tile page).
2. `load_palette` with `design/palette.gpl` (the 32-colour master) so every asset
   is index-identical.
3. Layers: `body`, `cloak`, `head`, `gear` for characters; `ground`, `detail`,
   `overlay` for tiles. Animation is done by patching **the layer that moves**
   (legs, cloak, head bob) and never by redrawing the composite.
4. `draw_map` for tiles and small props, using a legend so the ASCII is readable
   in review.
5. `export_sprite_sheet` per clip, `export_png` at scale 1, both into
   `assets/`.
6. `lint` on every asset; fix stray pixels and double corners before export.

Verification habits that already hold for this project:

- A `draw_map` commit is proven by exporting the frame and diffing every pixel,
  not by reading the ASCII back.
- `export_png` lands at exactly the canvas size, 8-bit RGBA, scale 1 — the atlas
  packer can trust the dimensions.

Tile pages get a `lint` pass too: a 1 px seam between autotiles is invisible in
the editor and obvious on a phone.

## Audio

Fully procedural WebAudio. No audio files ship, which keeps the download small
and the timing exact.

| Channel | Voice | Use |
|---|---|---|
| lead | square, 12.5% duty, gentle envelope | melody |
| bass | triangle | root motion |
| perc | filtered noise burst | steps, doors, darts, crowd |
| pad | two detuned saws, low-passed | sanctuary, mountains, the city |
| bell | FM ping, long decay | the shadow valley's true turns |

Cues, each a 16–32 bar loop with 2–4 layers that fade by state:

| Cue | Layers | Used |
|---|---|---|
| `road_dawn` | bass, lead, wind noise | Act I, Act II road |
| `burden` | drone + slow pulse | layered under everything until the Cross |
| `sanctuary` | pad, music-box lead | Interpreter's, House Beautiful, Beulah |
| `humiliation` | low drums, dissonant pad | the valley, Apollyon |
| `shadow` | near-silence, bell, breath | the dark walk |
| `fair` | crowd murmur, vendor calls, music box in a different key | Vanity Fair |
| `court` | single low drone, no rhythm | the trial |
| `castle` | slow pulse, grinding noise | Doubting Castle |
| `mountains` | open pad, high lead | Delectable Mountains |
| `ground` | lullaby, warm and slow | Enchanted Ground |
| `river` | water noise, choir pad | the crossing |
| `city` | full pad, bells | the end |

Stingers: `burden_lift`, `arrest`, `verdict`, `key_turn`, `roll_lost`.

Rules:

- Audio starts muted. The first tap (the title screen) enables it; a persistent
  mute control sits in the pause menu and on the title.
- Master, music, and speech are separate levels.
- Ducking: speech and dialogue advance duck music by 8 dB over 120 ms.
- No audio is required to play. Every audio cue has a visual counterpart (the
  bell is also a pulse on the path edge; the crowd murmur is also the gaze meter).
- Ambience respects `prefers-reduced-motion` by removing screen shake, not sound.

## Accessibility

| Setting | Effect |
|---|---|
| Text size | 1× / 2× (integer glyph scaling, layout reflows; 3× on tablets) |
| Read aloud | speechSynthesis per speaker; off by default |
| High contrast | 1 px ink outline on all dialogue and choice text; path edges gain a 1 px light line |
| Reduce motion | no shake, no camera bob, no typewriter (instant text) |
| Colour assist | adds a shape marker to every state that currently relies on a tint |
| Left-handed | mirrors the thumb-control zone |
| Autosave notice | a 1 s corner glyph at every waystone |

The target: the game is completable with sound off, with colour perception
absent, and with text at 2×.
