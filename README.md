# The Dreamer's Road

A pixel-art adaptation of John Bunyan's *The Pilgrim's Progress*, played in the
browser: a 480 × 270 canvas, 16 × 16 tiles, and no dependencies beyond the
files in this repository. It is played with a thumb — tap where you want to go,
tap a person to speak — and it follows Bunyan's own text, quoting him verbatim
with the references he printed in his margin.

**Play it at <https://lggcs.github.io/pilgrimsprogress/>**

## Running it locally

```sh
python3 tools/serve.py 8181
```

Then open <http://localhost:8181/> (or the LAN address the script prints, which
is what a phone on the same network needs). The game is plain classic scripts
loaded by `index.html`; opening the file directly works on a desktop except for
the save data, which wants an origin.

## Checking a change

```sh
node tools/test/run.js
```

The harness drives the real engine in a stub canvas context: it walks every
scene, checks the dialogue against the book, and fails on any canvas call the
stub does not model.

## Where things are

- `index.html`, `style.css`, `manifest.webmanifest` — the page itself.
- `src/` — `boot.js`, `core/`, `game/`, `ui/` and `content/` (zones by act).
- `assets/` — tilesets, figures, faces, icons and sound.
- `tools/` — the art specs (`tile-specs.py`, `castle-specs.py`,
  `creature-specs.py`), the dev server and the test harness.
- `BUILD.md` — how the game is put together, act by act, including the tile
  legends and the rules each zone keeps.
- `design/` — the design notes the game was built from, from the one-screen
  vision through the technology and art decisions.
- `pg131.txt` — Bunyan's text (public domain), the source of every quoted line.

## Publishing

GitHub Pages serves this repository from `main` at its root, so the main URL is
the game. Nothing is built: the directory as it stands is the site, so what
deploys is exactly what the harness runs. `.nojekyll` keeps Pages from processing
the markdown into pages of its own.
