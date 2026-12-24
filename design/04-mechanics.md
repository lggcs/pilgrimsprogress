# 04 — Mechanics Catalog

Everything here obeys one rule from the brief: if the mechanic could be lifted
into another game unchanged, it is cut. Each entry states the book's argument,
the rule, the tuning, the mobile input, and what bad play costs.

## Persistent modifiers (not mini-games)

These change how the road feels for long stretches and are the cheapest way to
make the allegory physical.

### M1 — The Burden

| | |
|---|---|
| Argument | Sin is weight. The relief at the Cross must be felt in the thumbs. |
| Rule | Until the Cross: walk speed ×0.72, cannot run, stamina drains ×2, slopes over 20° are refused, mire sink +0.2/step, screen vignette closes 18%, music low-passed at 400 Hz, footsteps are a thud with a 120 ms tail. |
| Input | None. It is a tax on every other input. |
| Ends | At `cross.sepulchre`. Speed → 1.0, vignette opens over 4 s, music opens to full band, footstep softens. |
| Cost of failure | None. The burden is not a puzzle. |

### M2 — The Roll

A parchment given at the Cross, carried in the hand.

- Lost by sleeping in the arbour on the Hill (M5). Recoverable by walking back
  at night, which costs one zone's worth of time and one encounter.
- At the trial it is evidence of the Way; without it, one prosecution question
  has no answer.
- At the river it is the last thing you let go.

### M3 — The Armour

Sword, shield, helmet, breastplate, shoes, from the armoury at House Beautiful.
Visible on the sprite for the rest of the game. The shield is required for M12;
the shoes change footstep audio and allow the rocky descents in Act III.

### M4 — The Purse

Only exists if the player takes Demas's silver. Walk ×0.90, and in Doubting
Castle it adds 15 to the despair meter each day (the Giant has something to
mock). It cannot be spent. That is the point.

## Encounter mechanics

### M5 — Slough Footing (Act I)

| | |
|---|---|
| Argument | Panic sinks you. Help comes to the man who stops thrashing. |
| Arena | 5 screens of mire with firm patches (light tiles) and slough (dark). |
| Rule | Each step adds sink: firm 0, mire 0.15 at a deliberate pace, 0.60 if you hold to hurry, plus 0.12 lateral drift. Sink 1.0 = stuck. Stuck is not death: after 6 s, Help appears. |
| Input | Tap the next firm patch. Holding the screen = hurry, which is always punished. |
| Tuning | 14 patches to cross; 3 are decoys that look firm and are not. Pliable leaves at sink ≥ 0.5 (scripted). |
| Setback | Each stick adds `mired`; three sticks and Help's line changes from instruction to rebuke. |
| Thematic payoff | Help's stepping stones are the only place in Act I where the game gives you a free path, and it is given, not earned. |

### M6 — The Uphill Lie (Act I)

Worldly Wiseman's road climbs to Legality's house. The slope is gentle and the
music is pleasant, and the burden gets heavier with every screen (weight +40% by
the top). At the foot of Sinai, fire flashes from the hill and the player can
only stand still. The mechanic is a walk that becomes unbearable. Input: none
beyond continuing. Setback: none, except the time and the shame.

### M7 — Observation Vignettes (Act II, Interpreter's House)

Seven rooms, each a still tableau. In every one the player can **look** at three
or four things; one of them is the thing the parable is about. There is no fail
state and no retry penalty: the Interpreter asks what you saw, and a shallow
answer gets a correction and another question.

| Room | Look targets | The detail that matters | Flag |
|---|---|---|---|
| The portrait | eyes, book, hands, crown | the eyes are lifted, the book is open | `saw_portrait` |
| The dusty parlour | broom, water, dust, door | sweeping raises dust; water settles it | `saw_dust` |
| Passion & Patience | the bag, the boy, the clock | the bag is already rotting | `saw_passion` |
| The fire | the flame, the wall, the man | **a man behind the wall pours oil, unseen** | `saw_oil` |
| The palace | the armed men, the gate, the throne | they cut their way in | `saw_palace` |
| The iron cage | the man, the bars, the keyhole | there is no lock; he will not come out | `saw_cage` |
| The judgment | the throne, the book, the rags | the book is opened, and he is in it | `saw_judgment` |

`look` is a tap on a highlighted region. It costs nothing and records a sentence
in the Journal. Two of the seven are easy to miss, and both pay off later: the
oil becomes an option in the castle, the cage becomes an option at the river.

**Why observation instead of a puzzle:** Interpreter's method is to show, not to
explain. A quiz would make the player guess the teacher's answer. Looking makes
the player *have* the answer.

### M8 — Hill Difficulty (Act II)

- Slope 32°, speed falls with grade, a breath meter drains and refills only when
  standing still.
- Halfway up: an arbour with a bench, shade, and gentle music. Sitting is offered
  plainly, with no warning text. Sitting = sleep = lose the Roll (M2) and wake at
  night, in the dark, at the bottom of the hill.
