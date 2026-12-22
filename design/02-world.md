# 02 — World & Progression

## Shape

One road, walked once, in one direction. Off the road: rooms, houses, meadows,
and a market. The map is a corridor with pockets, not a field with markers.

```
ACT I          ACT II           ACT III          ACT IV           ACT V
Destruction → Interpreter →    House Beautiful → Faithful →      Demas →
Plain          Hill             Humiliation       Talkative →     By-Path →
Slough         Cross            Shadow            Vanity Fair →   Castle →
Wiseman        Professors                         Hopeful         Mountains →
Gate ══════════╝                ══════════════════╝                Enchanted →
                                                                   Beulah →
                                                                   River → City
```

`══` are **gates**: closed until the act's last beat fires. A gate is always a
physical thing on the road (a wicket, a door, a wall, a flood), never a menu.

## Zone inventory

Screens are 480×270 world viewports. Words are the dialogue budget for the zone.

### Act I — Flight, Mire & False Counsel

| # | Zone | Scr | Tileset | Cast | Mechanic | Words |
|---|------|-----|---------|------|----------|-------|
| 1 | `destruction.home` | 4 | town-int | Wife, Children, Neighbours | Read the book; burden onset | 900 |
| 2 | `destruction.street` | 5 | town | Crowd ×10, Obstinate, Pliable | Flee with fingers in ears | 500 |
| 3 | `plain.pursuit` | 6 | plain-dawn | Obstinate, Pliable | Argument while walking | 900 |
| 4 | `plain.talk` | 4 | plain-dawn | Pliable | Walk-and-talk catechism | 700 |
| 5 | `slough.despond` | 5 | mire | Pliable, Help | Footing / sinking | 600 |
| 6 | `plain.wiseman` | 7 | plain-noon, sinai | Worldly Wiseman, Legality (voice) | Uphill under a heavier burden | 1,100 |
| 7 | `plain.evangelist` | 3 | plain-dusk | Evangelist | Rebuke; cannot walk past him | 700 |
| 8 | `wicket.gate` | 3 | gate | Goodwill | Knock; wait; be pulled in | 500 |

Act I total: 37 screens, ~5,900 words.

### Act II — Instruction, The Cross & False Professors

| # | Zone | Scr | Tileset | Cast | Mechanic | Words |
|---|------|-----|---------|------|----------|-------|
| 9 | `interpreter.house` | 14 | house-int | Interpreter | 7 observation vignettes | 3,000 |
| 10 | `hill.difficulty` | 6 | hill | Timorous, Mistrust | Ascent, arbour, lost Roll | 500 |
| 11 | `cross.sepulchre` | 3 | cross | — | Release; the Roll | 400 |
| 12 | `road.professors` | 8 | road | Simple, Sloth, Presumption, Formalist, Hypocrisy | Argument; the wall | 1,000 |
| 13 | `beautiful.gate` | 2 | gate | Watchman | None | 200 |

Act II total: 33 screens, ~5,100 words.

### Act III — Sanctuary, Combat & The Dark Valleys

| # | Zone | Scr | Tileset | Cast | Mechanic | Words |
|---|------|-----|---------|------|----------|-------|
| 14 | `beautiful.house` | 12 | house-int-warm | Discretion, Piety, Prudence, Charity | Sanctuary tasks; armour | 2,200 |
| 15 | `humiliation.valley` | 6 | valley | Apollyon | Debate + shield sequence | 1,600 |
| 16 | `shadow.valley` | 9 | shadow | Voices (no bodies) | Lantern walk; do not answer | 500 |
| 17 | `shadow.exit` | 3 | shadow-dawn | — | None | 200 |

Act III total: 30 screens, ~4,500 words.

### Act IV — Fellowship & Vanity Fair

| # | Zone | Scr | Tileset | Cast | Mechanic | Words |
|---|------|-----|---------|------|----------|-------|
| 18 | `road.faithful` | 5 | road | Faithful | Testimony walk | 700 |
| 19 | `road.talkative` | 9 | road | Talkative, Faithful, Evangelist | Three-beat walk-and-talk | 1,700 |
| 20 | `fair.outskirts` | 4 | fair-ext | Crowd ×20 | Approach; the noise | 400 |
| 21 | `fair.streets` | 10 | fair | Crowd ×48, Vendors, Envy, Superstition | Gaze meter; 3 refusals; arrest | 1,400 |
| 22 | `fair.cage` | 3 | fair-cage | Crowd ×12 | Endure mockery | 500 |
| 23 | `fair.trial` | 5 | court | Judge, Witnesses, Faithful, Hopeful | Evidence from the Journal | 2,000 |
| 24 | `fair.aftermath` | 3 | fair-dusk | Hopeful | Walk out | 600 |

