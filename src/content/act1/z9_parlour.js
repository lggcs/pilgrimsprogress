(function (PG) {
  'use strict';

  PG.content.entry('a1.parlour',
    'The draper took me into his back room, where the cloth is cut and the neighbours wait.',
    [437, 441], 1);
  PG.content.entry('a1.keptSilence',
    'I answered them out of the book, and the room had nothing left to say.',
    [465, 474], 1);
  PG.content.entry('a1.answeredRoom',
    'The candle went out while I searched the page. I had no answer for them.',
    [437, 441], 1);

  PG.content.scene('act1.parlour.arrive', {
    mode: 'inline',
    entry: 'start',
    onEnter: [{ music: 'burden' }],
    beats: {
      start: [
        { if: { flag: 'keptSilence', then: 'kept', else: 'check' } }
      ],
      check: [
        { if: { flag: 'answeredRoom', then: 'out', else: 'first' } }
      ],
      first: [
        { text: 'The shop smells of new cloth and lamp oil. Beyond the hanging bolts is a parlour with the fire lit and the table cleared.', who: 'narrator' },
        { text: 'So the street said you would come in. Sit down, dreamer. You have run out of road.', who: 'draper' },
        { text: 'We have heard that your book answers everything. Answer us, then, before you go.', who: 'dame' },
        { text: 'The table is laid with the book and a candle. The candle is lit. The three of them wait.', who: 'narrator' },
        { journal: 'a1.parlour' },
        { end: true }
      ],
      kept: [
        { text: 'The shop is quiet now. The draper folds cloth and does not look up; his wife has put the good cups away.', who: 'narrator' },
        { text: 'If you want the road, it is still there. It is not going anywhere.', who: 'draper' },
        { end: true }
      ],
      out: [
        { text: 'The candle has been cleared away. The room is polite, which is worse than the street.', who: 'narrator' },
        { text: 'Come back when the book has an answer in it.', who: 'dame' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.parlour.kept', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'He shut the book. Nobody had moved, and nobody spoke, and the fire made the only sound in the room.', who: 'narrator' },
        { text: 'The draper looked at his wife. His wife looked at the cloth in her lap.', who: 'narrator' },
        { text: 'Well. There is bread enough and to spare, then.', who: 'draper' },
        { text: 'The neighbour went out without his hat, and had to come back for it, and went out again.', who: 'narrator' },
        { journal: 'a1.keptSilence' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.parlour.out', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The wick smoked, and the flame went down into the wax, and the page went brown at the edge.', who: 'narrator' },
        { text: 'You had your chance. We gave you a whole candle.', who: 'dame' },
        { text: 'They were not cruel about it. That was the worst of it.', who: 'narrator' },
        { journal: 'a1.answeredRoom' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.parlour.draper', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'keptSilence', then: 'kept', else: 'plain' } }
      ],
      kept: [
        { text: 'I have cut cloth for forty years and never seen a man answer a room like that.', who: 'draper' },
        { text: 'Take a length of the grey. It will keep the rain off, at least.', who: 'draper' },
        { end: true }
      ],
      plain: [
        { text: 'If you are going, go. The whole street is watching, and I have cloth to sell.', who: 'draper' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.parlour.dame', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'keptSilence', then: 'kept', else: 'plain' } }
      ],
      kept: [
        { text: 'Sit by the fire a minute. You look like a man who has not slept since the book opened.', who: 'dame' },
        { end: true }
      ],
      plain: [
        { text: 'The candle is on the table, and the book is open. We are waiting, dreamer.', who: 'dame' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.parlour.neighbour', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'keptSilence', then: 'kept', else: 'plain' } }
      ],
      kept: [
        { text: 'I said you were mad. I am not so sure now, and I do not like the feeling.', who: 'neighbour' },
        { end: true }
      ],
      plain: [
        { text: 'Go on, then. Open it. We have all night, and the candle has not got all night in it.', who: 'neighbour' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.parlour.book', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'keptSilence', then: 'kept', else: 'out' } }
      ],
      kept: [
        { text: 'The book lies open at the page he answered from. The words have not changed, and neither has the room.', who: 'narrator' },
        { end: true }
      ],
      out: [
        { text: 'The book lies open, and the candle is a stub in a pool of wax. There is nothing to read by now.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The draper's house is two rooms, both authored: the shop he sells from and
  // the parlour behind it, where the cloth is cut and the neighbours wait. At 2x
  // the camera sees a room at a time, so the shop leads into the parlour the way
  // the cottage's rooms lead into one another. The door out is in the shop's top
  // band, above the boards; tapping the chevron walks him under it and out to the
  // step he came in by.
  //
  //   W ceiling  f plaster  + wainscot  > boards  r rug  R window
  //   K M J j h hearth  N n door  A a D d table  u stool  e chair  c coffer
  //   o barrel  y cradle
  //   B bolts of cloth  U dress form  C counter with cloth  V counter with ledger
  //   1 candle lit  2 candle half burnt  3 candle guttering  4 candle snuffed
  const SHOP = [
    'WWWWWWWWWWWWW',
    'fffNffBffffBf',
    '+++n+++++++++',
    '>>>>>>>>>>>>>',
    '>>>CV>>>>>>U>',
    '>>>>>>>>>e>>>',
    '>o>>>>>>>>>>>',
    '>c>>>>>>>>>u>',
    '>>>>>>>>>>>>>'
  ];
  const PARLOUR = [
    'WWWWKKWWWWWWW',
    'fpffMMfffffRf',
    '++++Jj+++++++',
    '>>>>hh>>1>>>>',
    '>>>Aa>>t>>>>>',
    '>>>Dd>>>e>>>>',
    '>>>rrr>>>>>>>',
    '>>>rrr>>>y>>>',
    '>c>>>>>>>>o>>'
  ];

  PG.content.zone('act1.parlour', {
    name: "The Draper's House",
    act: 1,
    kind: 'interior',
    tileset: 'interior',
    zoom: 2,
    exitAt: { x: 3 * PG.TILE, y: 1 * PG.TILE },
    exitTo: 'act1.street',
    // The step he came in by. A house that sets you down at the far end of the
    // street after you leave it is a house that forgot where it is.
    exitSpawn: { x: 40 * PG.TILE + 8, y: 7 * PG.TILE + 12 },
    legend: {
      'W': { t: [3, 0], solid: true },                     // ceiling
      'f': { v: [[0, 0], [1, 0]], kind: 0, solid: true },   // plaster
      'R': { t: [2, 0], solid: true },                     // window
      '+': { t: [0, 2], solid: true },                     // wainscot
      '>': { t: [2, 2], kind: 0 },                         // boards
      'r': { t: [3, 2], kind: 0 },                         // rug
      'N': { t: [0, 3], solid: true },                     // door, top
      'n': { t: [1, 3], solid: true },                     // door, bottom
      'K': { t: [2, 3], solid: true },                     // chimney breast
      'M': { t: [3, 3], solid: true },                     // mantel
      'J': { t: [4, 3], solid: true },                     // firebox, left
      'j': { t: [5, 3], solid: true },                     // firebox, right
      'h': { t: [6, 3], solid: true },                     // hearth stone
      'A': { t: [3, 4], solid: true },                     // table, left
      'a': { t: [4, 4], solid: true },                     // table, right: the book
      'D': { t: [5, 4], solid: true },                     // table legs, left
      'd': { t: [6, 4], solid: true },                     // table legs, right
      'u': { t: [7, 4], solid: true },                     // stool
      'c': { t: [0, 5], solid: true },                     // coffer
      'o': { t: [1, 5], solid: true },                     // barrel
      'e': { t: [6, 5], solid: true },                     // chair
      'y': { t: [4, 5], solid: true },                     // cradle
      'B': { t: [0, 6], solid: true },                     // bolts of cloth
      'U': { t: [1, 6], solid: true },                     // dress form
      'C': { t: [2, 6], solid: true },                     // counter, cloth
      'V': { t: [3, 6], solid: true },                     // counter, ledger
      '1': { t: [4, 6], solid: true },                     // candle, lit
      '2': { t: [5, 6], solid: true },                     // candle, half
      '3': { t: [6, 6], solid: true },                     // candle, guttering
      '4': { t: [7, 6], solid: true }                      // candle, snuffed
    },
    rows: SHOP.map(function (line, y) { return line + PARLOUR[y]; }),
    // He comes in at the shop door and stands on the boards past the counter, so
    // the first thing he sees is the room he has walked into, not the door he came
    // through.
    start: { x: 6 * PG.TILE + 8, y: 4 * PG.TILE + 14 },
    entry: 'act1.parlour.arrive',
    cast: [
      { id: 'draper', sprite: 'street_man', x: 7 * PG.TILE + 8, y: 4 * PG.TILE + 14, scene: 'act1.parlour.draper',
        bark: [
          { say: 'The book is on the table. We are waiting.', if: ['mocked.draper'] }
        ] },
      { id: 'dame', sprite: 'street_woman', x: 20 * PG.TILE + 8, y: 6 * PG.TILE + 14, scene: 'act1.parlour.dame' },
      { id: 'neighbour', sprite: 'pliable', x: 24 * PG.TILE + 8, y: 6 * PG.TILE + 14, scene: 'act1.parlour.neighbour' }
    ],
    props: [
      // The book is on the table's right half. Tapping it walks him to the boards
      // beside the table and opens the page; the marker is on the near edge, where
      // a thumb can find it, and the stand is under it.
      { id: 'book', x: 17 * PG.TILE, y: 4 * PG.TILE + 4, use: 'book',
        stand: { x: 17 * PG.TILE + 8, y: 6 * PG.TILE + 10 } }
    ]
  });
})(window.PG);
