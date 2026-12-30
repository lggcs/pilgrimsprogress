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
Two more opt-in terms place a deep scene without replaying its gates:
`?flags=<comma,list>` adds story flags after the reset, and `?at=<tileX>,<tileY>`
sets the dreamer's feet on that tile (falling back to the zone start if it is
solid). The stake sentence, for instance, is
`?zone=act3.vanity&flags=faithfulCondemned&at=96,11`: walk a couple of steps
east into the ring and the burning scene brings him out to the post.

Android: open the printed URL in Chrome and rotate to landscape. Over plain
HTTP on a LAN address Chrome does not treat the page as installable (no secure
context, hence no service worker), so "Add to Home screen" makes a shortcut that
opens in a tab; true standalone install needs HTTPS or `localhost`. The game
fills the screen once rotated either way.

## Controls

- **Tap** the ground to walk, a person or prop to interact, the dialogue box to
  advance, an answer row to choose.
- **Esc** opens pause. **J** opens the journal. **I** opens the satchel. Arrow
  keys / WASD walk on desktop.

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
coat. The ape is the one figure in the atlas that is not a person: a monkey
nineteen rows tall against the child's twenty-five, with a head wider than its
shoulders, a pale muzzle filling the lower half of its face, ears standing off the
skull, and a tail that climbs from the hip past the crown. It has its own body —
a boy's outline in fur is still a boy, which is what the first version of this
sprite was. The juggler's balls are painted after the walk is derived, like a
staff, because they are not a limb; the monkey's tail sits in the body rows above
the legs, so the stride below row 28 moves the feet and never the tail.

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

- the interior tileset is 57 tiles on an 8-column, 128×128 page: ceiling beams,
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
- the field tileset is 120 tiles on an 8-column, 128×240 page, ids 1–28, 30–31,
  33–120. The loose ids are the ones painted before there
  was a spec; the block from 33 up is authored in `tools/tile-specs.py` and diffs
  pixel-exact. It holds eight kits:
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
    stone footing;
  - **the pit** (ids 4–8, cut for the valley): fire in three frames, the crust
    that cools at its edge, and the bank burnt through to char above it, plus
    `path, in shadow` (id 11) — the road tile with the light taken out of it and
    no pale grit, so a rut can be drawn that has to be found. The fire is drawn
    the right way round: molten ground first, then the black plates that have not
    broken up floating on it, then heat bands that travel a row at a time. Crust
    over a dark seam reads as wet stone, and the first two attempts did exactly
    that;
  - **the burnt valley** (ids 12–16, 27–28 and 30–31, added when the valley had to
    stop being the hill with a fire in it): the field's own soil with the green
    burnt out of it, and the grey ash that falls between it; the hill's wildflower
    as three grey stalks, its sapling as a bare stem with four stripped branches
    and a snapped crown, its bush as a low mound of black thorn; the mire's reeds
    and sedge as their own broken grey stands, so the quag still reads as reeds
    standing in water. The drystone wall and the fallen log are the hill's, with
    the two cells that drew grass inside the tile — the wall's skirt and the log's
    pokes — given the burnt ground instead. Nothing green stands in that valley,
    and the harness holds it to the list of tiles it may show, because the hill
    generator is dressed out of grass, clump, hedge, tree, bush, blooms, reeds,
    sedge, wildflower and sapling, and any char the zone leaves unshadowed comes
    back as green;
  - **the wilderness** (ids 113–120, row 15, cut for the stretch between the
    valley and the fair): dry earth in two tones that quilt at sixteen pixels, and
    the same ground again with a few pebbles laid on it so the road has somewhere
    stony to run; a dry tuft of three dead stalks with the seed still standing; a
    low mound of thorn; a cave mouth in two cells with a black arch across the
    seam; blood, ashes and a skull with two sockets in it; and the little ascent,
    a bank cast up on purpose so a man on it can see ahead. The first two are the
    generators' own '.' and ',' and the rest are patches, so the level is dressed
    by the same seed that lays its grass-turned-dust.

Ground and set pieces are separate cells. Every set piece is composited over
the exact grass, mire or road it stands on — a hedge's skirt is grass, a stump's
roots are mud — so a piece never floats on a square patch of a different ground.
The atlas grew to 128×160 for the field kit, 128×176 for the town and 128×224 for
the village kit, and 128×240 for the wilderness row; ids 33–59 were already taken
by the cottage, so the bog and the mountain continue at 60 and the town takes 76
without moving any id. The cells left loose in the first four rows are where the
later kits grew — the fire at 4–8, the burnt valley at 12–16, 27–28 and 30–31 —
so no id ever moved to make room, and the wilderness took row 15 because rows 0
to 13 were full.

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
  boulders and a dead tree; and, east of the middle of it, the lane to Morality
  cut along the hillside, the rock leaning over it, the fire at its foot, and
  Legality's roof above the fire;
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
| `act1.pursuit` | the two men come up the road behind him and stand in his way on the plain | ask / answer / listen / refuse → seek / come / silent / let go |
| `act1.talk` | Pliable's enthusiasm, then his doubt, on the road | answer / ask / listen |
| `act1.slough` | the Slough of Despond: a tap-to-struggle mechanic, then Help | struggle out; Help's question |
| `act1.wiseman` | Mr. Worldly Wiseman crosses the field to meet him; the counsel, the turn, Sinai | yield / ask / refuse |
| `act1.evangelist` | Evangelist comes to meet him on the road; confession, the charge | honest / hope / silent |
| `act1.gate` | the gate, Goodwill, the knock and the answer | neighbours / Pliable / refuse |
| `act1.hill` | the highway fenced with the wall called Salvation, the climb, the cross | none — the place asks nothing, it answers |

