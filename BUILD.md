# The Dreamer's Road — Act I build notes

Status: **playable vertical slice**, 2026-12-22. Boots and plays end to end in the
headless harness (577 checks) and has been walked on an Android phone from the
title screen to the Slough. The Slough's Help beat was unreachable; fixed the
same day (see "Slough" below).

All **ten figures are redrawn** on the 24×32 sheet format. See "Art status" for
how each one is built.

## Run it

Desktop / phone on the same Wi-Fi:

```sh
cd pilgrimsprogress/game
python3 tools/serve.py          # port 8181, prints every LAN URL it can serve
# desktop: http://localhost:8181/   phone: http://<laptop-ip>:8181/
```

`tools/serve.py` binds `0.0.0.0`, serves `.webmanifest` as
`application/manifest+json`, and sends `Cache-Control: no-store` so a reload
always shows the current build. `python3 -m http.server 8181` works too, but
without those headers.

`index.html` also runs straight from `file://` — everything is classic
`<script>` tags, relative asset paths, no modules and no `fetch`.

Dev entry: append `?zone=<id>` to start inside a zone, e.g.
`http://<laptop-ip>:8181/?zone=act1.slough`, so a fix deep in the act can be
re-tested on the phone without replaying the earlier zones. It resets flags and
the journal like a new game but does **not** touch the save, so a run in
progress survives; walking out of the jumped zone autosaves from there. An
unknown id is refused with a console warning and the title screen still shows.

Android: open the printed URL in Chrome and rotate to landscape. Over plain
HTTP on a LAN address Chrome does not treat the page as installable (no secure
context, hence no service worker), so "Add to Home screen" makes a shortcut that
opens in a tab; true standalone install needs HTTPS or `localhost`. The game
fills the screen once rotated either way.

## Controls

- **Tap** the ground to walk, a person or prop to interact, the dialogue box to
  advance, an answer row to choose.
- **Esc** opens pause. **J** opens the journal. Arrow keys / WASD walk on desktop.

## Art status

The first figure pass was rejected:

> "the graphics suck. Does not even look like actual people, no faces, the burden
> looks like a fat belly, etc. We should revisit this after the act 1 prototype."

**All ten figures are redrawn on 24×32 sheets.** The cottage four — Christian
under the burden, Christian, the wife, the child — came first. The six the road
adds were cut from the same bodies and patches: Obstinate (a sneer, brown hide,
bare head), Pliable (eager, open-mouthed, green tunic), Help (kind, blue, level
mouth), Mr. Worldly Wiseman (a smug half-smile, grey hair, red robe over a belt,
a planted staff), Evangelist (solemn, pale robe, white beard) and Goodwill (the
gatekeeper, welcome, green robe, dark beard). Each one wears exactly one
expression, so he reads as a person with a temperament rather than as a palette
swap. The blitter still recognises a 16×24 image and centres it in the new cell,
but no figure in the atlas is one anymore.

### The figure sheet

One PNG per figure, 72×96 RGBA: three 24×32 columns by three rows.

| | col 0 | col 1 | col 2 |
| --- | --- | --- | --- |
| row 0 | front, standing | front, mid-stride | front, the expression |
| row 1 | back, standing | back, mid-stride | — |
| row 2 | side, standing | side, mid-stride | — |

- **24×32 is 1.5 tiles by 2.** That gives a 12×12 head — room for brows, both
  eyes, a nose shadow and a mouth. A 16×24 cell left roughly 8×8, which is why
  the old figures had no faces at all.
- **The walk frames are derived, not drawn.** `step()` in `tools/art-specs.py`
  shifts each drawn run below the waist by a pixel or two and leaves everything
  above it alone. A head that bobs on every frame reads as a nod, not a step.
- **The side view is drawn facing right** and mirrored by the blitter, so left
  needs no second drawing.
- **An expression is a head patch** composited onto the plain front cell. The
  patch must preserve the standing silhouette exactly, and `art-specs.py check`
  enforces it — that invariant caught a child's face cut to an adult's width.
