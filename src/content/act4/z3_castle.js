(function (PG) {
  'use strict';

  const T = PG.TILE;

  PG.content.entry('a4.key',
    'I have a Key in my bosom called Promise, that will, I am persuaded, open any Lock in Doubting Castle.', [2010, 500], 4);
  PG.content.entry('a4.escape',
    'Then they went on, and came to the King\'s High-way again, and so were safe, because they were out of his jurisdiction.', [2040, 470], 4);

  // The castle is a place with a cell, an undercroft, a yard and a stile, and the
  // four days are four returns to the cell. Wednesday: the beating. Thursday: the
  // knife. Friday: the second visit. Saturday: the bones in the yard, and at
  // midnight the key that was in his bosom all along. Then three doors.
  PG.content.scene('act4.castle.enter', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'dungeoned', then: 'again' } },
        // The Giant arrives as a body and not as a paragraph. The picture of the
        // door is the last thing seen before he comes through it; then the page
        // is gone, and the walk from the door to the straw plays out on the map
        // with nothing over it, which is the only place it can be watched. The
        // cell opens -- and `dungeoned` is set -- once he has gone out again.
        { plate: 'castle_dungeon_door' },
        { text: 'The Giant, therefore, drove them before him, and put them into his castle, into a very dark dungeon, nasty and stinking to the spirits of these two men. [Ps. 88:18]', who: 'narrator' },
        { prop: { id: 'despair', hidden: false } },
        { move: { id: 'despair', x: 7 * T + 8, y: 9 * T + 14 } },
        { waitFor: 'despair' },
        { plate: 'castle_cell' },
        { prop: { id: 'despair', hidden: true } },
        { text: 'He came in and stood over them where they lay, and looked at them a long while, and said nothing at all; and then he went out again and shut the door, and drove the bolt home behind him, and there was no light left in the world but what came under it.', who: 'narrator' },
        { text: 'Here, then, they lay from Wednesday morning till Saturday night, without one bit of bread, or drop of drink, or light, or any to ask how they did; they were, therefore, here in evil case, and were far from friends and acquaintance. Now in this place Christian had double sorrow, because it was through his unadvised counsel that they were brought into this distress.', who: 'narrator' },
        { text: 'The cell is a stone box with a straw pallet in one corner, a pot in another, and a slot high in the wall with the grey of the sky on its sill. There is a door on the east side, and it is barred on the outside. Look about you: the giant comes down in his own time.', who: 'narrator' },
        { set: 'dungeoned' },
        { end: true }
      ],
      again: [
        { plate: 'castle_cell' },
        { text: 'The cell: the pallet, the pot, the tally scratched in the plaster, and the slot with its one bar of grey.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.slot', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A slot high in the wall, barred, with the grey of the sky lying on its sill. It is the only clock the cell keeps, and it has counted four days over.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Hopeful is in the cell from the first night. Every argument of the castle is
  // his in the book, and he was not on the floor of it: the one man who answers
  // the giant reads as a voice in the dark. Tapping him is how you find him.
  PG.content.scene('look.hopeful', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Hopeful sits with his back to the wet wall, his wrists loose on his knees, watching the grey under the door.', who: 'narrator' },
        { text: 'He has been talking since they were shut in, because the talking is the one thing the giant cannot lock up.', who: 'narrator' },
        { text: 'Let us be patient, and endure a while. The time may come that may give us a happy release.', who: 'hopeful' },
        { end: true }
      ]
    }
  });

  // Diffidence's first counsel: beat them without any mercy.
  PG.content.scene('act4.castle.beating', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'beaten', then: 'after' } },
        { if: { not: 'dungeoned', then: 'wait' } },
        { plate: 'castle_wife_bed' },
        { text: 'Now, Giant Despair had a wife, and her name was Diffidence. So when he was gone to bed, he told his wife what he had done; to wit, that he had taken a couple of prisoners and cast them into his dungeon, for trespassing on his grounds.', who: 'narrator' },
        { text: 'So she asked him what they were, whence they came, and whither they were bound; and he told her. Then she counselled him that when he arose in the morning he should beat them without any mercy.', who: 'narrator' },
        { plate: 'castle_cudgel' },
        { text: 'So, when he arose, he getteth him a grievous crab-tree cudgel, and goes down into the dungeon to them, and there first falls to rating of them as if they were dogs, although they never gave him a word of distaste.', who: 'narrator' },
        { plate: 'castle_beaten_floor' },
        { text: 'Then he falls upon them, and beats them fearfully, in such sort that they were not able to help themselves, or to turn them upon the floor.', who: 'narrator' },
        { text: 'This done, he withdraws and leaves them there to condole their misery and to mourn under their distress. So all that day they spent the time in nothing but sighs and bitter lamentations.', who: 'narrator' },
        { set: ['beaten', 'wounded'] },
        // The beating reaches the sheets they are standing in: the dungeon is not
        // reloaded, so the road dresses Christian here and Hopeful is dressed by
        // name, or the two of them stand unmarked until the next door.
        { call: function () {
          PG.world.dress();
          PG.world.dressActor('hopeful', 'hopeful_wounded');
        } },
        { end: true }
      ],
      after: [
        { plate: 'castle_cudgel' },
        { text: 'The crab-tree cudgel stands in the corner of the cell, and neither of them can lift an arm to it.', who: 'narrator' },
        { end: true }
      ],
      wait: [
        { text: 'The giant has not come down yet. He will, when his wife has finished with him.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Diffidence's second counsel: make away with themselves. This is the heart of
  // the castle, and Hopeful answers it with the whole of his faith.
  PG.content.scene('act4.castle.counsel', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'counselHeard', then: 'after' } },
        { if: { not: 'beaten', then: 'wait' } },
        { plate: 'castle_counsel_giant' },
        { text: 'The next night, she, talking with her husband about them further, and understanding they were yet alive, did advise him to counsel them to make away themselves.', who: 'narrator' },
        { plate: 'castle_knife_light' },
        { text: 'So when morning was come, he goes to them in a surly manner as before, and perceiving them to be very sore with the stripes that he had given them the day before, he told them, that since they were never like to come out of that place, their only way would be forthwith to make an end of themselves, either with knife, halter, or poison, for why, said he, should you choose life, seeing it is attended with so much bitterness?', who: 'narrator' },
        { plate: 'castle_giant_rage' },
        { text: 'But they desired him to let them go. With that he looked ugly upon them, and, rushing to them, had doubtless made an end of them himself, but that he fell into one of his fits, (for he sometimes, in sunshiny weather, fell into fits), and lost for a time the use of his hand; wherefore he withdrew, and left them as before, to consider what to do.', who: 'narrator' },
        { plate: 'castle_knife_light' },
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
        { plate: 'castle_hopeful_dark' },
        { text: 'The life that we now live is miserable. For my part I know not whether is best, to live thus, or to die out of hand. "My soul chooseth strangling rather than life", and the grave is more easy for me than this dungeon. [Job 7:15] Shall we be ruled by the Giant?', who: 'christian' },
        { goto: 'answer' }
      ],
      silent: [
        { plate: 'castle_hopeful_dark' },
        { text: 'Christian sat with his back to the wall and his eyes on the knife until Hopeful spoke, because he had no answer that was not the giant\'s answer.', who: 'narrator' },
        { goto: 'answer' }
      ],
      answer: [
        { text: 'Indeed, our present condition is dreadful, and death would be far more welcome to me than thus for ever to abide; but yet, let us consider, the Lord of the country to which we are going hath said, Thou shalt do no murder: no, not to another man\'s person; much more, then, are we forbidden to take his counsel to kill ourselves.', who: 'hopeful' },
        { text: 'Besides, he that kills another, can but commit murder upon his body; but for one to kill himself is to kill body and soul at once. And, moreover, my brother, thou talkest of ease in the grave; but hast thou forgotten the hell, for certain the murderers go? "For no murderer hath eternal life," &c. [1 John 3:15]', who: 'hopeful' },
        { text: 'And let us consider, again, that all the law is not in the hand of Giant Despair. Others, so far as I can understand, have been taken by him, as well as we; and yet have escaped out of his hand. Who knows, but the God that made the world may cause that Giant Despair may die? or that, at some time or other, he may forget to lock us in?', who: 'hopeful' },
        { text: 'Or that he may, in a short time, have another of his fits before us, and may lose the use of his limbs? and if ever that should come to pass again, for my part, I am resolved to pluck up the heart of a man, and to try my utmost to get from under his hand. I was a fool that I did not try to do it before; but, however, my brother, let us be patient, and endure a while.', who: 'hopeful' },
        { text: 'The time may come that may give us a happy release; but let us not be our own murderers.', who: 'hopeful' },
        { text: 'With these words Hopeful at present did moderate the mind of his brother; so they continued together (in the dark) that day, in their sad and doleful condition.', who: 'narrator' },
        { set: 'counselHeard' },
        { end: true }
      ],
      after: [
        { plate: 'castle_knife_light' },
        { text: 'The knife is still on the floor, and the halter, and the phial. Neither of them has touched any of it.', who: 'narrator' },
        { end: true }
      ],
      wait: [
        { plate: 'castle_cell' },
        { text: 'Nothing has been done to them yet. The giant\'s wife is still talking to him upstairs.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The giant finds them alive.
  PG.content.scene('act4.castle.second', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'secondVisit', then: 'after' } },
        { plate: 'castle_giant_rage' },
        { text: 'Well, towards evening, the Giant goes down into the dungeon again, to see if his prisoners had taken his counsel; but when he came there he found them alive; and truly, alive was all; for now, what for want of bread and water, and by reason of the wounds they received when he beat them, they could do little but breathe.', who: 'narrator' },
        { text: 'But, I say, he found them alive; at which he fell into a grievous rage, and told them that, seeing they had disobeyed his counsel, it should be worse with them than if they had never been born.', who: 'narrator' },
        { plate: 'castle_swoon' },
        { text: 'At this they trembled greatly, and I think that Christian fell into a swoon; but, coming a little to himself again, they renewed their discourse about the Giant\'s counsel; and whether yet they had best to take it or no.', who: 'narrator' },
        { plate: 'castle_hopeful_dark' },
        { text: 'My brother, said he, rememberest thou not how valiant thou hast been heretofore? Apollyon could not crush thee, nor could all that thou didst hear, or see, or feel, in the Valley of the Shadow of Death. What hardship, terror, and amazement hast thou already gone through! And art thou now nothing but fear!', who: 'hopeful' },
        { text: 'Thou seest that I am in the dungeon with thee, a far weaker man by nature than thou art; also, this Giant has wounded me as well as thee, and hath also cut off the bread and water from my mouth; and with thee I mourn without the light.', who: 'hopeful' },
        { text: 'But let us exercise a little more patience; remember how thou playedst the man at Vanity Fair, and wast neither afraid of the chain, nor cage, nor yet of bloody death. Wherefore let us (at least to avoid the shame, that becomes not a Christian to be found in) bear up with patience as well as we can.', who: 'hopeful' },
        { set: 'secondVisit' },
        { end: true }
      ],
      after: [
        { plate: 'castle_cell' },
        { text: 'The slot of the door is grey with daylight. Hopeful is counting the days on the wall with his thumbnail.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The castle-yard: the bones and skulls of the pilgrims who came before. He
  // takes them out and beats them all the way back, and at night he goes to bed
  // sure they have picklocks about them. The door is barred behind them.
  PG.content.scene('act4.castle.bones', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawBones', then: 'after' } },
        { plate: 'castle_bed_talk' },
        { text: 'Now, night being come again, and the Giant and his wife being in bed, she asked him concerning the prisoners, and if they had taken his counsel. To which he replied, They are sturdy rogues, they choose rather to bear all hardship, than to make away themselves.', who: 'narrator' },
        { text: 'Take them into the castle-yard to-morrow, and show them the bones and skulls of those that thou hast already despatched, and make them believe, ere a week comes to an end, thou also wilt tear them in pieces, as thou hast done their fellows before them.', who: 'diffidence' },
        { plate: 'castle_bones_yard' },
        { text: 'So when the morning was come, the Giant goes to them again, and takes them into the castle-yard, and shows them, as his wife had bidden him.', who: 'narrator' },
        { text: 'These, said he, were pilgrims as you are, once, and they trespassed in my grounds, as you have done; and when I thought fit, I tore them in pieces, and so, within ten days, I will do you. Go, get you down to your den again.', who: 'despair' },
        { plate: 'castle_beaten_back' },
        { text: 'And with that he beat them all the way thither. They lay, therefore, all day on Saturday in a lamentable case, as before.', who: 'narrator' },
        { plate: 'castle_bed_talk' },
        { text: 'Now, when night was come, and when Mrs. Diffidence and her husband, the Giant, were got to bed, they began to renew their discourse of their prisoners; and withal the old Giant wondered, that he could neither by his blows nor his counsel bring them to an end.', who: 'narrator' },
        { text: 'I fear that they live in hope that some will come to relieve them, or that they have picklocks about them, by the means of which they hope to escape.', who: 'diffidence' },
        { text: 'And sayest thou so, my dear? I will, therefore, search them in the morning.', who: 'despair' },
        { set: ['sawBones', 'giantAbed'] },
        { journal: 'a4.castle' },
        { end: true }
      ],
      after: [
        { plate: 'castle_cell' },
        { text: 'The bolt is home again. The yard, and what is stacked in it, is on the other side of the door now.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Saturday, about midnight: the key in his bosom. It was never lost and never
  // found; it is remembered, which is what the four days were for.
  PG.content.scene('act4.castle.prayer', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { item: 'key', then: 'after' } },
        { if: { not: 'sawBones', then: 'wait' } },
        { plate: 'castle_prayer' },
        { text: 'Well, on Saturday, about midnight, they began to pray, and continued in prayer till almost break of day.', who: 'narrator' },
        { plate: 'castle_dawn_slot' },
        { text: 'Now a little before it was day, good Christian, as one half amazed, brake out in passionate speech:', who: 'narrator' },
        { text: 'What a fool, quoth he, am I, thus to lie in a stinking Dungeon, when I may as well walk at liberty. I have a Key in my bosom called Promise, that will, I am persuaded, open any Lock in Doubting Castle.', who: 'christian' },
        { text: 'That\'s good news; good Brother pluck it out of thy bosom and try.', who: 'hopeful' },
        // The key becomes a thing in his hand, and the castle's own flag stays
        // beside it because the doors, the guide marks and the lock read that.
        { give: 'key' },
        { set: 'hasKey' },
        // From here Hopeful is company and not a man pacing a cell: he walks the
        // castle at Christian's heel, through every door the key opens, and out.
        { follow: { id: 'hopeful', gap: 24 } },
        { journal: 'a4.key' },
        { end: true }
      ],
      after: [
        { plate: 'castle_cell' },
        { text: 'Hopeful says the key is in his bosom and always was, and that a man must be brought to the end of himself before he will look there.', who: 'narrator' },
        { end: true }
      ],
      wait: [
        { plate: 'castle_cell' },
        { text: 'It is not midnight yet, and neither of them has the strength to pray.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The first lock: the dungeon door. Its bolt gives back as he turns the key.
  PG.content.scene('act4.castle.escape', {
    mode: 'stage',
    entry: 'start',
    onEnter: [{ music: 'relief', part: 2 }],
    beats: {
      start: [
        { if: { flag: 'castleEscaped', then: 'after' } },
        { if: { noItem: 'key', then: 'locked' } },
        { plate: 'castle_key_bosom' },
        { text: 'Then Christian pulled it out of his bosom, and began to try at the Dungeon door, whose bolt (as he turned the Key) gave back, and the door flew open with ease, and Christian and Hopeful both came out.', who: 'narrator' },
        { call: function () { PG.world.setDoor('cellOpen', true); } },
        { plate: 'castle_key_lock' },
        { text: 'The undercroft is cold and high, with a stair going up into the dark and a lantern on its hook. At the far end is the outward door that leads into the Castle-yard.', who: 'narrator' },
        { end: true }
      ],
      after: [
        { plate: 'castle_undercroft' },
        { text: 'The dungeon door stands open on the undercroft, and the stair goes up into the dark.', who: 'narrator' },
        { end: true }
      ],
      locked: [
        { plate: 'castle_cell' },
        { text: 'The lock is iron and the key is still in his bosom, and he has not thought to look for it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The second lock: the outward door into the yard.
  PG.content.scene('act4.castle.outward', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { noItem: 'key', then: 'locked' } },
        { if: { flag: 'outwardOpen', then: 'after' } },
        { plate: 'castle_outward_door' },
        { text: 'Then he went to the outward door that leads into the Castle-yard, and with his Key opened that door also.', who: 'narrator' },
        { call: function () { PG.world.setDoor('outwardOpen', true); } },
        { plate: 'castle_bones_yard' },
        { text: 'The yard is open to the night: flagstones, weeds in the joints, and the bones of the pilgrims who came before, stacked along the wall where the giant left them. Above, in the keep, one window is lit.', who: 'narrator' },
        { end: true }
      ],
      after: [
        { plate: 'castle_bones_yard' },
        { text: 'The outward door stands open on the yard.', who: 'narrator' },
        { end: true }
      ],
      locked: [
        { plate: 'castle_undercroft' },
        { text: 'Bolted on the yard side. The key is still in his bosom.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The third lock: the iron gate, which goes damnable hard. It is not a scene but
  // a lock: the hold is `PG.lock`, and this beat starts it.
  PG.content.scene('act4.castle.gate', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { noItem: 'key', then: 'locked' } },
        { if: { flag: 'gateOpen', then: 'after' } },
        { text: 'After he went to the iron Gate, for that must be opened too, but that Lock went damnable hard, yet the Key did open it.', who: 'narrator' },
        { call: function () { PG.lock.start(); } },
        { end: true }
      ],
      after: [
        { text: 'The iron gate stands open on the King\'s highway.', who: 'narrator' },
        { end: true }
      ],
      locked: [
        { text: 'An iron gate, barred and riveted, with a lock that goes damnable hard. The key is still in his bosom.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The creak. The gate wakes the giant, and his fits take him where he stands.
  PG.content.scene('act4.castle.creak', {
    mode: 'stage',
    entry: 'start',
    onEnter: [{ music: 'relief' }],
    beats: {
      start: [
        { if: { flag: 'castleEscaped', then: 'after' } },
        { plate: 'castle_gate_creak' },
        { text: 'Then they thrust open the Gate to make their escape with speed; but that Gate as it opened made such a creaking, that it waked Giant Despair, who hastily rising to pursue his Prisoners, felt his limbs to fail, for his Fits took him again, so that he could by no means go after them.', who: 'narrator' },
        { call: function () {
          PG.world.setDoor('gateOpen', true);
          PG.world.setDoor('cellOpen', true);
          PG.world.setDoor('castleEscaped', true);
        } },
        { text: 'The lit window in the keep went dark, and there was no sound out of the castle but the gate\'s hinge running down.', who: 'narrator' },
        // Out of his jurisdiction: the wounds close with the castle behind them,
        // because `wounded` is the castle's and the road past the gate is whole.
        { set: 'castleEscaped' },
        { unset: 'wounded' },
        { call: function () {
          PG.world.dress();
          PG.world.dressActor('hopeful', 'hopeful');
        } },
        { end: true }
      ],
      after: [
        { plate: 'castle_gate_creak' },
        { text: 'The gate stands open, and the yard behind it is empty.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The stile: the pillar, and the sentence cut on it, and the song.
  PG.content.scene('act4.castle.pillar', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'pillarCut', then: 'after' } },
        { if: { not: 'castleEscaped', then: 'wait' } },
        { plate: 'castle_pillar' },
        { text: 'Now, when they were over the stile, they began to contrive with themselves what they should do at that stile to prevent those that should come after from falling into the hands of Giant Despair.', who: 'narrator' },
        { text: 'So they consented to erect there a pillar, and to engrave upon the side thereof this sentence--"Over this stile is the way to Doubting Castle, which is kept by Giant Despair, who despiseth the King of the Celestial Country, and seeks to destroy his holy pilgrims." Many, therefore, that followed after read what was written, and escaped the danger.', who: 'narrator' },
        { call: function () { PG.world.setDoor('pillarCut', true); } },
        { text: 'This done, they sang as follows:--\n\nOut of the way we went, and then we found\nWhat \'twas to tread upon forbidden ground;\nAnd let them that come after have a care,\nLest heedlessness makes them, as we, to fare.\nLest they for trespassing his prisoners are,\nWhose castle\'s Doubting, and whose name\'s Despair.', who: 'narrator', stage: true },
        { journal: 'a4.escape' },
        { end: true }
      ],
      after: [
        { plate: 'castle_pillar' },
        { text: 'The pillar stands cut and lettered at the stile, and the highway runs on east.', who: 'narrator' },
        { end: true }
      ],
      wait: [
        { plate: 'castle_pillar' },
        { text: 'A block of the castle\'s own stone, waiting to be raised and cut. Not until they are over the stile.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.knife', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'counselHeard', then: 'after' } },
        { text: 'The knife the giant left, lying on the flags where the light from the slot falls. Neither of them has touched it.', who: 'narrator' },
        { end: true }
      ],
      after: [
        { text: 'The knife is still on the floor. It has been looked at, and looked past, and left there.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.halter', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'counselHeard', then: 'after' } },
        { text: 'The halter he left with the knife: a length of hemp with the noose already tied and the loop laid open on the flags. Neither of them has touched it.', who: 'narrator' },
        { end: true }
      ],
      after: [
        { text: 'The noose is still open on the floor, and nobody has looked at it twice.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.vial', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'counselHeard', then: 'after' } },
        { text: 'The third of his three: a phial of poison, corked, standing where he set it down. It smells through the cork, sweetish, the way a cellar smells when something in it has gone wrong.', who: 'narrator' },
        { end: true }
      ],
      after: [
        { text: 'The phial stands where he left it. The cork has not been drawn.', who: 'narrator' },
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

  PG.content.scene('look.door', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Oak, two inches thick, and barred on the outside. The bolt is on the far side of it, and the giant has the key.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.cudgel', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The crab-tree cudgel, leaning in the corner where he left it. It is as thick as a man\'s wrist and knotted the length of it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.castlepillar', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'pillarCut', then: 'cut' } },
        { text: 'A block of the castle\'s own stone, raised at the stile, still blank.', who: 'narrator' },
        { end: true }
      ],
      cut: [
        { text: 'Over this stile is the way to Doubting Castle, which is kept by Giant Despair, who despiseth the King of the Celestial Country, and seeks to destroy his holy pilgrims.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The castle, 64 x 12: cell, undercroft, yard, highway. Walls are coursed
  // ashlar and the floor five rows deep, so a room is a room and not a corridor.
  // The three doors are ordinary tiles that the escape replaces with open ones
  // (see `doors` below), which is what makes the barring real.
  const CASTLE = [
    '^^^^^^^^^^^^^^^##^^^^^^^^^^^^^## *      *      * *     *     ** ',
    '^^^^^^^^^^^^^^^##^^^^^^^^^^^^^##  * *       *      *     * *    ',
    '^^^^^^^^^^^^^^^##^^^^^^^^^^^^^##BBBBBBBBBBBBBBBBBBBBBB          ',
    '################################kkkkkkkkkkkkkkkkkkkkKK          ',
    '###R###############c#####&######kkkkkkkkkkNkkkkknkkkKK          ',
    '########t###w#######&###l#######kkkkkkkkkkkkkkkkkkkkKKHHHHHHHHHH',
    '_______________##__________uv_##kkkkkkkkkkkkkkkkkkkkKKHHHSHHHHHH',
    '...s.p.........##....b........##\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'KC,,,,,P,,,,',
    '...........,...D..............D\'\'\'"\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'G======I=,==',
    '.......!.......d..,......~....d\'\'\'\'xx\'\'\'\'"\'\'\'\'\'x\'\'\'\'g==="==I====',
    '......,......~.;......,.......;\'\'\'\'\'\'X\'\'\'\'\'\'xx\'\'\'\'"\'9======_====',
    '.........~.....##.............##\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'\'C,,,,,,,,,,,'
  ];

  PG.content.zone('act4.castle', {
    name: 'Doubting Castle',
    act: 4,
    kind: 'interior',
    music: 'castle',
    tileset: 'castle',
    zoom: 2,
    legend: {
      '.': { t: [0, 0] },
      ',': { t: [1, 0] },
      '~': { t: [2, 0] },
      '#': { t: [3, 0], solid: true },
      '%': { t: [4, 0], solid: true },
      '&': { t: [5, 0], solid: true },
      '^': { t: [6, 0], solid: true },
      '_': { t: [7, 0], solid: true },
      's': { t: [0, 1], solid: true },
      'R': { t: [1, 1], solid: true },
      'w': { t: [2, 1], solid: true },
      't': { t: [3, 1], solid: true },
      'p': { t: [4, 1], solid: true },
      'c': { t: [5, 1], solid: true },
      'b': { t: [6, 1], solid: true },
      'l': { t: [7, 1], solid: true },
      'D': { t: [0, 2], solid: true },
      'd': { t: [1, 2], solid: true },
      ';': { t: [2, 2], solid: true },
      'O': { t: [3, 2] },
      'o': { t: [4, 2] },
      ':': { t: [5, 2] },
      'G': { t: [6, 2], solid: true },
      'g': { t: [7, 2], solid: true },
      '9': { t: [0, 3], solid: true },
      'Q': { t: [1, 3] },
      'q': { t: [2, 3] },
      '8': { t: [3, 3] },
      'u': { t: [4, 3], solid: true },
      'v': { t: [5, 3], solid: true },
      'k': { t: [6, 3], solid: true },
      'B': { t: [7, 3], solid: true },
      'n': { t: [0, 4], solid: true },
      'N': { t: [1, 4], solid: true },
      'K': { t: [2, 4], solid: true },
      'C': { t: [3, 4], solid: true },
      ' ': { t: [4, 4], solid: true },
      '*': { t: [5, 4], solid: true },
      '\'': { t: [6, 4] },
      '"': { t: [7, 4] },
      ',': { t: [0, 5] },
      '=': { t: [1, 5] },
      'H': { t: [2, 5], solid: true },
      'S': { t: [3, 5], solid: true },
      'x': { t: [4, 5] },
      'X': { t: [5, 5] },
      'P': { t: [6, 5], solid: true },
      'I': { t: [7, 5], solid: true },
      'i': { t: [0, 6], solid: true },
      '!': { t: [1, 6] }
    },
    rows: CASTLE,
    start: { x: 4 * T + 8, y: 9 * T + 14 },
    entry: 'act4.castle.enter',
    // The doors are tile states, and the flags are what open them. Loading the
    // zone re-applies the state, so a save taken on the far side of the gate
    // comes back to an open gate and never to a shut one.
    doors: [
      { flag: 'cellOpen', x: 15, y: 8, shut: ['D', 'd', ';'], open: ['O', 'o', ':'] },
      { flag: 'outwardOpen', x: 30, y: 8, shut: ['D', 'd', ';'], open: ['O', 'o', ':'] },
      { flag: 'gateOpen', x: 52, y: 8, shut: ['G', 'g', '9'], open: ['Q', 'q', '8'] },
      { flag: 'pillarCut', x: 59, y: 9, shut: ['I'], open: ['i'] },
      // Not a door, but the same kind of thing: the keep window is lit while the
      // giant is awake, and goes dark when his fits take him at the gate.
      { flag: 'castleEscaped', x: 42, y: 4, shut: ['N'], open: ['n'] }
    ],
    // The cell is nearly black and the yard is only moonlight. Three lights break
    // it: the barred slot's one bar of grey, the lantern over the undercroft, and
    // the giant's window in the keep. All three hang in the second row of wall and
    // not the first: at 2x the 12-row map is taller than the screen, and the top
    // of the wall is what the camera cuts, so a window in row 3 was never seen.
    dark: 0.5,
    lights: [
      { x: 24 * T + 8, y: 5 * T + 8, r: 96, a: 0.22, c: '240,207,106' },
      { x: 12 * T + 8, y: 5 * T + 8, r: 64, a: 0.20, c: '150,180,210' },
      { x: 42 * T + 8, y: 4 * T + 8, r: 78, a: 0.16, c: '240,207,106' }
    ],
    // The order the castle keeps, and the only thing the room marks: Wednesday's
    // slot, the knife, the giant's second visit, the yard, the key at midnight,
    // then the three doors and the stile. Anything else in the room is scenery,
    // and saying so is the point -- five glints at once made the sequence a hunt.
    guide: [
      { id: 'slot', not: ['beaten'] },
      { id: 'knife', if: ['beaten'], not: ['counselHeard'] },
      { id: 'door', if: ['counselHeard'], not: ['secondVisit'] },
      { id: 'door', if: ['secondVisit'], not: ['sawBones'] },
      { id: 'tally', if: ['sawBones'], not: ['hasKey'] },
      { id: 'door', if: ['hasKey'], not: ['cellOpen'] },
      { id: 'outward', if: ['cellOpen'], not: ['outwardOpen'] },
      { id: 'gate', if: ['outwardOpen'], not: ['gateOpen'] },
      { id: 'pillar', if: ['gateOpen'], not: ['pillarCut'] }
    ],
    exitAt: { x: 62 * T, y: 8 * T },
    exitTo: 'act5.mountains',
    props: [
      // The four days, in the order the book gives them. Each is a thing in the
      // room, and each is gated by the one before it.
      { id: 'slot', x: 12 * T, y: 5 * T, use: true, scene: 'act4.castle.beating',
        if: ['dungeoned'], not: ['beaten'],
        stand: { x: 12 * T + 8, y: 7 * T + 12 } },
      { id: 'slot', x: 12 * T, y: 5 * T, look: true, scene: 'look.slot',
        if: ['beaten'],
        stand: { x: 12 * T + 8, y: 7 * T + 12 } },
      { id: 'knife', x: 7 * T, y: 9 * T, use: true, scene: 'act4.castle.counsel',
        if: ['beaten'], not: ['counselHeard'],
        stand: { x: 7 * T + 8, y: 9 * T + 8 } },
      { id: 'knife', x: 7 * T, y: 9 * T, look: true, scene: 'look.knife',
        if: ['counselHeard'],
        stand: { x: 7 * T + 8, y: 9 * T + 8 } },
      // The other two things of the giant's three, laid on the flags beside the
      // knife: the halter with its noose open, and the phial corked. They arrive
      // with the counsel because that is when he names them.
      { id: 'halter', x: 6 * T, y: 9 * T, look: true, scene: 'look.halter',
        if: ['beaten'],
        stand: { x: 6 * T + 8, y: 9 * T + 8 } },
      { id: 'vial', x: 8 * T, y: 9 * T, look: true, scene: 'look.vial',
        if: ['beaten'],
        stand: { x: 8 * T + 8, y: 9 * T + 8 } },
      { id: 'tally', x: 8 * T, y: 5 * T, use: true, scene: 'act4.castle.prayer',
        if: ['sawBones'], not: ['hasKey'],
        stand: { x: 8 * T + 8, y: 7 * T + 12 } },
      { id: 'cudgel', x: 21 * T, y: 7 * T, look: true, scene: 'look.cudgel',
        stand: { x: 21 * T + 8, y: 9 * T + 12 } },

      // The cell door: the giant comes for them on Friday, again on Saturday,
      // and the key opens it at the last. Until the giant has gone out through it
      // and the bolt is home, it is not a thing to stand at and read: the arrival
      // is on the map, and a scene opened on the door would be cut over it.
      { id: 'door', x: 15 * T, y: 8 * T, use: true, scene: 'look.door',
        if: ['dungeoned'], not: ['counselHeard'],
        stand: { x: 14 * T + 8, y: 9 * T + 12 } },
      { id: 'door', x: 15 * T, y: 8 * T, use: true, scene: 'act4.castle.second',
        if: ['counselHeard'], not: ['secondVisit'],
        stand: { x: 14 * T + 8, y: 9 * T + 12 } },
      { id: 'door', x: 15 * T, y: 8 * T, use: true, scene: 'act4.castle.bones',
        if: ['secondVisit'], not: ['sawBones'],
        stand: { x: 14 * T + 8, y: 9 * T + 12 } },
      { id: 'door', x: 15 * T, y: 8 * T, use: true, scene: 'look.door',
        if: ['sawBones'], not: ['hasKey'],
        stand: { x: 14 * T + 8, y: 9 * T + 12 } },
      { id: 'door', x: 15 * T, y: 8 * T, use: true, scene: 'act4.castle.escape',
        if: ['hasKey'], not: ['castleEscaped'],
        stand: { x: 14 * T + 8, y: 9 * T + 12 } },
      { id: 'door', x: 15 * T, y: 8 * T, look: true, scene: 'look.door',
        if: ['castleEscaped'],
        stand: { x: 14 * T + 8, y: 9 * T + 12 } },

      { id: 'outward', x: 30 * T, y: 8 * T, use: true, scene: 'act4.castle.outward',
        stand: { x: 29 * T + 8, y: 9 * T + 12 } },
      { id: 'gate', x: 52 * T, y: 8 * T, use: true, scene: 'act4.castle.gate',
        stand: { x: 51 * T + 8, y: 9 * T + 12 } },
      { id: 'bones', x: 35 * T, y: 9 * T, look: true, scene: 'look.bones',
        stand: { x: 35 * T + 8, y: 10 * T + 12 } },
      { id: 'pillar', x: 59 * T, y: 8 * T, use: true, scene: 'act4.castle.pillar',
        stand: { x: 58 * T + 8, y: 10 * T + 12 } }
    ],
    cast: [
      // The giant is a body for one beat of the level and no more: he stands in
      // the doorway, hidden, until the enter scene walks him in to the straw and
      // takes him out again. From `dungeoned` on he is not cast at all -- the lit
      // window and the voice at the door, never a man standing in the cell.
      { id: 'despair', sprite: 'despair', cellW: 48, cellH: 64,
        x: 15 * T - 18, y: 9 * T + 14, hidden: true, not: ['dungeoned'] },
      // Hopeful is on the floor of the cell from the first night. Until the key
      // is found he walks the middle of it, between the knife and the slot, so a
      // tap always finds him clear of both stands; the line is short because a
      // man paces a dungeon, he does not parade it. From the key on he is
      // company at Christian's heel, and the four entries are the four states a
      // saved game can come back to: pacing or following, beaten or whole.
      { id: 'hopeful', sprite: 'hopeful', x: 9 * T + 8, y: 9 * T + 8,
        if: ['hopefulJoined'], not: ['wounded', 'hasKey'],
        speed: 26,
        patrol: { x0: 10 * T + 8, x1: 12 * T + 8, y: 9 * T + 8, dir: 1 },
        scene: 'look.hopeful' },
      { id: 'hopeful', sprite: 'hopeful_wounded', x: 9 * T + 8, y: 9 * T + 8,
        if: ['hopefulJoined', 'wounded'], not: ['hasKey'],
        speed: 26,
        patrol: { x0: 10 * T + 8, x1: 12 * T + 8, y: 9 * T + 8, dir: 1 },
        scene: 'look.hopeful' },
      { id: 'hopeful', sprite: 'hopeful_wounded', x: 9 * T + 8, y: 9 * T + 8,
        if: ['hopefulJoined', 'wounded', 'hasKey'],
        speed: 62, follow: { gap: 24 }, block: false,
        scene: 'look.hopeful' },
      { id: 'hopeful', sprite: 'hopeful', x: 9 * T + 8, y: 9 * T + 8,
        if: ['hopefulJoined', 'hasKey'], not: ['wounded'],
        speed: 62, follow: { gap: 24 }, block: false,
        scene: 'look.hopeful' }
    ]
  });
})(window.PG);
