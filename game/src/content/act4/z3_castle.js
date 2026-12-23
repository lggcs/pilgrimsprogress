(function (PG) {
  'use strict';

  PG.content.entry('a4.key',
    'I have a Key in my bosom called Promise, that will, I am persuaded, open any Lock in Doubting Castle.', [2010, 500], 4);
  PG.content.entry('a4.escape',
    'Then they went on, and came to the King\'s High-way again, and so were safe, because they were out of his jurisdiction.', [2040, 470], 4);

  // The cell. Wednesday morning to Saturday night in the dark, and the giant comes
  // down every day with either a stick or a counsel, and both are meant to finish
  // them.
  PG.content.scene('act4.castle.enter', {
    mode: 'inline',
    entry: 'start',
    onEnter: [{ music: 'burden' }],
    beats: {
      start: [
        { if: { flag: 'dungeoned', then: 'again' } },
        { text: 'The door of the dungeon shut, and the bolt went home, and there was no light left in the world but what came under it.', who: 'narrator' },
        { text: 'Here, then, they lay from Wednesday morning till Saturday night, without one bit of bread, or drop of drink, or light, or any to ask how they did; they were, therefore, here in evil case, and were far from friends and acquaintance. Now in this place Christian had double sorrow, because it was through his unadvised counsel that they were brought into this distress.', who: 'narrator' },
        { set: 'dungeoned' },
        { end: true }
      ],
      again: [
        { text: 'The dungeon is a stone box with a straw pallet in one corner and the slot of the door letting in a bar of grey.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Diffidence's first counsel: beat them without any mercy.
  PG.content.scene('act4.castle.beating', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'beaten', then: 'after' } },
        { if: { not: 'dungeoned', then: 'wait' } },
        { text: 'Now, Giant Despair had a wife, and her name was Diffidence. So when he was gone to bed, he told his wife what he had done; to wit, that he had taken a couple of prisoners and cast them into his dungeon, for trespassing on his grounds.', who: 'narrator' },
        { text: 'So she asked him what they were, whence they came, and whither they were bound; and he told her. Then she counselled him that when he arose in the morning he should beat them without any mercy.', who: 'narrator' },
        { text: 'So, when he arose, he getteth him a grievous crab-tree cudgel, and goes down into the dungeon to them, and there first falls to rating of them as if they were dogs, although they never gave him a word of distaste.', who: 'narrator' },
        { text: 'Then he falls upon them, and beats them fearfully, in such sort that they were not able to help themselves, or to turn them upon the floor.', who: 'narrator' },
        { text: 'This done, he withdraws and leaves them there to condole their misery and to mourn under their distress. So all that day they spent the time in nothing but sighs and bitter lamentations.', who: 'narrator' },
        { set: 'beaten' },
        { end: true }
      ],
      after: [
        { text: 'The crab-tree cudgel stands in the corner of the cell, and neither of them can lift an arm to it.', who: 'narrator' },
        { end: true }
      ],
      wait: [
        { text: 'The dungeon is empty. The giant is somewhere above, and his stick with him.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Diffidence's second counsel: make away with themselves. This is the heart of
  // the castle, and Hopeful answers it with the whole of his faith.
  PG.content.scene('act4.castle.counsel', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'counselHeard', then: 'after' } },
        { if: { not: 'beaten', then: 'wait' } },
        { text: 'The next night, she, talking with her husband about them further, and understanding they were yet alive, did advise him to counsel them to make away themselves.', who: 'narrator' },
        { text: 'So when morning was come, he goes to them in a surly manner as before, and perceiving them to be very sore with the stripes that he had given them the day before, he told them, that since they were never like to come out of that place, their only way would be forthwith to make an end of themselves, either with knife, halter, or poison, for why, said he, should you choose life, seeing it is attended with so much bitterness?', who: 'narrator' },
        { text: 'But they desired him to let them go. With that he looked ugly upon them, and, rushing to them, had doubtless made an end of them himself, but that he fell into one of his fits, (for he sometimes, in sunshiny weather, fell into fits), and lost for a time the use of his hand; wherefore he withdrew, and left them as before, to consider what to do.', who: 'narrator' },
        { text: 'Then did the prisoners consult between themselves whether it was best to take his counsel or no.', who: 'narrator' },
        { choice: {
          prompt: 'The giant has left a knife on the floor of the cell, and gone up. It is the only thing in the room that catches the light.',
          options: [
            { intent: 'ask', say: 'Brother, what shall we do?', goto: 'despair' },
            { intent: 'refuse', say: 'Say nothing. Look at the knife and say nothing.', goto: 'silent' }
          ]
        } }
      ],
      despair: [
        { text: 'The life that we now live is miserable. For my part I know not whether is best, to live thus, or to die out of hand. "My soul chooseth strangling rather than life", and the grave is more easy for me than this dungeon. [Job 7:15] Shall we be ruled by the Giant?', who: 'christian' },
        { goto: 'answer' }
      ],
      silent: [
        { text: 'Christian sat with his back to the wall and his eyes on the knife until Hopeful spoke, because he had no answer that was not the giant\'s answer.', who: 'narrator' },
        { goto: 'answer' }
      ],
      answer: [
        { text: 'Indeed, our present condition is dreadful, and death would be far more welcome to me than thus for ever to abide; but yet, let us consider, the Lord of the country to which we are going hath said, Thou shalt do no murder: no, not to another man\'s person; much more, then, are we forbidden to take his counsel to kill ourselves.', who: 'hopeful' },
        { text: 'Besides, he that kills another, can but commit murder upon his body; but for one to kill himself is to kill body and soul at once. And, moreover, my brother, thou talkest of ease in the grave; but hast thou forgotten the hell, for certain the murderers go? "For no murderer hath eternal life," &c.', who: 'hopeful' },
        { text: 'And let us consider, again, that all the law is not in the hand of Giant Despair. Others, so far as I can understand, have been taken by him, as well as we; and yet have escaped out of his hand. Who knows, but the God that made the world may cause that Giant Despair may die? or that, at some time or other, he may forget to lock us in?', who: 'hopeful' },
        { text: 'Or that he may, in a short time, have another of his fits before us, and may lose the use of his limbs? and if ever that should come to pass again, for my part, I am resolved to pluck up the heart of a man, and to try my utmost to get from under his hand. I was a fool that I did not try to do it before; but, however, my brother, let us be patient, and endure a while.', who: 'hopeful' },
        { text: 'The time may come that may give us a happy release; but let us not be our own murderers.', who: 'hopeful' },
        { text: 'With these words Hopeful at present did moderate the mind of his brother; so they continued together (in the dark) that day, in their sad and doleful condition.', who: 'narrator' },
        { set: 'counselHeard' },
        { end: true }
      ],
      after: [
        { text: 'The knife is still on the floor. Neither of them has touched it.', who: 'narrator' },
        { end: true }
      ],
      wait: [
        { text: 'Nothing has been done to them yet. The giant\'s wife is still talking to him upstairs.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The giant finds them alive.
  PG.content.scene('act4.castle.second', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'secondVisit', then: 'after' } },
        { if: { not: 'counselHeard', then: 'wait' } },
        { text: 'Well, towards evening, the Giant goes down into the dungeon again, to see if his prisoners had taken his counsel; but when he came there he found them alive; and truly, alive was all; for now, what for want of bread and water, and by reason of the wounds they received when he beat them, they could do little but breathe.', who: 'narrator' },
        { text: 'But, I say, he found them alive; at which he fell into a grievous rage, and told them that, seeing they had disobeyed his counsel, it should be worse with them than if they had never been born.', who: 'narrator' },
        { text: 'At this they trembled greatly, and I think that Christian fell into a swoon; but, coming a little to himself again, they renewed their discourse about the Giant\'s counsel; and whether yet they had best to take it or no.', who: 'narrator' },
        { text: 'My brother, said he, rememberest thou not how valiant thou hast been heretofore? Apollyon could not crush thee, nor could all that thou didst hear, or see, or feel, in the Valley of the Shadow of Death. What hardship, terror, and amazement hast thou already gone through! And art thou now nothing but fear!', who: 'hopeful' },
        { text: 'Thou seest that I am in the dungeon with thee, a far weaker man by nature than thou art; also, this Giant has wounded me as well as thee, and hath also cut off the bread and water from my mouth; and with thee I mourn without the light.', who: 'hopeful' },
        { text: 'But let us exercise a little more patience; remember how thou playedst the man at Vanity Fair, and wast neither afraid of the chain, nor cage, nor yet of bloody death. Wherefore let us (at least to avoid the shame, that becomes not a Christian to be found in) bear up with patience as well as we can.', who: 'hopeful' },
        { set: 'secondVisit' },
        { end: true }
      ],
      after: [
        { text: 'The slot of the door is grey with daylight. Hopeful is counting the days on the wall with his thumbnail.', who: 'narrator' },
        { end: true }
      ],
      wait: [
        { text: 'The giant has not come down yet.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The castle-yard: the bones and skulls of the pilgrims who came before. He beats
  // them all the way back to the cell, and at night he goes to bed sure they have
  // picklocks about them.
  PG.content.scene('act4.castle.bones', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawBones', then: 'after' } },
        { if: { not: 'secondVisit', then: 'wait' } },
        { text: 'Now, night being come again, and the Giant and his wife being in bed, she asked him concerning the prisoners, and if they had taken his counsel. To which he replied, They are sturdy rogues, they choose rather to bear all hardship, than to make away themselves.', who: 'narrator' },
        { text: 'Then said she, Take them into the castle-yard to-morrow, and show them the bones and skulls of those that thou hast already despatched, and make them believe, ere a week comes to an end, thou also wilt tear them in pieces, as thou hast done their fellows before them.', who: 'narrator' },
        { text: 'So when the morning was come, the Giant goes to them again, and takes them into the castle-yard, and shows them, as his wife had bidden him.', who: 'narrator' },
        { text: 'These, said he, were pilgrims as you are, once, and they trespassed in my grounds, as you have done; and when I thought fit, I tore them in pieces, and so, within ten days, I will do you. Go, get you down to your den again.', who: 'despair' },
        { text: 'And with that he beat them all the way thither. They lay, therefore, all day on Saturday in a lamentable case, as before.', who: 'narrator' },
        { text: 'Now, when night was come, and when Mrs. Diffidence and her husband, the Giant, were got to bed, they began to renew their discourse of their prisoners; and withal the old Giant wondered, that he could neither by his blows nor his counsel bring them to an end.', who: 'narrator' },
        { text: 'And with that his wife replied, I fear, said she, that they live in hope that some will come to relieve them, or that they have picklocks about them, by the means of which they hope to escape. And sayest thou so, my dear? said the Giant; I will, therefore, search them in the morning.', who: 'narrator' },
        { set: ['sawBones', 'giantAbed'] },
        { journal: 'a4.castle' },
        { end: true }
      ],
      after: [
        { text: 'The yard is littered with them: skulls in the grass, and the long bones stacked where they fell. The giant is in the house with his wife, and the gate is at the end of the yard.', who: 'narrator' },
        { end: true }
      ],
      wait: [
        { text: 'The yard gate is shut and the giant is standing in it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Saturday, about midnight: the key in his bosom.
  PG.content.scene('act4.castle.prayer', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'hasKey', then: 'after' } },
        { if: { not: 'sawBones', then: 'wait' } },
        { text: 'Well, on Saturday, about midnight, they began to pray, and continued in prayer till almost break of day.', who: 'narrator' },
        { text: 'Now a little before it was day, good Christian, as one half amazed, brake out in passionate speech:', who: 'narrator' },
        { text: 'What a fool, quoth he, am I, thus to lie in a stinking Dungeon, when I may as well walk at liberty. I have a Key in my bosom called Promise, that will, I am persuaded, open any Lock in Doubting Castle.', who: 'christian' },
        { text: 'That\'s good news; good Brother pluck it out of thy bosom and try.', who: 'hopeful' },
        { set: 'hasKey' },
        { journal: 'a4.key' },
        { end: true }
      ],
      after: [
        { text: 'Hopeful says the key is in his bosom and always was, and that a man must be brought to the end of himself before he will look there.', who: 'narrator' },
        { end: true }
      ],
      wait: [
        { text: 'It is not midnight yet, and neither of them has the strength to pray.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Out of the dungeon, across the yard, through the iron gate; the creak wakes the
  // giant, and his fits take him where he stands. Then the pillar at the stile.
  PG.content.scene('act4.castle.door', {
    mode: 'inline',
    entry: 'start',
    onEnter: [{ music: 'gate' }],
    beats: {
      start: [
        { if: { flag: 'castleEscaped', then: 'after' } },
        { if: { not: 'hasKey', then: 'locked' } },
        { text: 'Then Christian pulled it out of his bosom, and began to try at the Dungeon door, whose bolt (as he turned the Key) gave back, and the door flew open with ease, and Christian and Hopeful both came out.', who: 'narrator' },
        { text: 'Then he went to the outward door that leads into the Castle-yard, and with his Key opened that door also. After he went to the iron Gate, for that must be opened too, but that Lock went damnable hard, yet the Key did open it.', who: 'narrator' },
        { text: 'Then they thrust open the Gate to make their escape with speed; but that Gate as it opened made such a creaking, that it waked Giant Despair, who hastily rising to pursue his Prisoners, felt his limbs to fail, for his Fits took him again, so that he could by no means go after them.', who: 'narrator' },
        { goto: 'out' }
      ],
      out: [
        { text: 'Then they went on, and came to the King\'s High-way again, and so were safe, because they were out of his jurisdiction.', who: 'narrator' },
        { text: 'Now, when they were over the stile, they began to contrive with themselves what they should do at that stile to prevent those that should come after from falling into the hands of Giant Despair.', who: 'narrator' },
        { text: 'So they consented to erect there a pillar, and to engrave upon the side thereof this sentence--"Over this stile is the way to Doubting Castle, which is kept by Giant Despair, who despiseth the King of the Celestial Country, and seeks to destroy his holy pilgrims." Many, therefore, that followed after read what was written, and escaped the danger.', who: 'narrator' },
        { text: 'This done, they sang as follows:--\n\nOut of the way we went, and then we found\nWhat \'twas to tread upon forbidden ground;\nAnd let them that come after have a care,\nLest heedlessness makes them, as we, to fare.\nLest they for trespassing his prisoners are,\nWhose castle\'s Doubting, and whose name\'s Despair.', who: 'narrator', stage: true },
        { set: 'castleEscaped' },
        { journal: 'a4.escape' },
        { end: true }
      ],
      after: [
        { text: 'The iron gate stands open on the yard, and the pillar is cut and lettered at the stile on the highway.', who: 'narrator' },
        { end: true }
      ],
      locked: [
        { text: 'The lock is iron and the key is still in his bosom, and he has not thought to look for it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.bones', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The bones and skulls of pilgrims who trespassed in his grounds, stacked in the yard where the next pair will see them. There are more of them than a man would count.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.gate', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'An iron gate, barred and riveted, with a lock that goes damnable hard. Beyond it the king\'s highway runs white in the dark.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  const DUNGEON = [
    'WWWWWWWWWWWWWWWWWWWWWWWWWW',
    'ffRfffffNffffffffffffNffff',
    '++++++++n++++++++++++n++++',
    '>>>>>>>>>>>>>>>>>>>>>>>>>>',
    '>>rr>>>>>>>>>>>>>>>>>>>>>>',
    '>u>>>>>>>>>>>>>>>>>>>>>>>>',
    '>>>>>>>>>>>>>>>>>>>>>>>>>>',
    '>>>>>>>>>>>>>>>>>>>>>>>>>>',
    '>>>>>>>>>>>>>>>>>>>>>>>>>>'
  ];

  PG.content.zone('act4.castle', {
    name: 'Doubting Castle',
    act: 4,
    kind: 'interior',
    tileset: 'interior',
    zoom: 2,
    legend: {
      'W': { t: [3, 0], solid: true },
      'f': { v: [[0, 0], [1, 0]], kind: 0, solid: true },
      'R': { t: [2, 0], solid: true },
      '+': { t: [0, 2], solid: true },
      '>': { t: [2, 2], kind: 0 },
      'r': { t: [3, 2], kind: 0 },
      'N': { t: [0, 3], solid: true },
      'n': { t: [1, 3], solid: true },
      'u': { t: [7, 4], solid: true }
    },
    rows: DUNGEON,
    start: { x: 2 * PG.TILE + 8, y: 5 * PG.TILE + 14 },
    entry: 'act4.castle.enter',
    // The iron gate is the way out, and the highway beyond it runs on to the
    // Delectable Mountains. He reaches it on foot: the corridor's last stretch is
    // where the gate scene plays, and standing in the doorway afterwards walks him
    // through it.
    exitAt: { x: 21 * PG.TILE, y: 1 * PG.TILE },
    exitTo: 'act5.mountains',
    triggers: [
      { x: 1 * PG.TILE, w: 4 * PG.TILE, scene: 'act4.castle.beating', once: 'beaten' },
      { x: 4 * PG.TILE, w: 4 * PG.TILE, scene: 'act4.castle.counsel', once: 'counselHeard' },
      { x: 7 * PG.TILE, w: 4 * PG.TILE, scene: 'act4.castle.second', once: 'secondVisit' },
      { x: 10 * PG.TILE, w: 4 * PG.TILE, scene: 'act4.castle.bones', once: 'sawBones' },
      { x: 14 * PG.TILE, w: 4 * PG.TILE, scene: 'act4.castle.prayer', once: 'hasKey' },
      { x: 18 * PG.TILE, w: 6 * PG.TILE, scene: 'act4.castle.door', once: 'castleEscaped' }
    ],
    props: [
      { id: 'bones', x: 12 * PG.TILE, y: 6 * PG.TILE, look: true,
        scene: 'look.bones', stand: { x: 12 * PG.TILE + 8, y: 7 * PG.TILE + 12 } }
    ],
    cast: [
      { id: 'despair', sprite: 'despair', cellW: 48, x: 19 * PG.TILE + 8, y: 5 * PG.TILE + 16,
        not: ['giantAbed'],
        block: true,
        scene: 'act4.castle.second',
        bark: [
          { say: 'Lie still and die, and be done with it.', if: ['counselHeard'] },
          { say: 'These were pilgrims as you are, once.', if: ['sawBones'] },
          { say: 'You trespass in my grounds and sleep in them.' }
        ] }
    ]
  });
})(window.PG);