- **The face is built, not dashed.** The first pass drew three dark bars — two
  eyes, a nose, a mouth — and read as lines rather than a person. Each eye is now
  a light sclera with a dark pupil, brows sit a row above, the nose is a two-pixel
  shadow and the mouth has a shape: level for calm, corners dropped for grief, an
  open block for fear. Eyes and mouth carry their own symbols (`w`, `p`, `m`) so
  the back of the head can be drawn as hair without leaving holes in it.
- **The front head is an oval, not a block.** Twelve pixels of unvarying width
  under a flat dark crown read as a Minecraft head beside the rounded profile.
  The front now tapers 8 (crown) → 10 (temples) → 12 (cheeks) over rows 2–4 and
  back down 10 (jaw) → 8 (chin) at rows 12–13, so only the rows the eyes sit in
  are full width. The taper is in the outline and the hair, so the approved face
  rows are untouched. Because it narrows the silhouette, the head cannot be
  repainted over the old art — `draw_map` never erases — so a chamfer is rendered
  by clearing the head strip and drawing it again.
- **The child's head is 10 px wide over an 8 px body.** A 16×24-era 8 px head left
  4 px of skin, which cannot hold two eyes and a mouth; the oversized head is also
  what makes the figure read as a child rather than a short adult.
- **The face belongs to the speaker.** While a scene runs, the figure the scene
  is about wears the face its beat calls for (grieving, afraid) and everyone else
  in the room stays neutral; the dialogue portrait crops the same cell.
- **The burden is a sack on one shoulder**, painted as a span list after the face:
  it hangs on the shoulder blade and past the silhouette, with a strap crossing
  the chest. The thing that read as a fat belly was a sack drawn over the stomach.

- **A beard is a skin patch, not a drawing.** `beard()` recolours `S`/`s` to `d`
  (= the hair colour) inside a span list on rows 10–12, so the chin keeps the
  shape the face already had and the beard cannot break the silhouette. The back
  of the head is computed *before* the beard is applied — a beard has no back —
  and the expression cell is re-bearded after compositing, because a head patch
  overwrites those rows.
- **A staff is planted, not carried.** `plant_staff()` paints one `q` column
  after the walk frames are derived, so the stick does not slide with the body
  and the legs step behind it. The column sits at x 20 (front), x 19 (side) and
  x 3 (back) and runs from row 8 to the ground.
- **A robe is the woman's body with a belt.** `belt()` recolours the tunic row at
  the waist to the leather colour, and the side view swaps the leg block for a
  hem: the robed figures — Wiseman, Evangelist, Goodwill — read as standing under
  cloth rather than as three more tunics.

`tools/art-specs.py` is the source of truth. `check` validates every cell,
`whole <name>` prints a figure's entire 96-row sheet as one `draw_map` (for a
first render), `band <name> 0|1|2 [first last]` prints one sheet row — or one row
range, for patching a strip of an otherwise finished sheet — and
`verify <png> <name>` diffs an export against the spec pixel by pixel. All ten
sheets currently verify `EXACT (0 mismatched pixels)`.

### Tiles

- the interior tileset is 48 tiles on an 8-column page: ceiling beams, plaster,
  wainscot, a mullioned window, plank floor and rug, and a cottage kit — a
  two-tile door, a chimney breast with its mantel, a two-tile firebox with the
  hearth stone, a 32×32 bed, the table with the book open on it, a stool, a
  ladder-back chair, a coffer, a barrel, a shelf of pewter, a peg with a cloak,
  a cradle, a cauldron and a pail. Each piece is composited over the exact
  floorboards or plaster it stands on, so a plank seam runs on through a stool's
  legs instead of stopping at a square patch of floor. A piece must therefore
  never stand on a rug cell: its transparent parts would show boards through the
  rug instead;
- the field tileset is 53 tiles on an 8-column, 128×160 page, ids 1–3, 9–10,
  17–20, 25–26 and 33–75. The loose ids are the ones painted before there was a
  spec; the block from 33 up is authored in `tools/tile-specs.py` and diffs
  pixel-exact. It holds three kits:
  - **the street**: a two-tile thatched gable, a plaster wall with a mullioned
    window and a plank door, a plain wall, a two-tile well, a two-tile signpost,
    fence rail and post, hedge, drystone wall, milestone, tree canopy and trunk,
    a bush and clumps of blooms;
  - **the slough**: mire and scum, a bog pool, reeds, marsh sedge, a dead stump
    standing in the mud, a bramble, a half-sunken beam, churned boot-marked mud,
    a mud bank, and the old stone causeway;
  - **Sinai and the gate**: cliff face and cliff top, crag, small and large
    boulders, a dead tree, coursed wall with a cap course, the two gate posts
    (a lantern on the left one), the wicket, and the wayside cross with its
    stone footing.

