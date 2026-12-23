(function (PG) {
  'use strict';

  PG.content.entry('a1.mockery',
    'The neighbours came out to see me run. Some mocked, some threatened, some called me back.',
    [437, 441], 1);

  PG.content.scene('act1.street.open', {
    mode: 'inline',
    entry: 'out',
    onEnter: [{ music: 'road' }],
    beats: {
      out: [
        { text: 'He had not run far from his own door before the street filled up behind him.', who: 'narrator' },
        { text: 'The neighbours also came out to see him run; and, as he ran, some mocked, others threatened, and some cried after him to return.', who: 'narrator' },
        { journal: 'a1.mockery' },
        { goto: 'cries' }
      ],
      cries: [
        { text: 'Life! life! eternal life!', who: 'christian' },
        { text: 'A woman at a door laughs. A boy throws a stone and misses. An old man says, quietly, that he always knew it would come to this.', who: 'narrator' },
        { choice: {
          prompt: 'The street is full of eyes.',
          options: [
            { intent: 'listen', say: 'Hear them out. All of it.', goto: 'listen' },
            { intent: 'answer', say: 'Tell them why you run.', goto: 'answer' },
            { intent: 'refuse', say: 'Fingers in the ears. Keep running.', goto: 'refuse' }
          ]
        } }
      ],
      listen: [
        { text: 'They said he had lost his wits, that he was a shame to his wife, that the book had turned his head.', who: 'narrator' },
        { text: 'And underneath it, plainly, they were afraid; because if he was right, then they were staying.', who: 'narrator' },
        { set: 'heardMockery' },
        { goto: 'go' }
      ],
      answer: [
        { text: 'You dwell in the City of Destruction, the place where I was born; and dying there, sooner or later, you will sink lower than the grave.', who: 'christian' },
        { text: 'Be content, good neighbours, and go along with me.', who: 'christian' },
        { text: 'Nobody moved. One man spat in the dust, but he did it slowly, and would not meet the eye.', who: 'narrator' },
        { set: 'answeredStreet' },
        { goto: 'go' }
      ],
      refuse: [
        { text: 'He put his fingers in his ears and ran on, and the voices fell behind him one by one, like stones down a well.', who: 'narrator' },
        { set: 'refusedStreet' },
        { goto: 'go' }
      ],
      go: [
        { text: 'So he looked not behind him, but fled towards the middle of the plain.', who: 'narrator' },
        { text: 'Two men had already left the crowd and were coming after him at a run.', who: 'narrator' },
        { set: 'pursued' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.well', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The parish well. He has drawn water here every morning of his life, and never once looked down it.', who: 'narrator' },
        { text: 'The water is very still, and shows a face he is not sure of.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.signpost', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A signpost, weathered to grey. The arm that pointed to the fair has been broken off. The arm that points to the plain still says, simply: OUT.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act1.street', {
    name: 'The Street',
    act: 1,
    kind: 'town',
    tileset: 'field',
    screens: [
      { kind: 'town', seed: 21 },
      { kind: 'town', seed: 22 },
      { kind: 'town', seed: 23 },
      { kind: 'town', seed: 24 }
    ],
    start: { x: 40 * PG.TILE, y: 9 * PG.TILE + 12 },
    entry: 'act1.street.open',
    exitTo: 'act1.pursuit',
    // The terrace runs on from the generator; the zone sets the things a street
    // is remembered by: the parish well the neighbours gather round, the signpost
    // with its arm broken off, a trough, and the shop the crowd comes out of.
    // Nothing is patched on rows 8-10: that is the road, and the road is the way
    // on. Nothing grassy is patched on at all: the tree and the signpost tiles are
    // composited over grass, and grass in the middle of a paved street reads as a
    // hole in the paving. The signpost that the dreamer can examine is a prop.
    patches: [
      { x: 11, y: 7, rows: ['GI'] },
      { x: 52, y: 12, rows: ['&'] },
      { x: 24, y: 11, rows: ['<'] },
      { x: 76, y: 11, rows: ['<'] }
    ],
    props: [
      { id: 'well', x: 11 * PG.TILE, y: 7 * PG.TILE, look: true },
      { id: 'signpost', x: 44 * PG.TILE, y: 7 * PG.TILE, look: true }
    ],
    // The neighbours, the trades, and the animals. Every one of them moves: the
    // women drift about their doors, the carter walks his round, the boy runs the
    // length of the road, the dog follows nobody in particular, the hens work the
    // gutter, and the gig comes down the middle of the street and turns round at
    // the end of it.
    cast: [
      { id: 'wife_a', sprite: 'street_woman', x: 35 * PG.TILE, y: 7 * PG.TILE + 12,
        wander: { x0: 31 * PG.TILE, x1: 40 * PG.TILE, y0: 6 * PG.TILE + 10, y1: 7 * PG.TILE + 14 } },
      { id: 'wife_b', sprite: 'street_woman', x: 92 * PG.TILE, y: 7 * PG.TILE + 12,
        wander: { x0: 88 * PG.TILE, x1: 98 * PG.TILE, y0: 6 * PG.TILE + 10, y1: 7 * PG.TILE + 14 } },
      { id: 'carter', sprite: 'street_man', x: 45 * PG.TILE, y: 7 * PG.TILE + 12,
        patrol: { x0: 42 * PG.TILE, x1: 54 * PG.TILE, y: 7 * PG.TILE + 12, dir: 1 } },
      { id: 'carter_b', sprite: 'street_man', x: 70 * PG.TILE, y: 12 * PG.TILE + 10,
        patrol: { x0: 62 * PG.TILE, x1: 82 * PG.TILE, y: 12 * PG.TILE + 10, dir: 1 } },
      { id: 'boy', sprite: 'child', x: 39 * PG.TILE, y: 9 * PG.TILE + 10, speed: 66,
        wander: { x0: 34 * PG.TILE, x1: 47 * PG.TILE, y0: 8 * PG.TILE + 6, y1: 10 * PG.TILE + 12 } },
      { id: 'neighbour_a', sprite: 'pliable', x: 30 * PG.TILE, y: 7 * PG.TILE + 12 },
      { id: 'neighbour_b', sprite: 'obstinate', x: 48 * PG.TILE, y: 7 * PG.TILE + 12 },
      { id: 'gig', sprite: 'carriage', x: 24 * PG.TILE, y: 9 * PG.TILE + 11, cellW: 80, cellH: 48,
        speed: 92, patrol: { x0: 18 * PG.TILE, x1: 106 * PG.TILE, y: 9 * PG.TILE + 11, dir: 1 } },
      { id: 'dog', sprite: 'dog', x: 33 * PG.TILE, y: 11 * PG.TILE + 12, cellW: 24, speed: 76,
        wander: { x0: 28 * PG.TILE, x1: 50 * PG.TILE, y0: 9 * PG.TILE, y1: 13 * PG.TILE + 12 } },
      { id: 'cat', sprite: 'cat', x: 26 * PG.TILE, y: 12 * PG.TILE + 14, cellW: 24 },
      { id: 'hen_a', sprite: 'chicken', x: 61 * PG.TILE, y: 12 * PG.TILE + 12, cellW: 24, speed: 40,
        wander: { x0: 58 * PG.TILE, x1: 66 * PG.TILE, y0: 11 * PG.TILE, y1: 13 * PG.TILE + 10 } },
      { id: 'hen_b', sprite: 'chicken', x: 64 * PG.TILE, y: 12 * PG.TILE + 8, cellW: 24, speed: 40,
        wander: { x0: 58 * PG.TILE, x1: 66 * PG.TILE, y0: 12 * PG.TILE, y1: 13 * PG.TILE + 10 } },
      { id: 'hen_c', sprite: 'chicken', x: 68 * PG.TILE, y: 12 * PG.TILE + 4, cellW: 24, speed: 40,
        wander: { x0: 58 * PG.TILE, x1: 66 * PG.TILE, y0: 11 * PG.TILE, y1: 13 * PG.TILE + 10 } }
    ]
  });
})(window.PG);
