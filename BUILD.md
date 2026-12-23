# The Dreamer's Road — Act I build notes

Status: **playable vertical slice**, 2026-12-22. Boots and plays end to end in the
headless harness (598 checks) and has been walked on an Android phone from the
title screen to the Slough. The Slough's Help beat was unreachable; fixed the
same day (see "Slough" below).

All **twelve figures are redrawn** on the 24×32 sheet format, and the street's
animals and carriage are drawn as wide strips. See "Art status" for how each one
is built.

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

**All twelve figures are redrawn on 24×32 sheets.** The cottage four — Christian
under the burden, Christian, the wife, the child — came first. The six the road
adds were cut from the same bodies and patches: Obstinate (a sneer, brown hide,
bare head), Pliable (eager, open-mouthed, green tunic), Help (kind, blue, level
mouth), Mr. Worldly Wiseman (a smug half-smile, grey hair, red robe over a belt,
a planted staff), Evangelist (solemn, pale robe, white beard) and Goodwill (the
gatekeeper, welcome, green robe, dark beard). The two the street adds are
neighbours rather than pilgrims — a woman in a grey-blue gown with her hair
pinned up and a smile she does not mean, and a bearded carter in a tan smock.
Each one wears exactly one expression, so he reads as a person with a
temperament rather than as a palette swap. The blitter still recognises a 16×24
image and centres it in the new cell, but no figure in the atlas is one anymore.

The fair adds three that are not pilgrims at all, taken from Bunyan's own list of
what is to be seen there: a **juggler** with three cloth balls in the air, a
**fool** with a motley coat and two bells on his hood, and an **ape** in a red
coat with a tail, built on the child's body. The balls and the tail are painted
after the walk is derived, like a staff, because neither is a limb — the legs step
underneath them and the trick never drops.

### The strip sprite

Animals and vehicles are wider than they are tall, so `tools/creature-specs.py`
draws them as **strips**: one PNG of 24×32 or 32-tall cells laid side by side,
feet on the bottom row, and the zone declares the cell width — `{ sprite: 'dog',
cellW: 24 }`. The blitter tells the three formats apart by the image itself:

| image | meaning |
| --- | --- |
| 72×96 | the figure sheet (three rows of three 24×32 cells) |
| `cellH` tall (32 unless the cast says otherwise), width divisible by `cellW` | a strip; frame `n` is `cellW` wide |
| anything else | a legacy 16×24 cell, centred in the 24×32 frame |

A strip with more than one frame alternates on `bobT`, the same clock the figure
walk frames use, so a dog trots and a gig's wheels turn while it is moving and
holds still when it stops. That is the whole animation: two frames, no tween,
which is what pixel art wants. `python3 tools/creature-specs.py verify
assets/sprites/carriage.png carriage` diffs the export against the spec.

The street's working props are strips too, because a 48×32 market counter or a
barrow cannot be a cast sprite and must not cost a legend character from the tile
atlas: `handcart.png` (96×32, two 48-wide frames), `stall.png` (48×32, awning,
counter and goods), `hoop.png` (32×16, two frames, the knot rolling over) and
`bucket.png` (32×16, brimming and empty). `tools/creature-specs.py` holds their
pixel specs like the animals'; `verify` must print `EXACT` for each.

### The figure sheet

One PNG per figure, 96×96 RGBA: four 24×32 columns by three rows.

| | col 0 | col 1 | col 2 | col 3 |
| --- | --- | --- | --- | --- |
| row 0 | front, standing | front, first contact | front, the expression | front, second contact |
| row 1 | back, standing | back, first contact | — | back, second contact |
| row 2 | side, standing | side, first contact | — | side, second contact |

- **24×32 is 1.5 tiles by 2.** That gives a 12×12 head — room for brows, both
  eyes, a nose shadow and a mouth. A 16×24 cell left roughly 8×8, which is why
  the old figures had no faces at all.
- **The walk frames are derived, not drawn**, and nothing above the waist moves.
  A head that bobs on every frame reads as a nod, not a step.
  - *Front and back:* `step()` moves the two legs in opposite directions — the
    swinging leg tucks a pixel toward the centre while the planted one stays —
    and drops the bottom two rows of the boot that comes off the ground. The
    lifted boot is what tells the two contacts apart; two contacts that splay
    together, or lift the same foot, are the "one leg going round" the first
    version produced.
  - *Side:* `stride()` paints the one leg a profile can draw twice, once forward
    and once back. The offset ramps in from the hip so the thighs meet and only
    the feet separate, and the trailing boot is cut short where it leaves the
    ground. The two contacts therefore occupy the same span and differ only in
    which boot is down, which is what a real stride looks like in profile.
  - The stand cell that sits between them is the passing pose, and the renderer
    lifts the whole body a pixel on it (`WALK = [1, 0, 3, 0]`).
  - `art-specs.py check` asserts the invariant for all three views: the two
    contacts must differ, and the lowest drawn row must move from one side of
    the figure to the other.
- **A figure that wears a skirt has no legs to swing**, only boots below the hem,
  so its two contacts are told apart by which boot leaves the floor; the stride
  starts at the boot row rather than the hip.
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

- the interior tileset is 56 tiles on an 8-column, 128×112 page: ceiling beams,
  plaster, wainscot, a mullioned window, plank floor and rug, and a cottage kit — a
  two-tile door, a chimney breast with its mantel, a two-tile firebox with the
  hearth stone, a 32×32 bed, the table with the book open on it, a stool, a
  ladder-back chair, a coffer, a barrel, a shelf of pewter, a peg with a cloak,
  a cradle, a cauldron and a pail. Row 6 (ids 49–56) is the draper's trade, the
  one house in the Street that can be entered: bolts of cloth on a shelf, a
  dress form, two counters — one with folded cloth, one with the day-book — and
  the parlour candle in three burn states and snuffed. Each piece is composited
  over the exact floorboards or plaster it stands on, so a plank seam runs on
  through a stool's legs instead of stopping at a square patch of floor. A piece
  must therefore never stand on a rug cell: its transparent parts would show
  boards through the rug instead;