Ground and set pieces are separate cells. Every set piece is composited over
the exact grass, mire or road it stands on — a hedge's skirt is grass, a stump's
roots are mud — so a piece never floats on a square patch of a different ground.
The atlas grew to 128×160 for the kit; ids 33–59 were already taken by the
cottage, so the bog and the mountain continue at 60 without moving any id.

Every outdoor screen is 30×17 tiles in three bands: a solid top (hedgerow,
cottage roofs, gate wall or the mountain), the road on rows 9–11, and the verge
under it. `tileAt()` in `src/game/world.js` lays those bands and a light scatter;
every shape with a silhouette is a `patches` entry the zone authors, so a zone
reads as a place rather than as a seed. Set pieces are solid, and the road rows
are never patched, so nothing can wall the way on:
- **the street** — a row of cottages with thatch, window and door, the well and
  the signpost the neighbours gather at, a garden fence and a village tree;
- **the plain** (pursuit, talk) — hedgerows and dry wall, milestone, fallen
  trunk, wayside trees, blooms;
- **the slough** — brambles on the rim, stumps standing out of the mud to steer
  by, pools, sedge, reeds, the beam and the broken causeway. The road across it
  stays mire, or Help never comes;
- **Sinai** — a cliff hanging over the road for the whole crossing, crags,
  boulders and a dead tree;
- **the gate** — a coursed wall with a cap course, two posts, and the wicket
  itself, with Goodwill on the road below it;
- **the cross** — arms, upright and footing, on the rise past Sinai.


The house is authored rather than generated: three 13×9 rooms (parlour with the
hearth, sleeping corner with the bed and the cradle, the door out) laid side by
side and sharing one band of ceiling beams, plaster, wainscot and floorboards,
with the wife, the child, the book and the window standing where their scenes
expect them. Each room is furnished from the same kit and every piece is solid,
so the rows below the furniture stay open and the walk to the street never
pinches. The band itself is solid all the way along — ceiling, plaster, wainscot,
window and door alike — so the dreamer walks the boards and nothing else. The
window was the hole: it is glass in a wall, not a doorway, and while it stayed
walkable he could step up through it onto the plaster and walk the length of the
house behind the woodwork.

The interior renders at **2×** (`zoom: 2` on the zone): the camera, the tile
blitter and the sprite blitter all scale, so a 16-px tile fills 32 px and the
viewport holds 15 tiles, which is a room rather than a hall at 480×270. One
3×2 hearth rug lies in the parlour and nowhere else; a second rug in each room
read as scatter.

The way out is **the doorway, not the rim**. Indoors the far edge of the map is
a wall now: walking to it stops him, so the house can be crossed as often as you
like without the scene ending under your thumb. The zone declares its door with
`exitAt`, the door is drawn with a chevron over it, and the tap target is the
doorway plus a tile of slack around it — 64×112 screen px at 2×, which is a thumb
rather than a hairline. A tap on the boards beside the door is just a walk. The
door sits at column 36 of 39, inboard of the right wall, because the camera clamps
at the map's right side and a door in the last column would land at screen x 448 —
under the browser's own edge gesture. Outdoors nothing changed: there the far rim
is still the way on, and on the mire an auto-walk would carry a player across the
Slough without the struggle it exists for.

`tools/tile-specs.py` keeps each tile as ASCII and diffs the exported
atlas pixel by pixel — `python3 tools/tile-specs.py verify
assets/tiles_interior.png` must print `ATLAS EXACT` — so a tile cannot drift from
its spec.

## What is playable

Eight zones, in order, with flags and journal entries carrying state forward:

