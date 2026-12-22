# 03 — Dialogue & Discernment

## The premise

Bunyan does not advance his story with fights. He advances it with arguments, and
the arguments are the same one repeated at increasing cost: *is the thing you
cannot see worth what you are giving up?* Every figure on the road is a position
on that question wearing a coat.

So the dialogue system is not a wrapper around a story. It is the game.

## What the player is actually tested on

Not morality points. Four things the book itself tests:

| Test | In play | Recorded as |
|---|---|---|
| **Attention** | Did you look at the thing before answering? Did you hear the word they slipped in? | `saw_*` flags |
| **Patience** | Did you let them finish, or cut in? Did you rush the mire, the hill, the dark? | `waited_*`, `hurried_*` |
| **Refusal** | Can you decline a good offer from a pleasant man? | `refused_*` |
| **Recall** | Can you bring back what you were taught, under pressure? | Journal entries used as evidence |

None of these is a number. Each is a set of facts about what happened, and later
scenes read the facts.

## The five intents

Every choice carries exactly one intent, shown as a small pixel icon. The icon is
the only signal; options are never coloured green or red and never labelled
"good" or "wrong".

| Intent | Icon | Means | Typical effect |
|---|---|---|---|
| `ask` | speech bubble | Press for understanding | Unlocks a longer answer; may annoy the proud |
| `listen` | ear | Say nothing, let them run | Reveals inconsistency; costs time |
| `answer` | open book | State the truth plainly | Opens or hardens the other |
| `refuse` | raised hand | Decline the offer | Draws scrutiny; raises resolve |
| `yield` | coin | Accept, agree, buy, hurry | Buys comfort; narrows the road later |

Two rules keep this from becoming a personality quiz:

1. **No option is a trap.** `yield` is sometimes the right move (accepting help
   from Help, resting at House Beautiful). The game judges *what* you yielded to,
   not that you yielded.
2. **Silence is playable.** `listen` is never a null choice; it always produces
   text, usually the other person damning themselves.

## State: flags, not stats

```js
// One persistent object. Nothing here is a number the player can optimise.
state.flags   = Set<string>   // 'saw_oil', 'kept_roll', 'took_silver'
state.journal = Entry[]       // { id, line, src, act, seen }
state.trust   = { faithful: 0..3, hopeful: 0..3 }
state.items   = Set<string>   // 'roll', 'armour', 'key', 'purse'
state.zone    = string
state.day     = { zone, part } // sanctuary day parts only
```

`trust` is the only ordinal value in the game, it caps at 3, and it gates
*warmth*, never plot. Faithful and Hopeful will still walk with you; they will
simply say different things.

## The Journal

The Journal is the character sheet, the quest log, the trial evidence, and the
key ring. It is a list of sentences, each with a source line in `pg131.txt`.

```js
{ id: 'oil', line: 'A man behind the wall kept pouring oil into the fire, unseen.',
  src: [1268, 1270], act: 2, seen: true }
```

Three uses, which is why it is worth building properly:

1. **Recall.** Later scenes offer `ask` options only if the Journal holds the
   relevant entry. You cannot ask about the oil if you never saw it.
2. **Trial.** At Vanity Fair the prosecution asks what you believe and why. The
   answers available to you are drawn from your Journal — you can only testify to
   what you actually witnessed. A thin Journal produces a thin defence, and
   Faithful carries the argument instead.
3. **The key.** In Doubting Castle, the Key of Promise is assembled from promises
   you collected. Each entry is a phrase; the lock takes the one that fits the
   despair on screen. If you have none, Hopeful supplies them, so the scene can
   never dead-end — it just becomes his scene instead of yours.

## Presentation

Three modes, chosen by line length and scene type.

| Mode | Space | Capacity | Used for |
|---|---|---|---|
| `inline` | bottom box, 480×76, portrait 48×48 | 3 lines, ~33 words | quick road exchanges |
| `stage` | full 480×270, world dimmed to a vignette | 7 lines, ~85 words | arguments, parables, the trial |
| `walk` | inline, no input while moving | 2 lines | pursuit, Talkative, the meadow |

Rules:

- One speaker per page. No two-speaker pages; the portrait changes and the name
  plate changes.
- Advance by tapping anywhere except a choice. A tap during the typewriter
  finishes the page instead of advancing it.
- Long pages auto-split at sentence boundaries. A split never orphaned a one-word
  last line; the layout pass rebalances.
- `walk` mode paces lines by distance walked, not by timer. Stopping stops the
  conversation. That is the whole Talkative mechanic.

## Chronology gating

Every scene node may declare `requires`:

```js
requires: { act: 3, flags: ['saw_oil'], not: ['took_silver'] }
```

