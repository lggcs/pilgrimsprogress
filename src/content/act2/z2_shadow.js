(function (PG) {
  'use strict';

  // A run of rock n tiles wide. Every other patch in the game is a literal
  // string of characters, but a bank thirteen backslashes long is unreadable and
  // one backslash of miscount moves the ditch a tile.
  function rock(n) { return '\\'.repeat(n); }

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
        { goto: 'morning' }
      ],
      morning: [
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

  PG.content.scene('look.shadow', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The ditch is on the right hand and the quag on the left, and between them the path is one foot wide. In the dark it was not possible to see either.', who: 'narrator' },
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
    // quag, and the fiends that shove him toward both.
    hp: 5,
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
      // The mouth of hell stands hard by the wayside at the middle of the valley.
      { x: 42, y: 7, rows: ['wwwwww'] },
      { x: 42, y: 8, rows: ['wwwwww'] },
      { x: 40, y: 9, rows: [rock(8)] },
      { x: 41, y: 12, rows: ['YYYY'] },
      { x: 58, y: 9, rows: [rock(13)] },
      { x: 58, y: 12, rows: ['VYVZYVZVYV'] },
      { x: 74, y: 9, rows: [rock(9)] },
      { x: 74, y: 12, rows: ['YVZYV'] }
    ],
    start: { x: 5 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
    entry: 'act2.shadow.arrive',
    // The morning opens on the town: the way out of the shadow of death is the
    // fair, and Act III is on the other side of it.
    exitTo: 'act3.vanity',
    // A cast-down on this road goes back to the last station he got through, not
    // to the rim. Three screens of dark walked again would be the punishment, and
    // the valley is a place he has to get through.
    checkpoints: [
      { flag: 'shadowDitch', x: 20 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
      { flag: 'shadowPit', x: 50 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
      { flag: 'shadowFiends', x: 60 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
      { flag: 'shadowVoice', x: 78 * PG.TILE + 8, y: 10 * PG.TILE + 14 }
    ],
    // The road is a rut with no shoulder. Step off it into the rock on the right
    // hand or the reeds on the left, and there is no bottom: one pip and back on
    // the road, and the first fall gets the scene it has earned.
    falls: [
      { x: 6 * PG.TILE, w: 13 * PG.TILE, y0: 8 * PG.TILE, y1: 10 * PG.TILE - 4,
        scene: 'act2.shadow.ditchfall', kind: 'ditch' },
      { x: 22 * PG.TILE, w: 18 * PG.TILE, y0: 8 * PG.TILE, y1: 10 * PG.TILE - 4,
        scene: 'act2.shadow.ditchfall', kind: 'ditch' },
      { x: 40 * PG.TILE, w: 8 * PG.TILE, y0: 8 * PG.TILE, y1: 10 * PG.TILE - 4,
        scene: 'act2.shadow.ditchfall', kind: 'ditch' },
      { x: 58 * PG.TILE, w: 13 * PG.TILE, y0: 8 * PG.TILE, y1: 10 * PG.TILE - 4,
        scene: 'act2.shadow.ditchfall', kind: 'ditch' },
      { x: 74 * PG.TILE, w: 9 * PG.TILE, y0: 8 * PG.TILE, y1: 10 * PG.TILE - 4,
        scene: 'act2.shadow.ditchfall', kind: 'ditch' },
      { x: 6 * PG.TILE, w: 13 * PG.TILE, y0: 11 * PG.TILE + 6, y1: 13 * PG.TILE,
        scene: 'act2.shadow.quagfall', kind: 'quag' },
      { x: 22 * PG.TILE, w: 10 * PG.TILE, y0: 11 * PG.TILE + 6, y1: 13 * PG.TILE,
        scene: 'act2.shadow.quagfall', kind: 'quag' },
      { x: 41 * PG.TILE, w: 4 * PG.TILE, y0: 11 * PG.TILE + 6, y1: 13 * PG.TILE,
        scene: 'act2.shadow.quagfall', kind: 'quag' },
      { x: 58 * PG.TILE, w: 11 * PG.TILE, y0: 11 * PG.TILE + 6, y1: 13 * PG.TILE,
        scene: 'act2.shadow.quagfall', kind: 'quag' },
      { x: 74 * PG.TILE, w: 5 * PG.TILE, y0: 11 * PG.TILE + 6, y1: 13 * PG.TILE,
        scene: 'act2.shadow.quagfall', kind: 'quag' }
    ],
    triggers: [
      { x: 14 * PG.TILE, w: 3 * PG.TILE, scene: 'act2.shadow.ditch', once: 'shadowDitch' },
      { x: 41 * PG.TILE, w: 6 * PG.TILE, scene: 'act2.shadow.pit', once: 'shadowPit' },
      { x: 52 * PG.TILE, w: 6 * PG.TILE, scene: 'act2.shadow.fiends', once: 'shadowFiends' },
      { x: 70 * PG.TILE, w: 6 * PG.TILE, scene: 'act2.shadow.voice', once: 'shadowVoice' }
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
        x: 33 * PG.TILE, y: 11 * PG.TILE,
        block: false, radius: 0, speed: 24,
        wander: { x0: 26 * PG.TILE, x1: 40 * PG.TILE, y0: 9 * PG.TILE, y1: 11 * PG.TILE + 8 },
        touch: { dmg: 1, push: 30, r: 20, windup: 0.42 },
        bark: [{ say: 'There is a man here, alone, and the dark is ours.' }] },
      { id: 'satyr', sprite: 'satyr', cellW: 32, cellH: 40,
        x: 55 * PG.TILE, y: 9 * PG.TILE + 6,
        block: false, radius: 0, speed: 30,
        wander: { x0: 48 * PG.TILE, x1: 60 * PG.TILE, y0: 8 * PG.TILE, y1: 10 * PG.TILE },
        touch: { dmg: 1, push: 32, r: 20, windup: 0.55 },
        bark: [{ say: 'Turn back. The pit is before thee and the ditch is behind.' }] },
      { id: 'pitdragon', sprite: 'pit_dragon', cellW: 48, cellH: 48, dir: 'right',
        x: 44 * PG.TILE, y: 8 * PG.TILE + 8,
        block: false, radius: 0, speed: 22,
        wander: { x0: 40 * PG.TILE, x1: 48 * PG.TILE, y0: 7 * PG.TILE, y1: 9 * PG.TILE + 4 },
        touch: { dmg: 1, push: 26, r: 22, windup: 0.62 } },
      // The mouth of hell is a fire in the road's own dark: four frames on its
      // own clock, and the only warm light in the valley. The pit scene flares it
      // when the flames come out at him.
      { id: 'pitfire', sprite: 'pit_fire', cellW: 48, cellH: 40,
        x: 45 * PG.TILE, y: 9 * PG.TILE + 2,
        block: false, radius: 0, anim: 4, noShadow: true,
        light: { r: 58, glow: 0.26, tint: '250,150,70' } },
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
    ],
    props: [
      { id: 'shadow', x: 44 * PG.TILE, y: 9 * PG.TILE, look: true,
        stand: { x: 45 * PG.TILE + 8, y: 10 * PG.TILE + 14 } }
    ]
  });
})(window.PG);