| Zone | What happens | The choice it asks |
| --- | --- | --- |
| `act1.home` | the dream, the book, the family; wife and child on stage, book and window to examine | tell the family / listen / invite them / stay |
| `act1.street` | the neighbours' mockery at the well and the signpost | listen / answer / refuse |
| `act1.pursuit` | Obstinate and Pliable catch up on the plain | ask / answer / listen / refuse → seek / come / silent / let go |
| `act1.talk` | Pliable's enthusiasm, then his doubt, on the road | answer / ask / listen |
| `act1.slough` | the Slough of Despond: a tap-to-struggle mechanic, then Help | struggle out; Help's question |
| `act1.wiseman` | Mr. Worldly Wiseman's shortcut, the mountain, the cry | yield / ask / refuse |
| `act1.evangelist` | Evangelist returns; confession | honest / hope / silent |
| `act1.gate` | the gate, Goodwill, the knock and the answer | neighbours / Pliable / refuse → then the act ends |

Systems wired and exercised: flags and intents (no numeric stats), the journal
(7 entries per page, tap the lower half to page), autosave + continue +
export-save, pause menu with 1×/2× text size and mute, the road map screen,
procedural WebAudio cues (road / burden / gate) and effect one-shots, and the
slough minigame.

Reaching the gate ends the slice with an "END OF ACT I" card and sets
`act1.done` + `crossed`.

## What is stubbed or deferred

- **Character art** — all ten figures are on 24×32 sheets, but no one has judged
  the six new ones on a phone yet (see "Art status").
- **Level art** — the cottage and all six outdoor zones are authored now, but no
  one has walked the new street, slough, mountain or gate on a phone (see
  "Tiles"). The tile atlas diffs exact; the composition has not been judged.
- **Slough feel** — the mechanic now engages, but no human has judged its
  difficulty or touch feel yet; the numbers are still provisional.
- **Read-aloud** — a `readAloud` setting exists in state; no voice is shipped.
- **Act II onward** — out of scope for the slice; the gate is the last zone.
- **Single-file build** (`tools/pack.js`) and a content linter
  (`tools/lint-content.js`) — neither is written yet.
- **Audio** is oscillator cues only; there is no music file and no ambience bed.

## Slough

Two defects hid the act's grace beat. Both were found by walking the Slough on
the phone on 2026-12-22, and the log showed the beat never played
(`scene act1.slough.fall` → `zone act1.wiseman`, no help scene, no error).

1. `genScreen('mire')` painted the road — rows 9–11, exactly the row the player
   walks — as `':'` / `'-'`, both `kind: 0` **ground**. The whole slough could be
   walked dry, so `onTile` never saw a mire tile.
2. The slough decided "moving" from `player.path.length`, which only tap-to-walk
   fills. The key and pad paths clear it, so sink rose 0.05/tile against a
   0.35/s drain and could never reach 1: `stuck` never happened, and neither did
   Help.

The road across the mire is now mire (`;` / `~`), `world` publishes
`player.moving` for both input paths, and a stuck player is held in place.
Walking east into the mire now sinks, holds, and brings `act1.slough.help` on
its own.

Feel pass (2026-12-22, after the user reported the walk "felt fast" and the hold
"like the game freezing"): the meter no longer counts steps. Wading fills it
continuously at `0.30`/s — about 3.3 s of pushing — while the mire drags speed to
`0.6×`, falling to `0.30×` at the bottom. Standing still drains at `0.10`/s, so a
very patient crossing is still possible but slow. The hold lasts `5.5` s, and
during it the player thrashes in place, mud throws, the sprite sinks up to 3 px,
and the bar is relabelled `STRUGGLING` — a lock with no motion read as a frozen
game. The three numbers are constants at the top of
`src/game/minigames/slough.js`.

## Verification

```sh
cd pilgrimsprogress/game
node tools/test/run.js
```

The harness has no browser, so it supplies the browser surfaces the game uses
(canvas 2D context, `Image`, `localStorage`, `requestAnimationFrame`, virtual
timers, `AudioContext`) and runs the real scripts from `index.html` in order,
then drives the real game loop. It checks:

- every referenced file exists (scripts, stylesheet, manifest, both icons);
- `PG.content.validate()` is clean and the zone chain is
  home → street → pursuit → talk → slough → wiseman → evangelist → gate;
- every scene in the game reaches its end, and the "tap the first answer" path
  walks all eight zones, sets `act1.done` and records 12 unique journal entries;