If the requirement fails, the node is not removed; it is replaced by a
**deflection set**: two or three lines in the character's voice that put the
player off without breaking the fiction.

- Worldly Wiseman, asked about the Cross: "That is a matter for further on, good
  neighbour. First, be eased of your load."
- A Vanity Fair vendor, asked about the trial: "Buy something or move along."

The rule is: **no dead clicks, no "I have nothing to say", no locked-topic
excuses.** A person who will not answer still answers.

## Dialogue profiles

Voice notes for the eight figures who carry the game. These are constraints for
writers, not lore.

**Obstinate** — blunt, contemptuous, uses "coxcomb", "brain-sick", "tush". He
argues from comfort and reputation, never from evidence. He leaves; he does not
convert. Do not give him a clever line; give him a loud one.

**Pliable** — agreeable, curious, easily moved, easily frightened. His arc is one
zone long: enthusiasm at the plain, panic in the mire, gone by morning. He must
be likeable. If the player enjoys his company, the Slough lands.

**Help** — practical, unhurried, no sermon. He gives a hand and a stepping stone.
His one speech is about the steps being sound. He is the only figure in Act I who
does not argue.

**Mr. Worldly Wiseman** — the best-written tempter in the book and the model for
every later one. Polite, reasonable, concerned for your family, dismissive of
your book, and *right about the facts*: the hill is shorter, Legality is a real
man, the burden is real. He is wrong only about the cost. Never make him sneer.