- the field tileset is 64 tiles on an 8-column, 128×224 page, ids 1–3, 9–10,
  17–20, 25–26, 33–86 and 89–105. The loose ids are the ones painted before there
  was a spec; the block from 33 up is authored in `tools/tile-specs.py` and diffs
  pixel-exact. It holds five kits:
  - **the street**: a two-tile thatched gable, a plaster wall with a mullioned
    window and a plank door, a plain wall, a two-tile well, a two-tile signpost,
    fence rail and post, hedge, drystone wall, milestone, tree canopy and trunk,
    a bush and clumps of blooms;
  - **the town** (ids 76–86, added for the street): stock brick in its running
    bond and the lime mortar between the courses, a white sash window, a six-panel
    door, two slate courses laid a half-tile apart, a chimney stack, a gas lamp on
    its post with its glass lit, iron area railings, a horse trough, a shop window,
    and the painted plinth a terrace stands on. The kit is built from the same
    32 colours as everything else — brick is the tan and the red, mortar the lime,
    slate the grey-blue and its shadow — so a Victorian terrace sits on the same
    street as a thatched cottage without the palette turning into a paintbox;
  - **the village** (ids 89–105, added when one brick terrace read as one long
    building): one slate roof in three weatherings — a cool blue-grey, a
    sun-bleached pale and a soot-dark — each with its own eave and its own chimney
    stack, plus a pantile roof field and its eave, a red brick wall, a rendered
    wall with scored joints, a weatherboard wall, a plain casement, and a
    stone-dressed sash, door and door head. Field and eave are separate tiles —
    the earlier slate and pantile tiles had an eaves board baked into every
    course, so three rows of roof showed three gutters. The fields are four-row
    courses, which divides 16 exactly, so they stack vertically without a seam and
    the eave tile is laid once, at the bottom row. The three weatherings are the
    same drawing run through a one-pass letter map, so a re-roofed street costs no
    new colour: one material, three ages;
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
The atlas grew to 128×160 for the field kit, 128×176 for the town and 128×224 for
the village kit; ids 33–59 were already taken by the cottage, so the bog and the
mountain continue at 60 and the town takes 76 without moving any id. Ids 87–88
stay blank so a later kit can grow in between.

Every outdoor screen is 30×17 tiles. `tileAt()` in `src/game/world.js` lays the
bands and a light scatter; every shape with a silhouette is a `patches` entry the
zone authors, so a zone reads as a place rather than as a seed. Set pieces are
solid, and the road rows are never patched, so nothing can wall the way on.

The town generator composes a **house at a time**, because a terrace is houses
and not bands. Each plan lays six houses whose widths share their party walls
(a plan sums to 35 across a 30-column screen, so a screen seam always lands on a
party wall); each house then fixes everything else from its own seed: three
storeys or two, which bay holds the door, and whether it keeps a shop. The street
is dressed to one era, not to a sampler: **two walls** — London stock brick and
stucco render — alternate house by house, **one roof**, slate, and **one window**,
a white sash in a stone surround, on every storey of every house, with the same
stone surround on the panelled door. Variety comes from width, height, the door
bay, the shop and the plinth, not from materials; a street of four wall colours and
two roof colours read as a patchwork, and the brown pantile terraces merged into
one long roof over several houses. The atlas keeps the red brick, weatherboard,
pantile and casement tiles for the blocks further up the road, where a village does
change its building stock. Rows: **roofs on 0–3**, the facade on **4–6**, pavement
and gas lamps on 7, the road on 8–10, the near kerb and railings on 11, the near
pavement on 12–13, and the backs of the houses behind you from 14 down. The camera
lifts 48 px above the dreamer's feet outdoors, so a phone shows **rows 2–10**: one
row of roof field above every eave, the whole facade, the pavement and the road.
Before the lift a player at the spawn saw the eaves and nothing above them.

The first version laid the terrace a row at a time and it was wrong in a way only
a phone showed: a pane wherever the hash fell (a checkerboard of windows), a long
stretch of blank brick, and a tree tile — composited over grass — dropped into the
paving, so green showed through the street. Houses are composed now, the zone
patches nothing grassy, and the harness asserts what the phone said was missing:
a sash over every door, windows stacked in bays instead of scattered, exactly two
wall materials with the wall changing house by house, one slate in three
weatherings with a neighbour never wearing the same one, and no second eave tile
stacked under a roof.
- **the street** — a Victorian terrace of brick and slate with sash windows,
  two-tile doorways under a stone lintel and glazed fanlight, chimney stacks, gas
  lamps and area railings, with the well and
  the signpost the neighbours gather at, a trough and shop windows. The trees and
  the signpost's grassy tiles are *not* patched in: their art is composited over
  grass, and the signpost the dreamer examines is a prop;
- **the plain** (pursuit, talk) — hedgerows and dry wall, milestone, fallen
  trunk, wayside trees, blooms;
- **the slough** — brambles on the rim, stumps standing out of the mud to steer
  by, pools, sedge, reeds, the beam and the broken causeway. The road across it
  stays mire, or Help never comes;
- **Sinai** — a cliff hanging over the road for the whole crossing, crags,
  boulders and a dead tree;
- **the gate** — a coursed wall with a cap course, two posts, and the wicket
  itself, with Goodwill on the road below it;
- **the cross** — arms, two courses of upright and the footing it stands on, on a
  grassy rise where the wall opens for it, so it reads as a cross on the skyline
  rather than as a signpost;
- **the hill** (ids 107–109) — the wall of Salvation running in courses on both
  sides of the road, and the Sepulchre cut into the rock beside it: a
  round-headed doorway with a dressed ring of voussoirs, its mouth open one tile
  below the head, the whole thing cut from the same `rock face` tile as the bank
  it sits in. The rock is tooled in five-row courses, so the tomb does not look
  pasted onto the hill.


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

Every zone renders at **2×**: `world.load` sets `PG.camera.zoom = zone.zoom || 2`,
and the camera, the tile blitter and the sprite blitter all scale, so a 16-px tile
fills 32 px and the viewport holds 15 × 8.4 tiles at 480×270. It began as an
interior-only trick — a room rather than a hall — but the same 2× is what makes an
outdoor frame read as a place: at 1× a Victorian terrace is a strip of 16-px
squares, at 2× it is brick and a sash window. A zone may still override the
factor; nothing currently does. One 3×2 hearth rug lies in the parlour and nowhere
else; a second rug in each room read as scatter.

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
its spec. The castle keeps its own spec and its own verifier,
`python3 tools/castle-specs.py verify assets/tiles_castle.png`, because ashlar,
ironwork, bone and a cut pillar share nothing with the street's brick.

## What is playable

Nine zones on the chain, in order, with flags and journal entries carrying
state forward, and four rooms off it, each entered from a door in the terrace:
the draper's house, the carter's yard, the washhouse and the neighbour's kitchen.