Systems wired and exercised: flags and intents (no numeric stats), the journal
(7 entries per page, tap the lower half to page), autosave + continue +
export-save, pause menu with 1×/2× text size and mute, the road map screen,
procedural WebAudio — a song for each of the twenty-seven levels (see "A song for
every level") — and effect one-shots, the slough minigame, and the book minigame
in the draper's parlour.

The road's provision has its own page and its own button. The satchel opens from
the HUD beside pause and the journal (or **I**) and lists the things Bunyan puts
in Christian's hand — the roll, the loaf, the bottle of wine, the cluster of
raisins, and the Key called Promise — in the order the book gives them, with the
bread the goodwife cut for him in front of the loaf, because he carries it out of
the city before he is ever given anything on the way. Each is a 16-px sprite from
`assets/sprites/items.png`, six cells in one row, drawn from `tools/art-specs.py`
through the same Pivxel sheet builder as the figures; tapping one opens a card
with Bunyan's line for it and the place it came from.

- The two loaves are two things, not one bread re-dressed. `bread` is **The Stale
  Loaf**: the heel of the goodwife's loaf, drawn with a dry dull crust, two blooms
  of mould and a crack through it, carrying Matthew 4:4 — *Man shall not live by
  bread alone* — because the bread of that city does not keep a man alive. It is
  cut in the kitchen, carried onto the road, and taken by the Slough. `loaf` is
  **The Loaf**: whole and fresh, given by the companions at the bottom of the
  hill, and the only bread in the book that is given on the way.
- A thing taken from him is not deleted from the satchel: it keeps its place,
  greyed, with the line that says what became of it (`{ take: 'bread', lost: … }`).
  The town's bread stays in the list for the rest of the run — "The Slough took the
  stale loaf out of his coat" — and nothing takes the grey off it, because the way's
  loaf is a different thing in a different cell. The record is saved with the rest
  of the run.
- A pickup is announced at the top of the frame, with the thing's own cell from
  the items sheet, and the announcements queue, because the companions give the
  loaf, the wine and the raisins in one sentence.
- The satchel gates a scene as well as showing one: the castle's three doors and
  the iron-gate lock ask for the `key` item, not for the memory of having found it
  (`if: { noItem: 'key' }` in the scenes, `PG.flags.item('key')` in the lock). A
  save made before the key was a thing gains it from `hasKey` on load, so an old
  run is not left locked in.


The gate is the end of the town and the start of the hill: the road past it climbs
between walls, and walking up to the footing of the cross is the last scene of the
act. There the load comes off and `crossed` is set, and the page goes on where Bunyan
leaves him — looking and weeping, with the three Shining Ones come to him. They come
to him one at a time and he hears them in the order the book gives them: the first
says Mark's word of forgiveness, the second the change of raiment, and the third sets
the mark and gives him the roll. Each is walked up to his side as his turn comes and
his line opens when he has arrived, so there is nothing to tap and nothing to get
wrong; the order is the scene's. Their going is said once, on the line that takes them
off the road — "So they went their way" — and after it he leaps for joy, sings, and
`act1.done` is set with the roll in his hand.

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
  loading**, a full-screen minigame: five roped bales on the floor, chalked with
  their weights — rubble 5, lime 4, gravel 3, straw 2, and the books 1 — and five
  places in the bed. The bales are drawn from `assets/sprites/bale.png`, with the
  old procedural shape kept as the fallback.
- The yard is the town's answer to the Slough: the King's surveyors pay the carter
  by the load to put wholesome instruction into the mire. The cart is for goods.
  When the dreamer comes in with his burden, the carter looks at it once and says
  it is not one of his. Bunyan's only cart is Help's twenty thousand cart-loads of
  wholesome instructions (p. 641); the yard dramatizes that sentence and never
  offers to take the burden off Christian.
- The carter offers one choice, and it is the whole of the argument. **For the
  hill** stacks heaviest first: a bale out of order comes off again and costs a
  whole lantern state. **For the count** takes any bale in any order, because the
  surveyors count loads and not axles; a heavy bale over a light one is allowed,
  but the cart remembers it.
- The lantern in the doorway is the clock, in three states of 10 s. A spent
  lantern leaves the cart half loaded and sets `halfLoad`. A full bed sets
  `loadedCart` and then `loadedTrue` if the load is sound, or `loadedQuick` if a
  heavy bale went over a light one. The two endings are written in the journal
  (`a1.cartHill`, `a1.cartCount`), the street carter and the lad answer them, and
  Help's answer about the mire takes up the cart-loads once the dreamer has seen
  one go down. Neither ending can be reached twice, and there is no game over.

## Act II: the two valleys

The hill no longer ends at the cross. Its far rim is a road, and the road goes down
into the Valley of Humiliation: three hill screens whose banks close as the ground
drops, narrowing to a single rut at the place where Apollyon stands.

### The armoury

Bunyan does not let him into the valley in the coat he was converted in. Before
the road drops, it goes through a room: `act1.armoury`, an authored 13×9 interior
with three stands against the wall, a whole harness out on every one of them —
helmet, breastplate, the red cross, and a sword hung at the side — and the middle
stand carrying the suit that is his. The room is not optional — the door at the
end of it declares `needFlag: 'armoured'`, and the chevron starts a refusal scene
instead of a fade until the harness has been taken. Tapping the middle stand
(`act1.armoury.take`) plays the inventory whole — "sword, shield, helmet,
breastplate, All-prayer, and shoes that would not wear out", the furniture of
their Lord, and then "they harnessed him from head to foot with what was of
proof" — sets `armoured`, and swaps the player's sprite to `christian_armoured`,
76 px/s against the coat's 72. `world.load()` prefers the same figure from the
flag, so a save made in armour reloads in armour.

- A stand is a man's height, so it is four interior cells, not one: ids 60/61 over
  68/69 are the harnessed form cut into a 2×2, ids 62/63 over 70/71 the bare one,
  and the room sets three of them against the wall in `AB`/`CD` pairs. One 16-px
  cell was half a woman's height and read as a hat stand in a room with four of
  them standing beside it. The art is authored once at 32×32 and `cut()` into the
  four cells, so the sword hung down the right-hand side crosses the seam as one
  object instead of stopping at a tile edge. The middle four cells are re-dressed
  from the `armoured` flag through the same `doors` list the castle uses — four
  entries, one per cell — so the helm he takes is off the stand when he takes it
  and still off it when he comes back through, and no half of a harnessed stand is
  left standing. The other two stands keep their harnesses: the room emptied one
  form, not three. The harness prop names the rectangle its four cells fill
  (`hit`) and the middle of the breastplate for its glint (`mark`), so a thumb on
  any of them takes the suit.
- The armoury's harness is a walking plate, and a walking plate cannot draw a
  drawn sword or a shield held up without looking like a man carrying shopping.
  So the duel uses a figure of its own, `christian_champion`: the same body, the
  same stride, the same cross on the breastplate, but the visor down — a closed
  helm with a two-pixel sight slit and a gold comb — the shield of faith on the
  left arm with its ink rim and red cross, and the sword out in the right hand,
  levelled at the fiend. `champion()` applies the three as span lists after the
  walk is derived, the way `plant_staff()` does, and the back view is the same
  spans mirrored, so the shield stays on his left and the sword in his right when
  he turns. `battle.js` draws the sheet's right-facing profile cell — a man
  squared up to the thing in the road, not posing for a portrait — and asks for
  the champion first, falling back to `christian_drawn`, then `christian_armoured`,
  then the coat, so a run that somehow reaches the valley unarmed still draws a
  man.
- The road's sword is worn where a knight of that era wears it: in a scabbard
  hung from the belt at the left hip, hilt under the hand, point clear of the
  ground (`belt_sword()` on `christian_armoured`). It used to be carried out at
  the side of the body with nothing holding it, which read as floating. When the
  fiend straddles the way the blade comes out, and that is a different sheet
  rather than a redrawn arm: `christian_drawn` is `christian_armoured` with
  `SWORD_DRAWN_FRONT`/`SWORD_DRAWN_SIDE` over it, the blade levelled across the
  body in profile, well above the heater shield so the shield does not hide it.
  The state is the road's own: `world.road()` returns `christian_drawn` while
  `armoured` and `drawn` are both set, so no scene ever writes a sheet. The
  meeting in the valley sets `drawn` before either man speaks, the scene that
  puts the fiend to flight clears it, and the road before and after carries the
  sword on the hip.

- Apollyon is in the road, not in a menu. The throat the banks close into ends at
  him, and the band that opens the meeting sits in the last two cells before his
  body, so the walk up to the dragon is played with him filling the road: the page
  used to open eight cells short and take the approach away. The same stretch of
  road is armed until the argument has been had, and after that it opens the fight
  rather than the argument, for a man coming back at him.
- There is no walking round him. A zone may name a `hold` — an x the road is shut
  at and the flag that opens it (`{ x: 71 * PG.TILE, until: 'apollyonSlain' }`) —
  and `world.holdPlayer` clamps the dreamer there after both the keys and the path
  have moved him, so no tap on the far road carries him past a fiend he has not
  beaten, and a band that has already been spent cannot be slipped through. Tapping
  him afterwards still starts the fight again, and after the duel is won he is gone
  from the cast, because a cast entry may be conditioned on the flags (`if` / `not`)
  the same way a bark line is. The argument is Bunyan's from `{143}` to `{149}`:
  "Whence come you? and whither are you bound?" through the straddling of the way
  and "here will I spill thy soul."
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
  between them. Both run "so far as this valley reached" — the falls bands are the
  whole length of the valley and not a handful of patches with safe ground between
  them — and at the mouth of hell the quag climbs to the rut itself, so for eleven
  tiles the footing is one tile wide with the fire above it and no bottom below.
  The road through that stretch is not the road: it is `path, in shadow` (field id
  11), the same rut with the light taken out of it and the pale grit dropped, so
  the way is there to be found by looking for it rather than followed. The valley
  brings its own weather — a darkness overlay that starts
  at 0.84 and drops 0.18 at each of four places (the ditch, the mouth of hell, the
  fiends, the voice). It is derived from the flags, not stored, so walking back in
  brings the dark back and the same road is lighter after each place than before.
  The dark is not a flat wash: `world.shadowLights` punches a sight pool around the
  dreamer (wider after each place he passes) and around any cast entry that
  declares a `light` — the pit fire spills warm light into the ring. The veil is
  laid on a layer of its own and the pools are punched out of it one at a time, so
  the road is seen through a hole rather than tinted. It is not one path with the
  holes in it: such a path is filled by parity, and a point inside two pools then
  lies inside an odd number of outlines, so the veil closes over the place where
  two pools meet — a black disc exactly where the dreamer came up against the
  fire's light, and a scatter of them at the pit, where four tongues of fire and
  his own sight all reach the rut. Punched into a layer, each pool takes light out
  and the removals compose, so two pools can only add light where they cross.
  `POOL_STOPS` is the shape of a pool — all of the dark taken out at the centre,
  a soft shoulder past half, nothing at the rim — and the harness reads the same
  curve back through `world.poolKeep`. A fiend carries two gold eye-glints at the
  pool's edge and burns brighter through its wind-up.
- **The valley is walked through its own creatures.** The two men on the border
  are cast as `returner_1` / `returner_2` (road-worn travellers, one with a shut
  satchel, one already turned to run) and walked back west with a `send` beat when
  they will not choose his way, gated on `menFled`. The hobgoblin (`32×32`), satyr
  (`32×40`) and dragon of the pit (`48×48`) each come from their own strip in
  `tools/creature-specs.py` rather than borrowed man cells, and each of the three
  wears a pair of bone horns — pale against the dark where the ears alone read as a
  man's. `touch: { dmg, push, r,`
  `windup }` gives every one a wind-up, so the shove can be stepped out of — the
  strike frame holds, the eye glints, and a lunge he leaves falls on the dark. A
  shove that lands him in a ditch or the quag costs the fall's pip and not the
  blow's, so one edge is one pip, and a short splash marks where he went over.
- **The mouth of hell has creatures on every side of it.** The men coming back
  counted only "hobgoblins, satyrs, and dragons"; Bunyan also hears "a continual
  howling", and that is what six imps are (`24×24`, two frames, tail and one clawed
  arm in silhouette). They crowd the pit the way flies crowd a wound: two in the
  fire itself, one on the charred bank above it, two on the cooled crust at either
  end, one in the reeds beyond. Every one of them barks, and the barks are the
  taunt Bunyan's fiends deal in — the burden laid down at the cross, the narrow way,
  the man who does not know his own voice yet.
