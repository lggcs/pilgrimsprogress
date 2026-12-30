(function (PG) {
  'use strict';

  // A run of rock n tiles wide. Every other patch in the game is a literal
  // string of characters, but a bank thirteen backslashes long is unreadable and
  // one backslash of miscount moves the ditch a tile.
  function rock(n) { return '\\'.repeat(n); }

  // The same for any one character: the fire is twenty-nine tiles long and nobody
  // counts twenty-nine letters by eye.
  function run(ch, n) { return ch.repeat(n); }

  PG.content.entry('a2.shadow',
    'Though I walk through the valley of the shadow of death, I will fear no evil, for thou art with me.', [1180, 480], 2);

  // Two men come back out of the valley with the news of it, and Christian goes
  // in anyway. Every sentence they say is Bunyan's.
  PG.content.scene('act2.shadow.arrive', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'Now, at the end of this valley was another, called the Valley of the Shadow of Death, and Christian must needs go through it, because the way to the Celestial City lay through the midst of it.', who: 'narrator' },
        { text: 'Now, this valley is a very solitary place. The prophet Jeremiah thus describes it: "A wilderness, a land of deserts and of pits, a land of drought, and of the shadow of death, a land that no man" (but a Christian) "passed through, and where no man dwelt." [Jer. 2:6]', who: 'narrator' },
        { goto: 'men' }
      ],
      men: [
        { text: 'I saw then in my dream, that when Christian was got to the borders of the Shadow of Death, there met him two men, children of them that brought up an evil report of the good land [Num. 13], making haste to go back.', who: 'narrator' },
        { text: 'Whither are you going?', who: 'christian' },
        { text: 'Back! back! and we would have you to do so too, if either life or peace is prized by you.', who: 'men' },
        { text: 'Why, what\'s the matter?', who: 'christian' },
        { text: 'Matter! said they; we were going that way as you are going, and went as far as we durst; and indeed we were almost past coming back; for had we gone a little further, we had not been here to bring the news to thee.', who: 'men' },
        { goto: 'seen' }
      ],
      seen: [
        { text: 'But what have you seen?', who: 'christian' },
        { text: 'Seen! Why, the Valley itself, which is as dark as pitch; we also saw there the hobgoblins, satyrs, and dragons of the pit; we heard also in that Valley a continual howling and yelling, as of a people under unutterable misery, who there sat bound in affliction and irons; and over that Valley hangs the discouraging clouds of confusion. Death also doth always spread his wings over it. In a word, it is every whit dreadful, being utterly without order. [Job 3:5; 10:22]', who: 'men' },
        { text: 'Then, said Christian, I perceive not yet, by what you have said, but that this is my way to the desired haven. [Jer. 2:6]', who: 'christian' },
        { text: 'Be it thy way; we will not choose it for ours.', who: 'men' },
        // They do not vanish between two lines: they turn and make haste back
        // west, past him, the way they came, and the flag keeps them off the
        // border when the valley is walked again.
        { send: { id: 'returner_1', x: 1 * PG.TILE, y: 10 * PG.TILE + 14, flag: 'menFled' } },
        { send: { id: 'returner_2', x: 1 * PG.TILE + 12, y: 10 * PG.TILE + 12, flag: 'menFled' } },
        { text: 'So, they parted, and Christian went on his way, but still with his sword drawn in his hand, for fear lest he should be assaulted.', who: 'narrator' },
        { set: 'enteredShadow' },
        { end: true }
      ]
    }
  });

  // The ditch and the quagmire, which are the whole geometry of the valley: the
  // way is one rut wide and the dark takes the rest.
  PG.content.scene('act2.shadow.ditch', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'I saw then in my dream, so far as this valley reached, there was on the right hand a very deep ditch; that ditch is it into which the blind have led the blind in all ages, and have both there miserably perished. [Ps. 69:14,15]', who: 'narrator' },
        { text: 'Again, behold, on the left hand, there was a very dangerous quag, into which, if even a good man falls, he can find no bottom for his foot to stand on. Into that quag King David once did fall, and had no doubt therein been smothered, had not HE that is able plucked him out.', who: 'narrator' },
        { goto: 'narrow' }
      ],
      narrow: [
        { text: 'The pathway was here also exceeding narrow, and therefore good Christian was the more put to it; for when he sought, in the dark, to shun the ditch on the one hand, he was ready to tip over into the mire on the other; also when he sought to escape the mire, without great carefulness he would be ready to fall into the ditch.', who: 'narrator' },
        { text: 'Thus he went on, and I heard him here sigh bitterly; for, besides the dangers mentioned above, the pathway was here so dark, and ofttimes, when he lift up his foot to set forward, he knew not where or upon what he should set it next.', who: 'narrator' },
        { set: 'shadowDitch' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act2.shadow.pit', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'About the midst of this valley, I perceived the mouth of hell to be, and it stood also hard by the wayside.', who: 'narrator' },
        { text: 'Now, thought Christian, what shall I do? And ever and anon the flame and smoke would come out in such abundance, with sparks and hideous noises, (things that cared not for Christian\'s sword, as did Apollyon before), that he was forced to put up his sword, and betake himself to another weapon called All-prayer. [Eph. 6:18]', who: 'narrator' },
        { text: 'O Lord, I beseech thee, deliver my soul!', who: 'christian', ref: 'Ps. 116:4' },
        { text: 'Thus he went on a great while, yet still the flames would be reaching towards him.', who: 'narrator' },
        // The pit answers the paragraph: the fire jumps to its leaning-out frame
        // and its clock steps up, so it keeps thrashing at the road as he passes.
        { prop: { id: 'pitfire', frame: 3, anim: 11 } },
        { set: 'shadowPit' },
        { end: true }
      ]
    }
  });

  // The whisper is the worst of it, because it comes in his own voice. Bunyan
  // says plainly that it was suggested by another and that Christian thought it
  // his own; the scene keeps that ambiguity and gives him no answer to it.
  PG.content.scene('act2.shadow.fiends', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'Also he heard doleful voices, and rushings to and fro, so that sometimes he thought he should be torn in pieces, or trodden down like mire in the streets.', who: 'narrator' },
        { text: 'I took notice that now poor Christian was so confounded, that he did not know his own voice; just when he was come over against the mouth of the burning pit, one of the wicked ones got behind him, and stepped up softly to him, and whisperingly suggested many grievous blasphemies to him, which he verily thought had proceeded from his own mind.', who: 'narrator' },
        { text: 'This put Christian more to it than anything that he met with before, even to think that he should now blaspheme him that he loved so much before; yet, if he could have helped it, he would not have done it; but he had not the discretion either to stop his ears, or to know from whence these blasphemies came.', who: 'narrator' },
        { set: 'shadowFiends' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act2.shadow.voice', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'When Christian had travelled in this disconsolate condition some considerable time, he thought he heard the voice of a man, as going before him, saying, "Though I walk through the valley of the shadow of death, I will fear no evil, for thou art with me." [Ps. 23:4]', who: 'narrator' },
        { goto: 'glad' }
      ],
      glad: [
        { text: 'Then he was glad, and that for these reasons:', who: 'narrator' },
        { text: 'First, Because he gathered from thence, that some who feared God were in this valley as well as himself.', who: 'narrator' },
        { text: 'Secondly, For that he perceived God was with them, though in that dark and dismal state; and why not, thought he, with me? though, by reason of the impediment that attends this place, I cannot perceive it. [Job 9:11]', who: 'narrator' },
        { text: 'Thirdly, For that he hoped, could he overtake them, to have company by and by. So he went on, and called to him that was before; but he knew not what to answer; for that he also thought to be alone.', who: 'narrator' },
        { set: 'shadowVoice' },
        { journal: 'a2.shadow' },
        { end: true }
      ]
    }
  });

  // The morning comes up on a road with nothing left on it. The voice is heard
  // with the fiends still about him -- that is the whole of the good news in it --
  // but "by and by the day broke" is Bunyan's own interval of walking on and
  // calling and getting no answer, and a dawn over the satyr's strip, which runs
  // to 72 tiles, and the reeds-imp's, which runs to 74, would be a sunrise watched
  // with a shove still coming. So the psalm ends where it always ended, and the
  // light is a second station, past the last of them.
  PG.content.scene('act2.shadow.morning', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        // The dark does not end with a cut to daylight: it comes up while the
        // line is spoken, so the road he turns back to look at is already lit.
        { dawn: 2.6 },
        { text: 'And by and by the day broke; then said Christian, He hath turned "the shadow of death into the morning". [Amos 5:8]', who: 'narrator' },
        { text: 'Now morning being come, he looked back, not out of desire to return, but to see, by the light of the day, what hazards he had gone through in the dark.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Going over the edge. The ditch and the quag are not scenery here: the road
  // between them is a rut, and a shove or a careless step puts him down the bank.
  // He loses a pip and comes up again on the road, because the valley is a place
  // he has to get through and not a place he can be left in.
  PG.content.scene('act2.shadow.ditchfall', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'His foot went over the edge in the dark, and the bank went out from under him, and he was down in the ditch with his hands full of roots.', who: 'narrator' },
        { text: 'Deliver me out of the mire, and let me not sink.', who: 'christian', ref: 'Ps. 69:14' },
        { text: 'He got his knee into the bank and his hand into the hedge above it, and came up over the lip of it into the road again, and stood there with his heart going.', who: 'narrator' },
        { set: 'fellDitch' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act2.shadow.quagfall', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { music: 'shadow', part: 2 },
        { text: 'The footing had no bottom in it. He was in the quag to the waist before he knew the ground had gone, and the reeds closed over his hands.', who: 'narrator' },
        { text: 'Into that quag King David once did fall, and had no doubt therein been smothered, had not HE that is able plucked him out.', who: 'narrator' },
        { text: 'He was plucked out. He did not say by what, and the dark did not answer him.', who: 'narrator' },
        { set: 'fellQuag' },
        { end: true }
      ]
    }
  });

  // The fire. It is not the ditch and it is not the quag: it is the mouth of hell
  // standing hard by the wayside, and it takes more than a pip because a man who
  // stepped into it would not be stepped out of again.
  PG.content.scene('act2.shadow.lavafall', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The crust broke at the edge of the rut and the fire took him to the knee. The flames came over him with a sound like a furnace door, and the sparks went up and blew about him in the dark.', who: 'narrator' },
        { text: 'He was out of it and back on the rut before he knew he had moved, and the smell of his own coat came up with him. The whole bank was alight, and there was no end to it that he could see.', who: 'narrator' },
        { text: 'He put up his sword, and betook himself to that other weapon, All-prayer.', who: 'narrator' },
        { set: 'fellLava' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act2.shadow', {
    name: 'The Valley of the Shadow of Death',
    act: 2,
    kind: 'hill',
    music: 'shadow',
    tileset: 'field',
    mechanic: 'shadow',
    // The valley is the one level that can put him down for good: the ditch, the
    // fire, the quag, and the fiends that shove him toward all three.
    hp: 5,
    // The field atlas has no char left for fire in the ground, so the valley draws
    // four of its own: 'L' the pool -- three frames stepped by the cell's row like
    // the river's, so the fire moves -- 'C' the crust that cools at its edge, 'S'
    // the bank burnt through to char above it, and 'P' the rut in the dark, which is
    // the road with the light taken out of it.
    //
    // Nothing green stands in this valley. The hill dresses its banks out of grass,
    // clump, sapling, wildflower and bush, and every one of those chars is shadowed
    // here with what the burning left of it: the ground as char or the ash that
    // falls between it, the clump and the wildflower as dead weed, the sapling as a
    // bare snag, the bush as a thorn, and the mire's reeds and sedge as their own
    // grey stands. The snag and the thorn stay solid, because a dead tree and a
    // thorn are still things a man goes round; the weed is walked through. Two of
    // these had never been shadowed at all -- 'g' and 'i' were coming up as the
    // signpost cells, so every bank in the valley carried a post with arms on it.
    legend: {
      'L': { t: [3, 0], frames: [[4, 0], [5, 0]], kind: 0 },
      'C': { t: [6, 0], kind: 0 },
      'S': { t: [7, 0], kind: 0 },
      'P': { t: [2, 1], kind: 0 },
      '.': { t: [3, 1], kind: 0 },
      ',': { v: [[3, 1], [4, 1]], kind: 0 },
      '*': { t: [5, 1], kind: 0 },
      'g': { t: [6, 1], solid: true },
      'i': { t: [5, 1], kind: 0 },
      'p': { t: [7, 1], solid: true },
      'V': { t: [2, 3], kind: 1 },
      'Y': { t: [3, 3], kind: 1 },
      // The wall the hill fences its lane with and the log it drops on its banks
      // are the same stone and the same wood here; only the ground under them is
      // not a field, so the two cells that draw grass inside their own tile -- the
      // log's pokes and the wall's skirt -- are the valley's burnt versions.
      'b': { t: [6, 3], solid: true },
      'j': { t: [5, 3], solid: true }
    },
    screens: [
      { kind: 'hill', seed: 151 },
      { kind: 'hill', seed: 152 },
      { kind: 'hill', seed: 153 }
    ],
    camY: -8,
    patches: [
      // The ditch on the right hand, cut into the bank so the road loses its
      // shoulder, and the quag on the left where the footing has no bottom. The
      // player walks the road row; the ditch is over his shoulder and the quag
      // under his hand.
      { x: 6, y: 9, rows: [rock(13)] },
      { x: 6, y: 12, rows: ['VVVVVVVYYYYY'] },
      { x: 22, y: 9, rows: [rock(18)] },
      { x: 22, y: 12, rows: ['YZVZYVZZVY'] },
      { x: 63, y: 9, rows: [rock(8)] },
      { x: 58, y: 12, rows: ['VYVZYVZVYV'] },
      { x: 74, y: 9, rows: [rock(9)] },
      { x: 74, y: 12, rows: ['YVZYV'] },

      // The mouth of hell. Bunyan puts it "about the midst of this valley" and
      // "hard by the wayside", and says his pilgrim went on "a great while" with
      // the flames still reaching towards him: so it is not a hole in the bank but
      // the bank itself broken open for a screen and a half -- burnt ground above,
      // three rows of fire, its cooled crust at either end where a man can stand
      // and look in, and the road running along its edge the whole way.
      { x: 34, y: 6, rows: [run('S', 29)] },
      { x: 34, y: 7, rows: [run('L', 29)] },
      { x: 34, y: 8, rows: [run('L', 29)] },
      { x: 34, y: 9, rows: ['CC' + run('L', 25) + 'CC'] },
      // The valley bed under the fire, so the quag is on the other hand of the rut
      // for the whole of it.
      { x: 33, y: 12, rows: ['VYVZYVZYVYVZYVZYVYVZYVZYVYVZYVZYV'] },
      // The way along the fire is the rut in the dark: the road with the light
      // taken out of it, laid from before the pit to after it, so the way through
      // is there to be found and not simply followed.
      { x: 32, y: 10, rows: [run('P', 33)] },
      // ...and at the mouth itself the quag climbs to the rut, so for eleven tiles
      // the footing is one tile wide, with the fire above it and no bottom below.
      { x: 32, y: 11, rows: [run('P', 12) + run('V', 11) + run('P', 10)] }
    ],
    start: { x: 5 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
    entry: 'act2.shadow.arrive',
    // The morning opens on the wilderness, not on the town: the way out of the
    // shadow of death is the bones and the wide road, and Vanity is three screens
    // further on than it used to be.
    exitTo: 'act3.approach',
    // A cast-down on this road goes back to the last station he got through, not
    // to the rim. Three screens of dark walked again would be the punishment, and
    // the valley is a place he has to get through.
    checkpoints: [
      { flag: 'shadowDitch', x: 20 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
      { flag: 'shadowPit', x: 50 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
      { flag: 'shadowFiends', x: 60 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
      { flag: 'shadowVoice', x: 78 * PG.TILE + 8, y: 10 * PG.TILE + 14 }
    ],
    // The road is a rut with the ditch on the one hand and the quag on the other,
    // and the fire at the midst of it. A fall costs a pip and puts him back on the
    // rut; the fire is not a fall, it is the mouth of hell, and it costs two.
    falls: [
      // "So far as this valley reached, there was on the right hand a very deep
      // ditch." The rock lip is solid, so this band is what a shove finds.
      { x: 6 * PG.TILE, w: 27 * PG.TILE, y0: 8 * PG.TILE, y1: 10 * PG.TILE - 4,
        scene: 'act2.shadow.ditchfall', kind: 'ditch' },
      { x: 63 * PG.TILE, w: 21 * PG.TILE, y0: 8 * PG.TILE, y1: 10 * PG.TILE - 4,
        scene: 'act2.shadow.ditchfall', kind: 'ditch' },
      // "So far as this valley reached" is the quag too: one band down the whole
      // length of the bed, beginning where the mire is drawn and not above it.
      { x: 6 * PG.TILE, w: 78 * PG.TILE, y0: 12 * PG.TILE + 4, y1: 13 * PG.TILE,
        scene: 'act2.shadow.quagfall', kind: 'quag' },
      // The fire is drawn down to the road's shoulder, so its band ends at the
      // bottom of its lowest row: a step up out of the rut is a step into it.
      { x: 36 * PG.TILE, w: 25 * PG.TILE, y0: 7 * PG.TILE, y1: 9 * PG.TILE + 15,
        scene: 'act2.shadow.lavafall', kind: 'lava', dmg: 2 },
      // At the mouth the quag is up against the rut itself, and the rut is one
      // tile wide with the fire above it.
      { x: 44 * PG.TILE, w: 11 * PG.TILE, y0: 11 * PG.TILE + 4, y1: 13 * PG.TILE,
        scene: 'act2.shadow.quagfall', kind: 'quag' }
    ],
    // The road says what it is while it is walked. This was a look-glint on the
    // pit's cooled crust, which is the one place in the valley a man would look at
    // the fire and not at the ditch and the quag behind him; but the sentence is
    // the valley's whole geometry and not a thing to be examined, so it belongs to
    // the stretch of rut between the two of them, said and not tapped. It waits for
    // the ditch to have been spoken, so the box that names the ditch and the quag
    // has closed before the road says it again in fewer words.
    say: [
      { x: 22 * PG.TILE, once: 'shadowSaidWay', if: ['shadowDitch'],
        text: 'The ditch is on the right hand and the quag on the left, and between them the path is one foot wide. In the dark it was not possible to see either.' }
    ],
    triggers: [
      { x: 14 * PG.TILE, w: 3 * PG.TILE, scene: 'act2.shadow.ditch', once: 'shadowDitch' },
      { x: 41 * PG.TILE, w: 6 * PG.TILE, scene: 'act2.shadow.pit', once: 'shadowPit' },
      { x: 52 * PG.TILE, w: 6 * PG.TILE, scene: 'act2.shadow.fiends', once: 'shadowFiends' },
      { x: 70 * PG.TILE, w: 6 * PG.TILE, scene: 'act2.shadow.voice', once: 'shadowVoice' },
      // The morning waits beyond every strip a fiend walks: the satyr's runs to
      // 72 tiles and the imp in the reeds to 74, and each is drawn wider than his
      // cell is placed, so 78 is the first road on which the light can come up and
      // find him alone in it. It is also where the checkpoint for the voice stands,
      // so a cast-down after the psalm wakes into the dawn instead of missing it.
      { x: 78 * PG.TILE, w: 4 * PG.TILE, scene: 'act2.shadow.morning', once: 'shadowMorning' }
    ],
    // The three kinds of thing the men coming back out of the valley named: a
    // hobgoblin on the bank, a satyr in the reeds, and a dragon of the pit by the
    // mouth of it. Each is drawn from its own strip -- a 32-px crawler, a 32x40
    // faun and a 48-px wyrm -- because a valley of men in borrowed cells was the
    // one place in the book where the thing named and the thing shown parted.
    // They walk their own stretch of the dark and shove him toward whichever edge
    // he is nearest, and a shove that finds the ditch costs a pip.
    cast: [
      // The two men on the border, who have been as far as they durst: road-worn
      // travellers, one with his satchel still shut and one already turned to run.
      // They stand in the road for the meeting and then make haste back west.
      { id: 'returner_1', sprite: 'returner_1', x: 8 * PG.TILE + 8, y: 10 * PG.TILE + 14,
        block: false, radius: 0, dir: 'left', not: ['menFled'] },
      { id: 'returner_2', sprite: 'returner_2', x: 10 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        block: false, radius: 0, dir: 'left', not: ['menFled'] },
      { id: 'hobgoblin', sprite: 'hobgoblin', cellW: 32, cellH: 32,
        x: 29 * PG.TILE, y: 11 * PG.TILE,
        block: false, radius: 0, speed: 24,
        wander: { x0: 23 * PG.TILE, x1: 33 * PG.TILE, y0: 10 * PG.TILE, y1: 11 * PG.TILE + 8 },
        touch: { dmg: 1, push: 30, r: 20, windup: 0.42 },
        bark: [{ say: 'There is a man here, alone, and the dark is ours.' }] },
      { id: 'satyr', sprite: 'satyr', cellW: 32, cellH: 40,
        x: 66 * PG.TILE, y: 10 * PG.TILE + 6,
        block: false, radius: 0, speed: 30,
        wander: { x0: 63 * PG.TILE, x1: 72 * PG.TILE, y0: 10 * PG.TILE, y1: 11 * PG.TILE },
        touch: { dmg: 1, push: 32, r: 20, windup: 0.55 },
        bark: [{ say: 'Turn back. The pit is before thee and the ditch is behind.' }] },
      // The dragon of the pit does not walk the road. It wades in the fire, and its
      // reach is long enough to cross the rut.
      { id: 'pitdragon', sprite: 'pit_dragon', cellW: 48, cellH: 48, dir: 'right',
        x: 44 * PG.TILE, y: 9 * PG.TILE + 10,
        block: false, radius: 0, speed: 22,
        wander: { x0: 38 * PG.TILE, x1: 50 * PG.TILE, y0: 8 * PG.TILE, y1: 9 * PG.TILE + 10 },
        touch: { dmg: 1, push: 26, r: 22, windup: 0.62 } },
      // Imps crowd the mouth of hell the way flies crowd a wound: two in the fire
      // itself, one on the charred bank above it, two on the crust at either end and
      // one in the reeds beyond. The men coming out of the valley counted only
      // "hobgoblins, satyrs, and dragons"; these are the "continual howling" they did
      // not count, and every one of them has a word for him.
      { id: 'imp_1', sprite: 'imp', cellW: 24, cellH: 24, dir: 'left',
        x: 34 * PG.TILE + 6, y: 9 * PG.TILE + 12,
        block: false, radius: 0, speed: 20,
        wander: { x0: 33 * PG.TILE, x1: 38 * PG.TILE, y0: 9 * PG.TILE, y1: 9 * PG.TILE + 12 },
        touch: { dmg: 1, push: 24, r: 16, windup: 0.34 },
        bark: [{ say: 'This way, dreamer. Put thy foot here, upon the dark.' }] },
      { id: 'imp_2', sprite: 'imp', cellW: 24, cellH: 24, dir: 'right',
        x: 41 * PG.TILE + 4, y: 8 * PG.TILE + 12,
        block: false, radius: 0, anim: 3,
        bark: [{ say: 'Warm thyself. There is a place kept for thee at the bottom of it.' }] },
      { id: 'imp_3', sprite: 'imp', cellW: 24, cellH: 24, dir: 'left',
        x: 48 * PG.TILE + 4, y: 9 * PG.TILE + 14,
        block: false, radius: 0, anim: 4,
        bark: [{ say: 'We saw thee lay thy burden down at the cross. It is a long way back.' }] },
      { id: 'imp_4', sprite: 'imp', cellW: 24, cellH: 24, dir: 'right',
        x: 54 * PG.TILE + 8, y: 6 * PG.TILE + 12,
        block: false, radius: 0, anim: 5,
        bark: [{ say: 'Thou art alone in the valley, and the valley hath many mouths.' }] },
      { id: 'imp_5', sprite: 'imp', cellW: 24, cellH: 24, dir: 'left',
        x: 59 * PG.TILE + 6, y: 9 * PG.TILE + 12,
        block: false, radius: 0, anim: 3,
        bark: [{ say: 'The path is one foot wide, and thou hast two feet.' }] },
      { id: 'imp_6', sprite: 'imp', cellW: 24, cellH: 24, dir: 'left',
        x: 70 * PG.TILE + 6, y: 11 * PG.TILE + 12,
        block: false, radius: 0, speed: 22,
        wander: { x0: 66 * PG.TILE, x1: 74 * PG.TILE, y0: 10 * PG.TILE, y1: 11 * PG.TILE + 12 },
        touch: { dmg: 1, push: 22, r: 16, windup: 0.3 },
        bark: [{ say: 'Dost thou know thy own voice yet, dreamer?' }] },
      // The fire itself, four tongues of it along the bank: the only warm light in
      // the valley, each on its own clock so the wall of flame breathes instead of
      // pulsing in step. Two of them carry their light; the whole valley ablaze with
      // haloes would be day, and the dark is the level.
      { id: 'pitfire', sprite: 'pit_fire', cellW: 48, cellH: 40,
        x: 40 * PG.TILE, y: 9 * PG.TILE + 12,
        block: false, radius: 0, anim: 4, noShadow: true,
        light: { r: 58, glow: 0.26, tint: '250,150,70' } },
      { id: 'pitfire_2', sprite: 'pit_fire', cellW: 48, cellH: 40,
        x: 47 * PG.TILE, y: 9 * PG.TILE + 14,
        block: false, radius: 0, anim: 5, noShadow: true },
      { id: 'pitfire_3', sprite: 'pit_fire', cellW: 48, cellH: 40,
        x: 54 * PG.TILE, y: 9 * PG.TILE + 12,
        block: false, radius: 0, anim: 3, noShadow: true,
        light: { r: 62, glow: 0.24, tint: '250,150,70' } },
      { id: 'pitfire_4', sprite: 'pit_fire', cellW: 48, cellH: 40,
        x: 60 * PG.TILE, y: 8 * PG.TILE + 8,
        block: false, radius: 0, anim: 6, noShadow: true },
      // The quag breathes where the footing has no bottom: a patch of pale
      // bubbles on the black water, stepping its three frames on its own clock.
      { id: 'quag_a', sprite: 'quag_bubbles', cellW: 12, cellH: 8,
        x: 10 * PG.TILE + 8, y: 12 * PG.TILE + 10,
        block: false, radius: 0, anim: 3, noShadow: true },
      { id: 'quag_b', sprite: 'quag_bubbles', cellW: 12, cellH: 8,
        x: 27 * PG.TILE + 8, y: 12 * PG.TILE + 14,
        block: false, radius: 0, anim: 4, noShadow: true },
      { id: 'quag_c', sprite: 'quag_bubbles', cellW: 12, cellH: 8,
        x: 43 * PG.TILE + 8, y: 12 * PG.TILE + 8,
        block: false, radius: 0, anim: 3, noShadow: true },
      { id: 'quag_d', sprite: 'quag_bubbles', cellW: 12, cellH: 8,
        x: 62 * PG.TILE + 8, y: 12 * PG.TILE + 14,
        block: false, radius: 0, anim: 5, noShadow: true },
      { id: 'quag_e', sprite: 'quag_bubbles', cellW: 12, cellH: 8,
        x: 76 * PG.TILE + 8, y: 12 * PG.TILE + 8,
        block: false, radius: 0, anim: 4, noShadow: true }
    ]
  });
})(window.PG);
