# 08 — Act I Vertical Slice

The first buildable target. If this does not work in the hand, the rest of the
design is wrong and should be changed before Act II is written.

## Scope

`City of Destruction → Obstinate & Pliable → Slough of Despond → Mr. Worldly
Wiseman → Evangelist → Wicket Gate`

37 screens, 8 zones, 5 mechanical ideas, ~5,900 words, 20–25 minutes of play.
It ends on the Act II dream card, not on a cliffhanger.

What the slice must prove:

1. Reading 5,900 words on a phone is pleasant, not tiring.
2. Tap-to-walk and tap-to-choose are precise enough to never frustrate.
3. The burden is felt, and the mire teaches patience without a tutorial.
4. The Wiseman detour is tempting, and the rebuke lands because of it.
5. Bunyan's arguments survive compression into 3-line pages.

## Engine work required

`loop`, `layout`, `input`, `render`, `text`, `audio`, `save`, `assets`, `stack`,
`flags`, `journal`, `content`, `dialogue`, `world`, `tilemap`, `camera`, `actor`,
`nav`, `minigames/slough`, and the `title`, `hud`, `dialogue`, `journal`, `map`,
`settings` UI. Nothing else. No crowd, no shield, no castle.

## Zones

### 1. `destruction.home` — 4 screens, night interior, 900 words

| Beat | Content | Input |
|---|---|---|
| Dream card | The Dreamer in his den; one line of narration | tap |
| The book | Look at the book on the table; a stage-mode page: *"Flee from the wrath to come."* | look |
| The burden | The sprite changes; audio drops; the Journal gains its first entry | none |
| The family | Wife and three children call him back | choose |
| The street | The door; the neighbours are already outside | walk |

First choice in the game, and all four options are legitimate:

```
ask     "Come with me."            -> she cannot; `asked_family`
listen  (Stand still and hear them)-> the children's lines; `heard_family`
refuse  (Put your fingers in your ears and run) -> `ears_covered`, the book's own act
yield   (Stay one more night)      -> a short scene at the window, then the same exit
```

`yield` costs two screens of time (the night passes, the burden is heavier by a
step) and adds `stayed_a_night`. It cannot prevent the journey; it changes how it
starts.

### 2. `destruction.street` — 5 screens, dawn, 500 words

Ten neighbours, mockery as floating text, no dialogue boxes. The only mechanic:
**hold to cover your ears** — audio muffles to a low thump and the mockery
becomes `…`, but the faces still move. Let go and it comes back.

This teaches the hold gesture, the difference between hearing and listening, and
it gives the crowd its first job: noise you can decline.

Obstinate and Pliable overtake at the city gate.

### 3. `plain.pursuit` — 6 screens, plain at dawn, 900 words

The sample scene in [03-dialogue](03-dialogue.md). Three rounds, then Obstinate
goes back.

| Round | Obstinate's move | What the player can do |
|---|---|---|
| 1 | "Leave our friends and comforts?" | answer, ask, yield (step back) |
| 2 | "What are the things you seek?" | answer (the inheritance), ask, listen |
| 3 | "Come, neighbour Pliable, let us go home" | speak to Pliable, stay silent, follow |

The outcome is fixed: Obstinate leaves, Pliable joins. The variable is
`trust.pliable` (0–2) and whether `stepped_back` is set, which colours Pliable's
line in the mire.

### 4. `plain.talk` — 4 screens, 700 words

Walk-and-talk. Pliable asks about the country; the player picks three of five
promises to tell him (kingdom, crowns, no more crying, the company, the book's
truth). Each pick writes a Journal entry and raises his enthusiasm.

This is the only place in Act I where the player is *building* the Journal rather
than finding it, and it is what makes the Slough hurt: the things he was told are
the things he abandons.

### 5. `slough.despond` — 5 screens, mire, 600 words

1. The ground softens. Footsteps change. No warning text.
2. First sink: Pliable panics. Choice: grab him, call to him, keep going. All
   three end with him leaving; the choice sets `pliable_left_*`.
3. **M5 Slough Footing.** 14 patches, 3 decoys, Help after 6 s stuck.
4. Help's stepping stones, and his one speech.
5. Exit, with mud on the sprite until the Wicket Gate.

Tuning for the slice: sinking to 1.0 must take a player who hurries about 25
seconds, and a player who taps deliberately about 90. If testers sink
accidentally while walking normally, raise the deliberate threshold; do not add
a tutorial.

### 6. `plain.wiseman` — 7 screens, noon + Sinai, 1,100 words

