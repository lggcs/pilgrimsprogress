(function (PG) {
  'use strict';

  // The Delectable Mountains. Bunyan gives the pilgrims four shepherds, four
  // sights and four charges, and every one of them is a place on this road: the
  // level is a walk east along the highway with the mountain above it, and the
  // ground itself does the talking.
  PG.content.entry('a5.mountains',
    'They went then till they came to the Delectable Mountains, which mountains belong to the Lord of that hill of which we have spoken before.', [2100, 480], 5);
  PG.content.entry('a5.error',
    'They had them first to the top of a hill called Error, which was very steep on the furthest side, and bid them look down to the bottom.', [2140, 470], 5);
  PG.content.entry('a5.caution',
    'Then I saw that they had them to the top of another mountain, and the name of that is Caution, and bid them look afar off.', [2180, 465], 5);
  PG.content.entry('a5.byway',
    'This is a by-way to hell, a way that hypocrites go in at; namely, such as sell their birthright, with Esau; such as sell their master, with Judas.', [2220, 480], 5);
  PG.content.entry('a5.glass',
    'Then they essayed to look, but the remembrance of that last thing that the Shepherds had shown them, made their hands shake.', [2260, 455], 5);
  PG.content.entry('a5.charge',
    'When they were about to depart, one of the Shepherds gave them a note of the way. Another of them bid them beware of the Flatterer. The third bid them take heed that they sleep not upon the Enchanted Ground. And the fourth bid them God-speed.', [2300, 480], 5);

  // The arrival. Bunyan's shepherds are already standing by the highway when the
  // pilgrims come up to them, and the question they ask is the one the whole
  // mountain answers.
  PG.content.scene('act5.mountains.arrive', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawMountains', then: 'again' } },
        { text: 'They went then till they came to the Delectable Mountains, which mountains belong to the Lord of that hill of which we have spoken before; so they went up to the mountains, to behold the gardens and orchards, the vineyards and fountains of water; where also they drank and washed themselves, and did freely eat of the vineyards.', who: 'narrator' },
        { text: 'Now there were on the tops of these mountains Shepherds feeding their flocks, and they stood by the highway side. The Pilgrims therefore went to them, and leaning upon their staves, (as is common with weary pilgrims when they stand to talk with any by the way), they asked,', who: 'narrator' },
        { text: 'Whose Delectable Mountains are these? And whose be the sheep that feed upon them?', who: 'christian' },
        { set: 'sawMountains' },
        { journal: 'a5.mountains' },
        { end: true }
      ],
      again: [
        { text: 'The vineyards run in rows down the slope, and the shepherds are still by the wayside with their flocks about them.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Knowledge answers for the mountain: land, sheep, road and lodging.
  PG.content.scene('act5.mountains.answer', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'shepAnswer', then: 'again' } },
        { text: 'These mountains are Immanuel\'s Land, and they are within sight of his city; and the sheep also are his, and he laid down his life for them. [John 10:11]', who: 'knowledge' },
        { text: 'Is this the way to the Celestial City?', who: 'christian' },
        { text: 'You are just in your way.', who: 'knowledge' },
        { text: 'How far is it thither?', who: 'christian' },
        { text: 'Too far for any but those that shall get thither indeed.', who: 'knowledge' },
        { text: 'Is the way safe or dangerous?', who: 'christian' },
        { text: 'Safe for those for whom it is to be safe; but the transgressors shall fall therein. [Hos. 14:9]', who: 'knowledge' },
        { text: 'Is there, in this place, any relief for pilgrims that are weary and faint in the way?', who: 'christian' },
        { text: 'The Lord of these mountains hath given us a charge not to be forgetful to entertain strangers, therefore the good of the place is before you. [Heb. 13:1-2]', who: 'knowledge' },
        { set: 'shepAnswer' },
        { journal: 'a5.mountains' },
        { end: true }
      ],
      again: [
        { text: 'Immanuel\'s Land, and within sight of his city. The shepherd leans on his staff and lets the sheep answer for the rest.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Experience asks the questions back, and gives them the tents.
  PG.content.scene('act5.mountains.welcome', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'shepWelcome', then: 'again' } },
        { text: 'I saw also in my dream, that when the Shepherds perceived that they were wayfaring men, they also put questions to them, to which they made answer as in other places; as, Whence came you? and, How got you into the way? and, By what means have you so persevered therein? For but few of them that begin to come hither do show their face on these mountains.', who: 'narrator' },
        { text: 'But when the Shepherds heard their answers, being pleased therewith, they looked very lovingly upon them, and said,', who: 'narrator' },
        { text: 'Welcome to the Delectable Mountains.', who: 'experience' },
        { text: 'The Shepherds, I say, whose names were Knowledge, Experience, Watchful, and Sincere, took them by the hand, and had them to their tents, and made them partake of that which was ready at present.', who: 'narrator' },
        { text: 'We would that ye should stay here awhile, to be acquainted with us; and yet more to solace yourselves with the good of these Delectable Mountains.', who: 'experience' },
        { text: 'They then told them, that they were content to stay; so they went to their rest that night, because it was very late.', who: 'narrator' },
        { set: 'shepWelcome' },
        { journal: 'a5.mountains' },
        { end: true }
      ],
      again: [
        { text: 'The tents stand in a row with their flaps tied back, and there is bread and a bowl of milk set out on a stone.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // First sight: the hill called Error, and the men dashed at its foot.
  PG.content.scene('act5.mountains.error', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawError', then: 'after' } },
        { text: 'Then I saw in my dream, that in the morning the Shepherds called up to Christian and Hopeful to walk with them upon the mountains; so they went forth with them, and walked a while, having a pleasant prospect on every side.', who: 'narrator' },
        { text: 'Then said the Shepherds one to another, Shall we show these pilgrims some wonders? So when they had concluded to do it, they had them first to the top of a hill called Error, which was very steep on the furthest side, and bid them look down to the bottom.', who: 'narrator' },
        { text: 'So Christian and Hopeful looked down, and saw at the bottom several men dashed all to pieces by a fall that they had from the top. Then said Christian,', who: 'narrator' },
        { text: 'What meaneth this?', who: 'christian' },
        { text: 'Have you not heard of them that were made to err by hearkening to Hymeneus and Philetus as concerning the faith of the resurrection of the body? [2 Tim. 2:17,18]', who: 'watchful' },
        { text: 'Those that you see lie dashed in pieces at the bottom of this mountain are they; and they have continued to this day unburied, as you see, for an example to others to take heed how they clamber too high, or how they come too near the brink of this mountain.', who: 'watchful' },
        { set: 'sawError' },
        { journal: 'a5.error' },
        { end: true }
      ],
      after: [
        { text: 'The hill stands with its steep side away from the road, and there is nothing to see at the bottom of it that a man would want to see twice.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Second sight: Mount Caution, and the blind men among the tombs who went over
  // the stile before them.
  PG.content.scene('act5.mountains.caution', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawCaution', then: 'after' } },
        { text: 'Then I saw that they had them to the top of another mountain, and the name of that is Caution, and bid them look afar off; which, when they did, they perceived, as they thought, several men walking up and down among the tombs that were there; and they perceived that the men were blind, because they stumbled sometimes upon the tombs, and because they could not get out from among them. Then said Christian,', who: 'narrator' },
        { text: 'What means this?', who: 'christian' },
        { goto: 'stile' }
      ],
      stile: [
        { text: 'Did you not see a little below these mountains a stile, that led into a meadow, on the left hand of this way?', who: 'experience' },
        { text: 'Yes.', who: 'christian' },
        { text: 'From that stile there goes a path that leads directly to Doubting Castle, which is kept by Giant Despair, and these, pointing to them among the tombs, came once on pilgrimage, as you do now, even till they came to that same stile; and because the right way was rough in that place, they chose to go out of it into that meadow, and there were taken by Giant Despair, and cast into Doubting Castle; where, after they had been a while kept in the dungeon, he at last did put out their eyes, and led them among those tombs, where he has left them to wander to this very day, that the saying of the wise man might be fulfilled, "He that wandereth out of the way of understanding, shall remain in the congregation of the dead." [Pro. 21:16]', who: 'experience' },
        { text: 'Then Christian and Hopeful looked upon one another, with tears gushing out, but yet said nothing to the Shepherds.', who: 'narrator' },
        { set: 'sawCaution' },
        { journal: 'a5.caution' },
        { end: true }
      ],
      after: [
        { text: 'The blind men are still at it among the tombs, feeling for a wall that is not there, and the stile they went over is a long way back down the road.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Third sight: the door in the side of the hill, and the smell of it.
  PG.content.scene('act5.mountains.byway', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawByway', then: 'after' } },
        { text: 'Then I saw in my dream, that the Shepherds had them to another place, in a bottom, where was a door in the side of a hill, and they opened the door, and bid them look in.', who: 'narrator' },
        { text: 'They looked in, therefore, and saw that within it was very dark and smoky; they also thought that they heard there a rumbling noise as of fire, and a cry of some tormented, and that they smelt the scent of brimstone. Then said Christian,', who: 'narrator' },
        { text: 'What means this?', who: 'christian' },
        { text: 'This is a by-way to hell, a way that hypocrites go in at; namely, such as sell their birthright, with Esau; such as sell their master, with Judas; such as blaspheme the gospel, with Alexander; and that lie and dissemble, with Ananias and Sapphira his wife.', who: 'sincere' },
        { text: 'I perceive that these had on them, even every one, a show of pilgrimage, as we have now; had they not?', who: 'hopeful' },
        { text: 'Yes, and held it a long time too.', who: 'sincere' },
        { text: 'How far might they go on in pilgrimage in their day, since they notwithstanding were thus miserably cast away?', who: 'hopeful' },
        { text: 'Some further, and some not so far, as these mountains.', who: 'sincere' },
        { text: 'Then said the Pilgrims one to another, We have need to cry to the Strong for strength.', who: 'narrator' },
        { text: 'Ay, and you will have need to use it, when you have it, too.', who: 'sincere' },
        { set: 'sawByway' },
        { journal: 'a5.byway' },
        { end: true }
      ],
      after: [
        { text: 'The door in the hillside is shut again, and the grass grows over the step of it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Fourth sight: hill Clear and the perspective glass, held in shaking hands.
  PG.content.scene('act5.mountains.glass', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawGlass', then: 'after' } },
        { text: 'By this time the Pilgrims had a desire to go forward, and the Shepherds a desire they should; so they walked together towards the end of the mountains. Then said the Shepherds one to another,', who: 'narrator' },
        { text: 'Let us here show to the Pilgrims the gates of the Celestial City, if they have skill to look through our perspective glass.', who: 'knowledge' },
        { text: 'The Pilgrims then lovingly accepted the motion; so they had them to the top of a high hill, called Clear, and gave them their glass to look.', who: 'narrator' },
        { text: 'Then they essayed to look, but the remembrance of that last thing that the Shepherds had shown them, made their hands shake; by means of which impediment, they could not look steadily through the glass; yet they thought they saw something like the gate, and also some of the glory of the place.', who: 'narrator' },
        { text: 'Then they went away, and sang this song--\n\nThus, by the Shepherds, secrets are reveal\'d,\nWhich from all other men are kept conceal\'d.\nCome to the Shepherds, then, if you would see\nThings deep, things hid, and that mysterious be.', who: 'narrator', stage: true },
        { set: 'sawGlass' },
        { journal: 'a5.glass' },
        { end: true }
      ],
      after: [
        { text: 'The glass is back in its case, and the hill is only a hill again, with the country laid out under it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The four charges at the parting, and the dream breaking off in the middle of
  // the road.
  PG.content.scene('act5.mountains.charge', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'charged', then: 'after' } },
        { text: 'When they were about to depart, one of the Shepherds gave them a note of the way. Another of them bid them beware of the Flatterer. The third bid them take heed that they sleep not upon the Enchanted Ground. And the fourth bid them God-speed.', who: 'narrator' },
        { text: 'So I awoke from my dream.', who: 'narrator' },
        { set: 'charged' },
        { journal: 'a5.charge' },
        { end: true }
      ],
      after: [
        { text: 'The road goes down off the mountains to the east, and the shepherds stand where they left them, watching them go.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.error', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A hill with a steep face on the far side, and at the foot of it the men who climbed too high and came too near the brink, lying where they fell and unburied to this day.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.tombs', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Tombs cut in a row along the hill, and among them men feeling their way from one to the next, blind, and unable to get out from among them.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.byway', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A door in the side of a hill, with the dark and the smoke behind it, and a smell of brimstone coming out of the crack under it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.glass', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A perspective glass in a leather case, better than the best that ever came out of Germany, and through it, if a hand were steady, the gate of the city.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act5.mountains', {
    name: 'The Delectable Mountains',
    act: 5,
    kind: 'pasture',
    music: 'mountains',
    tileset: 'field',
    screens: [
      { kind: 'pasture', seed: 271 },
      { kind: 'pasture', seed: 272 },
      { kind: 'pasture', seed: 273 }
    ],
    camY: -4,
    // The pasture's own furniture, ids 110-112 of the field atlas. They are named
    // here and not in the shared legend because these letters already mean a
    // floor, a lintel and a timber indoors, and there is no room in this level.
    legend: {
      'H': { t: [5, 13], solid: true },  // 110 headstone
      'T': { t: [6, 13], solid: true },  // 111 tomb chest
      'F': { t: [7, 13], solid: true }   // 112 field gate
    },
    patches: [
      // The fold at the foot of the first slope: a rail pen whose back is the
      // field's own rail, its sides two posts in from the way, and its gate on
      // the road side. The flocks stand in it on grass, not on a rail.
      { x: 10, y: 6, rows: ['c.........c'] },
      { x: 10, y: 7, rows: ['c.........c'] },
      { x: 10, y: 8, rows: ['ccccFcccccc'] },
      // The well they washed at -- two tiles of it, because a well is a well and
      // not a post -- and the trough by the road for the flocks.
      { x: 3, y: 8, rows: ['GI'] },
      { x: 22, y: 8, rows: ['&'] },
      // The hill called Error: a grass-topped brink standing above the field,
      // the rock face under it, and at the foot of the face the stones that are
      // the men who clambered and fell.
      { x: 30, y: 4, rows: ['..uuuuuu..'] },
      { x: 30, y: 5, rows: ['tttttttttt'] },
      { x: 30, y: 6, rows: ['..l.l.l...'] },
      // Mount Caution and the tombs: headstones and a chest or two standing in a
      // row on the grass, with a gap between them, because a churchyard is stones
      // and not a wall of stone.
      { x: 44, y: 6, rows: ['H.T..H.T.'] },
      { x: 52, y: 7, rows: ['T..H.T'] },
      // The door in the side of the hill, where the rock comes down to the road:
      // a dark mouth in a face of stone, head over mouth as the Sepulchre is cut,
      // because a doorway in one tile is half a man high.
      { x: 64, y: 5, rows: ['ttttttttt'] },
      { x: 64, y: 6, rows: ['\\'.repeat(3) + '"' + '\\'.repeat(5)] },
      { x: 64, y: 7, rows: ['\\'.repeat(3) + "'" + '\\'.repeat(5)] },
      // Hill Clear, where the shepherds set a pilgrim on a clear day to look at
      // the gate: a summit above the field with the way up it gated, so the climb
      // is a way and not a gap in the rail.
      { x: 78, y: 3, rows: ['..uuuuuu..'] },
      { x: 78, y: 4, rows: ['..tttttt..'] },
      { x: 78, y: 5, rows: ['ccccccFccc'] },
      // The stone the perspective glass rests on.
      { x: 82, y: 6, rows: ['e'] }
    ],
    start: { x: 3 * PG.TILE + 8, y: 10 * PG.TILE + 12 },
    entry: 'act5.mountains.arrive',
    // Down off the mountains by the highway, which is the Enchanted Ground.
    exitTo: 'act5.ground',
    triggers: [
      { x: 28 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.mountains.error', once: 'sawError' },
      { x: 44 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.mountains.caution', once: 'sawCaution' },
      { x: 62 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.mountains.byway', once: 'sawByway' },
      { x: 78 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.mountains.glass', once: 'sawGlass' },
      { x: 88 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.mountains.charge', once: 'charged' }
    ],
    props: [
      { id: 'error', x: 32 * PG.TILE, y: 4 * PG.TILE, look: true,
        scene: 'look.error', stand: { x: 32 * PG.TILE + 8, y: 8 * PG.TILE + 12 } },
      { id: 'tombs', x: 48 * PG.TILE, y: 6 * PG.TILE, look: true,
        scene: 'look.tombs', stand: { x: 48 * PG.TILE + 8, y: 8 * PG.TILE + 12 } },
      { id: 'byway', x: 68 * PG.TILE, y: 7 * PG.TILE, look: true,
        scene: 'look.byway', stand: { x: 68 * PG.TILE + 8, y: 9 * PG.TILE + 12 } },
      { id: 'glass', x: 82 * PG.TILE, y: 6 * PG.TILE, look: true,
        scene: 'look.glass', stand: { x: 82 * PG.TILE + 8, y: 8 * PG.TILE + 12 } }
    ],
    cast: [
      // The shepherds speak to the two of them, not to one: Hopeful has been on
      // the road since the fair and climbs these mountains beside him.
      { id: 'hopeful', sprite: 'hopeful', x: 3 * PG.TILE - 18, y: 10 * PG.TILE + 12,
        if: ['hopefulJoined'],
        follow: { gap: 26 }, speed: 62, block: false },
      { id: 'knowledge', sprite: 'shepherd', x: 8 * PG.TILE + 8, y: 8 * PG.TILE + 12,
        scene: 'act5.mountains.answer',
        bark: [
          { say: 'You are just in your way. That is all the map any of us has.', if: ['shepAnswer'] },
          { say: 'These mountains are Immanuel\'s Land, and the sheep are his.' }
        ] },
      { id: 'experience', sprite: 'shepherd', x: 24 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        scene: 'act5.mountains.welcome',
        bark: [
          { say: 'Whence came you, and how got you into the way?', if: ['shepWelcome'] },
          { say: 'Few that begin to come hither show their face on these mountains.' }
        ] },
      { id: 'watchful', sprite: 'shepherd', x: 34 * PG.TILE + 8, y: 9 * PG.TILE + 12,
        scene: 'act5.mountains.error',
        bark: [
          { say: 'Take heed how you clamber too high, or come too near the brink.', if: ['sawError'] },
          { say: 'The hill is steep on the furthest side. Walk up it and see.' }
        ] },
      { id: 'sincere', sprite: 'shepherd', x: 70 * PG.TILE + 8, y: 8 * PG.TILE + 12,
        scene: 'act5.mountains.byway',
        bark: [
          { say: 'Ay, and you will have need to use it, when you have it, too.', if: ['sawByway'] },
          { say: 'There is a door in the side of this hill. Do not put your hand to it.' }
        ] },
      // The flocks. Sheep keep to the fold and the grass beside the road.
      { id: 'sheep_1', sprite: 'sheep', cellW: 16, x: 13 * PG.TILE + 8, y: 6 * PG.TILE + 12,
        wander: { x0: 12 * PG.TILE + 8, x1: 19 * PG.TILE + 8, y0: 6 * PG.TILE + 4, y1: 7 * PG.TILE + 14 },
        speed: 9 },
      { id: 'sheep_2', sprite: 'sheep', cellW: 16, x: 16 * PG.TILE + 8, y: 7 * PG.TILE + 4,
        wander: { x0: 12 * PG.TILE + 8, x1: 19 * PG.TILE + 8, y0: 6 * PG.TILE + 4, y1: 7 * PG.TILE + 14 },
        speed: 9 },
      { id: 'sheep_3', sprite: 'sheep', cellW: 16, x: 18 * PG.TILE + 8, y: 6 * PG.TILE + 10,
        wander: { x0: 12 * PG.TILE + 8, x1: 19 * PG.TILE + 8, y0: 6 * PG.TILE + 4, y1: 7 * PG.TILE + 14 },
        speed: 9 },
      { id: 'sheep_4', sprite: 'sheep', cellW: 16, x: 25 * PG.TILE + 8, y: 8 * PG.TILE + 8,
        wander: { x0: 23 * PG.TILE + 8, x1: 28 * PG.TILE + 8, y0: 7 * PG.TILE + 8, y1: 8 * PG.TILE + 14 },
        speed: 9 },
      { id: 'sheep_5', sprite: 'sheep', cellW: 16, x: 56 * PG.TILE + 8, y: 8 * PG.TILE + 8,
        wander: { x0: 54 * PG.TILE + 8, x1: 60 * PG.TILE + 8, y0: 7 * PG.TILE + 8, y1: 8 * PG.TILE + 14 },
        speed: 9 }
    ]
  });
})(window.PG);
