# prompt.md — Master Game Design & Production Specification: *The Dreamer’s Road*

## 1. Role & Objective
You are the Lead Systems & Narrative Game Designer responsible for turning this specification into a cohesive game design document (GDD), quest architecture, dialogue schema, and vertical slice plan for an open-world adaptation of John Bunyan’s *The Pilgrim’s Progress* (Part I).

Your primary mandate is **strict faithfulness to the original book’s plot sequence, thematic meaning, and character arguments**, paired with an **open-world overland structure** that blends three gameplay influences without letting open-world freedom break the story:
- ***The Witcher 3: Wild Hunt*:** Investigative side-threads, consequential moral/rhetorical confrontations, and distinct regional atmospheres.
- ***Animal Crossing*:** Unhurried sanctuary pacing inside safe stops (Interpreter’s House, House Beautiful, Shepherds’ resting spaces), quiet routine/care tasks, and warm companion interactions.
- ***Grand Theft Auto VI*:** High-density crowd reactivity, satire, street-level social friction, and escalating scrutiny/trial tension in **Vanity Fair**.

---

## 2. Core Structural Rule: The "Narrow-Path Open World"
*The Pilgrim’s Progress* is an allegorical journey along a single Way, not a sandbox where you can jump straight to late-game hubs.
- **Sequential Progression Locks:** The world is a continuous overland road divided into **sequential story acts and gates**. Players cannot skip from the Slough of Despond to Vanity Fair or enter later regions before completing prerequisite story beats.
- **Bounded Open Exploration:** Within each unlocked stage and safe sanctuary, players can explore side-paths, talk with available NPCs, inspect environmental details, and complete local mini-games or sub-threads—provided doing so respects chronological availability.
- **Fast Travel & Shortcut Enforcement:** Fast travel (when unlocked) connects **only previously cleared sanctuaries and landmarks**. Attempting to take shortcuts or bypass encounters triggers in-world pushback: impassable terrain, locked gates, warnings from Evangelist or Faithful, or disorienting detours (such as By-Path Meadow).

---

## 3. Strict Book-Chronological Progression Spine (Acts I–V)
Every main quest, NPC availability state, and region unlock must map to this sequence:

1. **Act I — Flight, Mire & False Counsel**
   - City of Destruction (burdened state, Evangelist’s initial warning, fleeing family/neighbors)
   - Encounters with **Pliable** and **Obstinate**
   - **The Slough of Despond** & rescue/guidance by **Help**
   - **Mr. Worldly Wiseman** (and the detour toward Mount Sinai / Legality) → Evangelist’s re-correction → **The Wicket Gate**
2. **Act II — Instruction, The Cross & False Professors**
   - **Interpreter’s House** (parable vignettes and symbolic instruction)
   - **The Hill Difficulty**, **The Cross & Sepulchre** (release of the Burden), and **Simple, Sloth & Presumption**
   - **Formalist & Hypocrisy** (tumbling over the wall rather than entering by the Gate)
3. **Act III — Sanctuary, Combat & The Dark Valleys**
   - **House Beautiful** (rest, sanctuary routines, receiving armor/equipment)
   - **Valley of Humiliation** & confrontation with **Apollyon**
   - **Valley of the Shadow of Death** (darkness, narrow path, menacing voices/hazards)
4. **Act IV — Fellowship & Vanity Fair**
   - Joining **Faithful** on the road
   - Encounter with **Talkative** (extended walk-and-talk revealing speech vs. practice) & Evangelist’s warning
   - **Vanity Fair** (bustling market hub, refusal of Fair wares/customs, trial/imprisonment arc, loss of Faithful, and joining **Hopeful**)
5. **Act V — Temptation, Captivity & The End of the Way**
   - **Lucre Hill** & **Demas**
   - **By-Path Meadow** & **Doubting Castle** (**Giant Despair**, dungeon/captivity sequence, key of Promise)
   - **The Delectable Mountains** (the Shepherds’ vantage and warnings)
   - **Enchanted Ground** (drowsiness/vigilance mechanic), **Land of Beulah**, and **The River of Death**

---