**Goodwill** — warm, direct, asks the question the player cannot answer ("how is
it you came alone?"). He is the first person who is glad to see you. His kindness
should feel like relief, not reward.

**Interpreter** — a teacher who never lectures. He shows, then asks what you saw.
His lines are short and his questions are the content. He does not correct with
doctrine; he corrects with the next room.

**Talkative** — the trap of fluency. He can talk about anything and has done
nothing. Long, rolling, self-satisfied sentences; every answer converts into a
new topic. Faithful's plain dealing cuts him, and he leaves offended. Do not let
the player "win" him; the point is that he cannot be won.

**Apollyon** — the only figure who argues *and* attacks. He opens with flattery
("thou art one of my subjects"), moves to accusation (your failures, itemised),
then to threat. He knows Christian's record better than Christian does. Every
line should be true enough to sting.

**Giant Despair** — violence with a schedule. He beats, he leaves, he returns. He
does not argue; he repeats. His wife Diffidence supplies the reasoning. The
horror is the routine, not the cruelty.

**Faithful** — plain, courteous, unafraid. He refuses to soften. At the trial he
is the one who will not stop answering, and it kills him. He should be the most
likeable person in the game by the time he dies.

**Hopeful** — the only companion who grows. He starts as a convert of Faithful's
death and becomes, by the river, the one holding Christian up. His voice gets
steadier across Act V; that is the character arc.

## Example choice structures

### Obstinate (Act I) — an argument that cannot be won

Three rounds, then he leaves. The player cannot convert him; the only variable
is whether Pliable comes.

```
Round 1: "Leave our friends and comforts?"
  ask     -> he names the comforts, at length
  answer  -> "not worthy to be compared"; he calls the book a crutch
  refuse  -> "No, not I"; he turns to Pliable
  yield   -> you go back three steps; he presses the advantage

Round 2 (only if `answer` or `refuse`): "What are the things you seek?"
  ask     -> the inheritance, quoted
  listen  -> he fills the silence with mockery; Pliable looks away
  yield   -> "Come, then, neighbour Pliable" — he tries to take Pliable first

Exit: he goes back. `trust.pliable` set by whether you spoke to Pliable at all.
```

### Mr. Worldly Wiseman (Act I) — the reasonable detour

This scene must feel like help. The player is meant to take it.

```
He offers: a shorter road, a gentleman who removes burdens, no hill.
  ask     -> the hill gets shorter in his telling; `saw_wiseman_ease`
  refuse  -> he is wounded, then concerned, then insistent
  yield   -> the road bends toward Legality; burden weight +40%
  listen  -> he fills in your answers for you; the detour happens anyway if
             you do not refuse twice
```

Design note: `yield` here is the intended first-time path. The detour is the
tutorial for consequence, and Evangelist's rebuke only lands because the player
chose it.

### Talkative (Act IV) — three beats, paced by walking

```
Beat 1 (0-300 px): he introduces himself; the player may ask, listen, or walk on
Beat 2 (300-700 px): doctrine without practice; Faithful's first aside
Beat 3 (700+ px):   "But do you carry it out?" — Faithful's plain dealing
```

At every beat the player can `yield` (agree, and he loves you), `ask` (and he
talks longer, delaying the zone), or `listen` (and he keeps talking anyway). The
only exit is Faithful. That is the lesson: you cannot out-argue a man who is not
listening.

### The trial (Act IV) — evidence, not opinion

Structured, not free-form:

```
1. The charge: "Whither go you? What do you hold? Why do you not buy?"
2. Three questions, each with options drawn from the Journal.
3. Faithful answers independently and better; the player's answers change
   the crowd, Hopeful's trust, and the verdict's wording — not its outcome.
4. Verdict, death, and the sound of the crowd, which the player hears but
   does not act in.
```

The player cannot save Faithful. The design job is to make the player *try*, and
to make the trying matter to Hopeful, who is watching.

## Sample scene (real lines, real source refs)

Abridged from `pg131.txt` 443–479. This is the shape every scene file takes.

```js
PG.content.scene('act1.plain.pursuit', {
  zone: 'plain.pursuit',
  act: 1,
  cast: ['christian', 'obstinate', 'pliable'],
  music: 'road_dawn',
  onEnter: [{ flag: 'left_city' }],

  beats: {
    open: [
      { who: 'christian', mood: 'worn',
        text: 'Neighbours, wherefore are ye come?',
        src: [443, 443] },
      { who: 'obstinate', text: 'To persuade you to go back with us.', src: [444, 444] },
      { who: 'christian',
        text: 'That can by no means be. You dwell in the City of Destruction, the place where I was born. Dying there, you will sink lower than the grave.',
        src: [444, 450] }
    ],

    q1: {
      prompt: 'He is not listening. He is waiting for you to finish.',
      options: [
        { intent: 'answer', say: 'Come with me. There is enough and to spare.',
          src: [455, 460], set: ['offered_company'], goto: 'q2' },
        { intent: 'ask', say: 'What would you have me leave behind?',
          goto: 'comforts' },
        { intent: 'yield', say: '(Turn back three steps, to be heard.)',
          set: ['stepped_back'], goto: 'pressed' }
      ]
    },

    comforts: [
      { who: 'obstinate', text: 'Our friends. Our comforts. Everything a man has.',
        src: [451, 453] },
      { goto: 'q2' }
    ],

    pressed: [
      { who: 'obstinate',
        text: 'Come, then, neighbour Pliable, let us turn again, and go home without him.',
        src: [475, 479] },
      { set: ['pliable_doubted'] },
      { goto: 'exit' }
    ]
  }
});
```

Conventions:

- `text` is what is displayed; `src` is `[firstLine, lastLine]` in `pg131.txt`
  for the original-text toggle. Both are required on any line that quotes Bunyan.
- `say` is first-person, in Christian's voice, and is what the player *does*, not
  a menu label. No "Investigate the area."
- `goto`, `set`, `requires` are the only control flow. No scripting language, no
  inline JS in content.
- A beat that ends without `goto` falls through to the next key in insertion
  order; the compiler validates that every beat terminates at an exit or a choice.

## Authoring rules

1. **Do not invent doctrine.** If a figure needs to make a point the book does
   not make, cut the point.
2. **Keep the arguments, compress the delivery.** Bunyan repeats himself; a game
   cannot. Keep each round's *move*, halve the words, keep one quotable line.
3. **Citations out of speech.** The bracketed scripture references in the
   Gutenberg text belong in the Journal and the original-text view, never in a
   character's mouth.
4. **No anachronism in voice.** No modern idiom, no irony, no meta-jokes about
   pilgrimage. The satire in Vanity Fair comes from the crowd's behaviour, not
   from the script winking.
5. **Every scene must be answerable with a question.** If the player cannot ask
   "why?" at least once, the scene is a cutscene and should be a `walk` beat.

## Text pipeline

- Source of truth: `content/**/*.js` (classic script, no fetch, `file://` safe).
- `tools/lint-content.js` validates: every `goto` resolves, every flag read is
  written somewhere, every `src` range exists and its first words match the
  quoted line, word counts per zone, no orphan beats, no unreachable beats.
- `tools/build-text.js` emits a review sheet (zone, beat, text, source line) for
  proofreading against the book, plus a word-count table.
- The original-text toggle reads `pg131.txt` at build time and embeds only the
  cited ranges, so the shipped game carries no 331 KB source text.

## Optional read-aloud

`speechSynthesis` is available offline on Android and costs nothing to ship.

- One voice per speaker (pitch/rate offsets), narrator neutral.
- Off by default; a speaker icon on the page, and a "read everything" setting.
- Cancels on page change and on app blur.
- Degrades silently if no voice is installed; the setting is hidden when
  `speechSynthesis.getVoices()` is empty.
