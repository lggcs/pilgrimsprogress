# 06 — Technology

## Constraints, in order

1. Plays on an Android phone, offline, from a cold start, in under two seconds.
2. Runs from `file://` as well as from a WebView or a hosted origin.
3. No framework, no bundler, no package downloads at runtime or build time.
4. Small enough to hand someone a single HTML file.
5. Testable on a machine that has Node but no browser (this one).

## Stack

| Layer | Choice | Why |
|---|---|---|
| Language | ES2020 JavaScript in classic scripts, JSDoc types | TypeScript needs a build step and ES modules break on `file://` |
| Render | Canvas 2D, one visible canvas at device size, one 480×270 buffer | A 480×270 full redraw is 130k pixels; nothing here needs WebGL |
| Pixels | nearest-neighbour, integer camera, palette-index blitting | Crisp art at every scale |
| Audio | WebAudio, fully procedural | Zero audio bytes, exact timing, no decoder differences on Android |
| Text | bitmap font atlas, custom layout | `fillText` cannot hit 6 px metrics reliably across Android fonts |
| Save | `localStorage` JSON + file export | No backend, no account |
| Content | JS files that register scenes | Loads on `file://`; no `fetch`, no CORS, no parse step |
| Build | none required; `tools/pack.js` optional | `node tools/pack.js` emits one self-contained HTML |

Explicitly rejected: Phaser (600 KB+ and a different architecture), Pixi (WebGL
complexity for 130k pixels), Godot HTML5 export (10 MB+ wasm, poor cold start on
mid-range phones), React (a rendering model the game does not need), any bundler
(an added install for no benefit at this size).

## Layout

```
pilgrimsprogress/game/
  index.html               script order matters; nothing else
  style.css                page, letterbox, orientation card
  manifest.webmanifest     standalone, landscape, icons
  src/
    boot.js                namespace, feature detect, crash overlay
    core/loop.js           fixed 60 Hz sim, rAF render
    core/input.js          pointer, keyboard, gesture thresholds
    core/layout.js         integer scale, orientation, safe areas
    core/render.js         canvas buffers, blit, palette remap
    core/text.js           glyph layout, wrapping, typewriter
    core/audio.js          synth, cues, ducking, mute
    core/save.js           schema, slots, migration, export/import
    core/assets.js         image + frame-table loader
    core/stack.js          scene stack, transitions, pause on blur
    game/flags.js          flag set, trust, items
    game/journal.js        entries, recall queries, evidence
    game/content.js        registry, validator, beat compiler
    game/dialogue.js       runner: pages, choices, intents, walk mode
    game/world.js          zone load, spawn, waystones, gates
    game/tilemap.js        chunk prerender, autotile resolution
    game/camera.js         deadzone, snap, clamp
    game/actor.js          sprite, animation, facing, collider
    game/nav.js            A* on the 16 px grid, path smoothing
    game/crowd.js          archetypes, heat field, gaze meter
    game/minigames/*.js    one file per mechanic in 04
    ui/*.js                title, hud, dialogue, journal, map, settings
    content/act1/*.js      scenes, one file per zone
    content/act2..5/*.js
  assets/
    atlas.png, atlas.js     sprites + frame table
    font.png, font.js       three glyph sizes + metrics
    palette.js              32 colours + five act remaps
    tiles/*.png, tiles.js   tile pages + autotile tables
  tools/
    lint-content.js         graph, flags, sources, word counts
    build-text.js           proofreading sheet
    pack.js                 single-file HTML with inlined assets
    test/run.js             headless unit tests
```

## Boot

```
index.html
  → boot.js        define PG, detect canvas + audio, install error overlay
  → core/*         in dependency order
  → game/*         in dependency order
  → ui/*
  → content/*      registers scenes into PG.content
  → PG.start()     title screen → save load → zone
```

Script order is written by hand in `index.html` and checked by
`tools/lint-content.js` (it greps the list and compares against each file's
`PG.requires` declaration). That is the cheapest possible module system and it
works on every origin.

## Rendering

- **One buffer.** All world drawing goes to an offscreen 480×270 canvas; one
  `drawImage` blits it to the device-sized canvas at the integer scale. This keeps
  every coordinate in game pixels and makes the letterbox trivial.
- **Camera** is integer-snapped to the pixel. No sub-pixel motion, no shimmer.
- **Tilemap** renders each 480×272 chunk once into its own canvas, then blits
  with the camera offset. Animated tiles (water, fire, crowd banners) draw on top.
- **Palette remap** is a 32-entry lookup applied by the tile/sprite blitter when
  an act grade is active. No `globalCompositeOperation`, so colours stay exact.
- **Particles** capped at 200, pooled, no allocation per frame.
- **Dirty regions:** none. A full redraw is cheaper than the bookkeeping.

## Simulation

- Fixed timestep 60 Hz, accumulator, max 3 catch-up steps, then drop time.
- Actor positions are floats internally, rounded at draw time.
- All mechanics run on the fixed step so the shield windows and the mire sink are
  frame-rate independent.
- Pause on `visibilitychange`, on blur, and on the pause button. The sim clock
  stops; the audio ducks out; TTS cancels.

## Input

