(function (PG) {
  'use strict';

  PG.content.entry('a1.mockery',
    'The neighbours came out to see me run. Some mocked, some threatened, some called me back.',
    [437, 441], 1);
  PG.content.entry('a1.mock.draper',
    'The draper said I had left my wife to starve. I asked him who feeds the ravens.',
    [437, 441], 1);
  PG.content.entry('a1.mock.carter',
    'The carter said I would be back by dark. I told him the road only goes one way.',
    [437, 441], 1);
  PG.content.entry('a1.mock.woman',
    'The woman at the door laughed and asked who would wash my shirt. I said I was not going to a wedding.',
    [437, 441], 1);

  PG.content.scene('act1.street.open', {
    mode: 'inline',
    entry: 'out',
    beats: {
      out: [
        // Coming back out of a house later must not replay the whole crowd: the
        // street remembers that it has already seen him run.
        { if: { flag: 'pursued', then: 'again' } },
        { text: 'He had not run far from his own door before the street filled up behind him.', who: 'narrator' },
        { text: 'The neighbours also came out to see him run; and, as he ran, some mocked, others threatened, and some cried after him to return.', who: 'narrator' },
        { journal: 'a1.mockery' },
        { goto: 'cries' }
      ],
      again: [
        { text: 'The street is still full of eyes. A curtain moves in a window and is still again.', who: 'narrator' },
        { end: true }
      ],
      cries: [
        { text: 'Life! life! eternal life! [Luke 14:26]', who: 'christian' },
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
        { text: 'So he looked not behind him, but fled towards the middle of the plain. [Gen. 19:17]', who: 'narrator' },
        { text: 'Two men had already left the crowd and were coming after him at a run.', who: 'narrator' },
        { set: 'pursued' },
        { end: true }
      ]
    }
  });

  // Three of the neighbours can be answered, not merely heard. Each keeps his
  // own charge: the draper has the wife and the bread, the carter has the road
  // and the hour, the woman has the house and the washing. The answer is the
  // same book, but it is not the same argument, so each scene is its own.
  function mockScene(id, who, charge, entryLine, answerLine, askLine, silentLine) {
    PG.content.scene('act1.mock.' + id, {
      mode: 'inline',
      entry: 'start',
      beats: {
        start: [
          { text: entryLine, who: 'narrator' },
          { text: charge, who: who },
          { choice: {
            prompt: '',
            options: [
              { intent: 'answer', say: answerLine, goto: 'answer' },
              { intent: 'ask', say: askLine, goto: 'ask' },
              { intent: 'refuse', say: silentLine, goto: 'silent' }
            ]
          } }
        ],
        answer: [
          { set: ['mocked.' + id] },
          { journal: 'a1.mock.' + id },
          { end: true }
        ],
        ask: [
          { set: ['mocked.' + id] },
          { journal: 'a1.mock.' + id },
          { end: true }
        ],
        silent: [
          { set: ['mocked.' + id] },
          { journal: 'a1.mock.' + id },
          { end: true }
        ]
      }
    });
  }

  mockScene('draper', 'draper',
    'You have left a wife and children with no bread in the house. Who feeds them while you run?',
    'The draper has come out of his shop with a measure of cloth still in his hand.',
    'The book says there is bread enough and to spare.',
    'Who fed them while I sat in the dark?',
    'Say nothing. Let him hear his own voice.');
  mockScene('carter', 'carter',
    'The road is no place for a book. You will be back by dark, like every man before you.',
    'The carter reins in and lets the cart stand, so the whole street can hear.',
    'The book says I have laid my hand to the plough.',
    'And when the dark comes, who will drive the cart home?',
    'Let the cart go by. It is only a cart.');
  mockScene('woman', 'woman',
    'And who will wash your shirt, dreamer? Who will sweep the step while you are off saving the world?',
    'The woman at the door folds her arms and makes a small, bright laugh for the neighbours.',
    'The book says the just shall live by faith, not by clean linen.',
    'Did you sweep the step, then, before you spoke?',
    'She is right about the shirt. Say nothing.');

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

  // Every door in the terrace answers, because a row of doors that say nothing is
  // a row of painted panels. None of them opens: the street is not his to walk
  // into, and it tells him so in its own voices. The answer behind each door is
  // short, because a neighbour talking through a gap in the wood has one thing to
  // say and then shuts it.
  function doorScene(id, lines) {
    PG.content.scene(id, {
      mode: 'inline',
      entry: 'start',
      beats: { start: lines.concat([{ end: true }]) }
    });
  }

  doorScene('act1.door.chain', [
    { text: 'The door opens the width of a chain and stops against it.', who: 'narrator' },
    { text: 'We are not dressed for company, dreamer. Nor, by the look of you, are you.', who: 'miller' }
  ]);
  doorScene('act1.door.shoe', [
    { text: 'A hammer stops in the middle of a stroke. The smell of hot wax comes out through the keyhole.', who: 'narrator' },
    { text: 'You had these boots mended here in the spring. I have kept the last, in case.', who: 'shoe' }
  ]);
  doorScene('act1.door.child', [
    { text: 'The letterbox lifts, and a child looks out of it at his knees.', who: 'narrator' },
    { text: 'Is it true you saw an angel? Did he have a sword? Did he have a sword for us?', who: 'child' }
  ]);
  doorScene('act1.door.reader', [
    { text: 'An upstairs window is up. A man stands at it with a finger still in a book.', who: 'narrator' },
    { text: 'I have read it. All of it, twice. I am not ready, and I will not be hurried by a man in the road.', who: 'reader' },
    { set: 'doorRead' }
  ]);
  doorScene('act1.door.shut', [
    { text: 'Nobody answers. Behind the glass a curtain is held open by two fingers, and then let fall.', who: 'narrator' }
  ]);

  PG.content.zone('act1.street', {
    name: 'The Street',
    act: 1,
    kind: 'town',
    music: 'street',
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
    // with its arm broken off, a trough, and the draper's shop the crowd comes out
    // of. The shop is a doorway dressed in stone with a glazed light on either
    // side, cut into the wall at x=40; tapping the door walks him to the step and
    // takes him in. Nothing is patched on rows 8-10: that is the road, and the
    // road is the way on. Nothing grassy is patched on at all: the tree and the
    // signpost tiles are composited over grass, and grass in the middle of a paved
    // street reads as a hole in the paving.
    patches: [
      { x: 11, y: 7, rows: ['GI'] },
      { x: 52, y: 12, rows: ['&'] },
      { x: 24, y: 11, rows: ['<'] },
      { x: 76, y: 11, rows: ['<'] },
      // the draper: shop lights either side of a two-tile doorway, a window over
      // it like every other door in the terrace, and pavement under the step so
      // the return spawn is always a place a man can stand.
      { x: 39, y: 6, rows: ['%`%'] },
      { x: 40, y: 5, rows: ['7'] },
      { x: 40, y: 4, rows: ['_'] },
      { x: 40, y: 7, rows: ['-'] },
      // the carter's yard: the same dressed doorway further down the row, with a
      // step of its own. A gate wide enough to take a cart needs art the atlas has
      // not got, and a lamp either side of a yard door is how a street says there
      // is a working yard behind it without saying so.
      { x: 65, y: 6, rows: ['%`%'] },
      { x: 66, y: 5, rows: ['7'] },
      { x: 66, y: 4, rows: ['_'] },
      { x: 66, y: 7, rows: ['-'] },
      // the washhouse and the neighbour's kitchen: two more doorways of the same
      // cut, because these are rooms a street actually keeps -- the one where the
      // linen is boiled and the one where the bread is baked.
      { x: 32, y: 6, rows: ['%`%'] },
      { x: 33, y: 5, rows: ['7'] },
      { x: 33, y: 4, rows: ['_'] },
      { x: 33, y: 7, rows: ['-'] },
      { x: 85, y: 6, rows: ['%`%'] },
      { x: 86, y: 5, rows: ['7'] },
      { x: 86, y: 4, rows: ['_'] },
      { x: 86, y: 7, rows: ['-'] }
    ],
    props: [
      { id: 'well', x: 11 * PG.TILE, y: 7 * PG.TILE, look: true },
      { id: 'signpost', x: 44 * PG.TILE, y: 7 * PG.TILE, look: true },
      { id: 'draper_door', x: 40 * PG.TILE, y: 6 * PG.TILE, enter: 'act1.parlour',
        stand: { x: 40 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      // The one other door in the row that opens: the carter's yard, where the
      // cart is loaded. A street whose only door is a shop is a street with one
      // trade in it.
      { id: 'stable_gate', x: 66 * PG.TILE, y: 6 * PG.TILE, enter: 'act1.stable',
        stand: { x: 66 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      // Two more doors that open, because a street of one shop and one yard is a
      // street with nothing in it between: the washhouse where the town's linen
      // is boiled, and the neighbour's kitchen where its bread is baked.
      { id: 'washhouse_door', x: 33 * PG.TILE, y: 6 * PG.TILE, enter: 'act1.washhouse',
        stand: { x: 33 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      { id: 'kitchen_door', x: 86 * PG.TILE, y: 6 * PG.TILE, enter: 'act1.kitchen',
        stand: { x: 86 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      // The rest of the row answers through the wood -- a chain, a hammer, a
      // letterbox, an upstairs window -- and one door says nothing at all. Four
      // doors open: the shop, the yard, the washhouse and the kitchen. The joke
      // the street tells about itself is that the other five do not.
      { id: 'door_23', x: 23 * PG.TILE, y: 3 * PG.TILE, answer: 'act1.door.chain',
        stand: { x: 23 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      { id: 'door_53', x: 53 * PG.TILE, y: 3 * PG.TILE, answer: 'act1.door.shoe',
        stand: { x: 53 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      { id: 'door_73', x: 73 * PG.TILE, y: 3 * PG.TILE, answer: 'act1.door.child',
        stand: { x: 73 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      { id: 'door_93', x: 93 * PG.TILE, y: 3 * PG.TILE, answer: 'act1.door.reader',
        stand: { x: 93 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      { id: 'door_113', x: 113 * PG.TILE, y: 3 * PG.TILE, answer: 'act1.door.shut',
        stand: { x: 113 * PG.TILE + 8, y: 7 * PG.TILE + 12 } }
    ],
    // The neighbours, the trades, and the animals. Every one of them moves: the
    // women drift about their doors, the carter walks his round, the boy runs the
    // length of the road, the dog follows nobody in particular, the hens work the
    // gutter, and the gig comes down the middle of the street and turns round at
    // the end of it. The named mockers can be answered, and their barks change
    // once they have been: a street that says the same thing after you have
    // answered it is a recording, not a place.
    cast: [
      { id: 'wife_a', sprite: 'street_woman', x: 35 * PG.TILE, y: 7 * PG.TILE + 12,
        scene: 'act1.mock.woman',
        bark: [
          { say: 'He has a clean shirt on. A clean shirt has no call to go anywhere.', if: ['washedShirt'] },
          { say: 'He has torn his own shirt in her mangle. He will be home by Sunday.', if: ['tornShirt'] },
          { say: 'I heard it. He answered the draper\u2019s whole room.', if: ['keptSilence'] },
          { say: 'Go on, then. Take your book and go.', if: ['mocked.woman'] },
          { say: 'He says we are all for the fire. Perhaps he is right.', if: ['answeredStreet'] },
          { say: 'Run, then. Run, and mind the step.', if: ['refusedStreet'] },
          { say: 'You will be back by supper, dreamer.' }
        ],
        // Her errand: the step, the well, the step. She stands at each of them,
        // which is what makes a street read as a morning and not as a drift.
        route: [
          { x: 35 * PG.TILE + 8, y: 7 * PG.TILE + 12, wait: 3.5 },
          { x: 13 * PG.TILE, y: 7 * PG.TILE + 12, wait: 6 },
          { x: 35 * PG.TILE + 8, y: 7 * PG.TILE + 12, wait: 2.5 }
        ] },
      { id: 'wife_b', sprite: 'street_woman', x: 92 * PG.TILE, y: 7 * PG.TILE + 12,
        bark: [
          { say: 'I heard he had an answer for the draper. Did you hear it?', if: ['keptSilence'] },
          { say: 'She will not say it to his face, but she will say it to me.' }
        ],
        // Her errand is the stall two doors down and the step she came out of:
        // she stands at the stall long enough to be seen choosing.
        route: [
          { x: 92 * PG.TILE + 8, y: 7 * PG.TILE + 12, wait: 3 },
          { x: 88 * PG.TILE + 12, y: 8 * PG.TILE + 6, wait: 5 },
          { x: 92 * PG.TILE + 8, y: 7 * PG.TILE + 12, wait: 4 }
        ] },
      { id: 'carter', sprite: 'street_man', x: 45 * PG.TILE, y: 7 * PG.TILE + 12,
        scene: 'act1.mock.carter',
        bark: [
          { say: 'The load went down whole. The surveyors had their count.', if: ['loadedTrue'] },
          { say: 'It went off the tail on the hill. The surveyors paid all the same.', if: ['loadedQuick'] },
          { say: 'We load by daylight now.', if: ['halfLoad'] },
          { say: 'He had an answer for the draper. I heard it from the road.', if: ['keptSilence'] },
          { say: 'The road only goes one way, he says. Hah.', if: ['mocked.carter'] },
          { say: 'The road is no place for a book, neighbour.' }
        ],
        patrol: { x0: 42 * PG.TILE, x1: 54 * PG.TILE, y: 7 * PG.TILE + 12, dir: 1 } },
      { id: 'carter_b', sprite: 'street_man', x: 70 * PG.TILE, y: 12 * PG.TILE + 10,
        bark: [
          { say: 'Mind the wheel, there. Mind the wheel.' }
        ],
        patrol: { x0: 62 * PG.TILE, x1: 82 * PG.TILE, y: 12 * PG.TILE + 10, dir: 1 } },
      { id: 'draper', sprite: 'street_man', x: 43 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        scene: 'act1.mock.draper',
        bark: [
          { say: 'A man answered me out of that book. I have not slept since.', if: ['keptSilence'] },
          { say: 'Take your bread and go, then.', if: ['mocked.draper'] },
          { say: 'Who will pay for the bread, neighbour?' }
        ] },
      { id: 'boy', sprite: 'child', x: 39 * PG.TILE, y: 9 * PG.TILE + 10, speed: 78,
        bark: [
          { say: 'Run, run! The sky is falling!' },
          { say: 'Mad as a March hare! Mad as a March hare!' }
        ],
        // He is not drifting: he is running the length of the row after a hoop,
        // turning at the lamp and running back, which is what a boy in a street
        // does all morning.
        route: [
          { x: 47 * PG.TILE, y: 9 * PG.TILE + 10, wait: 0.5 },
          { x: 34 * PG.TILE, y: 10 * PG.TILE + 8, wait: 0.9 }
        ] },
      { id: 'neighbour_a', sprite: 'pliable', x: 30 * PG.TILE, y: 7 * PG.TILE + 12,
        bark: [
          { say: 'Come back, Christian. Come back and be quiet.' }
        ] },
      { id: 'neighbour_b', sprite: 'obstinate', x: 48 * PG.TILE, y: 7 * PG.TILE + 12,
        bark: [
          { say: 'A week, I said. He will be back inside a week.', if: ['keptSilence'] },
          { say: 'You will be back inside a week.' }
        ] },
      { id: 'gig', sprite: 'carriage', x: 24 * PG.TILE, y: 9 * PG.TILE + 11, cellW: 80, cellH: 48,
        speed: 92, patrol: { x0: 18 * PG.TILE, x1: 106 * PG.TILE, y: 9 * PG.TILE + 11, dir: 1 } },
      { id: 'dog', sprite: 'dog', x: 33 * PG.TILE, y: 11 * PG.TILE + 12, cellW: 24, speed: 76,
        wander: { x0: 28 * PG.TILE, x1: 50 * PG.TILE, y0: 9 * PG.TILE, y1: 13 * PG.TILE + 12 } },
      { id: 'cat', sprite: 'cat', x: 26 * PG.TILE, y: 12 * PG.TILE + 14, cellW: 24 },
      // The hens work the gutter and go where they like until something comes at
      // them; then they go quickly, which is the whole difference between a hen
      // and a decoy.
      { id: 'hen_a', sprite: 'chicken', x: 61 * PG.TILE, y: 12 * PG.TILE + 12, cellW: 24, speed: 40,
        flee: { r: 44, speed: 2.6 },
        wander: { x0: 57 * PG.TILE, x1: 66 * PG.TILE, y0: 11 * PG.TILE, y1: 13 * PG.TILE + 10 } },
      { id: 'hen_b', sprite: 'chicken', x: 64 * PG.TILE, y: 12 * PG.TILE + 8, cellW: 24, speed: 40,
        flee: { r: 40, speed: 2.8 },
        wander: { x0: 57 * PG.TILE, x1: 66 * PG.TILE, y0: 12 * PG.TILE, y1: 13 * PG.TILE + 10 } },
      { id: 'hen_c', sprite: 'chicken', x: 68 * PG.TILE, y: 12 * PG.TILE + 4, cellW: 24, speed: 40,
        flee: { r: 48, speed: 2.4 },
        wander: { x0: 57 * PG.TILE, x1: 66 * PG.TILE, y0: 11 * PG.TILE, y1: 13 * PG.TILE + 10 } },

      // Two market stalls standing off the kerb, and the women who keep them.
      // A street at work is a street with goods in it: apples, a cheese, onions,
      // and somebody behind the counter to take the money.
      { id: 'stall_a', sprite: 'stall', cellW: 48, x: 28 * PG.TILE + 24, y: 9 * PG.TILE - 4,
        radius: 40 },
      { id: 'keeper_a', sprite: 'street_woman', x: 26 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        bark: [
          { say: 'Apples, two for a farthing. Two for a farthing.' },
          { say: 'They will not sell you a thing, dreamer, but I will.' }
        ],
        wander: { x0: 26 * PG.TILE, x1: 27 * PG.TILE + 12, y0: 7 * PG.TILE + 8, y1: 7 * PG.TILE + 14 } },
      { id: 'stall_b', sprite: 'stall', cellW: 48, x: 88 * PG.TILE + 24, y: 9 * PG.TILE - 4,
        radius: 40 },
      { id: 'keeper_b', sprite: 'street_woman', x: 91 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        bark: [
          { say: 'Cheese, and onions out of my own garden.' },
          { say: 'Mind the crate. Mind the crate, there.' }
        ],
        wander: { x0: 90 * PG.TILE, x1: 91 * PG.TILE + 12, y0: 7 * PG.TILE + 8, y1: 7 * PG.TILE + 14 } },

      // The draper's barrow goes down the row with a load on it, stands at his
      // door long enough to be loaded, and goes on: a delivery, not a decoration.
      { id: 'cart', sprite: 'handcart', cellW: 48, x: 8 * PG.TILE, y: 11 * PG.TILE + 12,
        speed: 34, block: false, radius: 0,
        route: [
          { x: 40 * PG.TILE, y: 11 * PG.TILE + 12, wait: 9 },
          { x: 96 * PG.TILE, y: 11 * PG.TILE + 12, wait: 3 },
          { x: 104 * PG.TILE, y: 12 * PG.TILE + 12, wait: 1.5 },
          { x: 8 * PG.TILE, y: 12 * PG.TILE + 12, wait: 2 },
          { x: 8 * PG.TILE, y: 11 * PG.TILE + 12, wait: 1 }
        ] },

      // The hoop the boy is after. It runs the same length of road a beat behind
      // him, because the boy is chasing it.
      { id: 'hoop', sprite: 'hoop', cellW: 16, x: 44 * PG.TILE, y: 9 * PG.TILE + 14,
        speed: 92, block: false, radius: 0,
        route: [
          { x: 46 * PG.TILE, y: 9 * PG.TILE + 14, wait: 0.6 },
          { x: 35 * PG.TILE, y: 10 * PG.TILE + 12, wait: 0.8 }
        ] },

      // The pail set down beside the well, lifted and set down again: it stands
      // on the pavement where a pail can stand, because the mouth of the well is
      // stone and a bucket hung inside it would be a bucket inside a wall.
      { id: 'pail', sprite: 'bucket', cellW: 16, x: 10 * PG.TILE + 8, y: 7 * PG.TILE + 14,
        block: false, radius: 0, speed: 12,
        route: [
          { x: 10 * PG.TILE + 8, y: 7 * PG.TILE + 14, wait: 2.4 },
          { x: 10 * PG.TILE + 8, y: 7 * PG.TILE + 10, wait: 2.4 }
        ] }
    ]
  });
})(window.PG);