- Input: tap to step; hold to climb faster and burn breath.
- Setback: the Roll, plus a night walk back up. The hill's enemies (Timorous and
  Mistrust) are met on the way, running the other way, and are not a fight.

### M9 — The Release (Act II)

Fifteen seconds, no choices. The player holds the screen to lean into the cross;
the straps give; the burden rolls into the sepulchre and out of sight. Camera
pulls back, the colour grade warms by one step, and the walk animation changes.
This is the only purely cinematic mechanic in the game, and it is the hinge of
the first half.

### M10 — Sanctuary Rhythm (Act III, House Beautiful)

Four tasks per visit, drawn from a pool of nine, each 60–120 seconds, none
failable. They are the *Animal Crossing* layer: the point is that the player does
not want to leave.

| Task | Input | Gives |
|---|---|---|
| Trim the lamps | tap four wicks in any order | light for the next zone |
| Draw water | carry a bucket, slower on stairs | `rest` |
| Copy a verse | pick a Journal line; it is copied into the house book | new Journal entry |
| Tend the garden | pull three weeds | `rest` |
| Sit with a guest | listen to a two-minute story | `trust.piety` |
| Mend a cloak | trace a 6-stitch pattern | nothing but quiet |
| Set the table | place four objects | `rest` |
| Read to the children | page through a short book (TTS available) | `trust.charity` |
| Keep the night watch | stay 60 s with one small interaction | `watchful` |

Completing three of four ends the day and unlocks one of the three sisters'
conversations. The fourth is optional and stays available on a return visit.
`rest` restores composure for M12 and M14.

### M11 — The Armoury Fitting (Act III)

Four screens: sword, shield, helmet, breastplate, then shoes. Each is a tap-and-
drag onto the sprite, with no wrong slot (the game snaps). It exists to make the
equipment the player's, not a menu's.

### M12 — Apollyon: Debate and Shield (Act III)

Two phases, 90–120 seconds.

