(function (PG) {
  'use strict';

  PG.content.entry('a1.wiseman',
    'Mr. Worldly Wiseman advised me to be rid of my burden by going to Mr. Legality at the village of Morality.',
    [666, 700], 1);
  PG.content.entry('a1.mountain',
    'I turned aside to Legality, and the mountain by his house looked as if it would fall on my head.',
    [750, 790], 1);

  // The meeting, over the visible road. He crosses the field before the first
  // line, because "he espied one afar off" is a thing to watch happen, not a
  // thing to be told over a panel with nobody on it. These beats are short on
  // purpose: the box sits over a live map here, and a paragraph written for the
  // full page runs under its floor.
  PG.content.scene('act1.wiseman.meet', {
    mode: 'inline',
    entry: 'meet',
    beats: {
      meet: [
        { text: 'As Christian was walking solitarily by himself, he espied one afar off, coming crossing over the field to meet him.', who: 'narrator' },
        { text: 'And their hap was to meet just as they were crossing the way of each other.', who: 'narrator' },
        { text: 'How now, good fellow, whither away after this burdened manner?', who: 'wiseman' },
        { text: 'A burdened manner, indeed, as ever I think poor creature had!', who: 'christian' },
        { text: 'And whereas you ask me whither away: I am going to yonder wicket-gate before me; for there, as I am informed, I shall be put into a way to be rid of my heavy burden.', who: 'christian' },
        { text: 'Hast thou a wife and children?', who: 'wiseman' },
        { text: 'Yes; but I am so laden with this burden that I cannot take that pleasure in them as formerly; methinks I am as if I had none. [1 Cor 7:29]', who: 'christian' },
        { text: 'Wilt thou hearken unto me if I give thee counsel?', who: 'wiseman' },
        { end: true }
      ]
    }
  });

  // The counsel is a page: these are Bunyan's long arguments, and a box over the
  // road would keep cutting them in half. It opens where the greeting left off,
  // with the question already asked.
  PG.content.scene('act1.wiseman.counsel', {
    mode: 'stage',
    entry: 'family',
    beats: {
      family: [
        { choice: {
          prompt: 'He is a gentleman of the town, and well thought of.',
          options: [
            { intent: 'listen', say: 'If it be good, I will; for I stand in need of good counsel.', goto: 'counsel' },
            { intent: 'ask', say: 'Who are you, sir, that you should counsel me?', goto: 'who' },
            { intent: 'refuse', say: 'I have a way already, and I will keep it.', goto: 'keep' }
          ]
        } }
      ],
      who: [
        { text: 'A friend, said he, and one that wishes thee well; and one that has seen a great deal more of this country than thou hast.', who: 'wiseman' },
        { text: 'He said it pleasantly, and Christian, who was tired, was glad of a pleasant voice.', who: 'narrator' },
        { goto: 'counsel' }
      ],
      keep: [
        { text: 'Keep it, then, said the gentleman, and be burdened still; but at least hear what a neighbour has to say, and then keep it if thou wilt.', who: 'wiseman' },
        { goto: 'counsel' }
      ],
      counsel: [
        { text: 'I would advise thee, then, that thou with all speed get thyself rid of thy burden; for thou wilt never be settled in thy mind till then.', who: 'wiseman' },
        { text: 'That is that which I seek for, even to be rid of this heavy burden; but get it off myself, I cannot; nor is there any man in our country that can take it off my shoulders.', who: 'christian' },
        { text: 'Who bid thee go this way to be rid of thy burden?', who: 'wiseman' },
        { text: 'A man that appeared to me to be a very great and honourable person; his name, as I remember, is Evangelist.', who: 'christian' },
        { goto: 'mocked' }
      ],
      mocked: [
        { text: 'Beside that, said he, this burden of thine is a very dangerous thing to travel with; and thou goest a way that is full of dangers, and a way that thou hast no reason to go.', who: 'wiseman' },
        { text: 'There is a village before thee, called Morality, and a gentleman there whose name is Legality, a very judicious man, and a man of very good life, that has skill to help men off with such burdens as thine are.', who: 'wiseman' },
        { text: 'To him, therefore, if thou wilt be ruled by me, thou shalt go, and he will do thee good. His son is a very comely person, one Mr. Civility, and can do more for thee than, I believe, any man in those parts.', who: 'wiseman' },
        { journal: 'a1.wiseman' },
        { goto: 'choice' }
      ],
      choice: [
        { choice: {
          prompt: 'The village of Morality lies off the road to the right.',
          options: [
            { intent: 'yield', say: 'Try Legality. Any burden off my back is worth a detour.', goto: 'detour' },
            { intent: 'ask', say: 'And what does this Legality ask of a man?', goto: 'askprice' },
            { intent: 'refuse', say: 'No. The gate is before me, and I will go to it.', goto: 'nogo' }
          ]
        } }
      ],
      askprice: [
        { text: 'Only that thou be ruled by him, and do as he bids, said the gentleman; which is no great matter for a man that is willing to be eased.', who: 'wiseman' },
        { text: 'Christian looked at the road, and at his own hands, and thought that he was indeed willing to be eased.', who: 'narrator' },
        { goto: 'detour' }
      ],
      nogo: [
        // He does not go away here: the figure walks off over the field after
        // the page closes, where it can be seen, instead of walking off in a
        // sentence on a panel that has no field on it.
        { text: 'Then the gentleman shrugged, and wished him a good journey.', who: 'narrator' },
        { set: 'refusedWiseman' },
        { text: 'But Christian stood a long while at the turning, and the turning was easier than the road.', who: 'narrator' },
        { text: 'He went a little way toward Morality. Only to see it. Only to ask.', who: 'narrator' },
        { goto: 'detour' }
      ],
      detour: [
        { text: 'So he turned aside into the way of Morality, and went to find out Mr. Legality.', who: 'narrator' },
        { set: 'turnedAside' },
        { end: true }
      ]
    }
  });

  // The hill is not a sentence either. He walks the lane up under the crag and
  // stops where it overhangs him, with the fire already burning at the foot of
  // it, and the house he was sent to on the ledge above and nothing between the
  // two but rock. Bunyan's order is kept: the hill hanging over the wayside, the
  // standing still, the burden that seems heavier, and the flashes last, because
  // it is the fear that turns him and not a verse. The verse Bunyan gives the
  // mountain here is not this one: "Cursed is every one..." is said at Evangelist's
  // rebuke, out of this same hill, and it stays there.
  PG.content.scene('act1.wiseman.mountain', {
    mode: 'inline',
    entry: 'mountain',
    beats: {
      mountain: [
        { journal: 'a1.mountain' },
        { text: 'Now when he was got hard by the hill, it seemed so high, and also that side of it that was next the wayside did hang so much over,', who: 'narrator' },
        { text: 'that Christian was afraid to venture further, lest the hill should fall on his head; wherefore there he stood still, and wotted not what to do.', who: 'narrator' },
        { text: 'Also his burden now seemed heavier to him than while he was in his way.', who: 'narrator' },
        // The fire is out of the rock, not out of the air: the flames are lit in
        // the zone and standing at the foot of the overhang, and the scene makes
        // them jump. A fire kindled here would have been a fire on a bare page.
        { prop: { id: 'fire_a', anim: 12 } },
        { prop: { id: 'fire_b', anim: 11 } },
        { sfx: 'bad' },
        { text: 'There came also flashes of fire out of the hill, that made Christian afraid that he should be burned. [Ex. 19:16, 18]', who: 'narrator' },
        { text: 'Here therefore he sweat and did quake for fear. [Heb. 12:21]', who: 'narrator' },
        { goto: 'hold' }
      ],
      // Two ways to stand at the foot of a hill, and no way up it. The door is
      // above the fire and the rock is under the door: he is not asked whether to
      // knock, because in the book he never gets that far.
      hold: [
        { choice: {
          prompt: 'The hill leans over the lane, and the fire is between you and the house.',
          options: [
            { intent: 'listen', say: 'Stand still, and look up at it.', goto: 'still' },
            { intent: 'refuse', say: 'Go back down to the road you left.', goto: 'go' }
          ]
        } }
      ],
      still: [
        { text: 'So he stood still a great while, and the fire did not go out, and the hill did not fall.', who: 'narrator' },
        { text: 'And the house stood above the fire with its door shut, and it was not a mile off, and he could not come at it.', who: 'narrator' },
        { goto: 'go' }
      ],
      go: [
        { text: 'And he began to be sorry that he had taken Mr. Worldly Wiseman\u2019s counsel.', who: 'narrator' },
        // Back down the lane to the road he left, walked and not cut: the way out
        // of the turning is the way in, and the back scene is said on the road.
        { call: function () { PG.world.walkBack(); } },
        { end: true }
      ]
    }
  });

  // The way back is walked, not cut: he comes down off the shoulder to the road
  // he left, and only then says where he is going.
  PG.content.scene('act1.wiseman.back', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'So he went back to the way he had left, and went on with haste, neither spake he to any man by the way; nor, if any asked him, would he vouchsafe them an answer.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // A place that speaks. The turning is a stretch of road, not a man: walk back
  // to it and it tells you what it is, once.
  PG.content.scene('act1.wiseman.after', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Mr. Worldly Wiseman is gone, and the field is empty, and the road still goes east.', who: 'narrator' },
        { text: 'It will always be possible to turn aside here. That is what a road is.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act1.wiseman', {
    name: 'The Turning to Morality',
    act: 1,
    kind: 'mount',
    music: 'wiseman',
    tileset: 'field',
    screens: [
      { kind: 'mount', seed: 61 },
      { kind: 'mount', seed: 62 },
      { kind: 'mount', seed: 63 },
      { kind: 'mount', seed: 64 },
      { kind: 'mount', seed: 65 },
      { kind: 'mount', seed: 66 }
    ],
    // Sinai stands over the road for the whole crossing -- cliff, crag and loose
    // stone -- because the mountain is the argument. A dead tree at the foot and
    // a split boulder where the path narrows keep the eye moving. Patches paint in
    // declaration order, so the lane is laid first and the rock that closes it
    // last, or the crag's foot would be grass again.
    patches: [
      { x: 34, y: 13, rows: ['l'] },
      { x: 64, y: 13, rows: ['k'] },
      { x: 92, y: 13, rows: ['mn'] },
      { x: 118, y: 5, rows: ['qq'] },
      { x: 150, y: 12, rows: ['l'] },

      // The way of Morality, drawn: a rutted lane that leaves the road at x=36
      // and runs east along the hillside above it. He walks this, so it has to be
      // a lane and not a stretch of grass he happens to be cutting across -- two
      // rows of ruts and a turning down onto the road at its west end.
      { x: 36, y: 6, rows: ['================================'] },  // x 36-67
      { x: 36, y: 7, rows: ['--------------------------------'] },  // x 36-67
      { x: 36, y: 8, rows: ['-----'] },                            // the turn off the road

      // "That side of it that was next the wayside did hang so much over": the
      // rock brought down to the lane's own row east of x=60, so the hill leans
      // out over the way he is walking instead of standing beside it.
      { x: 60, y: 4, rows: ['qqqqqqqqq'] },                        // x 60-68

      // Legality's house on the ledge above: roof field, a stack, render walls
      // with two sashes, and a door. It is drawn though he never comes at it --
      // "the first house you come at is his" -- because a house he cannot reach
      // is the whole of what the turning is.
      { x: 76, y: 1, rows: ['x'] },                                // stack
      { x: 68, y: 2, rows: [']]]]]]]]]]'] },                      // roof field, x 68-77
      { x: 68, y: 3, rows: ['{{{{{{{{{{'] },                      // eave
      { x: 68, y: 4, rows: ['zz_zzzz_zz'] },                      // wall, sashes
      { x: 68, y: 5, rows: ['zz7zzzz_zz'] },                      // door head at x=70
      { x: 68, y: 6, rows: ['zz`zzzzzzz'] },                      // door leaf at x=70

      // The rock it stands on and the rock that stops him: a footing under the
      // whole frontage, so there is no way up to the door from the road, and a
      // two-tile buttress closing the lane at x=66 with the fire at its foot.
      { x: 66, y: 7, rows: ['qqqqqqqqqqqqq'] },                    // x 66-78
      { x: 66, y: 8, rows: ['qqqqqqqqqqqqq'] },
      { x: 66, y: 5, rows: ['qq'] },
      { x: 66, y: 6, rows: ['qq'] }
    ],
    start: { x: 40, y: 10 * PG.TILE + 12 },
    // No entry scene: the meeting starts when he has actually crossed the field
    // and is standing at Christian's side, so the greeting cannot open over a
    // panel with nobody in it. `metWiseman` keeps the walk-in to one meeting a
    // run; `wisemanGone` keeps him out of the level once he has walked off.
    greeting: {
      id: 'wiseman', sprite: 'wiseman',
      scene: 'act1.wiseman.meet',
      then: 'act1.wiseman.counsel',
      flag: 'metWiseman',
      gone: 'wisemanGone'
    },
    // The fire is part of the place, not of the sentence: it burns at the foot of
    // the buttress for as long as the lane is open, and the mountain scene only
    // makes it jump. Bunyan's "flashes of fire out of the hill" is the thing that
    // stops him, so it is on the screen before a word is said about it.
    cast: [
      { id: 'fire_a', sprite: 'pit_fire', cellW: 48, cellH: 40,
        x: 65 * PG.TILE, y: 8 * PG.TILE + 6,
        block: false, radius: 0, anim: 4, noShadow: true },
      { id: 'fire_b', sprite: 'pit_fire', cellW: 48, cellH: 40,
        x: 66 * PG.TILE + 8, y: 7 * PG.TILE + 4,
        block: false, radius: 0, anim: 3, noShadow: true }
    ],
    // The turning itself: he is set down at the mouth of the lane, not at the
    // foot of the hill, because the walk up it is his and the fire has to be
    // walked toward. No scene hangs here -- the hill speaks where the hill is.
    // The lift is its own: at the road's 48 the house's roof is cropped by the top
    // of the frame, and at 40 the dreamer's feet fall behind the dialogue box. 26
    // puts the roof field on the first row of the frame and his feet above the box.
    mountain: {
      x: 37 * PG.TILE + 8, y: 7 * PG.TILE + 12,
      lift: 26,
      back: 'act1.wiseman.back'
    },
    exitTo: 'act1.evangelist',
    triggers: [
      // The overhang. A band across the lane and the bank under it, a stride short
      // of the buttress: he stops where the rock leans out over him and the door
      // is above the fire. The road two rows below runs on to the gate and is not
      // this band, or a man walking east would be stopped by a hill he never
      // climbed.
      { x: 64 * PG.TILE, y: 4 * PG.TILE, w: 2 * PG.TILE, h: 5 * PG.TILE,
        scene: 'act1.wiseman.mountain', once: 'sawFire' },
      // The turning itself, behind him: a stretch of ground that answers once.
      { x: 33 * PG.TILE, w: 3 * PG.TILE, scene: 'act1.wiseman.after', once: 'sawTurning' }
    ]
  });
})(window.PG);
