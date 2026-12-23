(function (PG) {
  'use strict';

  PG.content.scene('act1.stable.arrive', {
    mode: 'inline',
    entry: 'start',
    onEnter: [{ music: 'burden' }],
    beats: {
      start: [
        { if: { flag: 'loadedCart', then: 'loaded' } },
        { if: { flag: 'halfLoad', then: 'half' } },
        { goto: 'first' }
      ],
      first: [
        { text: 'The yard smells of straw and cold iron. The cart is backed into the cart-house with its shafts down, and the sacks are still on the floor where the last man put them.', who: 'narrator' },
        { text: 'There he is. The dreamer himself, come to see how a cart is loaded.', who: 'carter' },
        { text: 'Every man in this town thinks a load is a heap. It is not a heap. Put the heavy ones on the floor of the bed and the light ones over them, or the whole thing walks off the tail on the first hill.', who: 'carter' },
        { text: 'The sacks have their weights chalked on the neck. The lantern in the doorway is lit, because there is no loading after dark.', who: 'narrator' },
        { text: 'Tap the cart when you are ready to load it.', who: 'narrator' },
        { end: true }
      ],
      loaded: [
        { text: 'The cart stands loaded, the tail board up, the ropes down. The carter walks round it once with his hand on the load, the way a man greets a horse.', who: 'narrator' },
        { text: 'It will ride. Go on, then, before the light goes.', who: 'carter' },
        { end: true }
      ],
      half: [
        { text: 'The cart stands half loaded, and the lantern has been filled and hung up again. Nobody says anything about it.', who: 'narrator' },
        { text: 'We will do it by daylight, then. Go on. The road will wait for a cart; it will not wait for a man.', who: 'carter' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.stable.loaded', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The last sack goes over the top and sits down into the load with a sound like a door closing.', who: 'narrator' },
        { text: 'There. That is a load. A man could take that down to the bottom of the hill and never touch the reins.', who: 'carter' },
        { text: 'He put a hand flat on the sacks and pressed, and the cart did not so much as creak.', who: 'narrator' },
        { text: 'You learn the road by carrying something on it. Remember that when your bundle starts to talk to you.', who: 'carter' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.stable.half', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The wick sank into the oil and the yard went the colour of the inside of a hat.', who: 'narrator' },
        { text: 'Leave it. A half load in the dark is a broken axle by morning.', who: 'carter' },
        { text: 'He took the sack out of your hands himself, and set it down gently, which was somehow worse than being told off.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.stable.carter', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'loadedCart', then: 'loaded' } },
        { if: { flag: 'keptSilence', then: 'kept' } },
        { goto: 'plain' }
      ],
      loaded: [
        { text: 'A cart is the only argument the road ever listens to.', who: 'carter' },
        { end: true }
      ],
      kept: [
        { text: 'They tell me you answered the draper out of that book. I have carried his cloth for eleven years and never heard him quiet.', who: 'carter' },
        { text: 'If it is true, then say nothing to me. I have a living to make, and I would rather make it in ignorance.', who: 'carter' },
        { end: true }
      ],
      plain: [
        { text: 'The road is no place for a book, I said, and I will say it again when you come back.', who: 'carter' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.stable.cart', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'loadedCart', then: 'loaded' } },
        { if: { flag: 'halfLoad', then: 'half' } },
        { goto: 'empty' }
      ],
      loaded: [
        { text: 'The load sits down into the bed the way it was taught: meal and apples on the floor of it, salt on the top like a lid.', who: 'narrator' },
        { end: true }
      ],
      half: [
        { text: 'Three sacks in the bed and two on the floor, and the lantern hanging cold in the doorway.', who: 'narrator' },
        { end: true }
      ],
      empty: [
        { text: 'The cart is empty and the sacks are waiting. The carter has chalked the weights on them and gone to see to the horse.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The carter's yard: the cart-house he backs the cart into, and the stall end
  // where the harness hangs. Two rooms of thirteen tiles, the way the cottage and
  // the draper's house are built, so a house is always the same size of house.
  //
  //   W ceiling  f plaster  + wainscot  > boards  r straw mat  R window
  //   N n door  p shelf  g peg and harness  o barrel  c coffer  u stool  i pail
  const CART_HOUSE = [
    'WWWWWWWWWWWWW',
    'fffNffgppfRff',
    '+++n+++++++++',
    '>>>>>>>>>>>>>',
    '>>o>>>>>>>>>c',
    '>>>>>u>>>>>>>',
    '>>>>>>>>>>>>i',
    '>>>>>>>>>>>>>',
    '>>>>>>>>>>>>>'
  ];
  const STALL_END = [
    'WWWWWWRWWWWWW',
    'ffpppffffffff',
    '+++++++++++++',
    '>>>>>>>>>>>>>',
    '>g>>>>>>>>>>o',
    '>>>>>c>>>>>>>',
    '>>>rr>>>u>>>>',
    '>>>>>>>>>>>>>',
    '>>>>>>>>>>>>>'
  ];

  PG.content.zone('act1.stable', {
    name: "The Carter's Yard",
    act: 1,
    // The palace's rooms are past the cross and before the arming: he arrives in
    // the raiment, not in the load he left on the hill.
    road: 'raiment',
    kind: 'interior',
    tileset: 'interior',
    zoom: 2,
    exitAt: { x: 3 * PG.TILE, y: 1 * PG.TILE },
    exitTo: 'act1.street',
    // Back out through the gate he came in by, onto the step under it.
    exitSpawn: { x: 66 * PG.TILE + 8, y: 7 * PG.TILE + 12 },
    legend: {
      'W': { t: [3, 0], solid: true },                     // ceiling
      'f': { v: [[0, 0], [1, 0]], kind: 0, solid: true },   // plaster
      'R': { t: [2, 0], solid: true },                     // window
      '+': { t: [0, 2], solid: true },                     // wainscot
      '>': { t: [2, 2], kind: 0 },                         // boards
      'r': { t: [3, 2], kind: 0 },                         // straw mat
      'N': { t: [0, 3], solid: true },                     // door, top
      'n': { t: [1, 3], solid: true },                     // door, bottom
      'p': { t: [2, 5], solid: true },                     // shelf and pots
      'g': { t: [3, 5], solid: true },                     // peg and harness
      'c': { t: [0, 5], solid: true },                     // coffer, the feed bin
      'o': { t: [1, 5], solid: true },                     // barrel
      'u': { t: [7, 4], solid: true },                     // stool
      'i': { t: [7, 5], solid: true }                      // pail
    },
    rows: CART_HOUSE.map(function (line, y) { return line + STALL_END[y]; }),
    // He comes in at the gate and stands on the boards beside the cart, facing
    // the load and not the door he came through.
    start: { x: 6 * PG.TILE + 8, y: 4 * PG.TILE + 14 },
    entry: 'act1.stable.arrive',
    cast: [
      { id: 'carter', sprite: 'street_man', x: 10 * PG.TILE + 8, y: 7 * PG.TILE + 14,
        scene: 'act1.stable.carter',
        bark: [
          { say: 'Heavy ones under, dreamer. Heavy ones under.', if: ['loadedCart'] },
          { say: 'The lantern is lit. Get it in before the light goes.' }
        ] },
      { id: 'lad', sprite: 'child', x: 12 * PG.TILE + 8, y: 4 * PG.TILE + 14,
        bark: [
          { say: 'I hold the light. That is all I do. I hold the light.' }
        ] },
      // The cart itself, standing in the cart-house with its shafts down.
      { id: 'cart', sprite: 'handcart', cellW: 48, x: 8 * PG.TILE + 8, y: 5 * PG.TILE + 12,
        block: false, radius: 0 }
    ],
    props: [
      // The bed of the cart is the button. Tapping it walks him to the tail and
      // opens the loading; once the load is in, it only shows him what he loaded.
      { id: 'load', x: 8 * PG.TILE, y: 4 * PG.TILE, use: 'sacks',
        stand: { x: 8 * PG.TILE + 8, y: 7 * PG.TILE + 14 } }
    ]
  });
})(window.PG);
