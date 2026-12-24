# 07 — Production

## What this costs

| Item | Count | Notes |
|---|---|---|
| Dialogue words | ~29,300 | the dominant cost |
| Zones | 32 | 186 screens |
| Scenes | ~85 | one file each, 150–400 lines |
| Sprite sheets | ~60 | 16×24, 4 states for Christian |
| Busts | 12 | 48×48, arguments only |
| Tile pages | 13 | 128–256 tiles each |
| Music cues | 12 | procedural, no files |
| Engine code | ~7,000 lines | 30 files |
| Content code | ~6,000 lines | data-heavy, low logic |

Two things are true at once: the writing is the largest single cost, and the art
is the longest calendar item. Everything in this plan exists to keep them from
running in parallel before the design is proven.

## Phases

Each phase ends in something playable, lintable, and testable. No phase is
allowed to add a mechanic without its content, or content without its mechanic.

### P0 — Design lock (complete: this document set)

Exit criteria:

- The six decisions in [README](README.md) are accepted or amended.
- Act I is specified to the scene.
- Word and asset budgets are agreed.
- Nothing in the plan requires a tool the user must install.

### P1 — Engine spine + Act I vertical slice

Build: loop, layout, input, text, dialogue runner, flags, journal, save, camera,
tilemap, actor, nav, slough footing, one music cue, the Act I content, a title
screen, a map screen, a pause menu.

Exit criteria:

- `tools/lint-content.js` clean, `tools/test/run.js` green.
- 60 fps on the user's phone; 30 fps floor held in the slough.
- The slice runs from `file://`, from a local server, and as the packed single
  file.
- **The user has played it end to end on their Android device** and signed off on
  the reading size and the walk feel.

This is the gate for the entire project. If Act I does not feel right in the hand,
no amount of Act II writing fixes it.

### P2 — Act II

Build: Interpreter's seven vignettes, the hill, the arbour, the Roll, the Cross,
the professors, House Beautiful's gate.

New engine work: the observation system (`look` targets, recordings), the release
sequence, the night palette transition.

Exit: the Cross lands. If the player does not feel lighter, the phase is not done.

### P3 — Act III

Build: House Beautiful (sanctuary tasks, armoury), the Valley of Humiliation,
Apollyon, the shadow valley, the giants' cave.

New engine work: task system, equipment on the sprite, the shield sequence, the
darkness and lantern, the voice bubbles, audio-visual cue pairing.

Risk: Apollyon is the only timing-based mechanic. If 600 ms windows test badly on
a phone, widen them; do not add difficulty elsewhere to compensate.

### P4 — Act IV

Build: Faithful, Talkative, Vanity Fair, the arrest, the cage, the trial,
Hopeful, the exit.

New engine work: the crowd simulation, the heat field, the gaze meter, the trial
question generator driven by the Journal, the fixed-death sequence.

Risk: the crowd is the only place that can miss a frame budget. Build it behind a
flag with 24 agents first, measure on device, then raise to 48.

### P5 — Act V

Build: Demas, By-Path Meadow, Doubting Castle, the Delectable Mountains,
Enchanted Ground, Beulah, the River, the City.

New engine work: the despair meter, the key matching, the telescope, drowsiness,
the let-go sequence, the ending.

Exit: the whole game is playable start to finish, and the ending has been read
aloud to someone who has not played it.

### P6 — Packaging and polish

- `tools/pack.js` single-file build; WebView APK; PWA manifest and icons.
- Accessibility pass: text 2×, high contrast, reduce motion, colour assist,
  left-handed, TTS voices per speaker.
- Audio pass on device speakers, not headphones.
- Save export/import round-trip on a real device.
- Proofreading pass against `tools/build-text.js` output.
- Performance pass on the oldest phone available.

## Content production rule

Write, then build, then play, in that order per zone:

```
1. Write the zone in content JS with placeholder tiles and no music.
2. Lint it; confirm the source refs against pg131.txt.
3. Build the art and the mechanic.
4. Play it on the phone.
5. Only then write the next zone.
```

Never write three zones ahead. Bunyan's scenes are arguments, and an argument
that does not work in the hand needs rewriting, not more neighbours.

## Milestone gates

| Gate | Question | Fails if |
|---|---|---|
| G1 Static | Does it lint and test? | any `goto` unresolved, any flag unwritten, any test red |
| G2 Device | Does it run and read on the phone? | under 30 fps, text unreadable at 1×, touch targets missed |
| G3 Reading | Would a reader keep going? | a 20-minute session ends in fatigue rather than curiosity |
| G4 Faithfulness | Is every quoted line true to the book? | a `src` ref does not match, or an invented doctrine appears |
| G5 Theme | Does the mechanic mean something? | it could be lifted into another game unchanged |

G3 is the only gate that cannot be automated, and it is the one that decides
whether the project continues.

## Risks

| Risk | Severity | Control |
|---|---|---|
| Writing 29k words of quality dialogue | High | per-zone budgets enforced by lint; write one zone ahead at most; Act I before anything else |
| Art volume (60 sheets, 13 tile pages) | High | palette remap instead of new art per act; 12 busts, no full portrait set; crowd archetypes reused |
| Reading fatigue on a phone | High | 480×270 width, 3-line pages, stage mode for long arguments, TTS, per-zone word caps |
| Crowd performance | Medium | 24→48 agents behind a flag, measured on device at P4 |
| Touch precision | Medium | 22 px tap radius, 6 px magnet, no two-finger gestures, left-handed mode |
| Faithfulness drift | Medium | `src` refs on every quoted line, proofreading sheet, no-invented-doctrine rule |
| Scope creep from the open-world brief | High | the deferral list below is binding; each act has exactly one hard mechanic |
| Save loss on Android | Medium | autosave at every waystone, export/import, in-memory fallback with notice |
| Single-maintainer bus factor | Medium | content is plain data; every system has a doc in this folder; no build tool to forget |

## Deferrals (explicitly out of scope)

- **Part II** (*Christiana's journey*). The engine supports it; the content does
  not exist.
- Localization. Text is externalized but only English ships.
- Achievements, cloud saves, accounts, leaderboards.
- Controller support and desktop-first UI.
- Portrait layout. Landscape only, with a rotate card.
- Chapter select and New Game+.
- Mod support.
- An art book or a making-of.

## Definition of done, per release

1. Every zone reachable, every gate openable, no dead ends.
2. Full playthrough start to finish without a console error.
3. Saves survive: background, kill, relaunch, export, import.
4. Every quoted line verified against `pg131.txt`.
5. 30 fps floor on the oldest test device, 60 on the current one.
6. Text at 2× with high contrast is readable in every mode.
7. Audio off, and the game is still playable and comprehensible.
8. The user has played it on their phone.