**Phase A — four rounds of argument.** Apollyon opens with flattery ("thou art
one of my subjects"), then itemises Christian's failures, then threatens. Options
are `ask`, `answer`, `refuse`. Each round has one response that holds (the book's
own), one that stalls, one that concedes ground. A concession raises his
confidence and lowers `stand`.

**Phase B — darts.** Three waves of four darts. Hold anywhere to raise the
shield; release to strike with the sword. Timing windows are 600 ms, generous on
purpose: this is not a test of reflexes, it is a test of whether you keep the
shield up when it is boring. A hit costs `stand` and adds a wound to the sprite.

`stand` can reach zero. The scene still ends in victory, but the variant text is
"he was wounded, and the sword fell from his hand twice" rather than "he stood".
No game over. The victory is the book's; the account of it is the player's.

### M13 — The Dark Walk (Act III, Valley of the Shadow)

| | |
|---|---|
| Argument | The valley is not fought. It is walked through without answering. |
| Arena | 9 screens, path 2 tiles wide, a ditch on both sides. |
| Light | Lantern radius 40 px, oil for 90 s of walking. One refill at the cave. |
| Voices | Every 8–12 s a speech bubble appears at the path edge: "this way is smoother", "I know a shortcut". Tapping one = answering. |
| Cost | Answering: a stumble, 15 s of orientation loss, `answered_voices`. Falling in the ditch: 8 s, no damage. |
| Cue | A bell rings at each true turn. Audio is the primary channel; a visual pulse is the accessibility alternative. |
| Failure | None. Oil running out just makes the last screens darker. |

**The one rule** is stated once, by the narrator, before the first bubble:
*"Answer none of them."* It is never repeated. A player who forgets will answer,
and that is the scene working.

### M14 — Walk-and-Talk (Act IV, Talkative)

A `walk` scene: lines advance by distance, not by timer, and choices appear only
when the player stops walking. Three beats over nine screens.

| Beat | Distance | Content | Player options |
|---|---|---|---|
| 1 | 0–300 px | Talkative introduces himself, praises talk | ask, listen, keep walking |
| 2 | 300–700 px | doctrine without practice; Faithful's first aside | ask, listen |
| 3 | 700+ px | "But do you practise it?" — Faithful's plain dealing | listen, answer |

There is no option to win him. `yield` makes him fond of you; `ask` makes the
zone longer; `listen` lets him condemn himself. The exit is Faithful's.

### M15 — Vanity Fair (Act IV)

**The crowd.** 48 agents, four archetypes (buyer, vendor, gawker, official), a
heat field that propagates whispers outward from the player. Crowd agents are
cheap: a sprite, a facing, a speed, and a reaction state. No pathfinding beyond a
30 px avoid radius.

**The gaze meter.** 0–100, shown as the density of faces turning, not as a bar.

| Threshold | Behaviour |
|---|---|
| 0–40 | ordinary bustle; vendors call, nobody blocks |
| 40–70 | gawkers stop and stare; two vendors step into your path |
| 70–90 | officials begin to follow; the crowd parts and closes behind |
| 90–100 | arrest (scripted) |

**Three refusals**, each worth heat:

| Node | Offer | Refuse | Yield |
|---|---|---|---|
| Trinket stall | a cheap silver trinket, "for the road" | +15 heat | −10 heat, `bought_trinket` |
| The image | bow to the image at the row's head | +25 heat | −25 heat, `bowed` |
| The buyer | sell your raiment, "you will fit in better" | +20 heat | −30 heat, `sold_raiment` |

Yielding is a real path. Buy enough and the crowd accepts you, the arrest does
not happen to you, and you watch the trial from the floor. Faithful is still
condemned. Hopeful's trust drops by 1, and the ending epilogue remembers it.

**The arrest** is a scripted crowd surge, not a chase. There is nowhere to run;
the point is that there is nowhere to run.

### M16 — The Trial (Act IV)

Structured, five screens.

1. **The charge**, read by the Judge: whence, whither, what do you hold, why do
   you not buy.
2. **Three questions**, each answered from a list built out of the Journal. If
   the Journal holds nothing relevant, the only option is "I cannot say", and
   Faithful answers for you.
3. **Faithful's testimony.** He answers everything, plainly, and it is the best
   writing in the game. The player does not speak for him.
4. **Verdict.** Fixed outcome: death. The player's answers change the crowd's
   reaction, the wording of the sentence, and Hopeful's trust.
5. **Aftermath.** The cart, the fire, the sound. One input: keep walking.

**Why the player cannot save him:** the book's Faithful dies, and the game's whole
argument is that some things are not negotiable. Letting the player save him
would turn the trial into a puzzle with a solution, which is exactly what the mob
believes it is.

### M17 — The Key (Act V, Doubting Castle)

Three day-night cycles.

- **Day:** the Giant beats you (a three-tap endure, no timing), Diffidence reasons
  with you in dialogue, the despair meter rises. The meter never kills; at 100 the
  screen desaturates and the text slows.
- **Night:** choose `pray`, `search`, or `sleep`.
- **The key** appears at midnight on day 3, or earlier if the Journal holds three
  promises and the player chooses `remember`. It is a matching puzzle: three
  locks, five promises, three correct bindings.

| Lock | Promise that opens it |
|---|---|
| "I cannot escape." | "I will never leave thee nor forsake thee." |
| "God has forgotten me." | "I have graven thee upon the palms of my hands." |
| "This is the end." | "The gates of hell shall not prevail." |

Hopeful supplies any promise the player is missing, so the scene always resolves;
it just resolves as his insight rather than the player's.

Escape is a single unbroken walk out while the Giant sleeps. No stealth meter,
no patrol patterns. The tension is that the player expects one.

### M18 — The Telescope (Act V, Delectable Mountains)

Three things to find in the far country, each a tap-and-zoom on a distant detail:
the gate of the City (a single gold pixel), the hill Error with its blind men,
and the stile that leads to By-Path Meadow. The third is a warning, and the
shepherds do not soften it.

### M19 — Enchanted Ground (Act V)

A drowsiness meter over eight screens.

- Walking slowly raises it, walking briskly lowers it, standing still raises it
  fast.
- Conversation lowers it: four topics with Hopeful, each a short exchange that
  adds a Journal entry.
- Two arbours, both traps. Sitting = sleep = 20 minutes lost, `slept_ground`, and
  you wake with the meter already high.
- The ground is genuinely pleasant: warm light, birds, soft music. The mechanic
  fights the art direction, and that is the scene.

### M20 — The River (Act V)

The water rises with what you carry.

- Each tap releases one item: the purse, the armour, the Roll. Holding keeps it
  and the water rises.
- Sinking is not failure: Hopeful lifts you, and the narration changes.
- The last item is the Roll, and letting it go is the final input of the game.

## Mapping

| Act | Persistent | Encounter | Reflective |
|---|---|---|---|
| I | Burden | M5 Slough, M6 Uphill Lie | — |
| II | Burden ends, Roll | M8 Hill, M9 Release | M7 vignettes |
| III | Armour | M12 Apollyon, M13 Dark Walk | M10 sanctuary, M11 fitting |
| IV | — | M15 Fair, M16 Trial | M14 Walk-and-Talk |
| V | Purse | M17 Castle, M19 Ground, M20 River | M18 Telescope |

## Considered and cut

| Cut | Why |
|---|---|
| Sword combat with health | The book has one fight, and it is a debate with darts. A combat system would make every other encounter look like filler. |
| Stealth in the fair / castle | Turns a moral scene into a patrol puzzle. |
| Dialogue timers | Punishes reading, which is the game. |
| Crafting or an inventory grid | Nothing in the book is made or carried beyond the Roll and the armour. |
| Collectible hunting | The Journal already collects; adding objects would compete with it. |
| Rhythm mini-games for their own sake | Only the shield sequence has rhythm, and its windows are generous. |
| A "morality" meter | The book is not ambiguous about the good; it is ambiguous about *you*. Flags do that better than a bar. |
