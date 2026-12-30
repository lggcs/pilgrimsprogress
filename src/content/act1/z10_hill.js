(function (PG) {
  'use strict';

  PG.content.entry('a1.salvation',
    'The highway up which Christian was to go was fenced on either side with a wall, and that wall was called Salvation.', [980, 470], 1);
  PG.content.entry('a1.cross',
    'Just as Christian came up with the cross, his burden loosed from off his shoulders, and fell from off his back, and began to tumble, till it came to the mouth of the sepulchre, where it fell in.', [1040, 430], 1);

  // The climb. Bunyan gives the wall a name and the load a weight, and both are
  // the scene: the road is fenced, and the running is not easy.
  PG.content.scene('act1.hill.climb', {
    mode: 'inline',
    entry: 'wall',
    beats: {
      wall: [
        { text: 'Now I saw in my dream, that the highway up which Christian was to go, was fenced on either side with a wall, and that wall was called Salvation. [Isa. 26:1]', who: 'narrator' },
        { text: 'Up this way, therefore, did burdened Christian run, but not without great difficulty, because of the load on his back.', who: 'narrator' },
        { journal: 'a1.salvation' },
        { goto: 'climb' }
      ],
      climb: [
        { text: 'The wall is laid dry, stone on stone, and it goes on as far as the road does. He put his hand out and walked with his fingers on it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The cross, and the whole of the book in twenty lines. Every sentence here is
  // Bunyan's, and the three who come keep their own words.
  PG.content.scene('act1.hill.cross', {
    mode: 'stage',
    entry: 'ascend',
    onEnter: [
      { music: 'relief', part: 2 },
      { call: function () { PG.world.haltPlayer(); } }
    ],
    beats: {
      ascend: [
        { text: 'He ran thus till he came at a place somewhat ascending, and upon that place stood a cross, and a little below, in the bottom, a sepulchre.', who: 'narrator' },
        { goto: 'loose' }
      ],
      loose: [
        { text: 'So I saw in my dream, that just as Christian came up with the cross, his burden loosed from off his shoulders, and fell from off his back, and began to tumble.', who: 'narrator' },
        { call: function () { PG.world.looseBurden(); } },
        { sfx: 'burden' },
        { wait: 1.7 },
        { text: 'And so continued to do, till it came to the mouth of the sepulchre, where it fell in, and I saw it no more.', who: 'narrator' },
        { call: function () {
          PG.flags.set('crossed');
          PG.world.dress();
        } },
        { journal: 'a1.cross' },
        { goto: 'glad' }
      ],
      glad: [
        { text: 'He hath given me rest by his sorrow, and life by his death.', who: 'christian' },
        { text: 'Then was Christian glad and lightsome, and said it with a merry heart. Then he stood still awhile to look and wonder; for it was very surprising to him, that the sight of the cross should thus ease him of his burden.', who: 'narrator' },
        { text: 'He looked therefore, and looked again, even till the springs that were in his head sent the waters down his cheeks. [Zech. 12:10]', who: 'narrator' },
        // His weeping is where this page ends. The three who come to him are on the
        // road now, one under each cross, and each answers to his own tap: the page
        // says who arrived, and the taps say what each of them says.
        { call: function () { PG.world.shiningOnes(); } },
        { text: 'Now, as he stood looking and weeping, behold three Shining Ones came to him and saluted him with "Peace be unto thee".', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The three who come to him while he weeps. Bunyan gives them one at a time and
  // each has his own word out of the book -- Mark's forgiveness, Zechariah's change
  // of raiment, the mark and the roll of Ephesians -- so each is his own page and
  // the next one is the only one lit. Nothing here narrates their going: they go
  // once, on the line that says they go, and no line is said twice.
  PG.content.scene('act1.hill.shining1', {
    mode: 'inline',
    entry: 'speak',
    beats: {
      speak: [
        { text: 'Thy sins be forgiven thee. [Mark 2:5]', who: 'shining1' },
        { set: 'seenShining1' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.hill.shining2', {
    mode: 'inline',
    entry: 'speak',
    beats: {
      speak: [
        { text: 'I have stripped thee of thy rags, and clothed thee with change of raiment. [Zech. 3:4]', who: 'shining2' },
        { set: 'seenShining2' },
        { end: true }
      ]
    }
  });

  // The third sets the mark and gives him the roll, and on that line they go their
  // way: the page hides them as it says so, so the empty road and the words are the
  // same moment. Then he leaps and sings, and the first act is done.
  PG.content.scene('act1.hill.shining3', {
    mode: 'stage',
    entry: 'speak',
    beats: {
      speak: [
        { text: 'I have set a mark on thy forehead, and given thee a roll with a seal upon it, which thou shalt look on as thou runnest, and give in at the Celestial Gate. [Eph. 1:13]', who: 'shining3' },
        { give: 'roll' },
        { set: 'seenShining3' },
        { text: 'So they went their way.', who: 'narrator' },
        { call: function () { PG.world.shiningGone(); } },
        { text: 'Then Christian gave three leaps for joy, and went on singing.', who: 'narrator' },
        { sfx: 'leap' },
        { set: ['act1.done', 'raiment'] },
        { trust: ['christian', 1] },
        { text: 'Thus far I did come laden with my sin; Nor could aught ease the grief that I was in Till I came hither. What a place is this! Must here be the beginning of my bliss?', who: 'christian', stage: true },
        { end: true }
      ]
    }
  });

  PG.content.zone('act1.hill', {
    name: 'The Cross',
    act: 1,
    kind: 'hill',
    music: 'hill',
    tileset: 'field',
    // The hill's own green, cells 87 and 88: a wildflower for the verges and a
    // sapling for the bank above the wall. They are declared in the zone rather
    // than in the field legend, because the legend is full and because they are
    // this climb's plants. On every other zone 'g' and 'i' are the signpost, which
    // is what the hill had been dressed with until its banks came up in posts.
    legend: {
      'g': { t: [7, 10], solid: true },
      'i': { t: [6, 10], solid: true }
    },
    screens: [
      { kind: 'hill', seed: 91 },
      { kind: 'hill', seed: 92 },
      { kind: 'hill', seed: 93 }
    ],
    // The frame sits a tile above his feet here, because this level is about what
    // stands over the road and not about the road.
    camY: -16,
    patches: [
      // Three crosses on the rise, because Golgotha had three: the two thieves
      // either side and the middle one his. Each cross is one column of tiles --
      // arms, shaft, and under the middle one a socketed stone -- because a cross
      // laid out across columns reads as loose pieces and not as a cross. The
      // middle one is set a course higher than the pair, and they stand at the
      // opening in the wall, so the road brings him to that one.
      { x: 54, y: 7, rows: ['.,,'] },
      { x: 66, y: 7, rows: [',,.'] },
      { x: 54, y: 8, rows: [',,...,..,'] },
      { x: 61, y: 6, rows: ['..,....'] },
      { x: 61, y: 7, rows: ['.,...,,'] },
      { x: 61, y: 8, rows: ['..,....'] },
      { x: 60, y: 9, rows: ['.,.....,.'] },
      { x: 55, y: 6, rows: ['O'] },
      { x: 55, y: 7, rows: ['P'] },
      { x: 62, y: 5, rows: ['O'] },
      { x: 62, y: 6, rows: ['P'] },
      { x: 62, y: 7, rows: ['Q'] },
      { x: 67, y: 6, rows: ['O'] },
      { x: 67, y: 7, rows: ['P'] },
      // The Sepulchre, a little below and in the bottom: rock breaking out of the
      // near bank with the tomb cut into it, its mouth open on the road.
      { x: 70, y: 12, rows: ['\\"\\'] },
      { x: 70, y: 13, rows: ["\\'\\"] },
      { x: 69, y: 13, rows: ['..'] },
      { x: 73, y: 13, rows: ['..'] },
      // Wayside dressing, so the climb has places in it and not only a wall. The
      // green here is the zone's own: 'i' a wildflower, 'g' a sapling.
      { x: 18, y: 6, rows: ['i.i'] },
      { x: 34, y: 14, rows: ['cdcdcdcdcd'] },
      { x: 46, y: 5, rows: ['g.i'] },
      { x: 47, y: 14, rows: ['o.o'] },
      { x: 78, y: 6, rows: ['i.g'] },
      { x: 79, y: 14, rows: ['...o...'] }
    ],
    start: { x: 40, y: 10 * PG.TILE + 12 },
    entry: 'act1.hill.climb',
    // The way on from the cross is down the hill, and the hill lets him down at
    // the armoury door: the valley is not entered in the coat he was clothed in.
    exitTo: 'act1.armoury',
    // The place speaks: walking up to the footing of the cross is the scene.
    triggers: [
      { x: 62 * PG.TILE - 12, w: PG.TILE + 24, scene: 'act1.hill.cross', once: 'crossed' }
    ],
    cast: [
      { id: 'burden', sprite: 'burden', cellW: 24, cellH: 24, x: 1000, y: 140, hidden: true, block: false, radius: 0 },
      // The three stand on the road under the three crosses, one to a column, and
      // they speak in the order Bunyan brings them: the first's word is Mark's
      // forgiveness, the second's Zechariah's change of raiment, the third's the
      // mark and the roll. Each waits for the one before him, so the second cannot
      // speak over the first and only the next is lit.
      { id: 'shining1', sprite: 'shining', x: 55 * PG.TILE + 8, y: 10 * PG.TILE + 12, hidden: true, block: false, scene: 'act1.hill.shining1' },
      { id: 'shining2', sprite: 'shining', x: 62 * PG.TILE + 8, y: 10 * PG.TILE + 12, hidden: true, block: false, scene: 'act1.hill.shining2', needs: 'seenShining1' },
      { id: 'shining3', sprite: 'shining', x: 67 * PG.TILE + 8, y: 10 * PG.TILE + 12, hidden: true, block: false, scene: 'act1.hill.shining3', needs: 'seenShining2' }
    ]
  });

  PG.content.scene('act1.hill.shining', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'They are gone as quickly as they came, and the mark on his forehead stays.', who: 'narrator' },
        { text: 'Look on the roll as thou runnest, and give it in at the Celestial Gate. [Eph. 1:13]', who: 'shining3' },
        { end: true }
      ]
    }
  });
})(window.PG);