| Zone | What happens | The choice it asks |
| --- | --- | --- |
| `act1.home` | the dream, the book, the family; wife and child on stage, book and window to examine | tell the family / listen / invite them / stay |
| `act1.street` | the neighbours' mockery at the well and the signpost | listen / answer / refuse |
| `act1.pursuit` | Obstinate and Pliable catch up on the plain | ask / answer / listen / refuse → seek / come / silent / let go |
| `act1.talk` | Pliable's enthusiasm, then his doubt, on the road | answer / ask / listen |
| `act1.slough` | the Slough of Despond: a tap-to-struggle mechanic, then Help | struggle out; Help's question |
| `act1.wiseman` | Mr. Worldly Wiseman's shortcut, the mountain, the cry | yield / ask / refuse |
| `act1.evangelist` | Evangelist returns; confession | honest / hope / silent |
| `act1.gate` | the gate, Goodwill, the knock and the answer | neighbours / Pliable / refuse |
| `act1.hill` | the highway fenced with the wall called Salvation, the climb, the cross | none — the place asks nothing, it answers |

Systems wired and exercised: flags and intents (no numeric stats), the journal
(7 entries per page, tap the lower half to page), autosave + continue +
export-save, pause menu with 1×/2× text size and mute, the road map screen,
procedural WebAudio cues (road / burden / gate) and effect one-shots, the
slough minigame, and the book minigame in the draper's parlour.

The gate is the end of the town and the start of the hill: the road past it climbs
between walls, and walking up to the footing of the cross is the last scene of the
act. There the load comes off, the third of the three Shining Ones clothes him,
and `act1.done` and `crossed` are set with the roll in his hand.

## The street and the room

The street is not a backdrop he crosses. The crowd shouts after him, and three
of them can be answered.

- **Barks.** Every named villager carries an ordered list of lines, and the first
  whose flags fit is the one said, so a mocker who has been answered mocks
  differently afterwards. A line appears in a parchment bubble over the speaker's
  head when the dreamer comes within 52 px; the speaker stops walking and turns to
  face him. One call at a time: 3.2 s across the street, 7.5 s per villager, and
  2.7 s for the bubble. The animals and the gig do not bark.
