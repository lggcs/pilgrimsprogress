(function (PG) {
  'use strict';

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
        { text: 'The woman at the door asked who would wash your shirt. You could have answered her here, you know. It was not a riddle.', who: 'washer' },
        { text: 'She takes a shirt out of the tub and wrings it, and the water goes down the drain with a sound like a small door shutting.', who: 'narrator' },
        { journal: 'a1.washhouse' },
        { choice: {
          prompt: 'The copper steams. She waits with the shirt in her hands.',
          options: [
            { intent: 'answer', say: 'Take the shirt and wring it yourself.', goto: 'help' },
            { intent: 'ask', say: 'Whose shirt is that?', goto: 'ask' },
            { intent: 'listen', say: 'Say nothing. Stand in the steam.', goto: 'quiet' }
          ]
        } }
      ],
      help: [
        { text: 'He put his hands in the water and the heat of it went up his arms and stopped his mouth for a moment.', who: 'narrator' },
        { text: 'The woman laughed at that, not unkindly, and showed him how the cloth is turned so it does not tear.', who: 'narrator' },
        { text: 'There. Now you have washed one thing in this town. Go on; the rest will still be dirty when you come back.', who: 'washer' },
        { set: 'sawWashhouse' },
        { end: true }
      ],
      ask: [
        { text: 'Mine. And my husband\u2019s, and the two next door, because they have a book in the house now and no time for a tub.', who: 'washer' },
        { text: 'She said it plainly, and went on with the washing, which was worse than any argument in the street.', who: 'narrator' },
        { set: 'sawWashhouse' },
        { end: true }
      ],
      quiet: [
        { text: 'The copper ticked. She washed, and he watched, and neither of them found anything to say that the steam had not already said.', who: 'narrator' },
        { text: 'Mind the step going out. It is wet.', who: 'washer' },
        { set: 'sawWashhouse' },
        { end: true }
      ],
      again: [
        { text: 'The tub is empty and the copper is banked down. Tomorrow\u2019s linen is already in the basket.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.linen', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A shirt hangs on a peg with the marks still in it where the water was wrung out by hand.', who: 'narrator' },
        { text: 'It is his shirt. She washed it anyway.', who: 'narrator' },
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
  //   u stool
  const WASH = [
    'WWWWWWWWWWWWW',
    'fffffffRfffff',
    '+++++++++++++',
    '>>>>>>>>>>>>>',
    '>>t>>>>>>>>>g',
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
      'u': { t: [7, 4], solid: true }
    },
    rows: WASH.map(function (line, y) { return line + DRY[y]; }),
    start: { x: 6 * PG.TILE + 8, y: 4 * PG.TILE + 14 },
    entry: 'act1.washhouse.arrive',
    cast: [
      { id: 'washer', sprite: 'street_woman', x: 9 * PG.TILE + 8, y: 5 * PG.TILE + 10,
        scene: 'act1.washhouse.arrive',
        bark: [
          { say: 'The water is hot. The water is always hot.', if: ['sawWashhouse'] },
          { say: 'Mind the steam, dreamer. Mind the steam.' }
        ] }
    ],
    props: [
      { id: 'linen', x: 12 * PG.TILE, y: 3 * PG.TILE, look: true,
        stand: { x: 11 * PG.TILE + 8, y: 6 * PG.TILE + 14 } }
    ]
  });
})(window.PG);
