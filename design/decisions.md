# Decisions

A written record of every call that would be expensive to revisit. Each entry
states the decision, the reason, what was rejected, and what it costs to undo.

---

## D1 — 2D top-down at 480×270, not a 3D open world

**Decision.** One continuous road rendered top-down at 480×270, with rooms and
side-meadows off it.

**Why.** The book is a line, not a field. A top-down corridor keeps the
chronology visible, costs a fraction of the art, and runs on a mid-range phone
without a GPU budget. 480×270 is the smallest 16:9 grid where a page of Bunyan
still reads at arm's length (74 characters per line), and it is exactly 1080/4.

**Rejected.** A 3D or 2.5D open world (art cost ×8, cold start on Android,
camera problems in dialogue); a 320×180 grid (49 characters per line, a third
more pagination); a visual-novel-only form (loses the road, which is the point).

**Reversal cost.** High for art, low for design. The content layer does not care
about the camera, so the writing survives a change of view.

---

## D2 — Landscape, integer-scaled, letterboxed

**Decision.** Lock to landscape; scale by integer factors; letterbox the
remainder; show a rotate card in portrait.

**Why.** 4× fills 1920×1080 exactly. Reading is horizontal, and the dialogue box
needs the 480 px width. Integer scaling keeps every pixel square; fractional
scaling shimmers on moving sprites.

**Rejected.** Portrait (wastes a fifth of a 20:9 screen, and halves the text
width); responsive UI in DOM (breaks the pixel grid, doubles the layout code);
stretching to fit (fuzzy art, the one thing pixel players will not forgive).

**Reversal cost.** Medium: a portrait composition is a second layout profile, not
a rewrite, but it needs its own UI work.

---

## D3 — Classic scripts, no modules, no build step

**Decision.** ES2020 in classic `<script>` tags, one namespace, explicit load
order, JSDoc types. `tools/pack.js` is optional and produces a single file.

**Why.** ES modules fail on `file://` because of CORS. A WebView APK and a USB
copy of the game both need that to work. A build step adds an install the user
must maintain and a failure mode at the worst moment.

