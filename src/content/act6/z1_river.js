(function (PG) {
  'use strict';

  // The last water. Bunyan puts a river between the pilgrims and the gate with
  // no bridge over it, and the crossing is the only place in the book where
  // Christian is afraid: he goes down in the deep and comes up half dead, and
  // Hopeful holds his head above it. The level is the water's width and nothing
  // else -- there is no way round and no lever to pull, because the book gives
  // none -- so the whole of it is played out in four spoken stations: the bank,
  // the crossing, the far side, and the climb.
  PG.content.entry('a6.river',
    'Now, I further saw, that betwixt them and the gate was a river, but there was no bridge to go over: the river was very deep. At the sight, therefore, of this river, the Pilgrims were much stunned; but the men that went in with them said, You must go through, or you cannot come at the gate.', [2740, 470], 6);
  PG.content.entry('a6.cross',
    'They then addressed themselves to the water and, entering, Christian began to sink, and crying out to his good friend Hopeful, he said, I sink in deep waters; the billows go over my head, all his waves go over me! Selah.', [2760, 480], 6);
  PG.content.entry('a6.far',
    'Now, upon the bank of the river, on the other side, they saw the two shining men again, who there waited for them; wherefore, being come out of the river, they saluted them, saying, We are ministering spirits, sent forth to minister for those that shall be heirs of salvation.', [2780, 470], 6);
  PG.content.entry('a6.talk',
    'The talk they had with the Shining Ones was about the glory of the place; who told them that the beauty and glory of it was inexpressible.', [2800, 460], 6);

  // The bank: no bridge, and the waters deeper or shallower as he believes.
  PG.content.scene('act6.river.bank', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawDeathRiver', then: 'again' } },
        { text: 'Now, I further saw, that betwixt them and the gate was a river, but there was no bridge to go over: the river was very deep. At the sight, therefore, of this river, the Pilgrims were much stunned; but the men that went in with them said, You must go through, or you cannot come at the gate.', who: 'narrator' },
        { text: 'The Pilgrims then began to inquire if there was no other way to the gate.', who: 'narrator' },
        {
          choice: {
            prompt: 'There is a river between you and the gate.',
            options: [
              { intent: 'ask', say: 'Is there no other way to the gate?', goto: 'way' },
              { intent: 'yield', say: 'Then we must go through.', goto: 'through' }
            ]
          }
        }
      ],
      way: [
        { text: 'To which they answered, Yes; but there hath not any, save two, to wit, Enoch and Elijah, been permitted to tread that path since the foundation of the world, nor shall, until the last trumpet shall sound. [1 Cor. 15:51,52]', who: 'narrator' },
        { goto: 'depth' }
      ],
      through: [
        { text: 'So they looked this way and that, but no way could be found by them by which they might escape the river.', who: 'narrator' },
        { goto: 'depth' }
      ],
      depth: [
        { text: 'Then they asked the men if the waters were all of a depth. They said: No; yet they could not help them in that case; for, said they, you shall find it deeper or shallower as you believe in the King of the place.', who: 'narrator' },
        { set: 'sawDeathRiver' },
        { journal: 'a6.river' },
        { end: true }
      ],
      again: [
        { text: 'The river runs from the hills to the gate, and there is no bridge over it, and the water is very deep.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The crossing. The book's darkest passage: he loses his senses in the water,
  // and Hopeful, who can feel the bottom, answers him with the seventy-third
  // Psalm and then with Isaiah.
  PG.content.scene('act6.river.cross', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'crossedRiver', then: 'again' } },
        { text: 'They then addressed themselves to the water and, entering, Christian began to sink, and crying out to his good friend Hopeful, he said, I sink in deep waters; the billows go over my head, all his waves go over me! Selah.', who: 'narrator' },
        { text: 'Then said the other, Be of good cheer, my brother, I feel the bottom, and it is good.', who: 'hopeful' },
        { text: 'Then said Christian, Ah! my friend, the sorrows of death hath compassed me about; I shall not see the land that flows with milk and honey; and with that a great darkness and horror fell upon Christian, so that he could not see before him.', who: 'narrator' },
        { text: 'Also here he in great measure lost his senses, so that he could neither remember nor orderly talk of any of those sweet refreshments that he had met with in the way of his pilgrimage.', who: 'narrator' },
        // The one moment in the book when he is under the water and not merely in
        // it. He goes down at "quite gone down" and the next line brings him up;
        // the hold is timed rather than flagged, so a reader who leaves the page
        // open still sees him rise, and a scene cut short cannot drown him.
        { call: function () { if (PG.world) PG.world.wadeUnder(4.2); } },
        { text: 'Hopeful, therefore, here had much ado to keep his brother\'s head above water; yea, sometimes he would be quite gone down, and then, ere a while, he would rise up again half dead.', who: 'narrator' },
        { call: function () { if (PG.world) PG.world.wadeUnder(0); } },
        { text: 'Brother, I see the gate, and men standing by to receive us.', who: 'hopeful' },
        { text: 'It is you, it is you they wait for; you have been Hopeful ever since I knew you. Surely if I was right he would now arise to help me; but for my sins he hath brought me into the snare, and hath left me.', who: 'christian' },
        { text: 'My brother, you have quite forgot the text, where it is said of the wicked, "There are no bands in their death, but their strength is firm. They are not in trouble as other men, neither are they plagued like other men." [Ps. 73:4,5] These troubles and distresses that you go through in these waters are no sign that God hath forsaken you; but are sent to try you, whether you will call to mind that which heretofore you have received of his goodness, and live upon him in your distresses.', who: 'hopeful' },
        { text: 'Then I saw in my dream, that Christian was as in a muse a while. To whom also Hopeful added this word, Be of good cheer, Jesus Christ maketh thee whole.', who: 'narrator' },
        { text: 'Oh, I see him again! and he tells me, "When thou passest through the waters, I will be with thee, and through the rivers, they shall not overflow thee." [Isa. 43:2]', who: 'christian' },
        { text: 'Then they both took courage, and the enemy was after that as still as a stone, until they were gone over. Christian therefore presently found ground to stand upon, and so it followed that the rest of the river was but shallow. Thus they got over.', who: 'narrator' },
        { set: 'crossedRiver' },
        { journal: 'a6.cross' },
        { end: true }
      ],
      again: [
        { text: 'The water is shallow here now, and the far bank is close, and the gate stands above it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The far bank: the two men waiting, and the garments left in the river.
  PG.content.scene('act6.river.far', {
    mode: 'stage',
    entry: 'start',
    onEnter: [{ music: 'city', part: 2 }],
    beats: {
      start: [
        { if: { flag: 'metFarMen', then: 'again' } },
        { text: 'Now, upon the bank of the river, on the other side, they saw the two shining men again, who there waited for them; wherefore, being come out of the river, they saluted them, saying, We are ministering spirits, sent forth to minister for those that shall be heirs of salvation. [Heb. 1:14] Thus they went along towards the gate.', who: 'narrator' },
        { text: 'Now you must note that the city stood upon a mighty hill, but the Pilgrims went up that hill with ease, because they had these two men to lead them up by the arms; also, they had left their mortal garments behind them in the river, for though they went in with them, they came out without them.', who: 'narrator' },
        { set: 'metFarMen' },
        { journal: 'a6.far' },
        { end: true }
      ],
      again: [
        { text: 'The two men wait on the bank with their hands out, and the water behind them is empty of everything they carried into it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The climb, and what the shining ones say the place is.
  PG.content.scene('act6.river.talk', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'heardCityTalk', then: 'again' } },
        { text: 'They therefore went up through the regions of the air, sweetly talking as they went, being comforted, because they safely got over the river, and had such glorious companions to attend them.', who: 'narrator' },
        { text: 'The talk they had with the Shining Ones was about the glory of the place; who told them that the beauty and glory of it was inexpressible. There, said they, is the Mount Zion, the heavenly Jerusalem, the innumerable company of angels, and the spirits of just men made perfect. [Heb. 12:22-24]', who: 'narrator' },
        { text: 'You are going now, said they, to the paradise of God, wherein you shall see the tree of life, and eat of the never-fading fruits thereof; and when you come there, you shall have white robes given you, and your walk and talk shall be every day with the King, even all the days of eternity. [Rev. 2:7, 3:4, 21:4,5]', who: 'shining' },
        { text: 'There you shall not see again such things as you saw when you were in the lower region upon the earth, to wit, sorrow, sickness, affliction, and death, for the former things are passed away.', who: 'shining' },
        { text: 'You must there receive the comforts of all your toil, and have joy for all your sorrow; you must reap what you have sown, even the fruit of all your prayers, and tears, and sufferings for the King by the way. [Gal. 6:7] In that place you must wear crowns of gold, and enjoy the perpetual sight and vision of the Holy One, for there you shall see him as he is. [1 John 3:2]', who: 'narrator' },
        { set: 'heardCityTalk' },
        { journal: 'a6.talk' },
        { end: true }
      ],
      again: [
        { text: 'The hill goes up and the men keep hold of their arms, and above them the gate stands open in the wall of the city.', who: 'narrator' }
      ]
    }
  });

  PG.content.scene('look.deathriver', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A river with no bridge, running down out of the hills and past the wall of the city. It is not wide. It is very deep.', who: 'narrator' },
        { text: 'Two men have gone over it before without boats, Enoch and Elijah, and the men who stand at the bank say the water is deeper or shallower as a man believes in the King of the place.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act6.river', {
    name: 'The River of Death',
    act: 6,
    kind: 'plain',
    music: 'river',
    tileset: 'field',
    // Every printable character is already spent on the world's own tile sets,
    // so a level that needs a tile of its own says so here, the way the castle
    // does. The river borrows three: 'w', Bunyan's own word for water, for the
    // channel, and 'Q' and 'R' for the near and far bank. The plain screens this
    // level lays never use any of them, and the channel is the one tile in the
    // game that moves -- three atlas frames stepped by the row a cell stands on,
    // so the crests run down the water instead of blinking where they stand.
    legend: {
      'w': { t: [3, 2], frames: [[4, 2], [5, 2], [6, 2]], kind: 2 },  // 20 blue, 21-23 running
      'Q': { t: [7, 2], kind: 0 },                                   // 24 near bank
      'R': { t: [4, 3], kind: 0 }                                    // 29 far bank
    },
    screens: [
      { kind: 'plain', seed: 280 },
      { kind: 'plain', seed: 281 },
      { kind: 'plain', seed: 282 }
    ],
    camY: -4,
    // The water is deeper than the mire is soft. It takes a man's stride down to
    // a wade, which is what makes the crossing the level's one act, and lets go
    // the moment he has the far bank under him.
    bands: [
      { x: 54 * PG.TILE, w: 18 * PG.TILE, slow: 0.55 }
    ],
    patches: [
      // The river: it comes down out of the hedge at the top of the map and runs
      // past the bottom of the frame, so the road walks straight into it and out
      // the other side. No bridge, no stones, no ford -- the book allows none.
      // It is water and not the slough's mud: a wet bank either side, and
      // sixteen tiles of open channel between them.
      { x: 54, y: 0, rows: [
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR',
        'QwwwwwwwwwwwwwwwwR'
      ] },
      // Reeds standing at the water's edge on both sides.
      { x: 53, y: 4, rows: ['V', 'V', 'V', 'V', 'V', 'V', 'V', 'V', 'V', 'V', 'V'] },
      { x: 72, y: 4, rows: ['V', 'V', 'V', 'V', 'V', 'V', 'V', 'V', 'V', 'V', 'V'] },
      // A stand of sedge where the bank is soft, and one sunken beam on the near
      // side: somebody tried to bridge this once and the river took it.
      { x: 46, y: 13, rows: ['YY'] },
      { x: 47, y: 14, rows: ['YYY'] },
      { x: 72, y: 3, rows: ['YY'] },
      { x: 34, y: 12, rows: ['.z.'] },
      // The far bank's flowers, so the country past the water is not the same
      // field as the one before it.
      { x: 76, y: 6, rows: ['U.U.U.U.U.'] },
      { x: 76, y: 13, rows: ['U.U.U.U.U.'] }
    ],
    start: { x: 3 * PG.TILE + 8, y: 10 * PG.TILE + 12 },
    entry: 'act6.river.bank',
    exitTo: 'act6.city',
    triggers: [
      { x: 20 * PG.TILE, w: 4 * PG.TILE, scene: 'act6.river.bank', once: 'sawDeathRiver' },
      { x: 54 * PG.TILE, w: 4 * PG.TILE, scene: 'act6.river.cross', once: 'crossedRiver' },
      { x: 73 * PG.TILE, w: 5 * PG.TILE, scene: 'act6.river.far', once: 'metFarMen' },
      { x: 80 * PG.TILE, w: 5 * PG.TILE, scene: 'act6.river.talk', once: 'heardCityTalk' }
    ],
    props: [
      // The water is the thing he stops at, and he stands on the near bank to
      // look at it: the mark belongs on the bank at his feet, not two tiles out
      // on the channel where no one stands. `x, y` is the tap square; `mark` is
      // the point he is asked to stand on.
      { id: 'river', x: 50 * PG.TILE, y: 10 * PG.TILE, look: true,
        mark: { x: 50 * PG.TILE + 8, y: 10 * PG.TILE + 12 },
        scene: 'look.deathriver', stand: { x: 50 * PG.TILE + 8, y: 10 * PG.TILE + 12 } }
    ],
    cast: [
      // Hopeful walks the road with him, as he has since the fair, and in the
      // deep of the channel he closes up: `close` is the arm's length the book
      // has him hold Christian's head at, and he takes it whenever the water is
      // past the dreamer's waist.
      { id: 'hopeful', sprite: 'hopeful', x: 30 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['hopefulJoined'],
        follow: { gap: 26, close: 12 }, speed: 62, block: false,
        bark: [
          { say: 'I feel the bottom, and it is good.', if: ['crossedRiver'] },
          { say: 'There is no bridge. We must go through.' }
        ] },
      { id: 'shining_a', sprite: 'shining', x: 74 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['metFarMen'],
        bark: [{ say: 'We are ministering spirits, sent forth to minister.' }] },
      { id: 'shining_b', sprite: 'shining', x: 77 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['metFarMen'],
        bark: [{ say: 'Take hold of our arms. The hill is easy to them that are carried up it.' }] }
    ]
  });
})(window.PG);