- **The mouth of hell is a fire, not a caption.** `pit_fire` (`48×40`, four frames
  on a prop's own `anim` clock) stands at the pit with `light: { r, glow, tint }`,
  and the pit scene jumps it to its leaning-out frame and steps its clock up on
  the line about the flames reaching toward him. The quag breathes in five patches
  of `quag_bubbles`
  (`12×8`, three frames). Fire and bubbles carry `noShadow`: a body's shadow under
  a fire or a patch of water is a hole in the ground.
- **The morning is a clock, and it has a station of its own.** The dawn scene opens
  with `{ dawn: 2.6 }` — a beat `dialogue.js` hands to `world.startDawn` — and the dark
  lifts to daylight under the line rather than cutting to it. That station stands past
  the last thing that can shove him, because the psalm is heard with the fiends still
  about him and "by and by the day broke" is the walking on in between: a sunrise over
  the satyr's strip would be a morning he watched with a shove still coming. Walking
  back in with `shadowMorning` set loads the valley already at daybreak. A cast-down
  goes back to the last station it got through (`checkpoints` keyed on the once-flags),
  not to the rim.
- The five scenes are the chapter's spine: the two men coming back out with the news,
  the ditch and the quag and the narrow path, the mouth of hell and All-prayer
  ("O Lord, I beseech thee, deliver my soul!"), the whisper that sounds like his own
  voice, the psalm heard ahead of him, and the morning. Act II ends on the morning.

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
  zone from its own `respawn` — or its start, where it declares none — with
  `silent: true`, so the scene at the door is not replayed and nothing that has
  been said is unsaid.
- **The arrows are ordinary actors.** The castle on the approach to the Wicket
  Gate is a `look` prop with two bowmen in its cast carrying
  `shoot: { every, delay, speed, spread, dmg, range, draw, shots, pair }`, and the
  shafts are `PG.arrows`; `PG.arrows.tick` draws the bow, looses, and the arrow
  takes time to cross the road, sticks in a wall for 0.9 s when it misses, and is
  skipped while the player is reading a scene. Bunyan's line — "they came out and
  shot at him that came up to the gate, and bid him come up to the gate and die at
  it" — is the castle's own scene, so the danger is explained before it is felt. A
  shaft is drawn along its own flight rather than across the screen — a line of
  one-pixel blocks from the nock to a pale head — so an arrow loosed from a
  battlement leans down the way it was loosed, and one shot level lies flat.
- **The gate is a gatehouse, and it is shut.** Columns 55-57 of the field atlas's
  own gate wall (`M`), its coping (`N`) along the top, and the wicket (`L`) hung
  across the road's rows as a leaf: solid, so the road comes up to a shut gate and
  stops there. A `doors` entry holds those three cells; the scene's `open` step
  calls `world.setDoor('gateOpened', true)` when Good-will says "I am willing with
  all my heart", and the road is what is left in the leaf's place. Loading
  re-applies it from the flag, so a dream taken past the gate comes back to an open
  one. A dressed sill crosses the road's south row beneath the leaf, so the stone
  comes down to the way on both sides and an open gate is a threshold, not a hole.
  The gatehouse is a wall across the whole band and not a doorway in a fence: the
  stone runs from the coping above the road down past it to the bottom of the
  walkable rows, the south wall is carried on from the gate to the rim, and the
  castle's flank meets it on the west, so there is no verge under the leaf and no
  bank round its back. Both gaps were walked in play, and either one ended the
  level without the gate ever being opened.
- **The sign and the knock are asked where he stands.** Nothing is said on the
  approach — the zone has no `entry` — and the trigger at the gatehouse opens an
  `inline` scene: the words over the arch are read with the leaf in front of him,
  and the answer is a choice between knocking and standing back. The band is
  `reenter`, spent by walking out of it rather than by speaking in it, so turning
  away and coming back is asked again. Knocking sets `gateKnocking`; the page that
  follows — Good-will's questions, the pull, the castle — is armed by that flag and
  opens on the next frame, because he is still standing in the band. Refusing ends
  the scene and sets nothing: the leaf stays shut and he must come back and knock
  like anybody else.
- **The keeper comes out of the gatehouse and looks at the man who knocked.**
  Good-will is in the cast from the start with `hidden: true`, and the page's first
  step walks him from the door to the leaf. The walk is marked with
  `world.walkThenTurn`, and the turn is taken on the last step — `arriveTurn`, called
  by both of the world's actor passes, because the keeper arrives under an open
  scene and only the pass that keeps the cast walking while the box is open ever
  sees him stop. He ends the interview at the wall's end the same way, and the page
  waits for him to get there before its last line. A man who stops on the order
  rather than on the arrival keeps the heading of his last step, which is his back
  to the dreamer.
- **Past the gate the way is narrow.** Two courses of wall run east along the
  north side of the way and one along the south, from the gatehouse to the last
  stretch of open road, so the road is a way between walls and not a field with a
  gate in it. Out of the zone is the road's own two rows and nothing else:
  `exitRows` is `[9, 10]`, so the bank above the wall is not a way past the gate
  either. At columns 66-68 a lane butts down upon the narrow way and climbs to the
  top of the wall — "there are many ways butt down upon this, and they are
  crooked and wide" — and it ends at a stile between hedges, where he can look down
  on the way he must walk and back at the castle. There is no building on it and
  nothing at the top: it is height, not a road, and walking it as often as he likes
  is the whole of what it is for.
- **The road to it is a gauntlet.** The castle stands before the gate, at columns
  40-51 — twelve tiles of curtain wall with a keep over the middle of it, so the
  whole approach from the rim of the zone to the gate is overlooked and there is
  no safe column to learn — and its bowmen pace the wall-walk in opposite
  directions with `patrol: { …, wall: true }`; they step along x by hand, because
  the wall they walk on is stone and the nav grid would refuse it. The walk is row
  6, not row 4: at 2× the frame's top edge is about y 56, and a man standing two
  courses higher had his head cut off above it. Each bow draws before it looses: a
  line of flecks runs from the bow to the place it is aimed at, and then a pair of
  shafts straddles that place (`shots: 2, pair: 12`). Stepping off the line is the
  dodge, and standing in it takes both — one pip, because the second falls inside
  the 1.15 s of invulnerability. `safeWhen` is `enteredGate` and not the knock: the
  bows are for those coming up to the gate, so a man who knocks and stays in the
  road is still under them, and the arch — and not the hand on the wood — is what
  the castle cannot shoot. There is no `fireline` in the zone at all. A fall begins
  the second attempt at `respawn`, at the mouth of the fire rather than at the rim
  of the zone.
- **A castle is behind the road, so its own stone is not in the way.** The
  battlement is six rows of solid map tile that a bowman stands on, and a shaft
  loosed from it would have stuck in the wall a foot from the bow. A zone names
  that block in `shootOver`, and `PG.arrows` lets shafts pass over it while every
  other wall — the gate's jamb, the bank — still stops them.
- **Falling is data.** The Valley of the Shadow declares its `falls` bands as
  lengths of ditch on the right hand and of quag on the left — `x`/`w` and
  `y0`/`y1` in pixels, a `kind`, and a scene — and the bands run the valley's whole
  length, so there is no stretch of safe shoulder between them. The fire is one of
  them (`kind: 'lava'`, `dmg: 2`): the same plumbing, a heavier price, because a
  man who stepped into the mouth of hell would not be stepped out of again.
  Stepping into a band costs its pips, clamps him back onto the road at `10*T+12`,
  and plays its scene the first time only (the flag is `fell_ditch`, `fell_quag` or
  `fell_lava`). The hobgoblin, the satyr and the dragon of the
  pit wander their own stretch of the dark with `touch: { dmg, push, r }`, so a
  shove can put a careless walk into the ditch on either side.
- **Apollyon is a dragon and is drawn as one.** `assets/sprites/dragon.png` is a
  96×48 strip of two 48×48 cells, built by `tools/dragon-spec.py` (scales, wings,
  a tail, a jaw that opens on the second frame) and used by the duel, by the
  meeting in the valley, and by the dragon of the pit. The duel draws that cell at
  2× rather than stretching a 24×32 man four times until the pixels are bricks,
  and `christian_armoured` comes out of the same figure pipeline as every other
  pilgrim: steel raiment, an open helm, pauldrons, and the red cross on the
  breast, so his walk cycles are the ones the walk code already knows. His cell is
  drawn head to the left, the one strip in the game that is: every walking sheet
  faces right and is mirrored when it faces west, so the dragon's cast entry
  carries `facesLeft: true` and the blitter mirrors him the other way round. A
  fiend spoken to, barked at, or come back to after a lost duel therefore still
  faces the road he is straddling instead of turning his back on it.



The morning at the far rim of the shadow opens on a wilderness, not on the town.
Bunyan puts a whole chapter between the valley and the fair — the bones, the
cave, Faithful, Talkative, and Evangelist coming up at the last — and it is the
only stretch of the book where the road is wide and empty and the company is the
whole of it. **The Wilderness** (`act3.approach`) is three plain screens laid out
of the field page's fifteenth row.

- **The ground is the field with the green taken out of it, not a new page.** The
  wilderness kit is eight cells on row 15: dry earth in two tones that quilt at
  sixteen pixels and the same ground again with pebbles on it, a dead tuft, thorn
  scrub, a cave mouth in two cells, bones and ashes, and the little ascent. The
  field legend was already full — every printable character is a key — so the zone
  declares its own `legend` and `world.js` merges it last. '.' and ',' are dust
  here and grass a level ago, and the harness holds the level to the list of tiles
  it may show, so no unshadowed char can come back green.
- **The bones lie on the road he comes out of.** "At the end of this valley lay
  blood, bones, ashes, and mangled bodies of men, even of pilgrims that had gone
  this way formerly" — the patches are on the road rows, so he walks over them
  before the level has shown him anything else.
- **The cave is a mouth and a voice, never a fight.** Pope and Pagan are too old
  and too stiff to come out; one of them is dead already. The giant is not in the
  cast and has no sheet, and the scene is his one sentence — "You will never mend
  till more of you be burned" — and a man walking on. He is a `SPEAKERS` entry with
  `sprite: null`, so the box shows the book where a face would be.
- **The meeting is a page, because the boast and the fall are one motion.** He
  overtakes Faithful on the little ascent, smiles at it, and is on the ground
  before the smile has left his face. Nothing thuds: the fall is Bunyan's own
  sentence, and a pip under it would make a joke of the one moment in the chapter
  that is not one. Faithful comes up, takes his hand, and the greeting's
  `leave: 'stay'` puts him behind the dreamer at a follower's gap for the rest of
  the level — and for every later visit, gated on `metFaithful`.
- **Faithful's own account is the middle of the chapter** and it is all in his
  words: the fire his neighbours would not believe in, Pliable in the mire and
  ruined after, Wanton, Adam the First in the town of Deceit, Moses knocking him
  down on the hill, and Discontent in the Valley of Humility. It plays in the box
  with the road still moving under it, because that is what the walk was.
- **Talkative is the one conversation with answers to give.** Six keepers ask
  what you will buy in the fair; here the player is inside a debate and Faithful
  wins it. Two choice points, a plain question about heart-work, and every road
  out arrives at the same place: he leaves by the next turning (`talkativeGone`),
  because Bunyan's verdict on the man is not a thing Christian can change.
- **Evangelist comes up behind them, and the level stages that.** He is a
  `hidden: true` cast figure off-stage east, and the last scene walks him on with
  a `{move}` beat and waits for his last step (`{waitFor}`) before he speaks. The
  prophecy is his nearly whole — "one or both of you must seal the testimony which
  you hold, with blood" — because it is the only thing in the book that says out
  loud what the fair will do, and it is what Faithful remembers on the post.
- **Nothing in the wilderness falls.** Bunyan's man "went by and catched no hurt",
  so the level declares no `falls` and no checkpoints: a pit here would be the road
  punishing him for nothing.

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
- **The fair turns, and then it puts them somewhere.** Crossing the middle of the
  town fires the examination: whence, whither, what do you do here in such a
  garb, and then the beating, the dirt and the cage (`caged`), with Bunyan's own
  verse over it. The cage is not a sentence about a cage: the mob scene ends by
  walking him into it, the keys go dead while he is led, and the bars are drawn
  over him — the cage's sprite carries `front: 8`, a depth rather than a layer,
  so it covers the prisoner standing inside it and still loses to a body walking
  past on the near side. What he says in there is said from in there.
- **The detention is the book's order, and it is walked.** Out of the cage they
  are brought before the examiners again, beaten, and hanged with irons, and the
  scene leads him in chains up and down the fair under Bunyan's own sentence
  ("for an example and a terror to others") and leaves him with his feet fast in
  the stocks; the stocks' own plank carries `front: 6` and covers his ankles. A
  `lead` beat lays the road, zeroes the keys, blocks taps, and opens the next
  scene when he stands on the last mark, one leg at a time.
- **A scene is not a freeze-frame.** `main.js` hands the world a tick as well as
  the box for as long as a scene is open, and the world answers it by stopping the
  dreamer's own feet, ground bands and wandering while it keeps the cast being
  ticked: a body a scene walks to a mark with `move` arrives while it is talking,
  and a prop with an `anim` clock keeps burning. Both halves are needed. Without
  the world tick under the box, a `waitFor` beat standing on a body's own last
  step waited for ever and the scene froze on the sentence it had just shown (the
  stocks froze on "remanded to the cage again"); without the cast tick, the same
  walk never happened even when the world was running.
- **The chain is drawn, and both men are on the same road.** Bunyan's men are led
  on iron, so `chain.png` is a two-cell strip of 4-pixel links — a ring seen face
  on with the street through its hole, and the same ring turned a quarter into a
  bar with the light on its upper edge — laid alternately between their wrists
  with a sag that grows with the gap, so the iron reads as links at a stride's
  spacing rather than as a line drawn between two prisoners. `chained` is the
  flag that puts it there. A `lead` may also carry `party`, and the fair's
  chaining does: Faithful walks the same legs, to a mark `behind: 22` pixels along
  the leg, is marked `railed` so his own follower steering cannot fight the scene,
  and opens the next beat only when both bodies have stopped. `railed` only takes
  his feet *off* his own steering — the scene has to lay his leg as well, or he
  stands where he was chained while the road carries the dreamer away and the iron
  runs out of its reach. The mark a party member is walking to is kept on the roll
  as well as laid down, and it is what "arrived" is measured against: the street
  is full of people, a buyer can cut a railed man's path short where he stands,
  and an empty path used to read as arrival and open the next leg on a man half a
  street behind. A man stopped short is set walking again on the same tick, and
  where the crowd will not let him through at all he is put on his mark. The iron
  itself is a length: while the pair are at the end of it the man in front stands
  where he is and the man behind — the faster walker, since a railed companion
  keeps the dreamer's pace plus six — closes up, so the chain is never drawn out
  of its reach and back again mid-fair. Both men are handed back their own feet
  when the last leg lands.
- **The stocks take both of them, and the lid shuts on both pairs of ankles.**
  The plank is 64 pixels wide on two frames: the lid standing open over the lower
  board, its notches cut face up and face down so the gap between the jaws is
  where the legs go, and the same board shut down on one dark joint with the
  padlock through both staples. Faithful is walked into the second hole beside
  the dreamer, and the lid waits for him: `{ waitFor: 'faithful' }` holds the beat
  until his own last step has landed, two `wait` beats hold them in the plank
  with the lid up and then shut, and only then is the frame dropped
  (`{ prop: { id: 'stocks', frame: 1 } }`). Without the arrival gate the board came
  down in the same tick the second man was told to walk, so the capture was over
  before he had taken a step. The frame is a state rather than an animation:
  `frameHold` keeps it shut while the prop stands still, and a zone loaded with
  `inStocks` set casts the shut frame from the start, so the two of them are never
  drawn standing in an open plank.
- **A scene is not a freeze-frame.** While a box is open the dreamer's own feet
  are stopped, ground bands are silent and nobody wanders — but the cast keeps
  being ticked: a body a scene walks to a mark with `move` arrives while it is
  talking, and a prop with an `anim` clock keeps burning. Without that, a
  `waitFor` beat standing on the body's own last step waited for ever, the box
  had no page left to advance from, and the scene froze on the sentence it had
  just shown (the stocks froze on "remanded to the cage again").
- **The hall of judgement does not sit until they have done with him.** Before
  the stocks the door answers through the wood with a refusal scene (`the court
  does not sit for men the fair has not done with yet`), and only after the
  stocks does the same tile open into the court. The trial cannot be reached by
  walking round the detention.
- **Faithful walks the fair with him, and the chain holds them together.** He is
  a follower with a 34-pixel gap, like Hopeful later, so the fair has both
  pilgrims in it and the player sees the man the court is about to take. A
  companion's speed has a floor of the dreamer's own plus six — the dreamer walks
  at 56 under the load, 72 in the raiment and 76 in the armour, and a follower
  cast without a speed walks at 58, which let a chained Christian leave Faithful
  halfway down the fair. When the irons come he is not sent on ahead: the two of
  them are led on one set of legs with the chain drawn between their wrists, and
  he is brought out of the hall to stand at the stake only when the court is done
  with him.
- **A band of ground reads the story, not its own history.** A trigger may be
  gated with `if`/`not` on flags and `journal` on an entry already written, and
  nothing fires while a scene is leading him or while a scene is talking: a body
  walked to his mark inside a cutscene passes over every band on the way, and the
  chaining band used to open on his being walked instead and cut the cutscene it
  was standing in. The fair's bands are gated that way: the examination on the
  cage entry it writes, the chaining on `caged`
  without `inStocks`, the stake on the verdict without the burning, and the road
  out on the martyrdom without Hopeful. A one-shot flag spent by the trigger
  itself was how a resumed save could walk the whole town untried and how merely
  passing a cold stake spent the burning for good.
- **The hall of judgement is a room, not a cutscene.** A door in the fair's east
  front opens into a 13×9 court at 2× with a bench, a bar, a jury box and a door
  back to the street. The judge will not charge the jury until all three
  witnesses — Envy, Superstition and Pickthank — have been sworn and heard, so
  the player walks the hall and taps them, in Bunyan's order. Each keeps his own
  speech from `{224}` to `{233}`.
- **The hall marks the next thing it wants, one at a time.** A zone may declare
  `guide`, and the court's is the order the evidence is taken in: Envy, then
  Superstition, then Pickthank, then the bench. The gold reticle goes over the
  witness's own head — the search covers the cast as well as the furniture, so a
  person can be a step — and only the current one is lit, so the room reads as a
  sequence instead of a wall of marks.
- **The door of a sitting court is the bailiff's, not a way out.** With
  `arraigned` set and no verdict, the zone's `exitShut` intercepts the tap and
  opens `act3.court.risen`: the clerk stops writing, the bailiff stands between
  the dreamer and the door, the judge says the evidence is not all in, and a
  `lead` walks him back to the bar. The trial stands where he left it. Once the
  verdict is given the same door is a door again, and the sentence walks him out
  through it.
- **The trial is the book's.** The indictment, Faithful's answer ("I defy him
  and all his angels"), the three witnesses, the judge's rebuke, the defence,
  the charge with the law of Pharaoh [Exo. 1:22], Nebuchadnezzar [Dan. 3:6] and
  Darius [Dan. 6], the twelve jurymen named one by one, and the sentence "to be
  put to the most cruel death that could be invented." The verdict is not the
  player's to change; the only choice is whether to speak for him or keep
  silence, and both are remembered (`spokeForFaithful` / `keptSilenceAtTrial`).
- **The stake is at the east end of the fair, and it burns or it does not.**
  While the court has not spoken it is what the book says it is — a pile of
  faggots stacked dry and cold, the post in it and the iron staple — and the
  wait beat says so in as many words: the fire is not lit. The verdict does not
  light it. Bunyan has the men bring the condemned man out to do with him
  according to their law, so the sentence walks him the whole street to the post
  (`front: 6`, so the post is drawn over his body and the ropes read as ropes)
  with the dreamer walked to the ring of stones and stopped at its edge, and no
  word is said until he is standing in the pile. The sentence is then a list of
  things done to him, and the town does them with the objects Bunyan names: the
  four watchers carry a scourge, a cudgel, a knife and a sword in hand, each
  steps in on his stop and works the object in frames — lash, swing, upward
  thrust — with the man knocked off the post and back onto it, and all four
  throw the stoning in a staggered volley of stones that land with puffs and
  jolts. A final `swords` beat comes in between the stones and the fire so the
  fourth watcher pricks him with his blade before the pile is kindled. The pile
  stays cold through all of it and takes on the words that burn him — it catches
  at his feet on "they
  burned him to ashes at the stake", climbs while he stands in it, and only on
  "Thus came Faithful to his end" is it drawn over him at `front: 8` and the man
  gone from the post. The fire is cast from the start but `hidden`, with
  `frame: 0, anim: 0`, and `faithfulLit` is the flag that raises it, so a save
  dropped into the middle of the burning reloads with the flame already standing
  rather than a cold pile under a narrative that says it is alight.
- **A bark never calls back a man a scene is walking.** A bark is a word said in
  passing, and it stops whoever says it: `tryBark` empties that body's path and
  turns him to the dreamer. A body walked somewhere by a scene — `moveActor`, or
  a party on the rails — is marked `staged`, and the bark passes him over. Without
  that, the crowd's first jeer three pixels out of the hall door emptied the walk
  to the post, the scene's `waitFor` read the emptied path as arrival, and the
  fire was kindled over an empty ring of stones. `staged` lasts as long as the
  path does, then the street may talk to him again.
- **The fire keeps its own clock.** A prop's strip normally only steps under a
  moving body, which is right for the dog and the hens and wrong for a pyre: it
  burns with nobody walking in it. A cast entry may name `anim` (frames a
  second), and the world advances that actor's `bobT` every tick and stops
  resetting it while he stands. The stake's three frames — a per-column sway at
  six frames a second — turn on that clock through the whole scene.
- **The mob's objects are real strips in the watchers' hands.** `scourge`,
  `cudgel`, `knife`, `sword`, `stone` and `stone_hit` are owned by
  `tools/creature-specs.py` and built through Pivxel like `stake`; each item
  strip is drawn around a hand pivot in `actor.js`, folded onto the body's hand
  for the facing and stepped by a scene's `prop` frame (kept in `heldFrame`, not
  `bobT`, so a walking watcher does not swing his sword). The stoning is a scene
  `throw` beat: `world.throwAt` schedules them, `world.tickThrown` runs before
  the talking early-return so the stones fly while the box is down, and
  `world.drawThrown` lays them and their landing puffs over the road. Each
  impact jolts `faithful_stake` on its own clock and restores him; the stones,
  puffs and jolts are transient and cleared on zone load.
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
  must obtain it by their own faith. Hopeful is at his side through the country,
  "sick of love" beside him as Bunyan has him, and is cast on `hopefulJoined`
  like every level after the fair. The river is on the other side of that gate,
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
- **The Celestial City (`act6.city`)** is the walled ascent, and the gate in the
  wall is a gatehouse the lane runs *through*: the road's own two rows carry on
  from mouth to mouth under eight rows of stone, with the dressed sill beneath
  them, so the way in is a threshold and not a doorway painted on a wall. The leaf
  across the middle of the vault is two cells wide and solid until the King
  commands it open [Isa. 26:2] (`knockedGate`), and the closing scene waits under
  the arch, where the dreamer stands: the heavenly host comes out to meet them
  with the trumpeters' ten thousand welcomes (`metHost`), the inscription in
  letters of gold is read and the certificates are carried in to the King, and
  inside they are transfigured, given harps and crowns, and the city is seen
  shining like the sun through the gate they are standing in. Ignorance comes up
  behind them with no certificate and is carried to the door in the side of the
  hill, and the dream closes on *So I awoke, and behold it was a dream*
  (`enteredCity`). The host walks the lane's shoulders, "some before, some
  behind", and leaves its middle to the man going in. Hopeful is in the cast,
  following at the river's gap, because the transfiguration says "these two men
  went in at the gate".
- **The city's tiles** are their own kit, `tiles_city.png` (128×48, twenty
  tiles): a cream sky with gold dust in it, the city's towers standing on a far
  wall, a near wall of jasper jointed in gold under a gold crest, and a street of
  gold paving -- "the City shone like the sun; the streets also were paved with
  gold". `tools/city-specs.py` holds the spec and `tools/build-city.py` draws the
  atlas through Pivxel over MCP and diffs it pixel by pixel, as
  `build-sheets.py` draws the figures. Its chars are merged only for a zone that
  declares `tileset: 'city'`, and the generator's `city` band lays them, so every
  char the last level uses resolves to a cell of this atlas.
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
- **The river's water** — the channel is blue and it runs, and the atlas diffs
  exact, but no one has watched it on a phone yet: the frame rate, the crest
  spacing and how it reads at 2× are unjudged. Nor has the wade been seen — how
  deep the waterline cuts him at each step, whether the dashes read as a surface
  or as noise, whether Hopeful's closing up in the deep is visible, and how long
  the crossing's four-second hold lasts while the line is being read.