**Rejected.** TypeScript plus a bundler (adds a toolchain for type safety that
JSDoc plus tests covers); ES modules plus a dev server (breaks the single-file
and file:// stories); an engine (Phaser/Godot: too much weight for 130k pixels).

**Reversal cost.** Low for the engine (a bundler can wrap it later), high for the
distribution story if modules are adopted early.

---

## D4 — No numeric stats; the Journal is the character sheet

**Decision.** Progress is a set of flags, items, and Journal sentences. The only
ordinal value is `trust` (0–3) per companion, and it changes warmth, not plot.

**Why.** The brief asks for discernment over min-maxing, and the book has no
numbers in it at all. A Journal also does triple duty: recall, trial evidence,
and the dungeon key, so one system pays for three scenes.

**Rejected.** A morality meter (flattens the book's specificity into a slider);
XP and levels (imports a genre the book cannot support); a hidden "faith" score
(players optimise it, which is the opposite of the theme).

**Reversal cost.** Low. Flags can feed any presentation later; the reverse is not
true.

---

## D5 — No fail state

**Decision.** Bad play costs time, an item, or composure. Nothing reloads. The
one death is scripted and belongs to Faithful.

**Why.** Perseverance is the subject. A game-over screen would make the road a
series of retries, and it would make Apollyon a difficulty check rather than an
argument. On a phone, a lost run is also a lost commute.

**Rejected.** Death and checkpoints (wrong genre, wrong theme); a "resolve" health
bar that can empty fatally (same problem with extra UI); QTE failure endings.

**Reversal cost.** Low mechanically, high tonally. Adding failure later would
require rebalancing every mechanic and would undercut the ending.

---

## D6 — Keep Bunyan's words, with source ranges

**Decision.** Every quoted line carries `src: [firstLine, lastLine]` into
`pg131.txt`; a toggle shows the original wording; the Journal keeps the citation.

**Why.** The prose is the reason to adapt this book. It also gives the project a
verifiable faithfulness gate: a linter can confirm that the quoted line exists
where the content says it does.

**Rejected.** A free modernisation (loses the texture and the audit trail);
verbatim-only (unreadable at 6 px on a phone); paraphrase with no citation
(unfalsifiable).

**Reversal cost.** Low. Dropping the toggle leaves `src` as documentation.

---

## D7 — Three dialogue modes: inline, stage, walk

**Decision.** Short exchanges in a 3-line box; long arguments in a full-viewport
stage; travelling conversations advance by distance walked.

**Why.** A single box forces either constant pagination or a wall of text.
Distance-paced `walk` scenes are what make Talkative work: you cannot out-argue a
man who is not listening, and the pacing says so.

**Rejected.** A scrolling text log (unreadable at 480 px); a fixed 4-line box
(pages too long for the mire, too short for the trial); voice acting (asset size,
localisation, and a different game).

**Reversal cost.** Low. Modes are presentation; the beat graph is the same.

---

## D8 — Twelve hand-drawn busts, sprite frames for everyone else

**Decision.** Only Christian, Evangelist, Obstinate, Pliable, Wiseman, Goodwill,
Interpreter, Faithful, Talkative, Hopeful, Apollyon, and Despair get a 48×48
bust. Every other speaker appears as their 16×24 sprite at 2× in the frame.

**Why.** Forty portraits is a month of art for a marginal gain. The twelve are the
arguments; the rest are the road.

**Rejected.** A full portrait set (art cost); no portraits at all (loses the
face-to-face weight in the trial); 3/4-view large sprites (a second art style).

**Reversal cost.** Low: busts are independent files.

---

## D9 — Vanity Fair lets you buy

**Decision.** Yielding to the fair lowers heat and can spare the player arrest.
Faithful is condemned either way. The choice is remembered at the river.

**Why.** The fair is only a test if compliance is available. A scene where the
only option is refusal is a cutscene with a button. The cost — you are released
while your friend is not — is the sharpest moral moment the book offers a game.

**Rejected.** Forced refusal (no tension); a "blend in" stealth mini-game (wrong
genre); letting the player save Faithful (destroys the book's argument).

**Reversal cost.** Low. It is one branch and one Journal line.

---

## D10 — Faithful dies, and the player cannot prevent it

**Decision.** The trial's outcome is fixed. The player's answers change the
crowd, the sentence's wording, and Hopeful's trust.

**Why.** The death is the hinge of the second half; Hopeful exists because of it.
Making it preventable would turn the mob into a puzzle, which is exactly the
mistake the mob makes.

**Rejected.** A save-Faithful branch (needs a second Act IV and a second Act V);
a deferred death (weakens Hopeful's conversion).

**Reversal cost.** High. It would fork the entire back half.

---

## D11 — Procedural WebAudio, no audio files

**Decision.** Twelve cues and all sound effects are synthesised at runtime from
note tables and noise.

**Why.** Zero audio bytes, no codec differences across Android, exact ducking and
timing, and it keeps the single-file build under a megabyte of code. Chiptune is
also the right register for the art.

**Rejected.** Recorded music (10–20 MB, licensing, load time); an audio sprite
(better fidelity, worse size); no audio (loses the bell, which is a gameplay
cue).

**Reversal cost.** Low. The cue interface is the same if files replace synthesis.

---

## D12 — Content as JS files, not JSON over fetch

**Decision.** Scenes are registered by classic scripts: `PG.content.scene(id, {...})`.

**Why.** `fetch`/`XHR` on `file://` fails, and the whole distribution story
depends on `file://` working. JS files also give syntax errors at load with a
line number, which JSON parsing does not.

**Rejected.** JSON plus fetch (breaks file://); JSON inlined in HTML (unreadable
diffs, no separate linting); a custom DSL (another parser to maintain and test).

**Reversal cost.** Low. The scene object is plain data; a packer could emit it
either way.

---

## D13 — One palette, five act remaps

**Decision.** A single 32-colour indexed palette; each act applies a 32-entry
remap at blit time.

**Why.** It gives five distinct moods without a second art pass, and it keeps
every asset index-identical, which is what makes Pivxel assets interchangeable.

**Rejected.** Separate palettes per act (five art passes, index drift); a colour
grade via canvas compositing (shifts colours unpredictably, breaks exactness);
no grading (the acts blur together).

**Reversal cost.** Low. A remap is a table.

---

## D14 — Act I is built before Act II is written

**Decision.** Design all five acts, build Act I, then write Act II.

**Why.** The reading experience on a phone is the project's biggest unknown, and
it cannot be tested from a design document. Writing 29k words before the first
20 minutes is proven is the main way this project fails.

**Rejected.** Build the whole vertical slice of Acts I and IV together (the
brief's suggestion: two slices double the engine surface before either is
validated); write everything, then build.

**Reversal cost.** Low, and it is the point: the plan is designed to be changed
after the first device test.

---

## D15 — Read-aloud is optional system TTS, not voice acting

**Decision.** `speechSynthesis`, per-speaker pitch and rate, off by default,
hidden when no voice is installed.

**Why.** It costs nothing, works offline on Android, and makes a text-heavy game
usable for players who cannot read 29k words on a 5-inch screen. It is the
cheapest accessibility win in the project.

**Rejected.** Recorded narration (size, time, and it would fix performances the
player should imagine); no accessibility text mode at all.

**Reversal cost.** None. It is a feature flag.

---

## D16 — Vanity Fair is a fairground, not a street

**Decision.** The fair gets its own tile atlas (`tiles_fair.png`, 38 tiles) and
its own generator kind, `fair`. No city tile and no city screen generator is
reused. The town's three walkable rows become an open square of five; the kit is
canvas, poles, boards, bunting, straw, setts and crates, with one stone — the
plinth the great one's hall stands on. The five rows Bunyan names (Britain,
French, Italian, Spanish, German) are marked at their heads by lantern posts with
painted boards.

**Why.** The first build of Act III reused the City of Destruction's terrace
generator and its brick-and-slate atlas, and the level read as the same town with
different signage. That is a content bug, not a palette bug: a fair is made of
cloth and timber on open ground, the city of masonry on a street. Bunyan makes
the distinction himself — the fair "is kept all the year long", its wares are
"houses, lands, trades, places, honours, preferments, titles, countries,
kingdoms, lusts, pleasures", and what is on show is "juggling cheats, games,
plays, fools, apes, knaves, and rogues, and that of every kind". None of that is
sold out of a sash window.

The fair's people come from the same sentence: a juggler under three balls, a
fool with bells on his hood, and an ape in a coat on a chain. They are their own
sheets rather than recoloured townsfolk, because a street's crowd is what the
town already sells and the fair's show is the thing the town cannot.

**Rejected.** Re-tinting the town atlas in fair colours (the forms stay wrong —
awnings would still be shopfronts); a second field atlas with different ground
only (the fair would still have a roof-line); one shared generator with a flag
per band (every later change to the city would become a fair regression).

**Reversal cost.** Medium. The atlas and the `fair` branch are self-contained, so
the art can be redrawn tile by tile; but reverting to the town kit would mean
rewriting the zone's patches and its cast positions, which assume the fair's
open five-row square.

---

## D17 — Doubting Castle is a place with three locks and four days

**Decision.** The castle is one hand-authored 64×12 map in four rooms — the cell,
the undercroft under the stair, the castle-yard, and the highway past the gate —
drawn from its own atlas (`tiles_castle.png`, 50 tiles) at 2× with the dark laid
over it and three lights punched back out: the barred slot, the undercroft
lantern, and the one lit window in the keep. The four days are not a timer and not
a cutscene: each day is a thing in the room that can only be used once the day
before it has happened (the slot → the beating; the knife → the counsel; the cell
door → the second visit; the cell door again → the yard of bones), and the tally
scratched in the plaster → the prayer that finds the key.

The escape is three doors, in Bunyan's order and with Bunyan's words. Each door is
three tiles in a wall, and the scene that opens it stamps the row and rebuilds
those cells, so the stone the player sees and the collision the pathfinder reads
are one fact, and the gate is genuinely barred rather than narrated as barred.
The iron gate is not a scene but a lock: `PG.lock` holds the frame while the
player holds the key, three pins latch behind them, and doubt pushes back only as
far as the last pin. Nothing can be lost, so there is no fail state — D5 holds.
The gate's creak wakes the giant, whose fits take him where he stands; the window
goes dark on the same flag that records the escape.

The giant is a presence, not a figure. An actor cannot be removed mid-zone in
this engine, and he must be abed for the escape and crippled at the gate, so he is
the lit window, the crab-tree cudgel in the undercroft, and the voice in the text.

**Why.** The first build was a nine-row corridor with one trigger and a scene that
opened everything in a single paragraph. It read as a cutscene that happened to
have a floor plan: the dungeon, the yard, the gate and the stile were all the same
strip of tiles, and the keys and the locks were sentences. A prison level that
cannot be locked is not a prison; the point of the four days is that the player
feels each one pass, and the point of the three locks is that each one is harder
than the last — "that Lock went damnable hard".

**Rejected.** A timer that advances the days on its own (a clock, and the player
would wait instead of looking); the giant as a patrolling actor (he would have to
vanish mid-zone, which this engine cannot do without a sprite sheet swap the story
does not support); a key-and-lock minigame for every door (three locks that are
all the same lock are one lock); opening the gate in the scene text (it makes the
barring a lie the collision never sees).

**Reversal cost.** Low for the art and the lock — the atlas and `PG.lock` are
self-contained. Medium for the day loop: the four props share one tile and are
gated by flags, so reordering the days means re-keying the `if`/`not` pairs on the
props and on the scenes' own guards.

---

## D18 — The scene declares how it reads

**Decision.** A scene carries one presentation mode for its whole length, and the
engine never changes it mid-conversation. `mode: 'stage'` lifts the box away and
reads the words against a still; `inline` keeps the last speaker's face and three
lines in a box at the foot of the level. The long scenes — the arguments, the
trial, the narrations — declare `stage` themselves. A boxed scene keeps its lines
short enough to fit the box, and a harness check fails the build when one does
not. A question and every one of its answers wrap to as many lines as they need,
and the panel grows to hold them; it takes the screen so there is room.

**Why.** A beat longer than two hundred characters used to be promoted to the
full screen by its own length, so a single paragraph lifted the box away under the
reader's eyes and the next short beat put it back. Nothing in the scene said which
it was, which is the confusion that reads as "sometimes the text takes the whole
screen". The same panel drew its question as one unwrapped line and each answer as
the first line of its wrap, so "It is the only thing in the room that catches the
light" ended at "It is the" and long answers lost their second half.

**Rejected.** Keeping the length rule and documenting the threshold (a number in
the engine is not an authoring decision, and 201 characters would still flip the
panel); paging the question (a question split across presses is not a question);
scrolling the answers (no pointer affordance for it, and a decision list should be
seen whole); drawing the panel at the large text size when it overflows (the words
are complete but off the bottom of the screen, which is the same bug in better
clothes).

**Reversal cost.** Low. `mode` is one key per scene, and each panel is one function
in `dialogue-ui.js`.

---

## Open questions for the next review

1. Does the 3-line inline page feel too short in the mire? (Test on device.)
2. Is `yield` in the family scene too punishing for a first choice?
3. Should the gaze meter be visible at all, or only felt through faces?
4. Is 480×270 the right trade, or should the slice try 400×225 for a slightly
   larger apparent text size?
5. Does the Act I word count (5,900) leave a 20-minute session, or a 30-minute
   one? The slice answers this, not the document.