| Beat | Content |
|---|---|
| Meeting | Wiseman at a milestone stone, polite, asks after the family |
| The offer | A shorter road, a gentleman who takes off burdens, no hill |
| The turn | The road bends left toward Legality |
| The climb | **M6 Uphill Lie**: burden +40%, screen tilts 2°, music thins |
| Sinai | Fire flashes; the path is blocked; the player can only stand |
| Stuck | Three options, all of which fail to move him forward |
| Evangelist | He arrives; the rebuke |

The detour must be *pleasant* until Sinai: warmer light, easier ground, a
conversation that feels like relief. The player is meant to take it. `yield` twice
and the detour happens without the player choosing it, which is the point.

### 7. `plain.evangelist` — 3 screens, dusk, 700 words

Evangelist stands in the path. His collider cannot be walked around; if the
player tries, he steps to block, silently, up to three times, then speaks.

Stage mode, long pages (~80 words), because this is the first real rebuke and it
should feel heavier than the road. Three questions, three answers, the scripture,
and then his hand on Christian's arm.

### 8. `wicket.gate` — 3 screens, 500 words

**Knock and wait.** Three taps on the door, with at least 500 ms between them. Tap
too fast and Goodwill says, from inside, "Be patient." The door opens on the third
knock; he pulls Christian in; the mud is washed off (sprite state resets).

This is a 30-second mechanic that states the act's theme: the gate is not opened
by force or by speed.

## Asset list

| Asset | Count | Notes |
|---|---|---|
| Tile pages | 5 | `town-int-night`, `town-dawn`, `plain`, `mire`, `gate` |
| Christian | 1 sheet, 2 states | burdened + mud overlay |
| Figures | 7 | Obstinate, Pliable, Help, Wiseman, Evangelist, Goodwill, wife |
| Children | 2 | reused for the three |
| Crowd | 4 | buyer, gawker, official, child |
| Busts | 5 | Obstinate, Pliable, Wiseman, Evangelist, Goodwill |
| Music | 3 | `road_dawn`, `burden` (layer), `gate` |
| UI | 7 screens | title, dialogue, choice, journal, map, pause, settings |
| Font | 1 atlas | 6×8 + 5×7 (the 7×9 book face can wait) |

Total: roughly 12 sprite sheets, 5 tile pages, 5 busts, 3 cues. Small enough for
one person to finish before the engine is stable.

## Tests (headless, Node)

`tools/lint-content.js`:

- every `goto` resolves; every beat is reachable; every scene has an exit
- every `requires` flag is written by some scene
- every `src` range exists and its first four words appear in `pg131.txt`
- Act I word count ≤ 6,200; no zone over its budget

`tools/test/run.js`:

| Test | Asserts |
|---|---|
| dialogue pages | no page exceeds 3 lines / 33 words inline, 7 lines / 85 words stage |
| orphan rule | a split never leaves a one-word last line |
| intents | every choice has exactly one intent; no intent is unnamed |
| gating | a failed `requires` produces the deflection set, never an empty beat |
| journal recall | `ask` options appear only when the entry exists |
| save | round-trip, size < 32 KB, migration from v0 |
| layout | 480×270 at 1×, 2×, 3×, 4× with correct letterbox |
| palette | act remap is a total function over 0–31 and is identity at index 0 |
| nav | a path across the mire never clips a mire corner diagonally |
| slough | 6 s stuck triggers Help; Pliable leaves at sink ≥ 0.5 |
| knock | 3 fast taps do not open the gate |
| reachability | a scripted walkthrough from `start` reaches `act2.card` |

## Device checklist (the user runs this)

1. Landscape, at arm's length: is the body text comfortable at 1× and at 2×?
2. Walk 20 taps: does the pointer land where you meant, every time?
3. Carry the burden for two minutes: slow in a good way, or annoying?
4. Cross the mire by hurrying once: is it obvious why you sank?
5. Take the Wiseman detour: did it feel like help?
6. Knock slowly: is waiting pleasant, or did you try to skip it?
7. Play the full 20 minutes in one sitting: tired, or curious?
8. Sound on the phone speaker: is the mire audible over traffic noise?
9. Rotate mid-scene: does the layout survive?
10. Kill the app at the gate, relaunch: does it resume at the waystone?

## Exit criteria

- 60 fps in the mire, 30 fps floor, on the oldest available phone.
- All tests green; lint clean.
- Runs from `file://`, from a local server, and as the packed single file.
- The eight zones are completable in 20–25 minutes without a guide.
- The user has played it and answered the checklist.
- Only then does Act II get written.