- **Single-file build** (`tools/pack.js`) and a content linter
  (`tools/lint-content.js`) — neither is written yet.
- **Audio** is procedural WebAudio: a lead, a pad, a bass and a noise kit, with no
  music file and no ambience bed. The songs have been heard by the harness as
  notes, not by an ear: the suites prove every level binds its own song and that
  the band schedules it, not that the songs are good. `tools/audio/preview.html`
  auditions every cue in a browser without walking the book.

## The river runs

The River of Death used to be painted with the Slough of Despond's mud. Its
channel was built from `;` and `~`, which are atlas ids 17 and 18 — `mire` and
`mire, scum` — so the last water in the book was a brown field, and the one blue
tile in the field atlas (id 20, `water`, deep `#24405f` under a `#5d86a8`
dapple) was declared solid and used nowhere. The slough is brown because Bunyan's
slough is brown; this river is not the slough.

- **Four cells were cut in `tools/tile-specs.py`, row 2 of the field atlas.**
  Ids 21, 22 and 23 are `water_frame(16, 0..2)`: the plain blue tile with its
  crest laid over, each frame carrying two lit runs at a different depth, each
  run with a glint at its head and a broken wake a row below so no run is ever a
  straight line. The dapple is identical in all four cells, because only the
  crest is allowed to move — a dapple that redraws itself boils. Id 24 is
  `bank(11, 'w')`, the west bank, and id 29 `bank(11, 'e')`, the east: the field's
  own `grass()` on the land side, a soil lip darkening to shade, two pixels of
  still shallows, so the channel is cut through the field instead of stamped on
  it. All five cells are painted through Pivxel (`draw_map`, the rows printed by
  `python3 tools/tile-specs.py page 2 2 4 7`) and
  `python3 tools/tile-specs.py field assets/tiles_field.png` must print `ATLAS
  EXACT`.
