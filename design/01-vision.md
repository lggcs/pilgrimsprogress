# 01 — Vision

## Pitch

You are Christian, a man with a book and a burden, walking out of the City of
Destruction toward a gate you have only heard described. The road is narrow and
the road is the game. Everyone you meet wants something from you, and the only
weapon you carry is attention: what you noticed, what you remembered, and what
you refused.

A run is 9–12 hours. A session is 10–20 minutes, one zone or one argument.
The phone is held sideways; the game is played with a thumb.

## Why 2D

Three influences shape the place-making, each for a different density of
attention: *The Witcher 3* for investigation and consequential argument,
*Animal Crossing* for sanctuary rhythm, *GTA VI* for crowd friction. All three
are about how much a place notices you, not about the third dimension. A
480×270 top-down road holds them:

| Influence | What it gives | What stays out |
|---|---|---|
| *The Witcher 3* | Investigation as *noticing*: a detail seen in one act pays off three acts later. Moral confrontations are arguments with consequences, not dialogue-wheel stat checks. Each act has a distinct regional mood and palette. | 3D traversal, combat builds, gear levels, quest markers. |
| *Animal Crossing* | Sanctuary stops are playable, not cutscenes: a handful of small, unhurried tasks, named hosts, a day that settles. House Beautiful is somewhere you want to stay. | Real-time clock, furniture economy, villager rosters. |
| *GTA VI* | Vanity Fair is a crowd simulation: sightlines, gawking, whispers that propagate, a market that reacts to a stranger who will not buy. Escalating scrutiny into a public trial. | Vehicles, weapons, open crime sandbox, satire of specific brands. |

The open world becomes a **narrow-path open world**: one continuous road, with
rooms and side-meadows off it, entered in book order and never skipped.

## Core loop

```
  WALK  →  MEET  →  DISCERN  →  CONSEQUENCE  →  REST  →  GATE
   │        │         │             │            │        │
 top-down  a figure  ask/listen/   journal      sanctuary  next
 road,     with an   answer/       entry,       tasks,     act
 tap-to-   argument  refuse/yield  road opens   composure  opens
 walk                             or narrows   restored
```

Every zone is one turn of that loop. No zone is only a corridor, and no zone is
only a conversation.

## The verb set

Deliberately small, so it fits a thumb and a 480×270 screen:

- **Walk** (tap-to-move; optional thumbstick).
- **Look** (tap a highlighted thing; the game records what you saw).
- **Speak** (tap a person; opens the dialogue stage).
- **Choose** (five intents, never labelled good or bad).
- **Wait** (hold still; some things only happen if you do not rush).
- **Rest** (at a sanctuary; advances the day).
- **Journal** (read what you have seen; also the trial evidence and the keys).

There is no attack button, no inventory grid, no shop, no crafting. Items exist
as *facts about you* — the Roll, the armour, the key, the purse — and they change
how the road treats you.

## The dream frame

The book is a dream, and the game says so. Each act opens on the Dreamer in his
den: a still, one-colour panel, a single line of narration, then the road fades
in. Act titles are dream interruptions, not menus. The frame costs almost
nothing to build and it keeps the allegory honest: at the end, the player wakes
up.

## What the game refuses

- **No fail state.** Sinking in the mire, sleeping in the arbour, losing the
  Roll, answering the voices in the dark, taking Demas's silver, being beaten in
  Doubting Castle: each costs time, an item, or composure, and each is recorded.
  The player reloads only to see a different account of the same journey.
- **No stat sheet.** No level, no XP, no damage numbers. The Journal is the
  character sheet, and it is made of sentences.
- **No invented plot.** No new characters who matter, no alternate endings, no
  romance, no boss gauntlet. Faithful dies at Vanity Fair because he dies at
  Vanity Fair.
- **No filler mini-games.** Every mechanic is an argument the book is already
  making. If a mechanic could be lifted into another game unchanged, it is cut.
- **No live service.** Offline, single purchase, saves on the device.

## Tone and reading load

Bunyan's prose is the point, not a barrier. Three devices keep it playable on a
phone:

1. **Page budget.** Short exchanges fit three lines; long arguments take the
   whole viewport in `stage` mode. A page never exceeds ~85 words.
2. **Plain-first text.** Lines are lightly edited for modern reading (paragraph
   breaks, punctuation, archaism trimmed). A toggle shows the original Bunyan
   wording for the same line, with its `pg131.txt` line range.
3. **Listen.** Optional system text-to-speech reads any page aloud, per-speaker
   voice and rate. This is the difference between a reading game that is
   accessible and one that is not.

## Audience and session shape

- Adults who read; players who liked *Kentucky Route Zero*, *Pentiment*,
  *Night in the Woods*, *A Short Hike*.
- One zone per sitting, one act per week. Save anywhere; auto-save at gates.
- Mobile-first: one hand, thumb on the lower third, no timed reading, pause on
  blur, audio off by default until the first tap.

## Success test for the whole project

A player who has never read the book can, at the end, explain why Christian
crosses the river, and can name two arguments he won and one he lost. That is
the only metric that matters.
