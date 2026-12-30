(function (PG) {
  'use strict';

  PG.content.entry('a1.bread',
    'The neighbour fed me at her own table, and would have had me send for my wife and children, and wait out the winter in her house.',
    [445, 769], 1);

  PG.content.scene('act1.kitchen.arrive', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'ateBread', then: 'againAte' } },
        { if: { flag: 'askedLoaf', then: 'againAsked' } },
        { if: { flag: 'refusedBread', then: 'againRefused' } },
        { goto: 'first' }
      ],
      // The kitchen is the soft half of the town's argument. The parlour put the
      // book on a table and dared him to answer it; this room does not want an
      // answer, it wants him to stay. Nothing here is unkind, which is what makes
      // it the harder room: Bunyan's town does not tempt with cruelty, it tempts
      // with a bed, a loaf, and a wife and four children three doors away.
      first: [
        { text: 'The neighbour\u2019s kitchen smells of yeast and woodsmoke, and of the same bread his own house smelled of on a Saturday. The chair is already pulled out from the table.', who: 'narrator' },
        { text: 'Sit down. The street has been in and out of this kitchen since morning with the news of you, and I have heard all of it twice. Sit down anyway.', who: 'goodwife' },
        { text: 'The draper told the street you carry a text about it: that where you are going there is enough and to spare. He made it a jest. There is bread enough in this kitchen, and it is here, and it is warm.', who: 'goodwife' },
        { text: 'There is a bed upstairs and room on the floor for your four. Send for your wife and children. The road will still be there in the spring, and so will you, if you eat.', who: 'goodwife' },
        { text: 'She has not raised her voice. Nothing in the room is angry, and everything in the room is against his going.', who: 'narrator' },
        { choice: {
          prompt: 'The loaf is still warm. She waits with the knife.',
          options: [
            { intent: 'answer', say: 'Sit down and eat at her table.', goto: 'eat' },
            { intent: 'ask', say: 'Ask her to keep the loaf for your children.', goto: 'loaf' },
            { intent: 'refuse', say: 'Say you cannot eat, and go.', goto: 'go' }
          ]
        } }
      ],
      eat: [
        { text: 'She cut a heel off the loaf and put it in his hand, and it was too hot to hold, and he held it.', who: 'narrator' },
        { text: 'There. Now you have eaten at my table, and by dark the street will know it, and there will be less talk of a madman in this town.', who: 'goodwife' },
        { text: 'She wrapped the rest of the loaf in a cloth and put it in his coat, and did not ask him whether he was going.', who: 'narrator' },
        { give: 'bread' },
        { set: 'ateBread' },
        { journal: 'a1.bread' },
        { end: true }
      ],
      loaf: [
        { text: 'Keep it for my children. There is no bread in that house, and it is three doors from here.', who: 'christian' },
        { text: 'They are fed. I fed them at noon and I will feed them at dark, and you may stand in my kitchen and hear me say it.', who: 'goodwife' },
        { text: 'She said it without heat, the way a woman states a debt that has been paid. The loaf stayed on the board, and he had nothing to answer.', who: 'narrator' },
        { set: 'askedLoaf' },
        { end: true }
      ],
      go: [
        { text: 'Then go hungry. It will not be the last thing you go without.', who: 'goodwife' },
        { text: 'She turned back to the oven and did not say the thing she had ready, and the not saying of it followed him to the door.', who: 'narrator' },
        { set: 'refusedBread' },
        { end: true }
      ],
      againAte: [
        { text: 'The cloth is off the bowl and the dough is down. She is flouring the board for the next loaf.', who: 'narrator' },
        { text: 'The bread is in your coat. Eat it before the hill, not on it.', who: 'goodwife' },
        { end: true }
      ],
      againAsked: [
        { text: 'The plates are stacked by the sink and the children are asleep in the next room, and were fed before they were put there.', who: 'narrator' },
        { text: 'You need not look in at the window on your way past. They are fed.', who: 'goodwife' },
        { end: true }
      ],
      againRefused: [
        { text: 'The oven is banked down and the board is swept, and there is a loaf on the table under a cloth that is not for him.', who: 'narrator' },
        { text: 'You would not eat in my house. The street has heard it. I have nothing to say to that.', who: 'goodwife' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.kitchen.goodwife', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'ateBread', then: 'fed' } },
        { if: { flag: 'askedLoaf', then: 'children' } },
        { if: { flag: 'refusedBread', then: 'cold' } },
        { text: 'You are the one with the book. I have heard the whole street on the subject, and none of them can agree whether you are a fool or a prophet, which is what people say when they are afraid.', who: 'goodwife' },
        { text: 'The oven needs a hand at it. That is all I know about anything.', who: 'goodwife' },
        { end: true }
      ],
      fed: [
        { text: 'A man who has eaten is a different argument. Come back when the bread is done and I will have another one for you.', who: 'goodwife' },
        { end: true }
      ],
      children: [
        { text: 'They are asleep, and they are fed, and they did not ask for you tonight. Go on before they wake and ask you why.', who: 'goodwife' },
        { end: true }
      ],
      cold: [
        { text: 'The oven is hot and the door is there. I will not ask you twice, and I will not tell the street you refused me.', who: 'goodwife' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.bread', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'askedLoaf', then: 'asked' } },
        { goto: 'plain' }
      ],
      plain: [
        { text: 'Six loaves on the dresser, cooling in a row, each with the mark of the same hand on it.', who: 'narrator' },
        { text: 'The town will eat tomorrow whether or not he is in it. That is either a comfort or the whole trouble, and the room does not say which.', who: 'narrator' },
        { end: true }
      ],
      asked: [
        { text: 'Six loaves on the dresser, cooling in a row, and two small ones set apart at the end that were not there this morning.', who: 'narrator' },
        { text: 'The town will eat tomorrow whether or not he is in it, and his children will eat with it.', who: 'narrator' },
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
    // Off the street and before the wicket gate: still the load. The armoury past
    // the cross is the one interior that dresses him in the raiment.
    road: 'burden',
    kind: 'interior',
    music: 'kitchen',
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
          { say: 'The bread is in your coat. It will not keep on that road.', if: ['ateBread'] },
          { say: 'Your children ate here. You need not look in at the window.', if: ['askedLoaf'] },
          { say: 'You would not eat in my house. The street has heard it.', if: ['refusedBread'] },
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
