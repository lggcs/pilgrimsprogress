(function (PG) {
  'use strict';

  PG.content.entry('a1.kingdom',
    'An endless kingdom, crowns and glory, and no more crying: the book says it, and He cannot lie.',
    [532, 560], 1);

  PG.content.scene('act1.talk.open', {
    mode: 'stage',
    entry: 'walk',
    onEnter: [{ music: 'road' }],
    beats: {
      walk: [
        { text: 'Christian and Pliable went talking over the plain.', who: 'narrator' },
        { text: 'Come, neighbour Christian; since there are none but us two here, tell me further what the things are, and how to be enjoyed, whither we are going.', who: 'pliable' },
        { text: 'I can better conceive of them with my mind than speak of them with my tongue. But since you are desirous to know, I will read of them in my book.', who: 'christian' },
        { sfx: 'page' },
        { goto: 'book' }
      ],
      book: [
        { text: 'And do you think that the words of your book are certainly true?', who: 'pliable' },
        { text: 'Yes, verily; for it was made by Him that cannot lie. [Titus 1:2]', who: 'christian' },
        { choice: {
          prompt: 'He is listening. How much do you tell him?',
          options: [
            { intent: 'answer', say: 'There is an endless kingdom to be inhabited.', goto: 'kingdom' },
            { intent: 'ask', say: 'What do you hope for, where you are going?', goto: 'askhim' },
            { intent: 'listen', say: 'Read it to him instead of saying it.', goto: 'read' }
          ]
        } }
      ],
      kingdom: [
        { text: 'There is an endless kingdom to be inhabited, and everlasting life to be given us, that we may inhabit that kingdom for ever. [Isa. 45:17; John 10:28,29]', who: 'christian' },
        { text: 'There are crowns and glory to be given us, and garments that will make us shine like the sun in the firmament of heaven. [2 Tim. 4:8; Rev. 3:4; Matt. 13:43]', who: 'christian' },
        { text: 'There shall be no more crying, nor sorrow: for He that is owner of the place will wipe all tears from our eyes. [Isa. 25.6-8; Rev. 7:17, 21:4]', who: 'christian' },
        { journal: 'a1.kingdom' },
        { trust: ['pliable', 1] },
        { goto: 'company' }
      ],
      askhim: [
        { text: 'Pliable stopped walking, which he had not done all morning.', who: 'narrator' },
        { text: 'I hope to be safe, said Pliable. I hope not to be a fool in front of my neighbours. I had not thought past that.', who: 'pliable' },
        { text: 'Then come and see a country where nobody is a fool, and no one is laughed at at the door.', who: 'christian' },
        { trust: ['pliable', 1] },
        { goto: 'company' }
      ],
      read: [
        { text: 'He read aloud as they walked, and his voice was steady, and the words did what the words do.', who: 'narrator' },
        { journal: 'a1.kingdom' },
        { trust: ['pliable', 1] },
        { goto: 'company' }
      ],
      company: [
        { text: 'And what company shall we have there?', who: 'pliable' },
        { text: 'There we shall be with seraphims and cherubims, creatures that will dazzle your eyes to look on them. [Isa. 6:2] And thousands and ten thousands that have gone before us; none of them hurtful, but loving and holy.', who: 'christian' },
        { text: 'The hearing of this is enough to ravish one\u2019s heart. But are these things to be enjoyed? How shall we get to be sharers thereof?', who: 'pliable' },
        { text: 'If we be truly willing to have it, He will bestow it upon us freely.', who: 'christian' },
        { goto: 'pace' }
      ],
      pace: [
        { text: 'Well, my good companion, glad am I to hear of these things: come on, let us mend our pace.', who: 'pliable' },
        { text: 'I cannot go so fast as I would, by reason of this burden that is on my back.', who: 'christian' },
        { text: 'They had ended this talk, and were got to the further end of the plain, when the ground under them changed.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.talk.doubt', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Pliable walks a little ahead, then a little behind, then beside again, like a man testing ice.', who: 'narrator' },
        { text: 'And if it should all be nothing? If we get there and there is only a field?', who: 'pliable' },
        { choice: {
          prompt: '',
          options: [
            { intent: 'answer', say: 'Then I shall have walked a great deal for nothing, and be no worse than I am now.', goto: 'a' },
            { intent: 'listen', say: 'Let the question stand. It is an honest one.', goto: 'b' },
            { intent: 'yield', say: 'Then go home, and I will go on alone.', goto: 'c' }
          ]
        } }
      ],
      a: [
        { text: 'Pliable considered this for a hundred paces, and found he could not fault it.', who: 'narrator' },
        { trust: ['pliable', 1] },
        { end: true }
      ],
      b: [
        { text: 'They walked on in silence, and the silence was not comfortable, but it was not a quarrel either.', who: 'narrator' },
        { trust: ['pliable', 1] },
        { end: true }
      ],
      c: [
        { text: 'I did not say I would go home, said Pliable, and his voice was small. But he looked back at the city for a long time.', who: 'narrator' },
        { trust: ['pliable', -1] },
        { end: true }
      ]
    }
  });

  PG.content.zone('act1.talk', {
    name: 'The Plain, Further Out',
    act: 1,
    kind: 'plain',
    tileset: 'field',
    screens: [
      { kind: 'plain', seed: 41 },
      { kind: 'plain', seed: 42 },
      { kind: 'plain', seed: 43 },
      { kind: 'plain', seed: 44 },
      { kind: 'plain', seed: 45 }
    ],
    start: { x: 40, y: 10 * PG.TILE + 12 },
    entry: 'act1.talk.open',
    exitTo: 'act1.slough',
    // Further from the city the road empties: one tree, a trunk to lean on, a
    // broken run of wall, and a second tree at the end where the ground starts
    // to soften towards the slough.
    patches: [
      { x: 22, y: 13, rows: ['j'] },
      { x: 56, y: 4, rows: ['h'] },
      { x: 56, y: 5, rows: ['p'] },
      { x: 92, y: 13, rows: ['bbbbbbbbbbbb'] },
      { x: 116, y: 4, rows: ['h'] },
      { x: 116, y: 5, rows: ['p'] }
    ],
    cast: [
      // He walks the road with him now — a step and a half behind, on ground
      // Christian has already trodden, stopping when Christian stops.
      {
        id: 'pliable', sprite: 'pliable',
        x: 40 - 26, y: 10 * PG.TILE + 10,
        follow: { gap: 26 }, speed: 62, block: false,
        scene: 'act1.talk.doubt'
      }
    ]
  });
})(window.PG);
