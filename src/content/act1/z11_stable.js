(function (PG) {
  'use strict';

  PG.content.entry('a1.cartHill',
    "The carter loads the King's materials for the Slough: rubble and lime on the floor of the bed, gravel and straw over them, and the books on top. They go in, and it is the Slough still.", [641], 1);
  PG.content.entry('a1.cartCount',
    'The carter loads for the count, not the hill. The surveyors pay by the load, and this one will be off the tail before the bottom.', [641], 1);

  PG.content.scene('act1.stable.arrive', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'loadedCart', then: 'loaded' } },
        { if: { flag: 'halfLoad', then: 'half' } },
        { goto: 'first' }
      ],
      first: [
        { text: 'The yard smells of wet straw and paper. The cart is backed into the cart-house with its shafts down, and five roped bales stand on the boards, each one chalked with its weight.', who: 'narrator' },
        { text: 'The top bale is split, and a quire of printed paper shows through the rope.', who: 'narrator' },
        { text: 'You are the man with the book. I have heard of you.', who: 'carter' },
        { text: 'I carry books myself. That is the joke, if you want it.', who: 'carter' },
        { text: 'Do they mend it? The mire?', who: 'lad' },
        { text: 'No.', who: 'carter' },
        { text: 'Then why do we carry them?', who: 'lad' },
        { text: 'The surveyors pay by the load.', who: 'carter' },
        { text: 'The lad lit the lantern and set it in the doorway, because there is no loading after dark.', who: 'narrator' },
        { text: 'Heavy ones under. The books ride on top, where the surveyors can count them before they go in.', who: 'carter' },
        { text: 'He looked at the burden on your back once, and did not offer to help.', who: 'narrator' },
        { text: 'That is not one of mine. A cart is for goods.', who: 'carter' },
        { goto: 'ask' }
      ],
      ask: [
        { choice: {
          prompt: 'The carter waits with the chalk in his hand.',
          options: [
            { intent: 'answer', say: 'Load her for the hill.', set: 'loadForHill', goto: 'hill' },
            { intent: 'ask', say: 'Why is the mire not mended?', goto: 'why' },
            { intent: 'refuse', say: 'Load her for the count.', set: 'loadForCount', goto: 'count' }
          ]
        } }
      ],
      why: [
        { text: "Sixteen hundred years, they say. My grandfather's grandfather hauled for the surveyors, and his before him.", who: 'carter' },
        { text: "Wholesome instructions, the surveyors call it. Sermons, catechisms, psalters, the King's book by the gross. It goes into the mire and the mire stays mire.", who: 'carter' },
        { text: 'They pay by the load. That is the whole of the argument.', who: 'carter' },
        { goto: 'ask' }
      ],
      hill: [
        { text: 'Heavy ones under, then. The books ride on top, where the surveyors can count them before they go in.', who: 'carter' },
        { text: 'Tap the cart when you are ready.', who: 'narrator' },
        { end: true }
      ],
      count: [
        { text: 'Load her as she lies. The surveyors count loads, not axles.', who: 'carter' },
        { text: 'Tap the cart when you are ready.', who: 'narrator' },
        { end: true }
      ],
      loaded: [
        { text: 'The cart stands loaded, the tailboard up, the ropes down. The carter walks round it once with his hand on the load, the way a man greets a horse.', who: 'narrator' },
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
        { if: { flag: 'loadedQuick', then: 'quick', else: 'hill' } }
      ],
      hill: [
        { text: 'The last bale goes over the top and sits down into the load with a sound like a door closing.', who: 'narrator' },
        { text: 'There. That is a load. She will take the hill.', who: 'carter' },
        { text: 'He put a hand flat on the books and pressed, and the cart did not so much as creak.', who: 'narrator' },
        { text: 'It will go into the mire with the rest. The surveyors will have their count.', who: 'carter' },
        { text: 'He did not look at the burden on your back. A cart is for goods.', who: 'narrator' },
        { journal: 'a1.cartHill' },
        { end: true }
      ],
      quick: [
        { text: 'The last bale drops on and the tailboard takes the weight with a knock.', who: 'narrator' },
        { text: 'That is a load for the count, not for the hill.', who: 'carter' },
        { text: 'It will be off the tail before the bottom. But it is loaded, and the surveyors pay for loaded.', who: 'carter' },
        { text: 'The lad looked at the tailboard and said nothing.', who: 'narrator' },
        { journal: 'a1.cartCount' },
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
        { text: 'He took the bale out of your hands himself, and set it down gently, which was somehow worse than being told off.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.stable.carter', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'loadedTrue', then: 'true' } },
        { if: { flag: 'loadedQuick', then: 'quick' } },
        { if: { flag: 'halfLoad', then: 'half' } },
        { if: { flag: 'keptSilence', then: 'kept' } },
        { goto: 'plain' }
      ],
      true: [
        { text: 'The load went down whole. The surveyors will have their count.', who: 'carter' },
        { end: true }
      ],
      quick: [
        { text: 'It went off the tail on the hill. The surveyors paid all the same.', who: 'carter' },
        { end: true }
      ],
      half: [
        { text: 'We load by daylight now.', who: 'carter' },
        { end: true }
      ],
      kept: [
        { text: 'They tell me you answered the draper out of that book. I have carried his cloth for eleven years and never heard him quiet.', who: 'carter' },
        { text: 'If it is true, then say nothing to me. I have a living to make, and I would rather make it in ignorance.', who: 'carter' },
        { end: true }
      ],
      plain: [
        { text: 'The road is no place for a book, I said, and I will say it again when you come back.', who: 'carter' },
        { text: 'I carry them for the surveyors. That is not the same as reading them.', who: 'carter' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.stable.cart', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'loadedTrue', then: 'whole' } },
        { if: { flag: 'loadedQuick', then: 'quick' } },
        { if: { flag: 'halfLoad', then: 'half' } },
        { goto: 'empty' }
      ],
      whole: [
        { text: 'The load sits down into the bed the way it was taught: rubble on the floor of it, lime over, the books on top like a lid.', who: 'narrator' },
        { end: true }
      ],
      quick: [
        { text: 'The books are on the bottom, the rubble riding over them, and the tailboard straining at the ropes.', who: 'narrator' },
        { end: true }
      ],
      half: [
        { text: 'Three bales in the bed and two on the floor, and the lantern hanging cold in the doorway.', who: 'narrator' },
        { end: true }
      ],
      empty: [
        { text: 'The cart is empty and the bales are waiting. The carter has chalked the weights on them and gone to see to the horse.', who: 'narrator' },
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
    // A yard off the street, before the wicket gate and long before the hill: he
    // still carries the load. The armoury past the cross is the one interior that
    // dresses him in the raiment.
    road: 'burden',
    kind: 'interior',
    music: 'stable',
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
          { say: 'The load went down whole. The surveyors had their count.', if: ['loadedTrue'] },
          { say: 'It went off the tail on the hill. The surveyors paid all the same.', if: ['loadedQuick'] },
          { say: 'We load by daylight now.', if: ['halfLoad'] },
          { say: 'Heavy ones under, dreamer. Heavy ones under.', if: ['loadedCart'] },
          { say: 'The lantern is lit. Get it in before the light goes.' }
        ] },
      { id: 'lad', sprite: 'child', x: 12 * PG.TILE + 8, y: 4 * PG.TILE + 14,
        bark: [
          { say: 'The books ride on top. They are the first thing the mire takes.', if: ['loadedTrue'] },
          { say: 'The tailboard is still open.', if: ['loadedQuick'] },
          { say: 'I hold the light. That is all I do. I hold the light.' }
        ] },
      // The cart itself, standing in the cart-house with its shafts down.
      { id: 'cart', sprite: 'handcart', cellW: 48, x: 8 * PG.TILE + 8, y: 5 * PG.TILE + 12,
        block: false, radius: 0 }
    ],
    props: [
      // The bed of the cart is the button. Tapping it walks him to the tail and
      // opens the loading; once the load is in, it only shows him what he loaded.
      // `hit` is the whole handcart's drawn rectangle, so the bed, the wheels and
      // the shafts all answer a thumb and not only the cell at the middle of it.
      { id: 'load', x: 8 * PG.TILE, y: 4 * PG.TILE, use: 'sacks',
        hit: { x: 7 * PG.TILE, y: 3 * PG.TILE + 12, w: 48, h: 32 },
        mark: { x: 8 * PG.TILE + 8, y: 4 * PG.TILE + 12 },
        stand: { x: 8 * PG.TILE + 8, y: 7 * PG.TILE + 14 } }
    ]
  });
})(window.PG);
