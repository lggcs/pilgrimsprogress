# The Dreamer's Road — Design Bible

An HTML5 pixel-art adaptation of John Bunyan's *The Pilgrim's Progress*, Part I,
built for Android phones first.

Source text: `../pg131.txt` (Project Gutenberg #131, public domain).
Creative brief: `../prompt.md`.

## Status

**Stage: design, revision 1.** No code yet. The game is a 2D top-down road at
480×270, played on a phone held sideways: one continuous route, rooms off it,
and an argument at every milestone.

## Read in this order

| # | Document | Answers |
|---|----------|---------|
| 01 | [Vision](01-vision.md) | What the game is, what it refuses to be, the core loop |
| 02 | [World & Progression](02-world.md) | Acts, zones, gates, scene inventory, travel rules |
| 03 | [Dialogue & Discernment](03-dialogue.md) | How Bunyan's arguments become play, schema, sample scene |
| 04 | [Mechanics Catalog](04-mechanics.md) | Every mini-game, its rules, tuning, and thematic justification |
| 05 | [Art & Audio](05-art-audio.md) | Resolution, palettes, sprite/tile inventory, Pivxel pipeline, sound |
| 06 | [Technology](06-technology.md) | Stack, file layout, systems, save format, performance budgets |
| 07 | [Production](07-production.md) | Phases, content budget, risks, deferrals, acceptance gates |
| 08 | [Act I Vertical Slice](08-act1-slice.md) | The first buildable target, scene by scene |
| — | [Decisions](decisions.md) | Every hard call, with rationale and reversal cost |

## The six calls that shape everything

Full reasoning in [decisions.md](decisions.md). Reversible, but not free.

1. **2D top-down, not 3D open world.** One road, many rooms off it.
2. **Landscape, 480×270, integer-scaled.** 4× exact on a 1080p phone.
3. **No numeric stats.** Progress is a Journal of things you actually saw and
   heard; it is also the trial evidence and the dungeon keys.
4. **No fail state.** Bad play costs time, items, or composure, never a reload.
   The one death in the book is scripted, not a player loss.
5. **No framework, no build step, no downloads.** Plain JS classic scripts that
   run from `file://`, a phone, or a WebView. `tools/pack.js` emits one HTML file.
6. **Bunyan's words are kept.** Lines carry a source range into `pg131.txt`; the
   player can toggle the original text at any time.

## What "done" means at this stage

- Every required deliverable in `prompt.md` §7 has a home in these documents.
- The Act I slice is specified to the scene, asset, and acceptance-test level.
- Every claimed mechanic has a mobile input, a failure state, and a reason to
  exist in this book rather than a generic one.
- Nothing in the bible depends on runtime downloads, a server, or a build tool
  the user has to install.