Act IV total: 39 screens, ~7,300 words.

### Act V — Temptation, Captivity & The End

| # | Zone | Scr | Tileset | Cast | Mechanic | Words |
|---|------|-----|---------|------|----------|-------|
| 25 | `lucre.hill` | 5 | hill-dusk | Demas | Silver temptation | 600 |
| 26 | `bypath.meadow` | 6 | meadow | Hopeful | The stile; storm | 400 |
| 27 | `doubting.castle` | 8 | castle | Giant Despair, Diffidence | 3 days; despair; the key | 1,700 |
| 28 | `mountains.delectable` | 9 | mountains | Knowledge, Experience, Watchful, Sincere | Telescope; hill Error; the stile | 1,500 |
| 29 | `ground.enchanted` | 8 | ground | Hopeful | Drowsiness; keep talking | 1,200 |
| 30 | `beulah` | 4 | beulah | — | Rest; nothing to solve | 300 |
| 31 | `river.death` | 4 | river | Hopeful, Shining Ones | Letting go | 500 |
| 32 | `city.celestial` | 3 | city | Shining Ones | None | 300 |

Act V total: 47 screens, ~6,500 words.

**Whole game: 32 zones, ~186 screens, ~29,300 words of dialogue.**
That is roughly the length of a short novel's dialogue and about four times the
text of a typical narrative indie game. It is the single biggest cost in the
project and the reason Act I must ship before Act II is written.

## Progression rules

1. **Book order is hard order.** An act's gate opens only on its last beat. No
   zone in a later act is instantiated before its gate opens.
2. **Pockets, not branches.** Within an act, side-paths are short loops that
   rejoin the road (the meadow, the arbour, the fair's rows). There is no route
   that bypasses a story beat.
3. **The road narrows behind you.** On leaving a zone, its near boundary becomes
   impassable ("the way was shut up behind them"). This is why backtracking is
   limited to waystones, and it removes the need to keep every zone live.
4. **Waystones.** Each zone boundary has a stone. After first passage it becomes
   a fast-travel point, and travel is **backward only** — you may return to a
   visited sanctuary to re-read, rest, or finish a task; you may never jump
   forward. Waystones are also the save points.
5. **No quest markers.** NPCs and interactables carry a small pixel "glint" when
   they have something new. The Journal lists open threads in prose, not a
   checklist of icons.

## Anti-skip design

The brief calls for in-world pushback rather than invisible walls. Four tools,
used in this order:

| Tool | Example | Built as |
|---|---|---|
| Terrain | thorns, a ravine, a flood at the act gate | tile flags + a 2-line refusal line |
| Person | Evangelist standing in the path; Faithful calling you back | an actor with a blocking collider and a scene |
| Consequence | leaving the road triggers By-Path Meadow, not a shortcut | zone redirect |
| Dream | the Dreamer interrupts, the screen folds, you are put back | act-card transition |

Never: an invisible wall with no line, a "you cannot go there yet" toast, or a
locked door with no one to ask about it.

## Time

There is no real-time clock and no timed reading.

- Each sanctuary has a **day** made of named parts (evening, night, morning).
  Resting advances one part. House Beautiful uses three; Beulah uses one.
- Outside sanctuaries, light is authored per zone: dawn in Act I, noon at the
  hill, amber at the Cross, night in the shadow valley, gaslight in the fair.
- The burden, the lantern, and drowsiness are **scene meters** that reset on
  leaving the zone. They never persist as numbers the player manages.

## What lives off the road

Side content, all optional, all re-readable, none of it a collectible hunt:

- **Interpreter's vignettes** — replayable from the Journal once seen.
- **House Beautiful tasks** — four per visit from a pool of nine; they are the
  *Animal Crossing* layer and they never gate the plot.
- **The fair's rows** — three streets of crowd vignettes; two of them can be
  walked without triggering the arrest, and one is the arrest.
- **The shepherds' telescope** — three things to find in the far country.
- **The Journal** — the only "collection", and it is made of the player's own
  choices rather than objects.

## Pacing contract

Per act: one hard mechanic, one sanctuary, one argument that cannot be won by
being nice, and one loss. Act I has the mire and the Wiseman detour. Act II has
the hill and the Roll. Act III has Apollyon and the dark. Act IV has the fair and
Faithful. Act V has the castle and the river.

If an act has two hard mechanics, one of them is cut. The book's rhythm is
alternating: trial, rest, trial, rest. The game must not stack.
