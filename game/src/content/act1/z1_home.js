(function (PG) {
  'use strict';

  PG.content.entry('a1.book',
    'The book in my hand says I am condemned; and I cannot put it down.',
    [386, 392], 1);
  PG.content.entry('a1.burden',
    'I asked what I must do. Evangelist gave me a roll: Flee from the wrath to come.',
    [404, 416], 1);
  PG.content.entry('a1.family',
    'My wife and children cried after me to return. I put my fingers in my ears and ran.',
    [430, 436], 1);

  PG.content.scene('act1.home.open', {
    mode: 'inline',
    entry: 'dream',
    onEnter: [{ music: 'burden' }],
    beats: {
      dream: [
        { text: 'As I walked through the wilderness of this world, I lighted on a certain place where was a den, and laid me down to sleep; and as I slept, I dreamed a dream.', who: 'narrator' },
        { text: 'I dreamed, and behold, I saw a man clothed with rags, standing in a certain place, with his face from his own house, a book in his hand,', who: 'narrator' },
        { text: 'and a great burden upon his back. [Isa. 64:6; Luke 14:33; Ps. 38:4; Hab. 2:2; Acts 16:30,31]', who: 'narrator' },
        { goto: 'read' }
      ],
      read: [
        { text: 'He opened the book and read; and as he read he wept and trembled, and could not contain himself.', who: 'narrator' },
        { text: 'What shall I do to be saved?', who: 'christian' },
        { sfx: 'page' },
        { goto: 'burden' }
      ],
      burden: [
        { text: 'He looked this way and that, as if he would run; yet he stood still, because he could not tell which way to go.', who: 'narrator' },
        { journal: 'a1.book' },
        { choice: {
          prompt: 'The house is quiet. What do you do?',
          options: [
            { intent: 'ask', say: 'Read the book again, slowly.', goto: 'again' },
            { intent: 'listen', say: 'Stand still and listen to the house.', goto: 'listen' },
            { intent: 'answer', say: 'Tell the family what the book says.', goto: 'tell' }
          ]
        } }
      ],
      again: [
        { text: 'And it is appointed unto men once to die, but after this the judgment.', who: 'narrator' },
        { text: 'I find I am not willing to die, nor able to stand at that judgment.', who: 'christian' },
        { set: 'readTwice' },
        { goto: 'family' }
      ],
      listen: [
        { text: 'Under the floor a child turns in sleep. Beyond the wall a neighbour laughs, and the laugh is not kind.', who: 'narrator' },
        { text: 'Every sound in this city sounds like a door closing.', who: 'christian' },
        { set: 'heardHouse' },
        { goto: 'family' }
      ],
      tell: [
        { text: 'He set to talking to them again; but they began to be hardened.', who: 'narrator' },
        { text: 'They thought to drive away his distemper by harsh and surly carriage: sometimes they would deride, sometimes chide, and sometimes quite neglect him.', who: 'narrator' },
        { set: 'toldFamily' },
        { goto: 'family' }
      ],
      family: [
        { text: 'His wife and children, perceiving that he was going, began to cry after him to return.', who: 'narrator' },
        { choice: {
          prompt: 'They are at the door.',
          options: [
            { intent: 'answer', say: 'Come with me. Life, life, eternal life.', goto: 'invite' },
            { intent: 'refuse', say: 'Put your fingers in your ears and run.', goto: 'run' },
            { intent: 'yield', say: 'Go back inside and sit down with them.', goto: 'stay' }
          ]
        } }
      ],
      invite: [
        { text: 'Come with me, and you shall fare as I myself; for where I go there is enough and to spare.', who: 'christian' },
        { text: 'They would not. They only wept the louder, and called him mad.', who: 'narrator' },
        { set: 'invitedFamily' },
        { journal: 'a1.family' },
        { goto: 'run' }
      ],
      stay: [
        { text: 'He went in and sat with them until the candle guttered; and the burden was no lighter for the sitting.', who: 'narrator' },
        { text: 'At the last he rose, because he could not stay.', who: 'narrator' },
        { set: 'stayedOnce' },
        { goto: 'run' }
      ],
      run: [
        { text: 'So I saw that the man began to run.', who: 'narrator' },
        { sfx: 'door' },
        { set: 'leftHome' },
        { text: 'He looked not behind him, but fled towards the middle of the plain. [Gen. 19:17]', who: 'narrator' },
        { end: true }
      ]
    },
    onEnd: [{ music: 'road' }]
  });

  PG.content.scene('act1.home.family', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'He is going out again. He is always going out.', who: 'wife' },
        { text: 'Father. Father. You have not eaten.', who: 'child' },
        { choice: {
          prompt: '',
          options: [
            { intent: 'answer', say: 'I have eaten at a table you cannot see.', goto: 'a' },
            { intent: 'listen', say: 'Say nothing. Let them speak.', goto: 'b' },
            { intent: 'yield', say: 'Sit down. One more hour.', goto: 'c' }
          ]
        } }
      ],
      a: [
        { text: 'Then bring us some of it home.', who: 'wife' },
        { text: 'She said it without hope, and turned to the fire.', who: 'narrator' },
        { set: 'wifeAnswered' },
        { end: true }
      ],
      b: [
        { text: 'They talked a long while, of bread and weather and the price of thread, and every word was a hand on his sleeve.', who: 'narrator' },
        { set: 'wifeListened' },
        { end: true }
      ],
      c: [
        { text: 'He sat. The child slept against his arm. The burden did not.', who: 'narrator' },
        { set: 'satWithFamily' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.book', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The book lies open where he left it. The words are plain and will not soften.', who: 'narrator' },
        { text: 'Flee from the wrath to come. [Matt. 3.7]', who: 'narrator' },
        { journal: 'a1.burden' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.window', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Through the window: the plain, flat and wide, and somewhere beyond it a light he thinks he can see.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Act I opens indoors, so the house is authored rather than generated: three
  // 13x9 rooms laid side by side and drawn at 2x (the zone's `zoom`), so a 16-px
  // tile fills 32 px and the eye gets a room rather than a hall. One band runs
  // the whole length -- ceiling beams, plaster, wainscot -- and the boards under
  // it carry the furniture.
  //
  //   W ceiling   f plaster   + wainscot   > boards   r rug   R window
  //   K chimney   M mantel    J j firebox  h hearth stone     N n door
  //   Q q Z z bed  A a D d table  u stool  e chair  c coffer  o barrel
  //   p shelf  g peg  y cradle  t cauldron  i pail
  //
  // Every piece is a solid cell: a stool you could walk through would read as a
  // painting of a stool. The rows below the furniture stay open, so the walk
  // from the hearth to the street never pinches.
  const ROOMS = [
    [ // parlour: the hearth, the table the book lies on, the way through
      'WWWWWKKWWWWWW',
      'fpfffMMffffff',
      '+++++Jj+++R++',
      '>>>>>hh>>>>>>',
      '>>>>Aa>>>>>>>',
      '>>>uDdu>>>>>>',
      '>>>rrr>>>>>>>',
      '>>>rrr>>>>>>>',
      '>c>>>>>>>>o>>'
    ],
    [ // sleeping corner: the bed, the cradle, a chair at the window
      'WWWWWWWWWWWWW',
      'ffpfffffffgff',
      '++++++R++++++',
      '>>>>>>>>>>>>>',
      '>>Qq>>>>>>>>>',
      '>>Zz>>>>>>>>>',
      '>>>>>>y>>>e>>',
      '>c>>>>>>>o>>>',
      '>>>>>>>>>>>>>'
    ],
    [ // the door out: the last room, and the way he runs
      'WWWWWWWWWWWWW',
      'fgfffffffpNff',
      '++++++++++n++',
      '>>>>>>>>>>>>>',
      '>>>>>c>>>>>>>',
      '>>i>>>>>>>>>>',
      '>>>>>>u>>>>>o',
      '>>>>>>>>>>>>>',
      '>>>>>>>>>>>>>'
    ]
  ];

  PG.content.zone('act1.home', {
    name: 'The City of Destruction',
    act: 1,
    kind: 'interior',
    tileset: 'interior',
    zoom: 2,
    // The way out is the doorway in the last room: a tap there sends him through
    // it, and nothing else does. It sits inboard of the right wall so the marker
    // never lands under the browser's own edge gestures.
    exitAt: { x: 36 * PG.TILE, y: 1 * PG.TILE },
    legend: {
      // The band above the wainscot is wall, not a ledge. Plaster and the window
      // were left walkable, so the dreamer could step up through the window and
      // walk the whole house behind the woodwork, under the ceiling beams.
      'f': { v: [[0, 0], [1, 0]], kind: 0, solid: true },   // plaster
      'R': { t: [2, 0], solid: true },                     // window: glass, not a door
      'N': { t: [0, 3], solid: true },   // door, top
      'n': { t: [1, 3], solid: true },   // door, bottom
      'K': { t: [2, 3], solid: true },   // chimney breast
      'M': { t: [3, 3], solid: true },   // chimney, mantel beam
      'J': { t: [4, 3], solid: true },   // firebox, left
      'j': { t: [5, 3], solid: true },   // firebox, right
      'h': { t: [6, 3], solid: true },   // hearth stone
      'Q': { t: [7, 3], solid: true },   // bed head, left
      'q': { t: [0, 4], solid: true },   // bed head, right
      'Z': { t: [1, 4], solid: true },   // bed foot, left
      'z': { t: [2, 4], solid: true },   // bed foot, right
      'A': { t: [3, 4], solid: true },   // table, left
      'a': { t: [4, 4], solid: true },   // table, right: the book lies open here
      'D': { t: [5, 4], solid: true },   // table legs, left
      'd': { t: [6, 4], solid: true },   // table legs, right
      'u': { t: [7, 4], solid: true },   // stool
      'c': { t: [0, 5], solid: true },   // coffer
      'o': { t: [1, 5], solid: true },   // barrel
      'p': { t: [2, 5], solid: true },   // shelf and pewter
      'g': { t: [3, 5], solid: true },   // peg and cloak
      'y': { t: [4, 5], solid: true },   // cradle
      't': { t: [5, 5], solid: true },   // cauldron
      'e': { t: [6, 5], solid: true },   // chair
      'i': { t: [7, 5], solid: true }    // pail
    },
    rows: ROOMS[0].map(function (line, y) { return line + ROOMS[1][y] + ROOMS[2][y]; }),
    start: { x: 2 * PG.TILE + 8, y: 6 * PG.TILE + 12 },
    entry: 'act1.home.open',
    exitTo: 'act1.street',
    cast: [
      { id: 'wife', sprite: 'wife', x: 8 * PG.TILE + 8, y: 6 * PG.TILE + 12, scene: 'act1.home.family' },
      { id: 'child', sprite: 'child', x: 10 * PG.TILE + 8, y: 6 * PG.TILE + 12, scene: 'act1.home.family' }
    ],
    props: [
      // The book lies open on the table's right half: `x, y` is the square he
      // stands in, and `mark` is the middle of the open pages themselves, so the
      // reticle sits on the book and not on the table's near edge.
      { id: 'book', x: 5 * PG.TILE + 3, y: 4 * PG.TILE + 4,
        mark: { x: 5 * PG.TILE + 7, y: 4 * PG.TILE + 6 }, look: true },
      // The window is glass set in the wainscot, one row above the boards he
      // stands on: the reticle is on the middle of the glazing, not on the floor
      // beneath it nor on the sill.
      { id: 'window', x: 10 * PG.TILE + 8, y: 3 * PG.TILE + 10,
        mark: { x: 10 * PG.TILE + 8, y: 2 * PG.TILE + 8 }, look: true }
    ]
  });
})(window.PG);