| Action | Touch | Keyboard |
|---|---|---|
| Walk | tap a point, or hold to keep walking | WASD / arrows |
| Interact | tap a glinting thing or a person | E / Enter |
| Advance text | tap anywhere | Space / Enter |
| Choose | tap a choice row | 1–3 |
| Shield (M12) | hold anywhere | Space |
| Journal | two-finger tap or the corner button | J |
| Pause | top-left corner | Esc |

Rules that matter on a phone:

- Tap radius is 22 px in game space (~44 device px at 2×+), plus a 6 px magnet
  toward the nearest interactive.
- A tap that lands within 200 ms and 12 px of a second tap is a double-tap, not
  two taps.
- Hold-to-walk starts after 180 ms and continues toward the pointer.
- No gesture requires more than one finger except the Journal shortcut, which has
  a button as well.
- Left-handed mode mirrors the pause button and the walk-hold zone.

## Save

```js
{
  v: 1,
  slot: 1,
  savedAt: 1766400000000,
  zone: 'act1.slough.despond',
  act: 1,
  flags: ['left_city','told_destruction','mired'],
  journal: [{ id:'oil', src:[1296,1310], seen:true }],
  trust: { faithful: 0, hopeful: 0 },
  items: ['roll'],
  day: { zone: 'beautiful.house', part: 'evening' },
  settings: { text: 1, readAloud: false, mute: false, reduceMotion: false }
}
```

- Three slots plus an autosave at every waystone and act gate.
- Saves are written on `pagehide` and `visibilitychange`, and on explicit rest.
- Size: under 32 KB. If JSON exceeds 24 KB, journal entries are compacted to ids.
- Migration is a chain of `migrate(v)` functions, one per version, each tested.
- Export writes a `.json` download; import reads it via a file input. Both exist
  because `localStorage` on `file://` is not guaranteed across Android WebView
  versions, and losing a 9-hour save is not acceptable.
- If `localStorage` throws, the game runs in memory and shows a one-time notice
  with the export button.

## Content format

Scenes are registered by a classic script:

```js
PG.content.scene('act1.plain.pursuit', { /* ... */ });
```

`PG.content` compiles each scene on registration: it resolves `goto`, validates
`requires`, indexes beats, and records which flags are read and written. A broken
scene throws at load with the file and beat id, not at play time.

Nothing in content may call into rendering, audio, or input directly. Content
emits: `set`, `goto`, `flag`, `item`, `journal`, `music`, `sfx`. Everything else
is the engine's job. That keeps the writer's file auditable by a non-programmer.

## Performance budgets

Measured on a 2019 mid-range Android (e.g. Snapdragon 665 class), 60 fps target,
30 fps floor.

| Budget | Target | Hard limit |
|---|---|---|
| Frame CPU | 8 ms | 16 ms |
| Sim step | 1.5 ms | 4 ms |
| Draw calls | 120 | 250 |
| Crowd agents | 48 | 64 |
| Particles | 200 | 300 |
| JS heap | 40 MB | 80 MB |
| Asset bytes | 4 MB | 8 MB |
| Cold start | 1.2 s | 2.5 s |
| Save write | 5 ms | 20 ms |

The tilemap chunk prerender is the only place that can blow the frame budget; it
happens during a zone transition behind a 300 ms fade, never mid-walk.

## Failure behaviour

- A top-level `window.onerror` shows a small panel: the error text, a **Export
  save** button, and **Reload**. The game never dies silently.
- A missing asset logs one line and draws a magenta 16×16 placeholder, so a
  missing tile is obvious and the rest of the game stays playable.
- An unresolvable `goto` at load fails the build in `lint-content.js`, and at
  runtime falls back to the scene's exit beat rather than hanging.

## Delivery to Android

| Route | How | Use |
|---|---|---|
| Hosted PWA | static files on any HTTPS host + `manifest.webmanifest` | the default; "Add to Home screen", standalone, landscape |
| Single file | `node tools/pack.js` → `dist/pilgrims-progress.html` | email/USB, no server, works in any browser |
| WebView APK | a minimal `MainActivity` loading `file:///android_asset/index.html` | a real installable app, no npm needed |
| Local dev | `python3 -m http.server` or open `index.html` directly | testing |

`screen.orientation.lock('landscape')` is attempted inside the first user gesture
and ignored where unsupported; a pixel-art "turn your device" card covers the
rest.

No network permission, no analytics, no accounts. The game is a file.

## Testing without a browser

The harness has Node 24 and no browser, so the design puts the logic where Node
can reach it.

- `tools/test/run.js` loads the `core/` and `game/` scripts into a stub global
  (`window`, `document.createElement('canvas')` returning a recording context) and
  exercises: the dialogue runner, the beat compiler, flag requirements, journal
  recall, save migration, wrapping and pagination, layout integer scaling, palette
  remap, A* and path smoothing, mire sink math, gaze heat propagation.
- `tools/lint-content.js` runs in CI and is the gate for every content commit:
  every `goto` resolves, every `requires` flag is written somewhere, every `src`
  range exists in `pg131.txt` and its first four words appear in the quoted line,
  no beat is unreachable, every zone is within its word budget.
- The renderer is verified by recording draw commands against a stub context and
  asserting the sequence for a fixed camera — enough to catch a broken blit, not
  a substitute for looking at it.

**What cannot be verified here:** how it looks and feels on a phone. That gate is
the user's device, and the vertical slice is not "done" until it has been played
there.