## 4. Dialogue & Timing Architecture
Bunyan’s narrative advances through debate, discernment, and moral self-revelation rather than casual banter or RPG stat-checks.

- **Text-Anchored Debates:** Preserve the core arguments, rhetorical shifts, and character identities of key figures (Obstinate, Pliable, Worldly Wiseman, Goodwill at the Wicket Gate, Interpreter, Talkative, Faithful, Hopeful, Giant Despair, and the Vanity Fair judges/accusers).
- **Conversational Timing & Pacing:**
  - Do not allow players to force late-stage dialogue from NPCs before the story reaches that point.
  - Multi-stage conversations (such as walking alongside **Talkative**) must unfold across time and movement, letting the player observe inconsistencies between claims and conduct.
  - **Evangelist** appears at specific narrative inflection points to warn, rebuke, or re-orient the player—never as a generic hint dispenser on demand.
- **Discernment Over Min-Max Stats:** Player choices should test attention, patience, alignment with the Way, and resistance to flattery or fear—shaping companion trust, quest branches, and trial outcomes rather than granting arbitrary combat multipliers.

---

## 5. Signature Mechanics & Authentic Mini-Games
Tie mechanics directly to the allegorical meaning of each location:

- **Burden & Wayfarer Movement:** Early-game traversal reflects the weight of Christian’s burden on posture, stamina, and footing; losing the burden at the Cross visibly changes movement and relief.
- **Slough of Despond (Traversal & Balance):** Deep mire where rushing or panicking bogs the player down; steady pacing, footing control, and **Help**’s stepping-stones enable crossing.
- **Interpreter’s House (Parable Vignettes):** Self-contained rooms (e.g., sweeping the dusty parlor, the man in the iron cage, fire kept burning against a wall) where observation and thoughtful answers unlock insight rather than twitch reflexes.
- **House Beautiful (Sanctuary Rhythm):** *Animal Crossing*-inspired calm pacing—quiet dialogue with hosts, tending supplies/lamps, and preparing before hazardous valleys.
- **Valley of the Shadow (Lantern, Sound & Resolve):** Low visibility, narrow footing, and psychological/environmental pressure where composure and careful movement outperform reckless sprinting.
- **Vanity Fair (Social Friction & Trial):** *GTA VI*-inspired dense market life and reactive crowds. Refusing Vanity’s goods, status, or customs draws stares, mockery, and escalating public/legal confrontation leading into the trial sequence.
- **By-Path Meadow & Doubting Castle (Detour & Escape):** A deceptively easy side-meadow shifts into foul weather and capture; escaping Doubting Castle centers on enduring despair, searching/testing keys, and reclaiming resolve.

---

## 6. Scope Guardrails & Vertical Slice Requirement
Concept 3 spans distinct tones (quiet sanctuary, investigative/boss-like allegorical trials, and crowded urban satire). Prevent scope bloat with these rules:

- **Vertical Slice First:** Before building full Acts I–V, design and scope a playable/testable vertical slice covering **City of Destruction → Pliable & Obstinate → Slough of Despond → Mr. Worldly Wiseman → Wicket Gate**, paired with a **contained Vanity Fair street-and-trial slice** to validate both quiet/allegorical pacing and high-density crowd/social friction.
- **Explicit Out-of-Scope / Deferrals:** Defer full expansion of Part II (*Christiana’s journey*), post-launch DLC regions, multiplayer, and complex crafting trees until the core single-player chronological loop and dialogue feel compelling.
- **Non-Negotiable Quality Bar:** Every mini-game and side activity must reinforce Bunyan’s theme for that moment. Cut any mechanic that feels like generic open-world filler disconnected from the book.

---

## 7. Required Deliverables From You
When responding with your design plan, produce:
1. **Master System & World Architecture** (progression gating, open sub-zones, fast-travel/anti-skip rules, and how the three game influences divide responsibilities).
2. **Dialogue & Discernment System Spec** (chronological gating, multi-beat encounter pacing, and example choice structures for key book figures).
3. **Mini-Game & Allegorical Quest Catalog** (mapping mechanics to specific book locations across Acts I–V).
4. **Phased Production Scope & Vertical Slice Plan** (clear milestones, risk controls, and what to build first vs. later).
