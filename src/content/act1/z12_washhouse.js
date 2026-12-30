(function (PG) {
  'use strict';

  // The washhouse is the town's offer of a clean man. The washer is a good
  // neighbour and a hard worker, and she does not lie: the shirt will come
  // clean. What she will not do is clean it for him. She sets his own hand on
  // the handle, which is the whole of Legality's counsel in the village of
  // Morality -- away with the burden by doing what is right, and Civility his
  // son "can do it" -- and the seam of the shirt is what the doing costs him.
  PG.content.entry('a1.washhouse',
    'The washerwoman would not wring my shirt for me. She put my own hand on the handle of her mangle and said a man is washed by what he does for himself.',
    [5345], 1);

  PG.content.scene('act1.washhouse.arrive', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawWashhouse', then: 'again' } },
        { goto: 'first' }
      ],
      first: [
        { text: 'The washhouse is the hottest room in the town. Steam stands in it like a second wall, and the copper mutters on its stones.', who: 'narrator' },
        { text: 'So you came in. Most men run past a washhouse holding their breath.', who: 'washer' },
        { text: 'You are going out of this town in a shirt with the road in it, and the road is not going to be the last thing said of you.', who: 'washer' },
        { text: 'She has his shirt over her arm before he has answered. There is a tub of hot water behind her and a mangle standing by the wall.', who: 'narrator' },
        { text: 'The woman at the door asked who would wash it. You can answer her here. But I will not do it for you. I am not your servant, and dirt is not washed out by wishing.', who: 'washer' },
        { text: 'She puts his own hand on the handle. Nothing in the room is angry. Everything in the room is reasonable.', who: 'narrator' },
        { goto: 'offer' }
      ],
      offer: [
        { choice: {
          prompt: 'The handle is under his hand. The rollers wait.',
          options: [
            { intent: 'answer', say: 'Turn the handle.', goto: 'turn' },
            { intent: 'ask', say: 'Whose shirt was that on the peg?', goto: 'ask' },
            { intent: 'refuse', say: 'Take your hand off it.', goto: 'rags' }
          ]
        } }
      ],
      ask: [
        { text: 'Mine, and my husband\u2019s, and the two next door. They have a book in the house now and no time for a tub.', who: 'washer' },
        { text: 'She said it plainly and went on with the washing, which was worse than any argument in the street.', who: 'narrator' },
        { text: 'Well? The handle is where I left it.', who: 'washer' },
        { goto: 'offer' }
      ],
      turn: [
        { text: 'She folded the shirt over the top roller and stood back with her arms folded, the way a woman stands at a christening.', who: 'narrator' },
        { text: 'When it is wrung, stop. Turn it past that and you will have a clean shirt with the seam out of it.', who: 'washer' },
        { text: 'Tap the mangle and turn the handle. Let the handle stand when the drips stop.', who: 'narrator' },
        { set: 'sawWashhouse' },
        { end: true }
      ],
      rags: [
        { text: 'Then it stays dirty. Take your hand off it.', who: 'christian' },
        { text: 'She took the shirt back and hung it on the peg without another word, and the door let the street in.', who: 'narrator' },
        { text: 'Go out as you came in, then, and let the street see what the road does to a man who will not be washed.', who: 'washer' },
        { set: 'sawWashhouse' },
        { set: 'refusedWash' },
        { end: true }
      ],
      again: [
        { if: { flag: 'washedShirt', then: 'againClean' } },
        { if: { flag: 'tornShirt', then: 'againTorn' } },
        { text: 'The tub is empty and the copper is banked down. Tomorrow\u2019s linen is already in the basket.', who: 'narrator' },
        { text: 'If you have come back for the shirt, it is where you left it. I still will not wring it for you.', who: 'washer' },
        { end: true }
      ],
      againClean: [
        { text: 'The shirt is folded on the shelf with the rest of the town\u2019s clean linen, and the mangle stands idle by the wall.', who: 'narrator' },
        { text: 'You did a good job of it. Nobody in this town will say otherwise.', who: 'washer' },
        { end: true }
      ],
      againTorn: [
        { text: 'The torn shirt is in the rag basket by the copper, and she has not spoken of it since.', who: 'narrator' },
        { text: 'A shirt is a thing you turn carefully. That is all I have to say about it.', who: 'washer' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.washhouse.washed', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The last of the water ran out of it, the drips stopped, and he let the handle stand.', who: 'narrator' },
        { text: 'She shook it out and held it up against the light and found nothing to fault in it.', who: 'narrator' },
        { text: 'There. A clean shirt, and your own hands did it. The street will see a decent man come out of my door.', who: 'washer' },
        { text: 'And a decent man has no business on that road. You have washed yourself into a reason to stay.', who: 'washer' },
        { text: 'He put it on. It was warm and it smelled of soap, and it did not smell of the road at all.', who: 'narrator' },
        { journal: 'a1.washhouse' },
        { set: 'sawWashhouse' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.washhouse.torn', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'He turned it once past the stopping place, and the seam went with a sound like a thread snapping in his ear.', who: 'narrator' },
        { text: 'The shirt came out of the rollers in two pieces, and one of them was still a sleeve.', who: 'narrator' },
        { text: 'I told you where to stop. You will go on now with your own shirt torn, and the town will say the road did it.', who: 'washer' },
        { text: 'She did not offer another, and there was not another in the house.', who: 'narrator' },
        { journal: 'a1.washhouse' },
        { set: 'sawWashhouse' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.linen', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'washedShirt', then: 'clean' } },
        { if: { flag: 'tornShirt', then: 'torn' } },
        { goto: 'plain' }
      ],
      plain: [
        { text: 'A shirt hangs on a peg with the marks still in it where the water was wrung out by hand.', who: 'narrator' },
        { text: 'It has been on that peg since he came into the room. Nobody has offered to take his.', who: 'narrator' },
        { end: true }
      ],
      clean: [
        { text: 'His own shirt is folded on the shelf, white and warm from the mangle.', who: 'narrator' },
        { text: 'It is the cleanest thing he has owned since he put the load on his back.', who: 'narrator' },
        { end: true }
      ],
      torn: [
        { text: 'The shirt he came in with is in the rag basket by the copper, in two pieces.', who: 'narrator' },
        { text: 'She has not offered him another. There is no other to offer.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The washhouse: the scalding room where the town keeps its linen, and the
  // drying end behind it where the pegs are. Two 13-wide rooms, like every other
  // house in the game.
  //
  //   W ceiling  f plaster  + wainscot  > boards  r wet floor  R window
  //   N n door  p shelf  g peg and linen  o barrel  c coffer  t copper  i pail
  //   u stool  M mangle
  const WASH = [
    'WWWWWWWWWWWWW',
    'fffNfffRfffff',
    '+++n+++++++++',
    '>>>>>>>>>>>>>',
    '>>tM>>>>>>>>g',
    '>>>>>>>o>>>>>',
    '>>>>i>>>>c>>>',
    '>>>>>>>>>>>>>',
    '>>>>>>>>>>>>>'
  ];
  const DRY = [
    'WWWWWRWWWWWWW',
    'ffpppppffffff',
    '+++++++++++++',
    '>>>>>>>>>>>>>',
    '>g>>>>>g>>>>g',
    '>>>>>>>>>>>>>',
    '>>>>>r>>>>>u>',
    '>>>>>>>>>>>>>',
    '>>>>>>>>>>>>>'
  ];

  PG.content.zone('act1.washhouse', {
    name: 'The Washhouse',
    act: 1,
    // Off the street and before the wicket gate: still the load. The armoury past
    // the cross is the one interior that dresses him in the raiment.
    road: 'burden',
    kind: 'interior',
    music: 'washhouse',
    tileset: 'interior',
    zoom: 2,
    exitAt: { x: 3 * PG.TILE, y: 1 * PG.TILE },
    exitTo: 'act1.street',
    exitSpawn: { x: 33 * PG.TILE + 8, y: 7 * PG.TILE + 12 },
    legend: {
      'W': { t: [3, 0], solid: true },
      'f': { v: [[0, 0], [1, 0]], kind: 0, solid: true },
      'R': { t: [2, 0], solid: true },
      '+': { t: [0, 2], solid: true },
      '>': { t: [2, 2], kind: 0 },
      'r': { t: [3, 2], kind: 0 },
      'N': { t: [0, 3], solid: true },
      'n': { t: [1, 3], solid: true },
      'p': { t: [2, 5], solid: true },
      'g': { t: [3, 5], solid: true },
      'c': { t: [0, 5], solid: true },
      'o': { t: [1, 5], solid: true },
      't': { t: [5, 5], solid: true },
      'i': { t: [7, 5], solid: true },
      'u': { t: [7, 4], solid: true },
      // Row 7 of the atlas is the mangle's own cell, added for this room: the
      // whole scene turns on a machine, and a machine has to be drawn. Every
      // cell above row 7 was already spoken for by another zone, which is why
      // the atlas page grew to make room for it.
      'M': { t: [0, 7], solid: true }
    },
    rows: WASH.map(function (line, y) { return line + DRY[y]; }),
    start: { x: 6 * PG.TILE + 8, y: 4 * PG.TILE + 14 },
    entry: 'act1.washhouse.arrive',
    cast: [
      { id: 'washer', sprite: 'street_woman', x: 9 * PG.TILE + 8, y: 5 * PG.TILE + 10,
        scene: 'act1.washhouse.arrive',
        bark: [
          { say: 'A clean shirt and a long road do not go together.', if: ['washedShirt'] },
          { say: 'That tear will be this town\u2019s proof. Mind how you go.', if: ['tornShirt'] },
          { say: 'The water is hot. The water is always hot.', if: ['sawWashhouse'] },
          { say: 'Mind the steam, dreamer. Mind the steam.' }
        ] }
    ],
    props: [
      { id: 'linen', x: 12 * PG.TILE, y: 3 * PG.TILE, look: true,
        stand: { x: 11 * PG.TILE + 8, y: 6 * PG.TILE + 14 } },
      // The mangle is the room's button and its whole argument: the handle is
      // turned by the man who wants to be clean, not by the woman who offered.
      // `hit` is the iron frame and the cloth together, so the handle, the
      // rollers and the hanging shirt all answer a thumb.
      { id: 'mangle', x: 3 * PG.TILE, y: 4 * PG.TILE, use: 'wring',
        hit: { x: 3 * PG.TILE - 8, y: 4 * PG.TILE - 6, w: 44, h: 36 },
        mark: { x: 3 * PG.TILE + 10, y: 4 * PG.TILE + 10 },
        stand: { x: 3 * PG.TILE + 8, y: 6 * PG.TILE + 14 } }
    ]
  });
})(window.PG);
