(function (PG) {
  'use strict';

  PG.content.scene('act1.kitchen.arrive', {
    mode: 'inline',
    entry: 'start',
    onEnter: [{ music: 'burden' }],
    beats: {
      start: [
        { if: { flag: 'tookBread', then: 'again' } },
        { goto: 'first' }
      ],
      first: [
        { text: 'The neighbour\u2019s kitchen is the one room in the town that has not heard the news. Bread is rising under a cloth, and the oven is making the small knocking noise an oven makes.', who: 'narrator' },
        { text: 'Sit down. You are not going anywhere before you have eaten, and I will not have it said that this house sent a man out hungry.', who: 'goodwife' },
        { text: 'The draper\u2019s wife says you told her there is bread enough and to spare. Well. There is bread enough in this kitchen, and you may have some of it.', who: 'goodwife' },
        { choice: {
          prompt: 'The loaf is still warm. She waits with the knife.',
          options: [
            { intent: 'answer', say: 'Take the bread and thank her.', goto: 'take' },
            { intent: 'ask', say: 'Why does she bake for a man who is leaving?', goto: 'ask' },
            { intent: 'refuse', say: 'Say you cannot eat, and go.', goto: 'go' }
          ]
        } }
      ],
      take: [
        { text: 'She cut a heel off the loaf and put it in his hand, and it was too hot to hold and he held it anyway.', who: 'narrator' },
        { text: 'There. Now you have something in your hand that was not in your book.', who: 'goodwife' },
        { give: 'bread' },
        { set: 'tookBread' },
        { journal: 'a1.bread' },
        { end: true }
      ],
      ask: [
        { text: 'Because you will remember it at the top of the hill, and I would rather you remembered my kitchen than the draper\u2019s parlour.', who: 'goodwife' },
        { give: 'bread' },
        { set: 'tookBread' },
        { journal: 'a1.bread' },
        { end: true }
      ],
      go: [
        { text: 'Then go hungry. It will not be the last thing you go without.', who: 'goodwife' },
        { text: 'She turned back to the oven, and the knocking noise went on, and he stood in the doorway a moment longer than he meant to.', who: 'narrator' },
        { set: 'leftKitchen' },
        { end: true }
      ],
      again: [
        { text: 'The cloth is off the bowl and the dough is down. She is flouring the board for the next loaf.', who: 'narrator' },
        { text: 'The bread is in your coat. Eat it before the hill, not on it.', who: 'goodwife' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.kitchen.goodwife', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'tookBread', then: 'fed' } },
        { text: 'You are the one with the book. I have heard the whole street on the subject, and none of them can agree whether you are a fool or a prophet, which is what people say when they are afraid.', who: 'goodwife' },
        { text: 'The oven needs a hand at it. That is all I know about anything.', who: 'goodwife' },
        { end: true }
      ],
      fed: [
        { text: 'A man who has eaten is a different argument. Come back when the bread is done and I will have another one for you.', who: 'goodwife' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.bread', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Six loaves on the dresser, cooling in a row, each with the mark of the same hand on it.', who: 'narrator' },
        { text: 'The town will eat tomorrow whether or not he is in it. That is either a comfort or the whole trouble, and the room does not say which.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The neighbour's kitchen and its pantry. The hearth is the cottage's hearth,
  // the table the cottage's table: this is the same town, and the same hands built
  // the furniture.
  //
  //   W ceiling  f plaster  + wainscot  > boards  r rug  R window
  //   N n door  K M J j h hearth  p dresser  A a D d table  u stool
  //   c coffer  o barrel  y cradle  e chair  i pail  1 candle
  const KITCHEN = [
    'WWWWKKWWWWWWW',
    'fpffMMfffffRf',
    '++++Jj+++++++',
    '>>>>hh>>1>>>>',
    '>>>Aa>>>p>>>>',
    '>>>Dd>>>>u>>>',
    '>>>rrr>>>>>>>',
    '>c>>>>>>>>y>>',
    '>>>>>>>>>>>>>'
  ];
  const PANTRY = [
    'WWWWWWWWWWWWW',
    'fffffppffffff',
    '+++++++++++++',
    '>>>>>>>>>>>>>',
    '>o>>>>>>>o>>>',
    '>o>>>>>>>i>>>',
    '>>>c>>>>>>>>>',
    '>>>>>>>>>>>>>',
    '>>>>>>>>>>>>>'
  ];

  PG.content.zone('act1.kitchen', {
    name: "The Neighbour's Kitchen",
    act: 1,
    // Past the cross and before the arming: the raiment, not the load.
    road: 'raiment',
    kind: 'interior',
    tileset: 'interior',
    zoom: 2,
    exitAt: { x: 3 * PG.TILE, y: 1 * PG.TILE },
    exitTo: 'act1.street',
    exitSpawn: { x: 86 * PG.TILE + 8, y: 7 * PG.TILE + 12 },
    legend: {
      'W': { t: [3, 0], solid: true },
      'f': { v: [[0, 0], [1, 0]], kind: 0, solid: true },
      'R': { t: [2, 0], solid: true },
      '+': { t: [0, 2], solid: true },
      '>': { t: [2, 2], kind: 0 },
      'r': { t: [3, 2], kind: 0 },
      'N': { t: [0, 3], solid: true },
      'n': { t: [1, 3], solid: true },
      'K': { t: [2, 3], solid: true },
      'M': { t: [3, 3], solid: true },
      'J': { t: [4, 3], solid: true },
      'j': { t: [5, 3], solid: true },
      'h': { t: [6, 3], solid: true },
      'A': { t: [3, 4], solid: true },
      'a': { t: [4, 4], solid: true },
      'D': { t: [5, 4], solid: true },
      'd': { t: [6, 4], solid: true },
      'u': { t: [7, 4], solid: true },
      'p': { t: [2, 5], solid: true },
      'c': { t: [0, 5], solid: true },
      'o': { t: [1, 5], solid: true },
      'y': { t: [4, 5], solid: true },
      'e': { t: [6, 5], solid: true },
      'i': { t: [7, 5], solid: true },
      '1': { t: [4, 6], solid: true }
    },
    rows: KITCHEN.map(function (line, y) { return line + PANTRY[y]; }),
    start: { x: 6 * PG.TILE + 8, y: 4 * PG.TILE + 14 },
    entry: 'act1.kitchen.arrive',
    cast: [
      { id: 'goodwife', sprite: 'street_woman', x: 8 * PG.TILE + 8, y: 4 * PG.TILE + 14,
        scene: 'act1.kitchen.goodwife',
        bark: [
          { say: 'The bread is in your coat. Eat it before the hill.', if: ['tookBread'] },
          { say: 'Mind the oven, dreamer. Mind the oven.' }
        ] },
      { id: 'cat_kitchen', sprite: 'cat', cellW: 24, x: 12 * PG.TILE + 8, y: 6 * PG.TILE + 14,
        wander: { x0: 10 * PG.TILE, x1: 14 * PG.TILE, y0: 4 * PG.TILE, y1: 8 * PG.TILE } }
    ],
    props: [
      { id: 'bread', x: 9 * PG.TILE, y: 4 * PG.TILE + 4, look: true,
        stand: { x: 9 * PG.TILE + 8, y: 6 * PG.TILE + 14 } }
    ]
  });
})(window.PG);
