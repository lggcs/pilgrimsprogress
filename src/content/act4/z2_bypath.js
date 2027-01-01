(function (PG) {
  'use strict';

  // By-path Meadow. The road from the river runs rough, and a stile on the left
  // opens into grass that lies along by the wayside. Everything in this zone is
  // downhill from the moment he climbs it.
  PG.content.entry('a4.bypath',
    'But how if this path should lead us out of the way?', [1920, 470], 4);
  PG.content.entry('a4.castle',
    'Then said the Giant, You have this night trespassed on me, by trampling in and lying on my grounds, and therefore you must go along with me.', [2000, 480], 4);

  PG.content.scene('act4.bypath.stile', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'tookStile', then: 'again' } },
        { text: 'Now, I beheld in my dream, that they had not journeyed far, but the river and the way for a time parted; at which they were not a little sorry; yet they durst not go out of the way.', who: 'narrator' },
        { text: 'Now the way from the river was rough, and their feet tender, by reason of their travels; so the souls of the pilgrims were much discouraged because of the way. [Num. 21:4] Wherefore, still as they went on, they wished for better way.', who: 'narrator' },
        { goto: 'meadow' }
      ],
      meadow: [
        { text: 'Now, a little before them, there was on the left hand of the road a meadow, and a stile to go over into it; and that meadow is called By-path Meadow. Then said Christian to his fellow,', who: 'narrator' },
        { text: 'If this meadow lieth along by our wayside, let us go over into it.', who: 'christian' },
        { text: 'Then he went to the stile to see, and behold, a path lay along by the way, on the other side of the fence.', who: 'narrator' },
        { text: 'It is according to my wish, said Christian. Here is the easiest going; come, good Hopeful, and let us go over.', who: 'narrator' },
        { text: 'But how if this path should lead us out of the way?', who: 'hopeful' },
        { choice: {
          prompt: 'The stile is two steps high, and beyond it the grass runs level and green beside the road.',
          options: [
            { intent: 'ask', say: 'What is it you fear in this field?', goto: 'caution' },
            { intent: 'yield', say: 'Look, doth it not go along by the wayside? Come over.', goto: 'over' }
          ]
        } }
      ],
      caution: [
        { text: 'I was afraid on it at the very first, and therefore gave you that gentle caution. I would have spoken plainer, but that you are older than I.', who: 'hopeful' },
        { text: 'That is not like, said the other. Look, doth it not go along by the wayside?', who: 'narrator' },
        { goto: 'over' }
      ],
      over: [
        { text: 'So Hopeful, being persuaded by his fellow, went after him over the stile. When they were gone over, and were got into the path, they found it very easy for their feet; and withal, they, looking before them, espied a man walking as they did, (and his name was Vain-confidence); so they called after him, and asked him whither that way led.', who: 'narrator' },
        { text: 'To the Celestial Gate.', who: 'vain' },
        { text: 'Look, did not I tell you so? By this you may see we are right.', who: 'christian' },
        { text: 'So they followed, and he went before them. But, behold, the night came on, and it grew very dark; so that they that were behind lost the sight of him that went before.', who: 'narrator' },
        { set: 'tookStile' },
        { journal: 'a4.bypath' },
        { end: true }
      ],
      again: [
        { text: 'The path runs on through the meadow, level as a floor, and the stile is behind them now.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act4.bypath.fall', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'vainFell', then: 'after' } },
        { text: 'He, therefore, that went before, (Vain-confidence by name), not seeing the way before him, fell into a deep pit [Isa. 9:16], which was on purpose there made, by the Prince of those grounds, to catch vain-glorious fools withal, and was dashed in pieces with his fall.', who: 'narrator' },
        { goto: 'calling' }
      ],
      calling: [
        { text: 'Now Christian and his fellow heard him fall. So they called to know the matter, but there was none to answer, only they heard a groaning. Then said Hopeful, Where are we now?', who: 'narrator' },
        { text: 'Then was his fellow silent, as mistrusting that he had led him out of the way; and now it began to rain, and thunder, and lighten in a very dreadful manner; and the water rose amain.', who: 'narrator' },
        { text: 'Then Hopeful groaned in himself, saying,', who: 'narrator' },
        { text: 'Oh, that I had kept on my way!', who: 'hopeful' },
        { goto: 'sorry' }
      ],
      sorry: [
        { text: 'Who could have thought that this path should have led us out of the way?', who: 'christian' },
        { text: 'I was afraid on it at the very first, and therefore gave you that gentle caution. I would have spoken plainer, but that you are older than I.', who: 'hopeful' },
        { text: 'Good brother, be not offended; I am sorry I have brought thee out of the way, and that I have put thee into such imminent danger; pray, my brother, forgive me; I did not do it of an evil intent.', who: 'christian' },
        { text: 'Be comforted, my brother, for I forgive thee; and believe, too, that this shall be for our good.', who: 'hopeful' },
        { text: 'I am glad I have with me a merciful brother; but we must not stand thus: let us try to go back again.', who: 'christian' },
        { text: 'But, good brother, let me go before.', who: 'hopeful' },
        { text: 'No, if you please, let me go first, that if there be any danger, I may be first therein, because by my means we are both gone out of the way.', who: 'christian' },
        { set: 'vainFell' },
        { journal: 'a4.bypath' },
        { end: true }
      ],
      after: [
        { text: 'The pit is still open in the grass behind them, black to the bottom, and no one answers from it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act4.bypath.night', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'bypathNight', then: 'after' } },
        { text: 'No, said Hopeful, you shall not go first; for your mind being troubled may lead you out of the way again.', who: 'hopeful' },
        { text: 'Then, for their encouragement, they heard the voice of one saying, "Set thine heart toward the highway, even the way which thou wentest; turn again." [Jer. 31:21]', who: 'narrator' },
        { text: 'But by this time the waters were greatly risen, by reason of which the way of going back was very dangerous. (Then I thought that it is easier going out of the way, when we are in, than going in when we are out.)', who: 'narrator' },
        { text: 'Yet they adventured to go back, but it was so dark, and the flood was so high, that in their going back they had like to have been drowned nine or ten times.', who: 'narrator' },
        { text: 'Neither could they, with all the skill they had, get again to the stile that night. Wherefore, at last, lighting under a little shelter, they sat down there until the daybreak; but, being weary, they fell asleep.', who: 'narrator' },
        { set: 'bypathNight' },
        { journal: 'a4.bypath' },
        { end: true }
      ],
      after: [
        { text: 'The water stands over the meadow to the height of a man\'s knee, and it is running away to the right, toward the grounds of the castle.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act4.bypath.caught', {
    mode: 'stage',
    entry: 'start',
    onEnter: [{ music: 'none' }],
    beats: {
      start: [
        { if: { flag: 'caught', then: 'after' } },
        { plate: 'castle_meadow_caught' },
        { text: 'Now there was, not far from the place where they lay, a castle called Doubting Castle, the owner whereof was Giant Despair; and it was in his grounds they now were sleeping: wherefore he, getting up in the morning early, and walking up and down in his fields, caught Christian and Hopeful asleep in his grounds.', who: 'narrator' },
        { text: 'Then, with a grim and surly voice, he bid them awake; and asked them whence they were, and what they did in his grounds. They told him they were pilgrims, and that they had lost their way.', who: 'narrator' },
        { text: 'You have this night trespassed on me, by trampling in and lying on my grounds, and therefore you must go along with me.', who: 'despair' },
        { text: 'So they were forced to go, because he was stronger than they. They also had but little to say, for they knew themselves in a fault.', who: 'narrator' },
        { plate: 'castle_dungeon_door' },
        { text: 'The Giant, therefore, drove them before him, and put them into his castle, into a very dark dungeon, nasty and stinking to the spirits of these two men. [Ps. 88:18]', who: 'narrator' },
        { plate: 'castle_cell' },
        { text: 'Here, then, they lay from Wednesday morning till Saturday night, without one bit of bread, or drop of drink, or light, or any to ask how they did; they were, therefore, here in evil case, and were far from friends and acquaintance. Now in this place Christian had double sorrow, because it was through his unadvised counsel that they were brought into this distress.', who: 'narrator' },
        { set: 'caught' },
        { journal: 'a4.castle' },
        { end: true }
      ],
      after: [
        { plate: 'castle_meadow_caught' },
        { text: 'The giant stands in his own fields with his hands behind him, and the castle gate is open.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.stile', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A stile of two steps over a hedge of thorn, with the print of their boots still in the grass beyond it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.pit', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A deep pit, made on purpose there by the Prince of those grounds to catch vain-glorious fools withal. There is nothing at the bottom of it but a groaning.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act4.bypath', {
    name: 'By-path Meadow',
    act: 4,
    kind: 'plain',
    music: 'bypath',
    tileset: 'field',
    // The pit's twelve cells: a 6x2 ragged hole authored as one mouth over the
    // field atlas's last rows (ids 121-132), not the animated water tile.
    legend: {
      'A': { t: [0, 15], solid: true }, 'B': { t: [1, 15], solid: true },
      'C': { t: [2, 15], solid: true }, 'D': { t: [3, 15], solid: true },
      'E': { t: [4, 15], solid: true }, 'F': { t: [5, 15], solid: true },
      'G': { t: [6, 15], solid: true }, 'H': { t: [7, 15], solid: true },
      'I': { t: [0, 16], solid: true }, 'J': { t: [1, 16], solid: true },
      'K': { t: [2, 16], solid: true }, 'L': { t: [3, 16], solid: true }
    },
    screens: [
      { kind: 'plain', seed: 264 },
      { kind: 'plain', seed: 265 },
      { kind: 'plain', seed: 266 }
    ],
    camY: -4,
    patches: [
      // The hedge between the meadow and the road, with the stile in it behind
      // them; the player walks the meadow path on row seven, the king's highway
      // in sight over his left shoulder and out of reach.
      { x: 0, y: 8, rows: ['sssss##sssssssssssssssssssssssss'] },
      { x: 30, y: 8, rows: ['ssssssssssssssssssssssssssssss'] },
      // The path in the meadow, worn to the road's own earth, running level with
      // the highway and leading straight at the pit.
      { x: 8, y: 7, rows: ['::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::'] },
      { x: 70, y: 7, rows: [':::::'] },
      // The pit: a black mouth two tiles deep in the grass, authored as one
      // 6x2 ragged lip, ringed with boulders where the ground broke away. The
      // path runs into it and the way round it is the grass on either hand.
      { x: 45, y: 6, rows: ['ABCDEF'] },
      { x: 45, y: 7, rows: ['GHIJKL'] },
      { x: 44, y: 5, rows: ['o..o'] },
      { x: 44, y: 8, rows: ['o..o'] },
      { x: 51, y: 6, rows: ['o'] },
      { x: 51, y: 7, rows: ['o'] },
      // The flood: by the time they turn back the water stands over the meadow in
      // a sheet, with the drowned grass showing through it.
      { x: 62, y: 3, rows: ['~~~~~~~~~~~~'] },
      { x: 62, y: 4, rows: [';~;~;~;~;~;~'] },
      { x: 62, y: 5, rows: ['~;~;~;~;~;~;'] },
      { x: 62, y: 6, rows: [';~;~;~;~;~;~'] }
    ],
    start: { x: 4 * PG.TILE + 8, y: 7 * PG.TILE + 12 },
    entry: 'act4.bypath.stile',
    // Walked out of the meadow and driven through the castle gate; the dungeon is
    // the next zone.
    exitTo: 'act4.castle',
    triggers: [
      { x: 42 * PG.TILE, w: 6 * PG.TILE, scene: 'act4.bypath.fall', once: 'vainFell' },
      { x: 60 * PG.TILE, w: 6 * PG.TILE, scene: 'act4.bypath.night', once: 'bypathNight' }
    ],
    // Despair is already at his gate, but he does not speak from it: when the
    // dreamer comes into the grounds the giant walks out to meet him, and the
    // capture opens only when he has reached him. Until then the road is quiet.
    greeting: {
      id: 'despair', sprite: 'despair', cellW: 48, cellH: 64,
      gate: 78, to: 44, speed: 34, block: false, leave: 'stay',
      scene: 'act4.bypath.caught', flag: 'caught'
    },
    props: [
      { id: 'stile', x: 5 * PG.TILE, y: 8 * PG.TILE, look: true,
        scene: 'look.stile', stand: { x: 5 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      { id: 'pit', x: 45 * PG.TILE, y: 6 * PG.TILE, look: true,
        scene: 'look.pit', stand: { x: 45 * PG.TILE + 8, y: 5 * PG.TILE + 12 } }
    ],
    cast: [
      // He came over the stile with him: the bypath's own words have Christian say
      // "come, good Hopeful" and Hopeful answer him, and a companion spoken to who
      // is not on the map is a voice out of the air.
      { id: 'hopeful', sprite: 'hopeful', x: 4 * PG.TILE - 18, y: 7 * PG.TILE + 12,
        if: ['hopefulJoined'],
        follow: { gap: 26 }, speed: 62, block: false },
      { id: 'vain', sprite: 'vain', x: 24 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        not: ['vainFell'],
        patrol: [[24 * PG.TILE + 8, 7 * PG.TILE + 12], [40 * PG.TILE + 8, 7 * PG.TILE + 12]],
        speed: 26,
        scene: 'act4.bypath.stile',
        bark: [{ say: 'To the Celestial Gate. It is this way; keep to the path.' }] },
      { id: 'castle', sprite: 'doubting_castle', cellW: 160, cellH: 80,
        x: 85 * PG.TILE, y: 7 * PG.TILE, block: false, noShadow: true },
      { id: 'despair', sprite: 'despair', cellW: 48, x: 85 * PG.TILE, y: 7 * PG.TILE + 12,
        not: ['castleEscaped'],
        scene: 'act4.bypath.caught',
        bark: [{ say: 'These are my grounds. You lie in them like cattle.' }] }
    ]
  });
})(window.PG);