- **A legend entry may carry `frames`.** `{ t: [3, 2], frames: [[4, 2], [5, 2],
  [6, 2]] }` means "this cell, then these"; `tilemap.build` keeps one list per
  entry plus a cell-indexed pointer into it, and `tilemap.frameAt(tx, ty, t)` picks
  the frame at seven a second, stepped by the row the cell stands on. That step is
  the whole trick: what a row shows now, the row below it shows a beat later, so
  the light travels downstream the way the water does instead of blinking in
  place. `tilemap.draw` reads `PG.loop.time`; a still frame of a cell that has no
  frames is the tile itself.
- **The river borrows three characters, in its own zone.** The global legend has
  every printable character spent, so the castle's precedent is used: `act6.river`
  declares a local `legend` with `w` (the book's own word for water) as the moving
  channel and `Q`/`R` as the near and far bank. The `plain` generator this level
  lays never emits any of the three, so nothing else in the zone changes meaning,
  and every other zone still reads `w` as the solid blue tile.
- **The crossing is a wade, and the water has a depth.** `tilemap.build` records
  each cell's `kind` and then floods in from every dry cell, so a water cell is as
  deep as it is far from the nearest bank: 1 against the bank, 4 mid-stream, four
  steps at most (`tilemap.depthAt`, `depthPx`). No zone names a depth, and the same
  trough would serve any channel. The blitter reads it at the walker's feet and
  cuts the sprite at the waterline instead of standing it on the surface — the
  body keeps its feet on the riverbed, the surface hides the legs, he rises a
  pixel on the passing frames, two dashes break the water at his waist, and the
  shadow is suppressed because it would be a hole in the river. A `bands` entry
  across columns 54–71 at `slow: 0.55` takes his stride down while he is in it.
  The slough's sinking machinery is untouched; `kind: 2` on the channel is what
  says water rather than mire, and the mire's `kind: 1` wade never meets it.
- **Hopeful wades in with him.** He carries `follow: { gap: 26, close: 12 }`, so
  `followStep` runs for him in the river as it did on the road, and `followGap`
  draws him in to arm's length whenever the dreamer stands in depth 3 or deeper —
  the book's Hopeful holding his brother's head above the water — then lets the
  road gap back out on the bank.
- **The scene takes him under.** `world.wadeUnder(seconds)` holds the dreamer
  below the surface: the blitter draws only the water moving over the place he
  stood. The crossing calls it at "sometimes he would be quite gone down" for 4.2
  seconds and clears it on the next beat, so he comes up "half dead" where the
  scene says he does. It is a duration and not a flag: it expires on its own if a
  reader leaves the page open, it is reset by `world.load`, and no save can
  carry a drowned pilgrim into the next level.

## A song for every level

Twenty-seven places, twenty-seven songs, and one more for the turn. The book shared
three cues (`road`, `burden`, `gate`) across every act, so the mire sounded like
the dungeon and Doubting Castle sounded like Vanity Fair; worse, the Delectable
Mountains and Beulah each asked for a cue (`hill`, `beulah`) that had never been
written, so two of the road's best places played in silence. Worse again, every
cue was one eight-step cell on repeat. A level now declares its own cue in its
zone (`music: 'vanity'`), `world.load` starts it at `src/game/world.js`, and a
scene names a cue only when the story turns:

- `relief` — the burden falls at the cross, Apollyon is beaten, the key turns in
  Doubting Castle, the river of God is beside the way.
- `none` — the giant takes them in By-path Meadow and the music stops dead.
- `city` — the far bank beyond the river, where the bells are already audible.

Each cue in `src/core/audio-score.js` is a little song in three parts: a
one-or-two-bar **intro** with no lead, so the melody has somewhere to arrive
from; a four-bar **A** phrase; and a four-bar **B** phrase that answers it. A
section plays its `loops` passes and then the song moves on, wrapping back to
`home`; the quiet room-and-road cues turn after a single pass, so a phrase is
heard once and then answered instead of twice, and only the loud set pieces
repeat. A reader may stand in one place a long time, so the music keeps going by
itself. Four voices play it:

- **lead** — the written line, through a dotted-eighth echo that sits behind it.
- **pad** — the bar's triad, two detuned voices per chord tone under a low-pass,
  holding, off the beat, or arpeggiated by the section (`padStyle`).
- **bass** — the bar's root in one of five rhythms (`hold`, `eighths`, `pulse`,
  `offbeat`, `march`).
