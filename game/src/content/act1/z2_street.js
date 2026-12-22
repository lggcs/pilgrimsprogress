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
    start: { x: 40, y: 10 * PG.TILE + 12 },
    entry: 'act1.street.open',
    exitTo: 'act1.pursuit',
    // The well and the signpost the neighbours gather round, a garden fence, and
    // a village tree: the street is the one place in the act where the way out is
    // crowded with other people's property.
    patches: [
      { x: 11, y: 7, rows: ['GI'] },
      { x: 44, y: 7, rows: ['g'] },
      { x: 44, y: 8, rows: ['i'] },
      { x: 20, y: 14, rows: ['cdcdcdcdcdcdcd'] },
      { x: 56, y: 5, rows: ['h'] },
      { x: 56, y: 6, rows: ['p'] },
      { x: 78, y: 13, rows: ['bbbbbbbbbbbbbbbb'] }
    ],
    props: [
      { id: 'well', x: 12 * PG.TILE, y: 6 * PG.TILE, look: true },
      { id: 'signpost', x: 44 * PG.TILE, y: 8 * PG.TILE, look: true }
    ]
  });
})(window.PG);