- **Confrontation.** Tapping the draper, the carter or the woman at the door walks
  him over and opens a short scene in which the mocker states a charge and offers
  three ways to answer it — answer from the book, answer with a question, or say
  nothing. Each choice sets `mocked.<id>` (which changes that villager's barks) and
  writes a journal entry. Obstinate, on the plain, quotes the first mocker he heard
  answered back at him.
- **The house.** The draper's shop door is the first of four doors in the terrace
  that open: tapping it walks the dreamer to the step and fades into
  `act1.parlour`, two authored 13×9 rooms at the cottage's 2× — the shop he sells
  from and the parlour where the cloth is cut. Leaving by the shop door returns him
  to the same doorstep, not to the start of the street.
- **The book.** In the parlour the book lies open on the table; tapping it starts a
  minigame that takes the whole screen. The room puts three charges to him — the
  wife and the bread, the book has turned his head, he will be back inside a week —
  and each charge is answered from a page of eight lines, all Bunyan's own, of
  which exactly one answers. A candle stands in a niche and burns down in three
  states of 14 s each: a wrong line costs a whole state and the same charge is put
  again; a right line costs no time. Three right answers set `keptSilence`; a spent
  candle ends the room with `answeredRoom`. There is no game over, and neither flag
  can be reached twice — the room greets him differently afterwards.
- The candle is a **strip sprite**, 16×24, four frames (lit, half burnt,
  guttering, snuffed), drawn at 2× in the niche; the three burn states are the
  clock the room can see.

### The street at work

A street of people drifting about reads as a screensaver. Three small, general
additions make the row look like a morning:

- **Errands, not drift.** An actor may declare a `route`: an ordered list of
  places, each with the time it stands there before going on. The two wives walk
  to the well or the stall, wait, and come back; the boy runs the row after a hoop
  and turns at the lamp; the draper's barrow goes down the kerb, stands nine
  seconds at his own door to be loaded, and goes on. A route loops, so the street
  never empties or fills.
- **Flight.** A hen with `flee` works its gutter until something comes within its
  radius, then goes quickly for a few seconds with its speed multiplied — the one
  difference between a hen and a decoy.
- **Doors that answer.** A prop may carry `answer` instead of `enter`: tapping it
  walks the dreamer to the step it declares, halts him, and starts the scene. The
  terrace's five remaining doors answer through the wood — a chain, a hammer, a
  letterbox, an upstairs window, and one that says nothing at all — so a row of
  painted panels is not a row of doors.
- **Goods in the road.** Two market stalls stand off the kerb, each with a keeper
  behind the counter who works a two-tile beat and calls her prices; the stalls are
  strip sprites, which is how a 48×32 counter gets into a street without taking a
  legend character from the tile atlas.

### The carter's yard

The second door that opens is the carter's yard, at column 66: an authored two-room
interior (the cart-house he backs the cart into, and the stall end where the
harness hangs) at the cottage's 2×, leaving him under the same gate he came in by.

- In the cart-house the bed of the cart is the button. Tapping it starts **the
  loading**, a full-screen minigame: five sacks on the floor, each with its weight
  chalked on the neck, and five places in the bed. Tapping a sack lifts it; the
  heaviest remaining sack goes on the floor of the bed, the lightest on top, because
  a load that is built the other way walks off its own tail on the first hill.
- The lantern in the doorway is the clock, in three states of 10 s. A sack set down
  out of order comes off again and costs a whole state; a right one costs a beat.
  Five right sacks set `loadedCart`; a spent lantern leaves the cart half loaded and
  sets `halfLoad`. Neither can be reached twice, and there is no game over — the
  carter simply loads it himself by daylight.

## Act II: the two valleys

The hill no longer ends at the cross. Its far rim is a road, and the road goes down
into the Valley of Humiliation: three hill screens whose banks close as the ground
drops, narrowing to a single rut at the place where Apollyon stands.

### The armoury

Bunyan does not let him into the valley in the coat he was converted in. Before
the road drops, it goes through a room: `act1.armoury`, an authored 13×9 interior
with three dress forms against the wall, the middle one carrying the harness. The
room is not optional — the door at the end of it declares `needFlag: 'armoured'`,
and the chevron starts a refusal scene instead of a fade until the harness has
been taken. Tapping the middle stand (`act1.armoury.take`) plays the inventory
whole — "sword, shield, helmet, breastplate, All-prayer, and shoes that would not
wear out", the furniture of their Lord, and then "they harnessed him from head to
foot with what was of proof" — sets `armoured`, and swaps the player's sprite to
`christian_armoured`, 76 px/s against the coat's 72. `world.load()` prefers the
same figure from the flag, so a save made in armour reloads in armour.

- The armoury's harness is a walking plate, and a walking plate cannot draw a
  drawn sword or a shield held up without looking like a man carrying shopping.
  So the duel uses a figure of its own, `christian_champion`: the same body, the
  same stride, the same cross on the breastplate, but the visor down — a closed
  helm with a two-pixel sight slit and a gold comb — the shield of faith on the
  left arm with its ink rim and red cross, and the sword up in the right hand,
  two pixels of blade, a gold guard and a wrapped grip. `champion()` applies the
  three as span lists after the walk is derived, the way `plant_staff()` does, and
  the back view is the same spans mirrored, so the shield stays on his left and
  the sword in his right when he turns. `battle.js` asks for it first and falls
  back to `christian_armoured`, then to the coat, so a run that somehow reaches
  the valley unarmed still draws a man.

- Apollyon is in the road, not in a menu. Walking up the valley fires the meeting
  once; tapping him afterwards starts it again, and after the duel is won he is
  gone from the cast, because a cast entry may now be conditioned on the flags
  (`if` / `not`) the same way a bark line is. The argument is Bunyan's from
  `{143}` to `{149}`: "Whence come you? and whither are you bound?" through the
  straddling of the way and "here will I spill thy soul."
- The duel is tap-only and two-button. He telegraphs a flaming dart or a
  straddling rush for 2.2 s. The shield answers the dart and the sword answers the
  rush; the right answer takes one of his three strength and a wrong one takes one
  of Christian's three wounds — head, hand and foot, the three the book names.
  Three right answers put him to flight and set `apollyonSlain`; three wrong ones
  put Christian on the ground, set `apollyonPressed`, and end in the pressed scene
  with the sword in the road. Tapping the fiend picks the sword up again: there is
  no game over, because Bunyan's fall is not one either.
- Winning plays `{151}` whole: the fall, the sword caught up again, Micah 7:8,
  Romans 8:37, James 4:7, the thanksgiving, and Bunyan's marginal verse about the
  valiant man quitting the field.
- Behind it lies the Valley of the Shadow of Death. The way is one rut: a rock
  ditch on the right hand and the quag on the left, and the player walks the row
  between them. The valley brings its own weather — a darkness overlay that starts
  at 0.84 and drops 0.18 at each of four places (the ditch, the mouth of hell, the
  fiends, the voice). It is derived from the flags, not stored, so walking back in
  brings the dark back and the same road is lighter after each place than before.
- The four scenes are the chapter's spine: the two men coming back out with the
  news, the ditch and the quag and the narrow path, the mouth of hell and
  All-prayer ("O Lord, I beseech thee, deliver my soul!"), the whisper that sounds
  like his own voice, the psalm heard ahead of him, and the morning. Act II ends on
  the morning.

## Health, arrows, and the edge of the road

Two levels can take the run away from him, and both do it with the same small
piece of plumbing: `src/game/health.js`, which is loaded after `actor.js`.

- **The meter is the level's.** A zone declares `hp: 5` and gets five pips under
  the act label; a zone that declares nothing shows nothing, so the cottage and
  the mire are never given a bar to ignore. The meter fills where the level
  begins, not where the journey begins: walking back into the gate with two pips
  left does not follow him home. A hit costs a pip, and the 1.15 s afterwards is
  invulnerable, so a volley is one wound instead of five. The last pip is not a
  game over: a card reads THOU ART CAST DOWN and `world.restartZone()` reloads the
  zone from its own start with `silent: true`, so the entry scene is not replayed
  and nothing that has been said is unsaid.
- **The arrows are ordinary actors.** The castle above the Wicket Gate is a `look`
  prop built into the bank at column 61 and two bowmen in its cast carry
  `shoot: { every, delay, speed, spread, dmg, range }`; `PG.arrows.tick` draws a
  bead on the player's chest with a little spread, and the shaft takes time to
  cross the road, sticks in a wall for 0.9 s when it misses, and is skipped while
  the player is reading a scene. Bunyan's line — "they came out and shot at him
  that came up to the gate, and bid him come up to the gate and die at it" — is
  the castle's own scene, so the danger is explained before it is felt.
- **Falling is data.** The Valley of the Shadow declares ten `falls` bands — five
  lengths of ditch on the right hand and five of quag on the left, `y0`/`y1` in
  pixels, a `kind`, and a scene. Stepping into one costs a pip, clamps him back
  onto the road at `10*T+12`, and plays its scene the first time only (the flag
  is `fell_ditch` or `fell_quag`). The hobgoblin, the satyr and the dragon of the
  pit wander their own stretch of the dark with `touch: { dmg, push, r }`, so a
  shove can put a careless walk into the ditch on either side.
- **Apollyon is a dragon and is drawn as one.** `assets/sprites/dragon.png` is a
  96×48 strip of two 48×48 cells, built by `tools/dragon-spec.py` (scales, wings,
  a tail, a jaw that opens on the second frame) and used by the duel, by the
  meeting in the valley, and by the dragon of the pit. The duel draws that cell at
  2× rather than stretching a 24×32 man four times until the pixels are bricks,
  and `christian_armoured` comes out of the same figure pipeline as every other
  pilgrim: steel raiment, an open helm, pauldrons, and the red cross on the
  breast, so his walk cycles are the ones the walk code already knows.



The morning at the far rim of the shadow opens on a town, and the town is a
fair. Vanity Fair is four town screens of booths, a crier working the road, a
boy with a hoop, a dog, two buyers with purses, and the hall of judgement at the
east end. The arrival scene takes its time over the town before either pilgrim
speaks in it — Bunyan gives a chapter to what the fair is, when it was founded,
who founded it and what is sold there, and the level does the same, from `{215}`
to `{222}`.

- **The booths answer, they do not monologue.** Six keepers stand on the
  pavement, each with a stall behind them: titles, lands, pleasures, gold, and
  souls. Keeper one asks "What will ye buy?" and the player answers — "We buy
  the truth." [Prov. 23:23], the psalm about turning the eyes from vanity, or
  silence. The answer sticks (`fairAnswer`), is journalled once, colours every
  later bark in the row, and is never asked a second time.
- **The fair turns.** Crossing the middle of the town fires the examination:
  whence, whither, what do you do here in such a garb, and then the beating, the
  dirt and the cage (`caged`), with Bunyan's own verse over it.
- **The cage and the stocks stand there afterwards**, empty, and the stocks'
  scene is the second beating and the chains and the remanding to the cage.
- **The hall of judgement is a room, not a cutscene.** A door in the fair's east
  front opens into a 13×9 court at 2× with a bench, a bar, a jury box and a door
  back to the street. The judge will not charge the jury until all three
  witnesses — Envy, Superstition and Pickthank — have been sworn and heard, so
  the player walks the hall and taps them, in Bunyan's order. Each keeps his own
  speech from `{224}` to `{233}`.
- **The trial is the book's.** The indictment, Faithful's answer ("I defy him
  and all his angels"), the three witnesses, the judge's rebuke, the defence,
  the charge with the law of Pharaoh [Exo. 1:22], Nebuchadnezzar [Dan. 3:6] and
  Darius [Dan. 6], the twelve jurymen named one by one, and the sentence "to be
  put to the most cruel death that could be invented." The verdict is not the
  player's to change; the only choice is whether to speak for him or keep
  silence, and both are remembered (`spokeForFaithful` / `keptSilenceAtTrial`).
- **The stake is at the east end of the fair.** With the verdict given, the
  burning plays in full — scourged, buffeted, lanced, stoned, pricked, burned to
  ashes — and the chariot behind the multitude takes him up with sound of
  trumpet. Without the verdict the stake only waits.
- **Hopeful rises out of the ashes.** Christian's song for Faithful, the escape
  from the fair, and the man who was made a believer by watching the two of them
  suffer: "one died to bear testimony to the truth, and another rises out of his
  ashes." He joins the cast (`hopefulJoined`) and walks the rest of the road.
- **Story lives in the cast.** Faithful is in the fair from the start because
  two pilgrims came out of the wilderness; a condemned Faithful is gone from the
  gate and stands at the stake instead; Hopeful does not exist until he joins.
  No code turns the story over — the cast entries are conditioned on the same
  flags the scenes set.

## Act IV: the meadow and the castle

The road out of the fair is the road Bunyan gives it: rough, and their feet
tender, so the first thing the level does is offer them a short cut. Three zones
carry it, and the middle one is the whole act.

- **The road out of the fair (`act4.road`).** Three plain screens with the mine
  hill on it, the pillar of salt at the verge, and the river of the water of life
  running along the last screen with its trees overhead. Four places fire in the
  book's order: the plain of Ease and the hill Lucre, Demas at the mine
  (`metDemas`), Lot's wife (`sawSalt`), and the bank of the river (`sawRiver`).
- **By-ends is a conversation, not a gate.** He overtakes them, names the town he
  came from, his kin, his wife and his two points of religion, and offers to walk
  with them. The player answers him — refuse him plainly, or let him walk a mile
  — and either way Christian's terms stand: go against wind and tide, own
  religion in rags as well as in silver slippers. He leaves with Hold-the-world,
  Money-love and Save-all (`byendsGone`), and those three stand on the road after
  him until they go into the pit with him (`byendsLost`), which takes them off the
  cast entirely.
- **Demas calls from the silver mine** and the answer is Bunyan's: treasure is a
  snare, and the mine is where By-ends' principles lead. The player may walk to
  the brink and look in, or keep to the road; either way the charge against Demas
  is spoken and his father is named.
- **The pillar of salt** is a monolith at the roadside with the words cut over
  it, and Hopeful's confession is the point of it: "wherein was the difference
  betwixt her sin and mine? She only looked back; and I had a desire to go see."
- **The river** is the one unshadowed screen in the book — water, fruit, leaves
  for medicine, and a meadow to sleep in — and the level gives it the whole bank
  so the player walks it rather than reads it (`sawRiver`).
- **The stile has to be climbed.** By-path Meadow is a second plain zone beside
  the road, separated from it by a hedge with a stile in it; the meadow path runs
  level along by the wayside, which is exactly Christian's argument, and the
  player walks it because it is easier. It leads straight into the pit
  (`vainFell`), and the pit is a real hole in the map: the path runs into it, and
  the way round is the grass on either hand.
- **The flood and the dark.** Vain-confidence drops out of sight, the rain and
  thunder come, and the water stands over the meadow in a sheet the player has to
  wade (`bypathNight`). The voice on the highway [Jer. 31:21], the nine or ten
  drownings going back, and the shelter where they sleep are all in the scene,
  because the giant catches them asleep and the level has to earn that.
- **Giant Despair stands in his own gate** (48-px strip sprite, `despair`), and
  the capture (`caught`) drives them into the castle.
- **Doubting Castle is a 64×12 level in four rooms at 2×** — the cell, the
  undercroft under the stair, the castle-yard, and the highway past the gate —
  drawn from its own atlas (`tiles_castle.png`, 128×112, fifty tiles; see
  `tools/castle-specs.py`) with `dark: 0.5` over it and three lights punched back
  out: the barred slot, the lantern, and the one lit window in the keep.
- **The four days are four things in the cell**, each gated by the one before it:
  the slot → the beating with the crab-tree cudgel; the knife on the flags → the
  counsel to make away with themselves; the cell door → the giant finding them
  alive; the cell door again → the yard of bones; the tally in the plaster → the
  prayer at midnight and the key called Promise. Nothing is on a timer, so the
  player is never waiting; nothing can be skipped, because the guard is a flag.
- **The castle marks its own next step.** A room that glinted at five tap targets
  at once was a hunt rather than a level, so the zone declares `guide`, the order
  it expects to be played in, and `world.guideStep()` returns only the first entry
  whose flags hold — `world.drawGuide()` puts a gold reticle on that prop's tap
  point with a chevron over it. Zones without a `guide` mark each thing that
  answers to a tap, in that same reticle.
- **One mark on every level, in one costume.** The reticle is not the castle's
  private dress: `world.draw()` draws that same `drawGuide()` — the radial halo,
  the eight corner ticks, the bobbing chevron — on every live thing that answers
  to a tap, and over the head of every speaker waiting to be spoken to. A scene
  with a `guide` marks one step; a scene without one marks each of its tap
  targets. Either way the player learns the mark once, in the Slough, and reads it
  the same way at Beulah.
- **The mark only comes up near.** `world.nearness()` measures from the dreamer to
  the mark: full inside eighteen pixels, fading to nothing at thirty-two, and no
  reticle at all beyond two tiles. A room is therefore not wearing gold over
  every prop the whole time he is in it, and the mark arrives as he walks up to a
  thing instead of pointing at it from the far wall. Ordered steps and speakers
  obey the same reach as the props.
- **The mark sits on the thing, not on the square he stands in.** `markOf()` takes
  a prop's own `mark` in map pixels, else the centre of its `art` rectangle, else
  its cell's centre. The cottage names both: the reticle is on the open pages of
  the Bible at the table's right half, and on the pane of the wainscot window one
  row above the boards he stands on.
- **The escape is three locks, and the doors are tiles.** Each door is three
  characters of a wall row, and the scene that opens it stamps the row and
  rebuilds those cells — so a barred door is wall the pathfinder feels, not a
  sentence. The dungeon door's bolt gives back at once; the outward door opens
  with the key; the iron gate is `PG.lock`, a hold on the key against three pins
  and a doubt that pushes back only as far as the last pin (`gateOpen`). The creak
  wakes the giant, whose fits take him at the gate (`castleEscaped`), and the keep
  window goes dark on the same flag.
- **The giant is a presence, not a figure.** An actor cannot be removed mid-zone
  and he must be abed for the escape and crippled at the gate, so he is the lit
  window, the cudgel leaning in the undercroft, and the voice in the text.
- **The stile and the pillar.** Past the gate the highway runs out of the zone;
  the pillar at the stile is cut and lettered on the way past (`pillarCut`), with
  the warning for those who follow and Bunyan's song over it.


## Act V: the mountains, the ground, and Beulah

Act V is the road's reward and its last warning, and its three zones are three
temperatures: rock, drowsy green, and a country that is nearly heaven.

- **The Delectable Mountains (`act5.mountains`)** are Immanuel's land and a sheep
  walk, so the level is a pasture and not the cliff at Sinai: a crest on row 3, a
  brow of grass, a post-and-rail fence along row 5 with a gate in it, open field on
  rows 6–8 where the flock stands and graves lie, and the highway on its band under
  all of it. The generator makes the band (`kind: 'pasture'` in `world.tileAt`) and
  the zone authors every shape that has a silhouette over it, so the fold, the
  hills, the churchyard and the rock are set pieces standing on the field rather
  than bands of their own.
- **The sheepfold is a gated pen on the field**, its back the field fence and its
  gap on the road, with a well and a trough at the verge, and four shepherds —
  Knowledge, Experience, Watchful and Sincere — stand by the way with their sheep
  about them, each of them tap-to-talk.
- **Three field tiles were cut for the pasture** (`tools/tile-specs.py`, ids
  110–112, row 13 of `tiles_field.png`): a headstone with a round head on a
  footing, a low chest tomb with a lid wider than its body, and a five-bar field
  gate hung between its posts on the same grass as the rail. A tomb is a head over
  a mouth, stacked upright — the old level laid the two halves side by side with
  fence rail between them, which is what read as artifacts in the grass.
- **The four sights fire in Bunyan's order** as the player walks east: hill Error
  and the men dashed at its foot [2 Tim. 2:17,18] (`sawError`), Mount Caution and
  the blind men among the tombs who went over the stile into By-path Meadow
  [Pro. 21:16] (`sawCaution`), the door in the side of the hill with the smoke and
  the brimstone behind it (`sawByway`), and hill Clear, where the perspective glass
  shakes in their hands and they sing the shepherds' song (`sawGlass`). The hills,
  the churchyard and the door are patches on the pasture band, and each has a
  prop to look at from the road. The by-way's mouth is a rock-cut head over an
  open mouth, never the water tile it used to be.
- **The four charges** are the act's last beat at the eastern rim — the note of the
  way, beware of the Flatterer, sleep not upon the Enchanted Ground, God-speed —
  and the dream breaks off in the middle of the road (`charged`).
- **The Enchanted Ground (`act5.ground`)** is a plain whose air puts a stranger to
  sleep: two arbours with the grass beaten flat under them, orchards in rows, and a
  sleeper under the first arbour who is what the country does to a man alone.
  Ignorance comes in by the crooked lane out of the country of Conceit and will not
  be shown the gate.
- **The ground is carried by talk, not by danger.** Four conversations fire in
  order as he walks — the country and the charge against sleeping [1 Thess. 5:6]
  (`enteredGround`), right fear in its three marks (`spokeFear`), Temporary and the
  four ways the ignorant stifle their fear (`spokeTemporary`), and the reasons and
  the nine steps of backsliding (`spokeBacksliding`). That is the level's only
  mechanic, and it is the book's.
- **Beulah (`act5.beulah`)** is the last zone of the act: vineyards on both hands
  with their gates open on the highway, the King's walled garden, the sun up night
  and day, and the city's gate standing at the end of the road. The gardener takes
  them in among the vines (`sawVineyards`), the sight of the city makes Christian
  sick of love (`fellSick`), and the two shining men meet them at the last rise
  with the two difficulties that are left (`metShining`) and the charge that they
  must obtain it by their own faith. The river is on the other side of that gate,
  which is where Act VI begins.


## Act VI: the river and the gates

The last act is two zones and a card, and it is the only place in the game where
the player is given nothing to solve, because Bunyan gives Christian nothing to
solve either.

- **The River of Death (`act6.river`)** is a plain with a river across it from the
  hedge at the top of the frame to the bottom: no bridge, no stones and no ford,
  and the water is walkable, so the crossing is a walk through a wall of water and
  not a lever. Four stations carry it, in the book's order: the bank, where the men
  say *You must go through, or you cannot come at the gate* and that the water is
  deeper or shallower as he believes in the King of the place (`sawDeathRiver`);
  the crossing itself, where he sinks and Hopeful answers him with the
  seventy-third Psalm and then with Isaiah (`crossedRiver`); the far bank, where
  the two shining men wait as ministering spirits [Heb. 1:14] and the mortal
  garments stay in the river (`metFarMen`); and the climb, where the talk is of
  Mount Zion and of seeing him as he is [1 John 3:2] (`heardCityTalk`).
- **The Celestial City (`act6.city`)** is the walled ascent: a coursed wall with
  coping, two gate posts and the wicket standing open on the road, and the road
  runs *through* the gate rather than stopping at it. The heavenly host comes out
  to meet them with the trumpeters' ten thousand welcomes (`metHost`), the
  inscription in letters of gold is read and the certificates are carried in to the
  King, who commands the gate opened [Isa. 26:2] (`knockedGate`), and inside they
  are transfigured, given harps and crowns, and the city is seen shining like the
  sun through the open gate. Ignorance comes up behind them with no certificate and
  is carried to the door in the side of the hill, and the dream closes on
  *So I awoke, and behold it was a dream* (`enteredCity`).
- **The closing card (`src/ui/credits.js`)** is the game's ending screen, and it is
  reached from the world and not from the dialogue: a zone may declare
  `ending: { flag }`, and `world.update` hands the stack over to the card between
  scenes, never on top of the last line of Scripture. The card sets the book's own
  conclusion -- *Now, Reader, I have told my dream to thee* -- over the city on its
  hill, and offers the road again or the title.
- **The way-map (`src/ui/map-ui.js`)** now runs to fifteen stations and six acts,
  and each station carries the act that lights it, so Act V's mountains and Beulah
  and Act VI's two places are lit when they are reached instead of when the act
  before them is.


- **Character art** — all twelve figures are on 24×32 sheets, but no one has
  judged the eight road-and-street ones on a phone yet (see "Art status").
- **Level art** — the cottage and all six outdoor zones are authored now, but no
  one has walked the new terrace, slough, mountain or gate on a phone (see
  "Tiles"). The tile atlas diffs exact; the composition has not been judged.
- **Slough feel** — the mechanic now engages, but no human has judged its
  difficulty or touch feel yet; the numbers are still provisional.
- **Read-aloud** — a `readAloud` setting exists in state; no voice is shipped.
- **Act VI onward** — the river of death, the Celestial City and the credits are
  not built. Act V ends in Beulah, in sight of the gate, with the two shining men
  walking beside them and the river between them and it.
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

Companion and causeway (2026-12-23, after the user reported that Pliable "does
not even appear on the Slough of Despond map" and that the way across should be
stone): Pliable is no longer a cast figure standing at a post. A cast entry may
declare `follow: { gap: 26 }`, and `actor.followStep` walks him along the ground
Christian has actually trodden — a trail sampled every 4 px, read backwards by
the gap — with a nav path relaid every 0.28 s so he rounds hedges instead of
cutting corners. He waits when Christian waits and strides while he walks. In
`act1.slough` he wades in behind him, sinks and thrashes on his own `a.sink`
(the mire takes a companion exactly as it takes the player), and when Help's
hand sets `pulledOut` he is sent west along the road, climbs clear over the
first second of the walk, and leaves the map; `pliableGone` keeps him out of
every later visit.

Help comes once. The first fall still holds the player `5.5` s and plays
`act1.slough.help`; when the scene ends, the zone's `causeway` segments are
stamped as stone (`5`) down the road and `act1.slough.stones` names them. Off
that line the mire is still mire, so a second fall is entirely possible: after
`2.6` s (`SELF`) he hauls himself out onto the nearest stone or dry bank with a
short line over his head, and Help is never replayed. A later visit to the zone
stamps the causeway from `start()` on the `pulledOut` flag, so the steps are
never lost.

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
  home → street → pursuit → talk → slough → wiseman → evangelist → gate → hill →
  humiliation → shadow;
- every scene in the game reaches its end, and the "tap the first answer" path
  walks all eleven zones, sets `act1.done` and records 12 unique journal entries;
- the valley: the hill's rim now leads into it, the fiend stands on open road, the
  meeting fires once and before he is reached, and the argument is checked word for
  word against the book;
- the duel both ways: three right answers set `apollyonSlain` and play the winning
  scene with Micah 7:8 and Romans 8:37 in it; three wrong answers set
  `apollyonPressed` and play the fall, without killing the run; a beaten Apollyon
  is not in the cast when the valley is loaded again;
- the shadow: the ditch row is rock and the road row under it is walkable, the
  valley starts dark, and each of the four places lightens it;
- the fair: the shadow leads out into it, it is a town four screens long, the
  dreamer lands on cobbles he can stand on, every keeper, stall, boy, hoop, dog
  and buyer stands on ground a man can walk to, the six booth keepers each open a
  scene that exists, and the cage, stocks and stake are in the cast;
- the booth question: "What will ye buy?" has three answers and all three set
  `fairAnswer`; the true answer also sets `boughtTruth`, journals `a3.truth` once,
  and quotes Proverbs 23:23 with Bunyan's reference; a second visit does not ask
  again;
- the mob: crossing the fair sets `caged`, journals `a3.cage`, and the scene
  carries the beating, the dirt, the cage and Bunyan's verse over it;
- the trial: the court is a hand-authored 13×9 room, not generated screens, with a
  door back to the fair; entering it before the cage arraigns nobody, with `caged`
  it sets `arraigned` and journals `a3.trial`; the judge refuses to charge the jury
  until Envy, Superstition and Pickthank have each been sworn and heard, then the
  full trial sets `faithfulCondemned` and remembers whether the player spoke for
  him or kept silence, quoting Exodus 1:22, Daniel 3:6 and Daniel 6 and naming all
  twelve jurymen;
- the stake: with the verdict the burning sets `faithfulMartyred`, journals
  `a3.faithful`, and plays the chariot; without it the stake only waits;
- Hopeful: after the martyrdom the escape sets `hopefulJoined`, journals
  `a3.hopeful`, quotes Christian's song and "another rises out of his ashes", and
  Hopeful is in the cast from then on and in none of the loads before it;
- Faithful in the fair: present at the north gate, gone from it once condemned and
  standing at the stake instead;
- the road dresses him three times and only the story changes it: the load until
  the cross, the raiment the Shining Ones put on him there, and the steel of
  palace Beautiful from the arming on; `world.road()` decides, the scenes ask
  `dress()`, carrying or losing the roll changes nothing he wears, and a
  `?zone=` jump lands in the clothes that act has him in (the harness fails if a
  zone past palace Beautiful starts him under the load);
- dialogue paginates at 1× and 2× text size and stays inside the font atlas;
- save → read → apply round-trips flags, items, journal and zone;
- the world builds a tilemap, the player walks without entering solids, and
  talking to the wife opens and closes her scene;
- a sheet figure blits one 24×32 cell out of its 72×96 page, an unredrawn figure
  still blits its whole 16×24 cell, and while a scene runs the speaker shows the
  expression cell while the rest of the room stays neutral;
- a strip sprite blits one cell of its own width — the gig is 96×32 read as two
  48-wide frames — and alternates them while it walks;
- the street is inhabited: the terrace has doors and lamps in it, every villager,
  animal and carriage stands on open ground, most of them are given something to
  do, a hen can path its way across the pavement, and the road is open from the
  spawn to the far rim;
- the terrace is composed as houses: a sash sits over every front door, no facade
  goes blank for more than two columns, the eave line steps, shops sit among the
  houses, and no grass-composited tile is painted onto the paving;
- the street answers back: a villager within arm's reach calls out and one at
  300 px does not, the speaker stops and faces the dreamer, the street waits its
  turn before the next call, a call fades on its own, and a mocker's line changes
  once he has been answered;
- the draper's door: a finger on it walks him to the step instead of teleporting
  him, the fade lands in the two-room house on open boards, the entry scene runs,
  and the way out returns him to the same doorstep;
- the book: eight fat targets inside the codex, a tap in the margin answers
  nothing, a wrong line costs a whole burn state and repeats the charge, the
  candle burns down and ends the room with `answeredRoom`, three right answers set
  `keptSilence` and cost no candle time, and the book cannot be reopened on either
  flag;
- every one of the 24 lines on the three book pages is a sentence Bunyan set down,
  with the reference he printed against it: the text and the citation are both
  checked word for word against `pilgrimsprogress/pg131.txt`, and each line is
  proved to fit its ruled row at one line of text per column of the leaf;
- the street at work: every actor with a `route` gets a target inside the open
  street, the barrow's route holds it at the draper's door for at least six
  seconds, a hen flees with its speed multiplied when the dreamer comes close, and
  a terrace door answers through the tap path (walk to the step, then the scene)
  rather than from the middle of the road;
- the carter's yard: the second door in the terrace opens into `act1.stable`, the
  gate's step and the yard's return spawn are the same place, the loading offers
  five fat targets over five bed places, a sack put down out of order costs a whole
  lantern state and goes back on the floor, a spent lantern ends the chore with
  `halfLoad`, five right sacks set `loadedCart`, and neither ending can be reached
  twice;
- the town's other rooms: a door opens into the washhouse and another into the
  neighbour's kitchen, both authored 26×9 interiors at 2× that return him to their
  own doorstep; the washerwoman stands at her copper on open boards, the shirt
  question sets `sawWashhouse` whichever answer is given, and the loaf in the
  kitchen is a real item — `bread` in the pack and `tookBread` on the flags — not a
  line of dialogue;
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
4. Street: stand still near a villager until they call out, then walk up to the
   draper, the carter and the woman at the door in turn and answer each of them —
   try a different option than last time. Obstinate should quote you later.
5. The draper's shop: walk in through his door (the way out returns you to the
   same step). Read the book on the counter and play the parlour: three charges,
   eight lines each, and the candle in the corner is the clock. Answer all three
   and the room should let you go with something worth having; run the candle
   down instead and the room should end politely, not with a failure.
6. Pursuit: talk Obstinate and Pliable through to their split.
7. Talk: Pliable's doubt scene.
8. Slough: hold east into the mire and keep going. You should sink, be held in
   place, and have Help arrive on his own after a few seconds. Choose an
   answer, then walk out east.
9. Wiseman, then Evangelist, then the gate. Knock, answer, and reach
   **END OF ACT I**.
10. Pause: switch text size to 2× (text must stay inside the box), mute and
    unmute, export the save, then save & title.
11. Close the tab completely, reopen: **Continue** must resume the gate zone.
12. Report: frame rate, text legibility at 1× and 2×, whether tap targets feel
    big enough, whether the bubble lines and the book rows are comfortable to hit
    with a thumb, anything that looks or sounds wrong.

## Files

```
pilgrimsprogress/
  design/             design bible, 8 documents + decisions + palette
  index.html          canvas shell; ordered script tags
  style.css
  manifest.webmanifest
  .nojekyll           Pages serves these files as they stand
  src/boot.js         namespace, constants, crash screen
  src/core/           util layout loop input assets text render audio save stack
  src/game/           flags journal content camera tilemap nav actor dialogue
                      health minigames/slough minigames/book minigames/sacks
                      minigames/battle world
  src/ui/             ui title hud dialogue-ui journal-ui map-ui settings-ui
                      credits
  src/content/act1/   z1_home … z8_gate z9_parlour z10_hill z11_stable
                      z12_washhouse z13_kitchen z14_armoury
  src/content/act2/   z1_humiliation z2_shadow
  src/content/act3/   z1_vanity z2_court
  src/content/act4/   z1_road z2_bypath z3_castle
  src/content/act5/   z1_mountains z2_ground z3_beulah
  src/content/act6/   z1_river z2_city
  src/main.js         boot, screens, update/draw routing
  assets/             font.png, tiles_field.png (128×224), tiles_fair.png
                      (128×80), tiles_interior.png (128×112), tiles_castle.png
                      (128×112), sprites/*.png
                      (twenty-three 96x96 figure sheets, a
                      dog, a cat, a hen, a two-frame sheep, an 80x48 gig, a 16x24
                      four-frame candle, a 24x24 four-frame burden, a 96x32
                      handcart, the street's stall, hoop and bucket strips, a
                      96x48 two-frame dragon, and a 96x64 giant), icons/
  tools/              make_font.py, make_icons.py, check_art.py, art-specs.py,
                      tile-specs.py, castle-specs.py, creature-specs.py,
                      dragon-spec.py, dump-zone.js, serve.py, test/run.js
  BUILD.md            this file
  README.md
  pg131.txt           Bunyan's text
```

Save data lives in `localStorage` under `dreamers-road.save.v1`. To wipe a save,
clear the site's data (or use SAVE & TITLE → new game).

## Next step

Play it on the phone and judge the street, then the eight faces the road and the
street add — Obstinate, Pliable, Help, Wiseman, Evangelist, Goodwill, the
neighbour and the carter — wherever their scenes happen. Three decisions hang on
that verdict:

1. whether the robe-and-beard bodies read as distinct men at 2× zoom,
2. whether one fixed expression per figure is enough, or a second cell should be
   spent on a change of face mid-scene, and
3. whether a street of thirteen moving people, three hens, a dog, a cat and a gig
   reads as alive or as busy.

The level art is now authored in both halves: the cottage room by room, and the
six outdoor zones from a field kit of 53 set pieces, with a Victorian terrace of
eleven more for the street. What is open is judgement, not work: whether the
street reads as a street at 2×, whether the slough is legible enough to cross
without being lost in it, and whether Sinai hangs over the road the way the book
describes. Those need a phone.

The Slough's pace and hold are still open from the previous pass: the numbers were
set by feel and no one has judged them on a phone since.