- **kit** — the only noise in the score: `k` kick, `s` snare, `h` hat, `o` open
  hat, one letter per step, through the music bus so mute and the dialogue duck
  take the drums with the tune.

A score is written as text, not tables. `lead` is one token per eighth step
(`D5`, `C#5`, `Bb4`, `-` a rest, `D5:4` held four steps); `chords` is one triad
per bar; `bass` is one root per bar; and every bar must sum to exactly eight
steps or the engine refuses to load it. Each cue also picks its own waveforms,
kit weight, gains and echo send, which is how a 60 bpm D-minor dirge, a 138 bpm
fairground and a 60 bpm F-minor dungeon are the same engine. Where a section
repeats, the pad lifts an octave on the odd pass and the last bar of that pass
gets a snare fill, so a section boundary is heard coming instead of arriving in
the same clothes.

The story can turn the tune without cutting it. `PG.audio.music(name, part)` on
the cue already playing is a request, not a restart: the engine jumps to that
section at the next bar line, so the words and the music change together. Six
scenes do it — the cross to `relief` B, the fall into the mire to `shadow` B, the
sentence in the fair to `court` B, the key in the castle to `relief` B, the sleep
on the enchanted ground to `ground` B, and the far bank to `city` B.

The music comes from the **8bits-music MCP**, and it is worth being exact about
what that means: `create_8bit_melody` validates and mints a track from notes you
give it (note names, 1–32 notes, 60–200 bpm, duration maths) and returns the
track with an id. It does not invent parts, and `export_audio_composition` still
refuses (`NOT_IMPLEMENTED`), so nothing is shipped as audio: a representative
theme for each act was minted through the tool (the street's jig, the
humiliation's dirge, the fair's fanfare, the castle's B phrase, Beulah's climb
and the city's bells), and the game plays the same notes the tool accepted. The
pad, bass and kits were written to the same plan and checked by the suite.

Mood by act: Act I runs D minor to the cross (`home` a 76 bpm walk over a pulse
bass and a soft kit, `street` jeering at 100, `pursuit` a 126 bpm urgent walk,
`slough` chromatic and sinking at 60 with a slow kick, `wiseman` sweet with a
slipped flat sixth, `gate` solemn in A minor at 72, `hill` climbing to C6). Act
II is `humiliation` (E minor, sparse, 66) and `shadow` (a tritone drone under a
semitone crawl, pulse wave, a heartbeat kick and no other drums). Act III is
`vanity` (D major fanfare at 138 with a full kit) against `court` (C minor,
processional, two dooms a bar). Act IV is `road` (A major, lazy hats), `bypath`
(G major with F natural for the wrong turn) and `castle` (F minor, sawtooth,
chain ticks off the beat). Act V is `mountains` (G major pentatonic at 80),
`ground` (a hypnotic 66 bpm figure that never resolves upward) and `beulah` (D
major to C6). Act VI is `river` (A minor at 66, water running over a soft kick
and hats) and `city` (C major, bells and march).

The suite's "a song for every level" section proves every level binds a cue of
its own, every cue exists, no two levels share a song, and every cue's parts are
playable (bar lengths, chord and bass counts, kit letters, MIDI range). Another
section builds a band against a fake `AudioContext` and plays the real files: it
checks the intro's bass root, the pad's voices, the move from intro to A, that
the kit is noise, a story jump to part 2, the dialogue duck, mute, and that every
one of the cues plays without throwing.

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

Falling in is walked into (2026-12-30). The zone used to carry an `entry`, so
`act1.slough.fall` opened on a 380 ms timer while the pair were still four
screens of plain short of any mud. There is no `entry` now: a `triggers` band two
paces into the mire (tiles 32–33 on the road) opens the scene, far enough in that
Pliable has followed him onto the mud behind him, and the `fellInSlough` once-flag
is spent when the scene finishes. The harness loads the zone, proves it is silent,
and walks it in to see where the fall actually speaks.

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

Help comes once, and he comes as a man. The first fall holds the player `5.5` s;
then Help walks in from the far side of the mire and the rescue scene opens only
when he has reached him. The scene is `inline`, not `stage`, so the mire, the
sunk dreamer and Help's figure stay on screen behind the box, and the camera
drops its outdoor lift to `12` for the beat (`world.frameLift`): at the road's
lift of `48` the pair's feet fell at y≈231, behind the box at y=194, and the
rescue was two heads over a panel. At "Give me thy hand" the scene calls
`PG.slough.reached()`: the causeway is stamped as stone (`5`) and the dreamer is
set on the nearest stone before control returns.

The `causeway` is one continuous segment, tiles 30–119 on row 10 — west rim to
east rim of the mire, not the old 30–89 that stopped thirty tiles short of the
bank. Off that line the mire is still mire, so a second fall is entirely
possible. The foot meter stays alive after Help; a man who steps off the stones
sinks, and after `2.6` s (`SELF`) hauls himself out onto the nearest stone with
a short line over his head. Help is never replayed: a later visit derives
`helped` from `pulledOut` in `start()` and raises the stones immediately, so the
steps are never lost and a fall is the self-rescue from the first step.

A companion mends his pace (2026-12-24, after the user reported that Pliable "does
not follow Christian on the two plain scenes"): he did follow, on both plains and
by both ways of walking, but he followed badly. The cast sets him two tiles back,
and the follower speed was `player.speed + 6`; a plain walked at 56 px/s therefore
gained him six pixels a second on a forty-eight-pixel gap, kept for as long as the
level lasted. That is the trail behind the man, never the trail with him, and
"Come, neighbour Christian; since there are none but us two here" is spoken across
a companion's distance, not a screen. `actor.followStep` now keeps two speeds
apart: `a.pace`, the speed he was cast with, and the walking speed, which is
`max(pace, player + 6 + min(24, (d - 6) * 0.9))` — a hurry that grows with the
road still to close and is spent by the time he reaches his gap, so he arrives
beside the dreamer and stays there instead of running his back down. A leg walked
out is no longer a leg stood on either: the re-path used to wait for its 0.28 s
clock, which left one frame in five with no movement at all and pulled a
companion below the dreamer's pace; `a.legLaid` records whether the last leg laid
any path, and the road is re-cut the moment a real leg is walked out, so the clock
only governs open ground a path cannot cross. Measured over the plain, the gap
settles at 33–36 px against a cast gap of 26, at 62–70 px/s, with a frame's
movement every frame.

## The turning to morality

Mr. Worldly Wiseman had two staging faults, both reported on 2026-12-24: the
scene opened on a full page, so "he espied one afar off, coming crossing over the
field" was spoken over a panel with no field and no man on it; and after the
confrontation the cast figure was still standing in the road, answering a tap
with "Mr. Worldly Wiseman is gone."

He now crosses the field first. `act1.wiseman` has no `entry` and no `cast`; it
declares `greeting: { id, sprite, scene, then, flag, gone }`, and `world.load`
starts nothing until `world.greeterArrives()` has spawned him on the north
shoulder (`y = 7 * TILE + 10`) and walked him to Christian's side. The scene opens
on arrival, not on a timer, and it is `inline` over a live map with the frame
lifted to `12`, the same lift the slough's rescue uses, so both men's feet sit at
y≈166 over a box that starts at 194.

The greeting is short beats (it has to fit a box); the counsel is `stage` and
opens where the greeting left off, with his question already asked. When the last
page closes, `leaveGreeter()` walks him down the verge and off the bottom of the
frame, setting `metWiseman` and then `wisemanGone`, and `cast` no longer holds a
copy of him — a later visit is a road with nobody on it.

The turn itself is a place, not a sentence: once he is gone the screen fades to
the zone's `mountain` spot, which is the mouth of the lane (`37*TILE+8,
7*TILE+12`), and nothing is said on arrival. The lane is authored ground — a
rutted track leaving the road at tile 36 and running east along the hillside,
with the crag brought down to the lane's own row from tile 60, so the hill hangs
over the way he walks instead of standing beside it: "that side of it that was
next the wayside did hang so much over." He walks it himself and is stopped where
it ends — a two-tile buttress of rock at tiles 66–67, closed from the crag floor
to the road, with the fire burning at its foot.

Legality's house stands on the ledge beyond the buttress and above the fire:
roof field, a stack, render walls, two sashes, a shut door at tile 70, on a rock
footing two rows deep so there is no way up to it from the lane or from the road
under it. It is drawn because "the first house you come at is his", and the whole
point of the turning is that he does not come at it.

The mountain scene is a ground trigger now, not a hook on the cut: a band across
the lane and the bank under it (tiles 64–65, rows 4–9, flagged `sawFire`), a
stride short of the rock and short of the road, so a man walking east on the road
two rows below is not stopped by a hill he never climbed. The fire is the zone's,
not the sentence's: two `pit_fire` strips burn at the buttress from load, and the
scene only cranks their clock. The lift is the turning's own, 26 — at the road's
48 the house's roof is cropped by the top of the frame, and at 40 the dreamer's
feet fall behind the dialogue box.

The scene says Bunyan's {46} in his order — the hill hanging over the wayside, the
standing still, the burden that "now seemed heavier" — and the flashes last, and
the choice is the two a man actually has at the foot of a hill: stand still, or go
back down. The verse that used to be spoken out of the mountain is gone from it:
"Cursed is every one that continueth not in all things…" is Gal. 3:10, and Bunyan
gives it to Evangelist's rebuke, out of this same hill, so it is said in
`act1.evangelist.charge` where he says it. `walkBack()` then returns the dreamer
to the road three tiles down before `act1.wiseman.back` says where he is going,
and `frameLift` is cleared at the end of that scene, so the camera goes back to
the road's lift and the next zone opens normally. The empty turning keeps one
ground trigger (tiles 33–36), flagged `sawTurning`, for a dreamer who walks back
to it.

## Everyone who comes to Christian walks in

The Wiseman fix was the first of a rule, not a one-off (2026-12-24): anywhere the
book says a body came to Christian, the body has to be watched coming before the
narration says it did. The Road Again failed the rule — "he saw Evangelist coming
to meet him" opened a box over a man who had been standing at the roadside since
the zone loaded — and so did the plain, where the two men "overtook him ... and
stood in the road" while standing two hundred pixels off, waiting to be spoken to.

A zone now stages this with `greeting` and no `entry`:

```js
greeting: {
  actors: [                                   // one is just the zone's own object
    { id, sprite, from: 'field' | 'road', at, to, leave, gone, follow, speed }
  ],
  scene, then, flag, gone, lift
}
```

- `from: 'field'` (the default) walks the figure in across the shoulder at
  `y = 7 * TILE + 10`; `from: 'road'` puts him on the road itself `at` pixels from
  the dreamer (negative for behind), so a meeting is two people on one road.
- `to` is where he stops, in the dreamer's own frame (`26` by default). The mark
  moves with Christian, so a player who keeps walking is still met rather than
  walked past.
- `leave: 'field' | 'east' | 'west' | 'stay'`. `field` goes down the verge and out
  of the bottom of the frame, `east`/`west` walk the road out of it, and `stay`
  keeps him on it with an optional `follow: { gap }` — a dismissal would be wrong
  for a companion.
- The meeting opens only when every actor is within 16 px of his mark with an
  empty path. Nothing is spoken over an empty road.
- `gate` names a tile the dreamer must have reached before the figure exists at
  all. Without it a greeting starts 380 ms after the zone loads; with it the road
  stays empty until he walks to that tile, because a man already on the road the
  instant the zone opens is a man who was standing behind the door.
- `frameLift` drops to `12` for the whole walk-in and the meeting, so both men's
  feet sit at y≈166 over a box that starts at 194.

The Road Again: Evangelist walks in from the east and stops abreast of him, and he
is gated on tile 64 — two dozen tiles of road past where the dreamer comes onto it
— so the mountain is walked away from before it is talked about, and "as he went,
he saw Evangelist coming to meet him" happens after a stretch of road rather than
at its mouth. `act1.evangelist.return` is the inline meeting, `act1.evangelist.charge` is the
`stage` page for the three things, and the kiss and the God-speed moved to the end
of the charge, where the book has them — the scene used to bid him farewell before
the charge was said, which made chaining impossible. When the charge closes he
walks east, `metEvangelist` and `evangelistGone` are set, and the cast no longer
holds a copy of him.

The Plain: the dreamer now starts nine tiles out (`x = 9*TILE+8`, on the road)
because the two men have to have a road behind him to come up. Obstinate and
Pliable walk in from the west, pass him, and plant themselves at his front
(`+30`, `+54`); the meeting opens there. Afterwards Obstinate turns back west and
is flagged `obstinateGone`, and Pliable stays as the companion who follows him for
the rest of Act I — put back by a cast entry gated on `metObstinate` when the level
is loaded again. His tap scene in the road is gone (a man who has just been told
he turned back should not still be standing there quoting the street): its
conditional mockery and the "back inside a week" exchange are now beats of the
meeting, where they belong.

By-ends on the Plain of Ease has the same shape of fault — Christian overtakes
him, and the meeting plays at zone load with By-ends twelve tiles ahead — but that
is Christian doing the approaching, not a man coming to him, so it is left for its
own pass rather than half-done here.

## The long road

A road is the book's commonest scene and the game's worst: at 72 px/s a screen of
plain takes four and a half seconds to cross, and the stations of Act V used to sit
twenty to twenty-six tiles apart, which is six or seven seconds of walking with
nothing said and nothing to do. Four tools answer that, and all four are zone data.

**The road says what it is.** A zone may carry `say`: a line pinned to a stretch of
road, drawn in a parchment strip across the bottom of the map. Nothing stops and
nothing is asked; `once` keeps the way back from repeating what the way out said,
so the strip is a place's words and not a trigger.

```js
say: [
  { x: 20 * PG.TILE, once: 'groundSaidBirds',
    text: 'No bird sings in this country. What sounds there are, are the grass ...' }
]
```

The strip is `PG.W - 12` wide at the foot of the frame (y = `PG.H - h - 6`), below
the road and below the man's feet, wrapped at 74 characters so it never becomes a
box. It is drawn only when no scene is running: speech takes the margin, and a
strip of narration must never sit under a box in which somebody answers him.

**Ground costs something.** `bands` are stretches of ground drawn as a seeded
scatter over the tiles they cover, and they divide the walker's speed while he is
in them — the mire's arithmetic spent in daylight. `kind` picks the palette
(`scree`, `sand`, `ash`, `deep`), `slow` the divisor.

```js
bands: [{ x: 22 * PG.TILE, w: 9 * PG.TILE, kind: 'deep', slow: 0.6,
          tint: 'rgba(27,42,23,0.14)' }]
```

The scatter is drawn into the frame rather than laid into the map, so a zone can
have costly ground without a new tile for every author who wants one, and the
seeded hash means the same stones are under his feet every time the stretch is
walked.

**The Enchanted Ground weighs on him.** The one country in the book that is walked
rather than fought carries `drowse`: the weight climbs while he walks and creeps
after him when he stands, and any conversation takes it off again, measured by how
long the talk ran. A narrow gauge sits at the top right, opposite the hearts, with
an eye beside it that closes as it fills; the frame takes a warm wash as it passes
a third.

```js
drowse: { rise: 0.085, idle: 0.03, fall: 0.6, warn: 0.62, scene: 'act5.ground.nap',
          back: 56, warnText: '...' }
```

At `warn` he is told to say something; at 1 he sleeps where he stands, the nap
plays, and he wakes `back` pixels up the road he came by. Hopeful walks the whole
country as a follower, and his gold mark comes up only once the weight is over
`markWhen` (0.3) — until then he is company, not another door to open. Talking to
him is the `act5.ground.wake` scene, which is the phone-sized version of the
book's one defence.

**The stations stand closer.** Act V's four conversations were 20-26 tiles apart;
they are now 13-18, with the road's own lines standing in the gaps. Act IV's first
station moved in the same direction. A stretch of more than eighteen tiles with
neither a conversation nor a line of the road in it is now a mistake, and the
harness measures the gaps rather than trusting the numbers.

Barks can be `once` too, so a companion has several things to say instead of one
thing said every four seconds: `barkEntry` skips a line whose flag is already set,
and `barkLine` still hands back just the words.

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
  humiliation → shadow → the wilderness → the fair;
- every scene in the game reaches its end, and the "tap the first answer" path
  walks all twenty-two zones, sets `act1.done` and records 12 unique journal
  entries;
- the gate is under fire before it is a conversation: nothing speaks on the
  approach, the knock and the pull open only when he stands under the arch, the
  arch is clear on the road's own rows with stone over it, the castle stands
  before the gate and its battlement runs most of the approach, a bowman's own
  wall does not stop his shaft while the gate's stone still does, no shaft follows
  him past `fireline` and none can touch him once `safeWhen` is set, the bow draws
  before it looses with a line to the place it is aimed at, the pair lands there
  while a man who stepped off the line takes nothing and a man who stands in it
  loses one pip, the bowmen pace the wall-walk two courses below the frame's top
  edge, and a shaft is drawn along its own flight so one from the wall leans down;
- the valley: the hill's rim now leads into it, the fiend stands on open road, the
  meeting opens in the throat just before his body, the road is shut at him until
  the duel is won and a walk at him from inside the throat ends there rather than
  at the shadow, and the argument is checked word for word against the book;
- the duel both ways: three right answers set `apollyonSlain` and play the winning
  scene with Micah 7:8 and Romans 8:37 in it; three wrong answers set
  `apollyonPressed` and play the fall, without killing the run; a beaten Apollyon
  is not in the cast when the valley is loaded again;
- the shadow: the ditch row is rock and the road row under it is walkable, the
  valley starts dark, and each of the four places lightens it;
- the wilderness: it is three plain screens of the field page's fifteenth row with
  nothing green in it, its ground comes from the zone's own shadowed legend, he is
  set down on the road it starts him on, there is no pit or checkpoint in it, the
  bones and the cave lie before the greeting's gate, Faithful is in the cast only
  behind `metFaithful` and the greeting keeps him at a follower's gap, the cave is
  a voice with no sheet, Talkative's debate has two choice points and every road
  out sends him off the road, Evangelist is off-stage until a `{move}` beat walks
  him up and `{waitFor}` holds the scene until he lands, and his prophecy is
  journalled;
- the fair: the shadow leads out through the wilderness into it, it is a town four
  screens long, the
  dreamer lands on cobbles he can stand on, every keeper, stall, boy, hoop, dog
  and buyer stands on ground a man can walk to, the six booth keepers each open a
  scene that exists, and the cage, stocks and stake are in the cast;
- the booth question: "What will ye buy?" has three answers and all three set
  `fairAnswer`; the true answer also sets `boughtTruth`, journals `a3.truth` once,
  and quotes Proverbs 23:23 with Bunyan's reference; a second visit does not ask
  again;
- the mob: crossing the fair sets `caged`, journals `a3.cage`, and the scene
  carries the beating, the dirt, the cage and Bunyan's verse over it, then hands
  the dreamer to a `lead` beat that walks him into the cage with the keys dead
  and the taps refused; the bars are drawn over him (`front: 8`) while he stands
  inside, and the cage scene opens from in there;
- the detention: the cage scene's `chain` beat sets `chained`, walks both men out
  in irons on one set of rails (`party`, so Faithful cannot be raced or left), and
  ends at the stocks (`front: 6` over his ankles), whose scene sets `inStocks`;
  the chain itself is an 8×4 two-cell strip laid link by link between their
  wrists, and no companion walks slower than the dreamer`;
- the stocks: two frames, the lid up and the lid down; the scene walks Faithful
  into the second hole and waits on his own last step (`waitFor`), holds both men
  a beat with the lid up and another with it shut, then drops the board on both
  pairs of ankles with a `prop` beat, and the shut frame holds while the prop
  stands still (`frameHold`), so a zone loaded with `inStocks` set draws it
  already shut;
- the court door: before `inStocks` it answers through the wood with a refusal
  scene and does not open the court; after them the same tile enters it;
- the hall's order: `zone.guide` marks Envy, then Superstition, then Pickthank,
  then the bench, one at a time, over the witness's own head, and marks nothing
  once the verdict is in;
- the hall's door: with `arraigned` and no verdict, the exit tap opens
  `act3.court.risen`, the bailiff walks him back to the bar and the trial stands
  where he left it; once the verdict is given the same door fades him out;
- the trial: the court is a hand-authored 13×9 room, not generated screens, with a
  door back to the fair; entering it before the cage arraigns nobody, with `caged`
  it sets `arraigned` and journals `a3.trial`; the judge refuses to charge the jury
  until Envy, Superstition and Pickthank have each been sworn and heard, then the
  full trial sets `faithfulCondemned` and remembers whether the player spoke for
  him or kept silence, quoting Exodus 1:22, Daniel 3:6 and Daniel 6 and naming all
  twelve jurymen;
- the stake: stacked dry and cold while the court has not spoken, and it answers a
  tap with the book's wait ("the fair keeps it ready, and does not keep it
  burning"); the verdict leaves the pile cold and the fire cast but hidden, and
  the stake scene raises it on the sentence in three stages — `catches` hides the
  cold post and shows the flame still on frame 0, `takes` climbs it and gives it
  its `anim` clock, `burned` draws it over the man at `front: 8` and takes him
  out of the picture — with three frames that turn with nobody walking in it;
  the burning sets `faithfulMartyred` and `faithfulBurned`, journals `a3.faithful`,
  and plays the chariot;
- the bands: triggers are gated on the story (`if`/`not` flags, `journal` for an
  entry already written) and never fire while a scene leads him or while one is
  talking; a resumed save that holds `caged` is therefore taken in chains at the
  cage, and walking past a cold stake neither burns it nor spends the burning; the
  harness plays a scene under `world.talking`, the way the game does, so a beat
  that walks a body and then waits on its arrival is covered where the browser
  runs it and not only where it does not;
- Hopeful: after the martyrdom the escape sets `hopefulJoined`, journals
  `a3.hopeful`, quotes Christian's song and "another rises out of his ashes"; he
  is in none of the loads before the fair, and in the fair he is cast twice — as
  the man on the dreamer's own start walking behind him once the covenant holds,
  and, until it does, as a man kept out of sight at the east end of the street.
  "Christian went not forth alone" is a walk and not a sentence: the after scene
  `move`s that hidden man onto the mark at `110 * TILE + 8` and `waitFor`s his
  arrival before he says "I saw what was done to Faithful at the stake", so the
  man who speaks is on the street. The walk in is an order and the road out is
  his own: `moveActor` takes a follower's feet away for the length of the order,
  so the scene follows the `move` with `follow: { id: 'hopeful', gap: 30 }` and
  `world.followActor` hands them back, or the man who just joined stands at the
  east end of the fair while Christian walks out of it. Every zone after the fair
  — `act4.road`, `act4.bypath`, `act4.castle`, `act5.mountains`, `act5.ground`,
  `act5.beulah`, `act6.river` and `act6.city` — casts him on `follow: { gap: 26 }`
  (the river closes to 12 in the deep) and gates him on `hopefulJoined`, so the
  cast and the story are one turn. A `?zone=` jump into Act IV or later sets the
  flag too: a level entered past the fair is entered with him;
- Faithful in the fair: walking it with the dreamer on a follower's gap from the
  north gate and never slower than him, on the same rails and the same chain once
  the irons go on, gone from the street once condemned and standing bound at the
  stake instead, with the multitude behind him and the pyre that finally comes
  over him;
- the road dresses him three times and only the story changes it: the load until
  the cross, the raiment the Shining Ones put on him there, and the steel of
  palace Beautiful from the arming on; `world.road()` decides, the scenes ask
  `dress()`, carrying or losing the roll changes nothing he wears, and a
  `?zone=` jump lands in the clothes that act has him in — the street and every
  room off it are behind the gate and short of the cross, so a jump into the
  parlour, the yard, the washhouse or the kitchen still finds him under the load,
  and only the armoury dresses him;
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
  gate's step and the yard's return spawn are the same place, tapping the cart
  reaches the load prop rather than the silent cast body, the loading offers five
  fat bale targets over five bed places, a bale out of order costs a whole lantern
  state in hill order, the count takes any order but marks the load unsound, a
  spent lantern ends the chore with `halfLoad`, a full bed sets `loadedCart` and
  then `loadedTrue` or `loadedQuick`, both endings are written in the journal, and
  neither can be reached twice;
- the town's other rooms: a door opens into the washhouse and another into the
  neighbour's kitchen, both authored 26×9 interiors at 2× that return him to their
  own doorstep; the washerwoman stands at her copper on open boards, and the shirt
  question sets `sawWashhouse` whichever answer is given. The washhouse is
  Civility's shop: she offers to wash the shirt and then puts his own hand on the
  handle — "I will not do it for you" — so the mangle (`wring.js`) is Legality's
  counsel in one handle, away with the burden by doing what is right. Tapping the
  mangle turns the rollers; the drips stop at the fifth turn and the seam gives at
  the seventh, so `washedShirt` and `tornShirt` are two turns apart, the second of
  them taken for wanting to be sure of the first, and neither can be reached
  twice. Both endings are written in the journal (`a1.washhouse`), and the woman at
  the door changes her charge in the street according to which one he carries out
  of the washhouse; the kitchen is the town's
  soft argument, not its hard one — the goodwife has heard the news, offers him a
  bed, a loaf and his wife and four children sent for, and turns the draper's jest
  about "bread enough and to spare" into the offer itself, so that each answer
  writes its own flag (`ateBread` with `bread` in the pack, `askedLoaf` with the
  loaf refused — she will not be his alms, and Bunyan never says who feeds them,
  so neither she nor the game says either — `refusedBread` with the kitchen cold
  on every later visit), and the loaf he ate for is a journal entry (`a1.bread`)
  that the mire later takes off him;
- walking east into the Slough sinks the player and brings Help without the
  player seeking it;
- wading into the mire slows the player, and sinking takes seconds of walking
  rather than a step or two;
- the turning to morality is watched before it is spoken: the zone casts no
  Wiseman, he crosses the field as a figure and the inline greeting opens only
  when he is at Christian's side with both men's feet above the box, the counsel
  is a `stage` page, he then walks off the road and is flagged gone, the mountain
  is cut to at its own foot and played inline, the walk back ends on the road at
  row 10 with `frameLift` cleared, and a second visit has neither figure nor
  scene;
- the empty turning speaks once (tiles 33–36, `sawTurning`) and not twice;
- Evangelist is watched coming up the road before "he saw Evangelist coming to
  meet him" is spoken: the zone casts no figure, the meeting opens only when he is
  abreast with both men's feet above the box, the charge is a `stage` page, he then
  walks on east and is flagged gone, and a second visit is a road with nobody on it;
- the two men walk up the plain behind the dreamer and stop in front of him before
  the argument is spoken, Obstinate turns back and is flagged gone, Pliable stays
  as the companion and is put back by the cast when the level loads again;
- the long road talks while it is walked: a line waits for its stretch, crossing it
  says it without stopping anybody, the way back does not say it twice, and the
  strip is one parchment panel across the bottom of the frame and not a box;
- the Enchanted Ground has teeth: the deep grass is walked at three-fifths of the
  road's pace, the weight climbs while he walks and creeps when he stands, a
  conversation takes it down by how long the talk ran, a filled gauge puts him to
  sleep and wakes him up the road he came by, Hopeful walks beside him and wears no
  mark until the weight is heavy, no stretch of the ground is more than eighteen
  tiles without somebody speaking, and a bark marked `once` gives way to the next;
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
                      minigames/battle minigames/lock minigames/wring world
  src/ui/             ui title hud dialogue-ui journal-ui map-ui settings-ui
                      credits
  src/content/act1/   z1_home … z8_gate z9_parlour z10_hill z11_stable
                      z12_washhouse z13_kitchen z14_armoury
  src/content/act2/   z1_humiliation z2_shadow
  src/content/act3/   z0_approach z1_vanity z2_court
  src/content/act4/   z1_road z2_bypath z3_castle
  src/content/act5/   z1_mountains z2_ground z3_beulah
  src/content/act6/   z1_river z2_city
  src/main.js         boot, screens, update/draw routing
  assets/             font.png, tiles_field.png (128×240), tiles_fair.png
                      (128×80), tiles_interior.png (128×128), tiles_castle.png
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