- dialogue paginates at 1× and 2× text size and stays inside the font atlas;
- save → read → apply round-trips flags, items, journal and zone;
- the world builds a tilemap, the player walks without entering solids, and
  talking to the wife opens and closes her scene;
- a sheet figure blits one 24×32 cell out of its 72×96 page, an unredrawn figure
  still blits its whole 16×24 cell, and while a scene runs the speaker shows the
  expression cell while the rest of the room stays neutral;
- walking east into the Slough sinks the player and brings Help without the
  player seeking it;
- wading into the mire slows the player, and sinking takes seconds of walking
  rather than a step or two;
- tapping the title button starts a game, autosaves, continues and returns to
  the title;
- `?zone=<id>` enters that zone, refuses an unknown id, and leaves the saved run
  untouched;
- every screen (title, world, dialogue, journal, map, pause) draws without
  throwing.

What it **cannot** prove: how it looks, how it feels, touch target size, frame
rate on the phone, or that the audio is pleasant. That is what the checklist
below is for.

Art verifies the same way: `tools/art-specs.py` holds the authoritative pixel spec
for every figure, `python3 tools/art-specs.py verify assets/sprites/wife.png wife`
decodes the export and diffs all nine cells, and `python3 tools/check_art.py <png>`
does the same for the tilesets. A spec/pixel mismatch is reported, not eyeballed.

## Device checklist (Android)

1. Open the game, rotate to landscape: the "Turn your device" card should
   disappear and the canvas should fill the height without blurring.
2. Title screen: both choices respond; start a new game.
3. Home: walk right, talk to the wife and the child, examine the book and the
   window. Tap the dialogue box to advance and to skip typing.
4. Street: answer the mockery — try a different option than last time.
5. Pursuit: talk Obstinate and Pliable through to their split.
6. Talk: Pliable's doubt scene.
7. Slough: hold east into the mire and keep going. You should sink, be held in
   place, and have Help arrive on his own after a few seconds. Choose an
   answer, then walk out east.
8. Wiseman, then Evangelist, then the gate. Knock, answer, and reach
   **END OF ACT I**.
9. Pause: switch text size to 2× (text must stay inside the box), mute and
   unmute, export the save, then save & title.
10. Close the tab completely, reopen: **Continue** must resume the gate zone.
11. Report: frame rate, text legibility at 1× and 2×, whether tap targets feel
    big enough, anything that looks or sounds wrong.

## Files

```
pilgrimsprogress/
  design/             design bible, 8 documents + decisions + palette
  game/
    index.html        canvas shell; ordered script tags
    style.css
    manifest.webmanifest
    src/boot.js       namespace, constants, crash screen
    src/core/         util layout loop input assets text render audio save stack
    src/game/         flags journal content camera tilemap nav actor dialogue
                      minigames/slough world
    src/ui/           ui title hud dialogue-ui journal-ui map-ui settings-ui
    src/content/act1/ z1_home … z8_gate
    src/main.js       boot, screens, update/draw routing
    assets/           font.png, tiles_field.png, tiles_interior.png,
                      sprites/*.png (ten 72x96 sheets), icons/
    tools/            make_font.py, make_icons.py, check_art.py, art-specs.py,
                      test/run.js
```

Save data lives in `localStorage` under `dreamers-road.save.v1`. To wipe a save,
clear the site's data (or use SAVE & TITLE → new game).

## Next step

Play it on the phone and judge the six road figures — Obstinate, Pliable, Help,
Wiseman, Evangelist and Goodwill — where their scenes happen. Two decisions hang
on that verdict:

1. whether the robe-and-beard bodies read as distinct men at 2× zoom, and
2. whether one fixed expression per figure is enough, or a second cell should be
   spent on a change of face mid-scene.

The level art is now authored in both halves: the cottage room by room, and the
six outdoor zones from a field kit of 43 set pieces. What is open is judgement,
not work: whether the street reads as a street, whether the slough is legible
enough to cross without being lost in it, and whether Sinai hangs over the road
the way the book describes. Those need a phone.

The Slough's pace and hold are still open from the previous pass: the numbers were
set by feel and no one has judged them on a phone since.
