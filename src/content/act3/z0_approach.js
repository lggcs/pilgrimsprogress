(function (PG) {
  'use strict';

  PG.content.entry('a3.approach',
    'At the end of the valley lay blood, bones, ashes, and mangled bodies of men, even of pilgrims that had gone this way formerly; and a little before, a cave where two giants, Pope and Pagan, dwelt in old time.', [1500, 470], 3);
  PG.content.entry('a3.faithful',
    'He saw Faithful before him upon his journey, and cried, Ho! ho! So-ho! stay, and I will be your companion. Then Christian stumbled and fell, and could not rise again until Faithful came up to help him.', [1530, 500], 3);
  PG.content.entry('a3.evangelist',
    'One or both of you must seal the testimony which you hold with blood; but be you faithful unto death, and the King will give you a crown of life.', [1560, 470], 3);

  // The way out of the valley is not a corridor into the fair. Bunyan puts a
  // whole chapter between them -- the bones, the cave, Faithful, Talkative, and
  // Evangelist coming up at the last -- and it is the only stretch of the book
  // where the road is wide and empty and the company is the whole of it.
  PG.content.scene('act3.approach.arrive', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'In that light he came to the end of the valley, and the ash under his feet gave over to dust.', who: 'narrator' },
        { text: 'Now I saw in my dream, that at the end of this valley lay blood, bones, ashes, and mangled bodies of men, even of pilgrims that had gone this way formerly.', who: 'narrator' },
        { text: 'And the way here was wide, and there was nothing in it to hide behind.', who: 'narrator' },
        { journal: 'a3.approach' },
        { end: true }
      ]
    }
  });

  // The cave is walked past, not entered: Bunyan's giants are too old and too
  // stiff to come out, and one of them is dead already. So the scene is the old
  // man in the mouth of it, one sentence, and no fight -- and the pilgrim sets a
  // good face on it rather than answering, which is the whole of what he does.
  PG.content.scene('act3.approach.cave', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'And while I was musing what should be the reason, I espied a little before me a cave, where two giants, Pope and Pagan, dwelt in old time.', who: 'narrator' },
        { goto: 'old' }
      ],
      old: [
        { text: 'But Pagan has been dead many a day. And as for the other, though he be yet alive, he is grown so crazy and stiff in his joints.', who: 'narrator' },
        { text: 'He can now do little more than sit in his cave\'s mouth, grinning at pilgrims as they go by, and biting his nails because he cannot come at them.', who: 'narrator' },
        { goto: 'word' }
      ],
      word: [
        { text: 'You will never mend till more of you be burned.', who: 'pagan' },
        { text: 'But he held his peace, and set a good face on it, and so went by and catched no hurt.', who: 'narrator' },
        { set: 'sawPagan' },
        { end: true }
      ]
    }
  });

  // The meeting on the ascent. This one is a page because the boast and the fall
  // are one motion: he overruns his brother, smiles at it, and is on the ground
  // before the smile has left his face. A box over the road cut it in two.
  //
  // Nothing thuds. The fall is Bunyan's own sentence, and a pip under it would be
  // the game making a joke of the one moment in the chapter that is not a joke.
  PG.content.scene('act3.approach.meet', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'Now, as Christian went on his way, he came to a little ascent, which was cast up on purpose that pilgrims might see before them.', who: 'narrator' },
        { text: 'Up there, therefore, Christian went, and looking forward, he saw Faithful before him, upon his journey.', who: 'narrator' },
        { text: 'Ho! ho! So-ho! stay, and I will be your companion!', who: 'christian' },
        { goto: 'answer' }
      ],
      answer: [
        { text: 'At that, Faithful looked behind him; to whom Christian cried again, Stay, stay, till I come up to you!', who: 'narrator' },
        { text: 'No, I am upon my life, and the avenger of blood is behind me.', who: 'faithful' },
        { goto: 'overtake' }
      ],
      overtake: [
        { text: 'At this, Christian was somewhat moved, and putting to all his strength, he quickly got up with Faithful, and did also overrun him; so the last was first.', who: 'narrator' },
        { text: 'Then did Christian vain-gloriously smile, because he had gotten the start of his brother; but not taking good heed to his feet, he suddenly stumbled and fell, and could not rise again until Faithful came up to help him.', who: 'narrator' },
        { goto: 'hand' }
      ],
      hand: [
        { text: 'Faithful came up and took him by the hand, and set him on his feet again.', who: 'narrator' },
        { text: 'I had thought, dear friend, to have had your company quite from our town; but you did get the start of me, wherefore I was forced to come thus much of the way alone.', who: 'faithful' },
        { journal: 'a3.faithful' },
        { set: 'metFaithful' },
        { end: true }
      ]
    }
  });

  // Then the two of them walked, and the talking was the walking. Faithful's
  // account is the middle of the chapter and it is all in his own words: the fire
  // his neighbours would not believe in, Pliable in the mire and ruined after,
  // Wanton, the old man in the town of Deceit, Moses, and Discontent in the
  // valley. The scene stands in the box because the road keeps moving under it.
  PG.content.scene('act3.approach.walk', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Then I saw in my dream they went very lovingly on together, and had sweet discourse of all things that had happened to them in their pilgrimage.', who: 'narrator' },
        { text: 'My honoured and well-beloved brother, Faithful, I am glad that I have overtaken you; and that God has so tempered our spirits, that we can walk as companions in this so pleasant a path.', who: 'christian' },
        { goto: 'city' }
      ],
      city: [
        { text: 'Till I could stay no longer; for there was great talk presently after you were gone out that our city would, in short time, with fire from heaven, be burned down to the ground.', who: 'faithful' },
        { text: 'Though there was a great talk thereabout, yet I do not think they did firmly believe it.', who: 'faithful' },
        { text: 'In the heat of the discourse I heard some of them deridingly speak of you and of your desperate journey; but I did believe, and do still.', who: 'faithful' },
        { goto: 'pliable' }
      ],
      pliable: [
        { text: 'Did you hear no talk of neighbour Pliable?', who: 'christian' },
        { text: 'Yes. He followed you till he came at the Slough of Despond, where, as some said, he fell in; but he would not be known to have so done.', who: 'faithful' },
        { text: 'He hath, since his going back, been had greatly in derision, and scarce will any set him on work.', who: 'faithful' },
        { goto: 'wanton' }
      ],
      wanton: [
        { text: 'Tell me now, what you have met with in the way as you came.', who: 'christian' },
        { text: 'I escaped the Slough that I perceived you fell into, and got up to the gate without that danger; only I met with one whose name was Wanton, who had like to have done me a mischief.', who: 'faithful' },
        { text: 'You cannot think what a flattering tongue she had; she lay at me hard to turn aside with her, promising me all manner of content.', who: 'faithful' },
        { text: 'It was well you escaped her net; Joseph was hard put to it by her, and it had like to have cost him his life. [Gen. 39:11-13]', who: 'christian' },
        { goto: 'adam' }
      ],
      adam: [
        { text: 'And after her I met with an old man, who asked me if I would be content to dwell with him for the wages that he should give me.', who: 'faithful' },
        { text: 'He said his name was Adam the First, and that he dwelt in the town of Deceit. [Eph. 4:22]', who: 'faithful' },
        { text: 'He told me that his work was many delights, and his wages that I should be his heir at last; and that his servants were those of his own begetting.', who: 'faithful' },
        { text: 'He said that he had but three daughters: the Lust of the Flesh, the Lust of the Eyes, and the Pride of Life, and that I should marry them all if I would. [1 John 2:16]', who: 'faithful' },
        { goto: 'moses' }
      ],
      moses: [
        { text: 'So soon as the man overtook me he was but a word and a blow, for down he knocked me, and laid me for dead.', who: 'faithful' },
        { text: 'He said it was because of my secret inclining to Adam the First; and with that he struck me another deadly blow on the breast, and beat me down backward.', who: 'faithful' },
        { text: 'He had doubtless made an end of me, but that one came by, and bid him forbear.', who: 'faithful' },
        { text: 'I did not know him at first, but as he went by, I perceived the holes in his hands and in his side; then I concluded that he was our Lord. So I went up the hill.', who: 'faithful' },
        { text: 'That man that overtook you was Moses. He spareth none, neither knoweth he how to show mercy to those that transgress his law.', who: 'christian' },
        { goto: 'discontent' }
      ],
      discontent: [
        { text: 'Did you meet nobody in the Valley of Humility?', who: 'christian' },
        { text: 'Yes, I met with one Discontent, who would willingly have persuaded me to go back again with him; his reason was, for that the valley was altogether without honour.', who: 'faithful' },
        { text: 'He told me it was the way to disobey all my friends, as Pride, Arrogancy, Self-conceit, Worldly-glory.', who: 'faithful' },
        { text: 'I told him that although all these that he named might claim kindred of me, for indeed they were my relations according to the flesh;', who: 'faithful' },
        { text: 'yet since I became a pilgrim, they have disowned me, as I also have rejected them.', who: 'faithful' },
        { text: 'And I told him, moreover, that as to this valley he had quite misrepresented the thing; for before honour is humility, and a haughty spirit before a fall.', who: 'faithful' },
        { goto: 'on' }
      ],
      on: [
        { text: 'They went on very lovingly together, and so made that way easy which would otherwise, no doubt, have been tedious to them.', who: 'narrator' },
        // The walk in is over and the walk together begins: he is company from
        // here to the end of the level, and the cast carries him on every later
        // visit behind the `metFaithful` flag the meeting set.
        { follow: { id: 'faithful' } },
        { end: true }
      ]
    }
  });

  // Talkative. He is not a villain to be answered and dismissed -- Bunyan gives
  // him a whole debate and lets Faithful win it -- so the encounter is the one
  // place in the level where the player sits inside a conversation rather than
  // listening to one. Every road out of it arrives at the same place, because
  // the book's verdict on the man is not something Christian can change.
  PG.content.scene('act3.approach.talk', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'They had not gone far before they spied a man walking at a distance beside them; for in this place there was room enough for them all to walk.', who: 'narrator' },
        { text: 'He was a tall man, and something more comely at a distance than at hand. He came up, and said, My good friend, I am glad to meet you. How far do you go this journey?', who: 'talkative' },
        { choice: {
          prompt: 'He is waiting, with his whole face, for you to say something worth answering.',
          options: [
            { intent: 'answer', say: 'To the Celestial City. Will you go with us?', goto: 'welcome' },
            { intent: 'ask', say: 'Before I answer: what do you do with your days?', goto: 'probe' },
            { intent: 'listen', say: 'Say nothing, and let Faithful speak.', goto: 'silent' }
          ]
        } }
      ],
      welcome: [
        { text: 'I go to that place. I am for going along with you; but let us be better acquainted.', who: 'talkative' },
        { text: 'For my part, I will say that, next to the study of the Scriptures, there is nothing so pleasant and profitable to a man as talking of the things of God.', who: 'talkative' },
        { goto: 'boast' }
      ],
      probe: [
        { text: 'I thank God, my days are spent in religion and in good company, and I have a tongue for it as I hope for the best. There is no man that hath more to say of heavenly things than I.', who: 'talkative' },
        { goto: 'boast' }
      ],
      silent: [
        { text: 'Talkative took the silence as an invitation and filled it, for silence was the one thing he could not bear to leave standing.', who: 'narrator' },
        { goto: 'boast' }
      ],
      boast: [
        { text: 'I could speak of the things of God, the vanity of the things of the world, and the excellency of the things that are above, from morning till night.', who: 'talkative' },
        { text: 'Faithful said nothing, and looked at the road. The man talked into that, and would have gone on talking into anything.', who: 'narrator' },
        { choice: {
          prompt: 'He has not drawn breath. Faithful has not spoken once.',
          options: [
            { intent: 'yield', say: 'That is a good gift. We should be glad of such a companion.', goto: 'praised' },
            { intent: 'ask', say: 'But do you love the Lord Jesus in the heart, as well as upon the tongue?', goto: 'pressed' },
            { intent: 'answer', say: 'Here is an older pilgrim behind us. Let Faithful answer you.', goto: 'pressed' }
          ]
        } }
      ],
      praised: [
        { text: 'At this Christian, who loved a good word as much as any man, was glad, and was going to fall into talk with him, when he caught Faithful\'s eye.', who: 'narrator' },
        { goto: 'aside' }
      ],
      pressed: [
        { text: 'Talkative paused, the first pause of the afternoon, and the pause was the answer.', who: 'narrator' },
        { text: 'Then he said, Very hot, very hot; a man cannot stand upon such questions as these. What do you mean by loving the Lord in the heart?', who: 'talkative' },
        { goto: 'aside' }
      ],
      aside: [
        { text: 'Christian fell back a step and said, Is this the man you know?', who: 'christian' },
        { text: 'His name is Talkative; he dwelleth in our town, and he is the son of one Say-well. He is best abroad; near home, he is ugly enough.', who: 'christian' },
        { text: 'His house is as empty of religion as the white of an egg is of savour.', who: 'christian' },
        { text: 'All he hath lieth in his tongue, and his religion is to make a noise therewith. Thus say the common people that know him: a saint abroad, and a devil at home. [Matt. 23:3; Rom. 2:24,25]', who: 'christian' },
        { goto: 'knife' }
      ],
      knife: [
        { text: 'Faithful said, Then I will put one question to him, and it shall be a plain one.', who: 'faithful' },
        { text: 'You talk of repentance, of faith and of the new birth. But do you find by the word of God that your life is answerable to your talk?', who: 'faithful' },
        { goto: 'wane' }
      ],
      wane: [
        { text: 'Talkative said, That is a hard question, and I could answer it at length; but I see the sun is going, and a man must not be too long upon the road.', who: 'talkative' },
        { text: 'How Talkative at first lifts up his plumes! How bravely doth he speak! How he presumes to drive down all before him!', who: 'narrator' },
        { text: 'But so soon as Faithful talks of heart-work, like the moon that\'s past the full, into the wane he goes.', who: 'narrator' },
        { goto: 'leave' }
      ],
      leave: [
        { text: 'Then Talkative said he would go his way; and he went, and the road was quieter for it.', who: 'narrator' },
        { send: { id: 'talkative' } },
        { set: 'talkativeGone' },
        { end: true }
      ]
    }
  });

  // Evangelist at the last of the wilderness. He is spied coming after them, not
  // met waiting, and the level shows that: the figure stands off-stage and is
  // walked in when the band opens. The prophecy is his, nearly whole, because it
  // is the only thing in the book that says out loud what the fair will do -- and
  // it is what Faithful remembers when he is on the post.
  PG.content.scene('act3.approach.evangelist', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'Now, when they were got almost quite out of this wilderness, Faithful chanced to cast his eye back, and espied one coming after them, and he knew him.', who: 'narrator' },
        { text: 'Oh! said Faithful to his brother, who comes yonder? Then Christian looked, and said, It is my good friend Evangelist. Ay, and my good friend too, said Faithful, for it was he that set me in the way to the gate.', who: 'narrator' },
        // He is off-stage east of the band and is walked up to them here: a man
        // standing on the road before the band opens is a man who was waiting.
        { move: { id: 'evangelist', x: 78 * PG.TILE + 8, y: 10 * PG.TILE + 14, dir: 'left' } },
        { waitFor: 'evangelist' },
        { goto: 'peace' }
      ],
      peace: [
        { text: 'Peace be with you, dearly beloved; and peace be to your helpers.', who: 'evangelist' },
        { text: 'Welcome, welcome, my good Evangelist, the sight of thy countenance brings to my remembrance thy ancient kindness and unwearied labouring for my eternal good.', who: 'christian' },
        { goto: 'glad' }
      ],
      glad: [
        { text: 'Right glad am I, said Evangelist, not that you have met with trials, but that you have been victors; and for that you have, notwithstanding many weaknesses, continued in the way to this very day.', who: 'evangelist' },
        { text: 'I have sowed, and you have reaped: and the day is coming, when both he that sowed and they that reaped shall rejoice together; that is, if you hold out. Let no man take your crown. [John 4:36; Gal. 6:9; Rev. 3:11]', who: 'evangelist' },
        { goto: 'prophecy' }
      ],
      prophecy: [
        { text: 'You have not resisted unto blood, striving against sin; but now, as you see, you are almost out of this wilderness, and therefore you will soon come into a town that you will by and by see before you.', who: 'evangelist' },
        { text: 'And in that town you will be hardly beset with enemies, who will strain hard but they will kill you; and be you sure that one or both of you must seal the testimony which you hold, with blood; but be you faithful unto death, and the King will give you a crown of life.', who: 'evangelist' },
        { goto: 'remember' }
      ],
      remember: [
        { text: 'He that shall die there, although his death will be unnatural, and his pain perhaps great, he will yet have the better of his fellow; because he will be arrived at the Celestial City soonest.', who: 'evangelist' },
        { text: 'But when you are come to the town, and shall find fulfilled what I have here related, then remember your friend, and quit yourselves like men, and commit the keeping of your souls to your God in well-doing, as unto a faithful Creator.', who: 'evangelist' },
        { journal: 'a3.evangelist' },
        { set: 'evangelistWarned' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act3.approach', {
    name: 'The Wilderness',
    act: 3,
    kind: 'plain',
    music: 'approach',
    tileset: 'field',
    screens: [
      { kind: 'plain', seed: 241 },
      { kind: 'plain', seed: 242 },
      { kind: 'plain', seed: 243 }
    ],
    // The field page's fifteenth row belongs to this level alone, and the shared
    // field legend is already full -- every printable character is a key -- so the
    // wilderness brings its own table. world.js merges it last, over LEGEND, for
    // the zone that declares it: '.' and ',' are dry ground and not grass, 's' is
    // thorn and not the field's tree, and nothing here is green.
    legend: {
      '.': { t: [0, 14], kind: 0 },               // 113 wilderness, dry ground
      ',': { v: [[0, 14], [1, 14]], kind: 0 },    // 113 and 114, the stony variant
      '*': { t: [2, 14], kind: 0 },               // 115 dry tuft, walked through
      's': { t: [3, 14], solid: true },           // 116 thorn scrub
      'o': { t: [2, 14], kind: 0 },               // 115 again: the generator's lower verge
      'B': { t: [6, 14], kind: 0 },               // 119 bones and ashes, walked over
      'C': { t: [4, 14], solid: true },           // 117 cave mouth, left
      'V': { t: [5, 14], solid: true },           // 118 cave mouth, right
      'A': { t: [7, 14], solid: true }            // 120 the little ascent
    },
    patches: [
      // The last of the valley: the bones lie across the way he has just come out
      // of, so he walks over them before the level has given him anything else to
      // look at. Bones, blood and ashes in the book, and the bones are on the road.
      { x: 6, y: 10, rows: ['B..B'] },
      { x: 7, y: 12, rows: ['B.B.'] },
      // The cave, cut into the verge above the road: two cells with a black arch
      // between them, and no giant drawn in it because a giant in a mouth is a
      // man in a doorway and this one cannot come out.
      { x: 14, y: 8, rows: ['CV'] },
      // The little ascent, cast up on purpose. It stands on the verge at the far
      // side of the shout, so the shout happens where Bunyan has it -- from up
      // there, looking forward at Faithful.
      { x: 21, y: 8, rows: ['AAA'] },
      // The wilderness's end, where the ground starts to be a town's ground: a
      // heap of stones at the last of the dry road.
      { x: 86, y: 8, rows: ['A'] }
    ],
    start: { x: 5 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
    entry: 'act3.approach.arrive',
    // The shout is a man ahead on the road, and the meeting opens only once he has
    // been spied and run down. `leave: 'stay'` is the half of a walk-in that keeps
    // him: he falls in behind Christian with a follower's gap and walks the rest of
    // the wilderness beside him.
    greeting: {
      id: 'faithful', sprite: 'faithful', from: 'road', at: 150,
      leave: 'stay', follow: { gap: 34 },
      gate: 21,
      scene: 'act3.approach.meet',
      then: 'act3.approach.walk',
      flag: 'metFaithful',
      gone: 'faithfulGone'
    },
    cast: [
      // He is company from the meeting on, on a later visit as much as on this one.
      { id: 'faithful', sprite: 'faithful', x: 8 * PG.TILE + 8, y: 10 * PG.TILE + 14,
        if: ['metFaithful'], not: ['faithfulGone'], follow: { gap: 34 } },
      // The talker, standing in the road until he is walked with and walked off.
      { id: 'talkative', sprite: 'talkative', x: 48 * PG.TILE + 8, y: 10 * PG.TILE + 14,
        not: ['talkativeGone'] },
      // Evangelist waits off-stage: the band at the end walks him up behind them,
      // so he is coming after them and not standing in the road ahead of them.
      { id: 'evangelist', sprite: 'evangelist', x: 76 * PG.TILE + 8, y: 10 * PG.TILE + 14,
        hidden: true, not: ['evangelistGone'] }
    ],
    say: [
      // The long empty stretches. Bunyan's own remark is the caption: the talking
      // is what made the way easy, so the road is given something to be walking
      // through rather than four screens of dust.
      { x: 30 * PG.TILE, once: 'wildSaidOne', if: ['metFaithful'],
        text: 'They had sweet discourse of all things that had happened to them in their pilgrimage, and so made that way easy which would otherwise have been tedious.' },
      { x: 62 * PG.TILE, once: 'wildSaidTwo',
        text: 'For now they went through a wilderness: no hedge, no house, no field, and room enough for them all to walk.' }
    ],
    triggers: [
      { x: 13 * PG.TILE, w: 4 * PG.TILE, scene: 'act3.approach.cave', once: 'sawPagan' },
      { x: 45 * PG.TILE, w: 6 * PG.TILE, scene: 'act3.approach.talk', once: 'talkativeGone' },
      { x: 86 * PG.TILE, w: 3 * PG.TILE, scene: 'act3.approach.evangelist', once: 'evangelistWarned' }
    ],
    // The wilderness has no pit in it and no beast: Bunyan's man "went by and
    // catched no hurt". A cast-down here would be the road punishing him for
    // nothing, so the level has no falls and needs no checkpoints.
    exitTo: 'act3.vanity'
  });
})(window.PG);
