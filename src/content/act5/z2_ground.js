(function (PG) {
  'use strict';

  // The Enchanted Ground. A country whose air makes a stranger drowsy, and the
  // only defence Bunyan gives against it is talk: two men keeping each other awake
  // with the doctrine of right fear, of Temporary, and of the nine steps by which
  // a professor goes back. The level is therefore a road with three long
  // conversations on it, and the ground under them green and heavy.
  PG.content.entry('a5.ground',
    'I saw then in my dream, that they went till they came into a certain country, whose air naturally tended to make one drowsy, if he came a stranger into it.', [2340, 480], 5);
  PG.content.entry('a5.ignorance',
    'Now, a little below these mountains, on the left hand, lieth the country of Conceit; from which country there comes into the way in which the Pilgrims walked, a little crooked lane.', [2330, 500], 5);
  PG.content.entry('a5.fear',
    'True or right fear is discovered by three things: by its rise; it driveth the soul to lay fast hold of Christ for salvation; and it begetteth a great reverence of God, his Word, and ways.', [2360, 465], 5);
  PG.content.entry('a5.temporary',
    'It is not every one that cries, Lord, Lord. He told me once that he was resolved to go on pilgrimage, as we do now; but all of a sudden he grew acquainted with one Save-self, and then he became a stranger to me.', [2390, 500], 5);
  PG.content.entry('a5.backsliding',
    'Then they begin to pick holes, as we say, in the coats of some of the godly; and then they give way to carnal and wanton discourses in secret; and after this they begin to play with little sins openly.', [2420, 505], 5);

  // The descent from the mountains: the crooked lane, and the brisk lad out of the
  // country of Conceit.
  PG.content.scene('act5.ground.ignorance', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'metIgnorance', then: 'again' } },
        { text: 'And I slept, and dreamed again, and saw the same two Pilgrims going down the mountains along the highway towards the city. Now, a little below these mountains, on the left hand, lieth the country of Conceit; from which country there comes into the way in which the Pilgrims walked, a little crooked lane.', who: 'narrator' },
        { text: 'Here, therefore, they met with a very brisk lad, that came out of that country; and his name was Ignorance. So Christian asked him from what parts he came, and whither he was going.', who: 'narrator' },
        { text: 'Sir, I was born in the country that lieth off there a little on the left hand, and I am going to the Celestial City.', who: 'ignorance' },
        { goto: 'gate' }
      ],
      gate: [
        { text: 'But how do you think to get in at the gate? for you may find some difficulty there.', who: 'christian' },
        { text: 'As other good people do.', who: 'ignorance' },
        { text: 'But what hast thou to show that shall give thee admission?', who: 'christian' },
        { text: 'I know my Lord\'s will, and I have been a good liver; I pay every man his own; I pray, fast, pay tithes, and give alms, and have left my country for whither I am going.', who: 'ignorance' },
        { text: 'But thou camest not in at the wicket-gate that is at the head of the way. Thou art but a stranger to the way; thou wilt not be admitted into the city.', who: 'christian' },
        { text: 'That is your faith, but not mine; yet mine, I doubt not, is as good as yours, though I have not in my head so many whimsies as you.', who: 'ignorance' },
        { text: 'Give me leave to put in a word. You ought not so slightly to speak of this matter; for this I will boldly affirm, even as my good companion hath done, that no man can know Jesus Christ but by the revelation of the Father; [Matt. 11:27] yea, and faith too, by which the soul layeth hold upon Christ, if it be right, must be wrought by the exceeding greatness of his mighty power; the working of which faith, I perceive, poor Ignorance, thou art ignorant of. [1 Cor. 12:3, Eph. 1:18,19] Be awakened, then, see thine own wretchedness, and fly to the Lord Jesus; and by his righteousness, which is the righteousness of God, for he himself is God, thou shalt be delivered from condemnation.', who: 'hopeful' },
        { text: 'You go so fast, I cannot keep pace with you. Do you go on before; I must stay a while behind.', who: 'ignorance' },
        { text: 'Well, Ignorance, wilt thou yet foolish be,\nTo slight good counsel, ten times given thee?\nAnd if thou yet refuse it, thou shalt know,\nEre long, the evil of thy doing so.\nRemember, man, in time, stoop, do not fear;\nGood counsel taken well, saves: therefore hear.\nBut if thou yet shalt slight it, thou wilt be\nThe loser, (Ignorance), I\'ll warrant thee.', who: 'narrator', stage: true },
        { text: 'Then Christian addressed thus himself to his fellow: Well, come, my good Hopeful, I perceive that thou and I must walk by ourselves again.', who: 'narrator' },
        { set: 'metIgnorance' },
        { journal: 'a5.ignorance' },
        { end: true }
      ],
      again: [
        { text: 'The lane comes in crooked from the left, and there is nobody on it now.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The country itself: the air, the sleep, and the shepherd's charge remembered
  // just in time.
  PG.content.scene('act5.ground.sleep', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'enteredGround', then: 'after' } },
        { music: 'ground', part: 2 },
        { text: 'I saw then in my dream, that they went till they came into a certain country, whose air naturally tended to make one drowsy, if he came a stranger into it.', who: 'narrator' },
        { text: 'And here Hopeful began to be very dull and heavy of sleep; wherefore he said unto Christian,', who: 'narrator' },
        { text: 'I do now begin to grow so drowsy that I can scarcely hold up mine eyes, let us lie down here and take one nap.', who: 'hopeful' },
        { text: 'By no means, said the other, lest sleeping, we never awake more.', who: 'christian' },
        { text: 'Why, my brother? Sleep is sweet to the labouring man; we may be refreshed if we take a nap.', who: 'hopeful' },
        { text: 'Do you not remember that one of the Shepherds bid us beware of the Enchanted Ground? He meant by that that we should beware of sleeping; "Therefore let us not sleep, as do others, but let us watch and be sober." [1 Thess. 5:6]', who: 'christian' },
        { text: 'I acknowledge myself in a fault, and had I been here alone I had by sleeping run the danger of death. I see it is true that the wise man saith, Two are better than one. Hitherto hath thy company been my mercy, and thou shalt have a good reward for thy labour. [Eccl. 9:9]', who: 'hopeful' },
        { set: 'enteredGround' },
        { journal: 'a5.ground' },
        { end: true }
      ],
      after: [
        { text: 'The air lies on the road like a hand. It is warm, and it smells of hay, and it is very hard to walk through quickly.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Right fear, in three marks.
  PG.content.scene('act5.ground.fear', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'spokeFear', then: 'after' } },
        { text: 'I do believe, as you say, that fear tends much to men\'s good, and to make them right, at their beginning to go on pilgrimage.', who: 'hopeful' },
        { text: 'Without all doubt it doth, if it be right; for so says the Word, "The fear of the Lord is the beginning of wisdom." [Prov. 1:7, 9:10, Job 28:28, Ps. 111:10]', who: 'christian' },
        { text: 'How will you describe right fear?', who: 'hopeful' },
        { goto: 'marks' }
      ],
      marks: [
        { text: 'True or right fear is discovered by three things:--\n\n1. By its rise; it is caused by saving convictions for sin.\n\n2. It driveth the soul to lay fast hold of Christ for salvation.\n\n3. It begetteth and continueth in the soul a great reverence of God, his Word, and ways, keeping it tender, and making it afraid to turn from them, to the right hand or to the left, to anything that may dishonour God, break its peace, grieve the Spirit, or cause the enemy to speak reproachfully.', who: 'christian', stage: true },
        { text: 'Well said; I believe you have said the truth. Are we now almost got past the Enchanted Ground?', who: 'hopeful' },
        { text: 'Why, art thou weary of this discourse?', who: 'christian' },
        { text: 'No, verily, but that I would know where we are.', who: 'hopeful' },
        { text: 'We have not now above two miles further to go thereon. But let us return to our matter. Now the ignorant know not that such convictions as tend to put them in fear are for their good, and therefore they seek to stifle them.', who: 'christian' },
        { set: 'spokeFear' },
        { journal: 'a5.fear' },
        { end: true }
      ],
      after: [
        { text: 'Two miles, he said, and then the ground would be behind them. The road goes on through grass that has no wind in it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Temporary, and the four ways the ignorant stifle what they are afraid of.
  PG.content.scene('act5.ground.temporary', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'spokeTemporary', then: 'after' } },
        { text: 'How do they seek to stifle them?', who: 'hopeful' },
        { text: '1. They think that those fears are wrought by the devil, (though indeed they are wrought of God); and, thinking so, they resist them as things that directly tend to their overthrow.\n\n2. They also think that these fears tend to the spoiling of their faith, when, alas, for them, poor men that they are, they have none at all! and therefore they harden their hearts against them.\n\n3. They presume they ought not to fear; and, therefore, in despite of them, wax presumptuously confident.\n\n4. They see that those fears tend to take away from them their pitiful old self-holiness, and therefore they resist them with all their might.', who: 'christian', stage: true },
        { text: 'I know something of this myself; for, before I knew myself, it was so with me.', who: 'hopeful' },
        { text: 'Well, we will leave, at this time, our neighbour Ignorance by himself, and fall upon another profitable question.', who: 'christian' },
        { text: 'With all my heart, but you shall still begin.', who: 'hopeful' },
        { text: 'Well then, did you not know, about ten years ago, one Temporary in your parts, who was a forward man in religion then?', who: 'christian' },
        { text: 'Know him! yes, he dwelt in Graceless, a town about two miles off of Honesty, and he dwelt next door to one Turnback.', who: 'hopeful' },
        { text: 'Right, he dwelt under the same roof with him. Well, that man was much awakened once; I believe that then he had some sight of his sins, and of the wages that were due thereto.', who: 'christian' },
        { text: 'I am of your mind, for, my house not being above three miles from him, he would ofttimes come to me, and that with many tears. Truly I pitied the man, and was not altogether without hope of him; but one may see, it is not every one that cries, Lord, Lord.', who: 'hopeful' },
        { text: 'He told me once that he was resolved to go on pilgrimage, as we do now; but all of a sudden he grew acquainted with one Save-self, and then he became a stranger to me.', who: 'christian' },
        { set: 'spokeTemporary' },
        { journal: 'a5.temporary' },
        { end: true }
      ],
      after: [
        { text: 'Graceless and Honesty are towns a long way behind them, and the man who lived between them is longer still.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The reasons for backsliding, and the nine steps of the going back.
  PG.content.scene('act5.ground.backslide', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'spokeBacksliding', then: 'after' } },
        { text: 'Now, since we are talking about him, let us a little inquire into the reason of the sudden backsliding of him and such others.', who: 'hopeful' },
        { text: 'It may be very profitable, but do you begin.', who: 'christian' },
        { text: 'Well, then, there are in my judgment four reasons for it:--\n\n1. Though the consciences of such men are awakened, yet their minds are not changed; therefore, when the power of guilt weareth away, that which provoked them to be religious ceaseth, wherefore they naturally turn to their own course again, even as we see the dog that is sick of what he has eaten, so long as his sickness prevails he vomits and casts up all; but now, when his sickness is over, and so his stomach eased, his desire being not at all alienate from his vomit, he turns him about and licks up all, and so it is true which is written, "The dog is turned to his own vomit again." [2 Pet. 2:22]\n\n2. Another reason is, they have slavish fears that do overmaster them; I speak now of the fears that they have of men, for "the fear of man bringeth a snare". [Prov. 29:25]\n\n3. The shame that attends religion lies also as a block in their way; they are proud and haughty; and religion in their eye is low and contemptible, therefore, when they have lost their sense of hell and wrath to come, they return again to their former course.\n\n4. Guilt, and to meditate terror, are grievous to them. They like not to see their misery before they come into it; though perhaps the sight of it first, if they loved that sight, might make them fly whither the righteous fly and are safe.', who: 'hopeful', stage: true },
        { text: 'You are pretty near the business, for the bottom of all is for want of a change in their mind and will. And therefore they are but like the felon that standeth before the judge, he quakes and trembles, and seems to repent most heartily, but the bottom of all is the fear of the halter; not that he hath any detestation of the offence, as is evident, because, let but this man have his liberty, and he will be a thief, and so a rogue still, whereas, if his mind was changed, he would be otherwise.', who: 'christian' },
        { goto: 'steps' }
      ],
      steps: [
        { text: 'Now I have showed you the reasons of their going back, do you show me the manner thereof.', who: 'hopeful' },
        { text: 'So I will willingly.\n\n1. They draw off their thoughts, all that they may, from the remembrance of God, death, and judgment to come.\n\n2. Then they cast off by degrees private duties, as closet prayer, curbing their lusts, watching, sorrow for sin, and the like.\n\n3. Then they shun the company of lively and warm Christians.\n\n4. After that they grow cold to public duty, as hearing, reading, godly conference, and the like.\n\n5. Then they begin to pick holes, as we say, in the coats of some of the godly; and that devilishly, that they may have a seeming colour to throw religion (for the sake of some infirmity they have espied in them) behind their backs.\n\n6. Then they begin to adhere to, and associate themselves with, carnal, loose, and wanton men.\n\n7. Then they give way to carnal and wanton discourses in secret; and glad are they if they can see such things in any that are counted honest, that they may the more boldly do it through their example.\n\n8. After this they begin to play with little sins openly.\n\n9. And then, being hardened, they show themselves as they are. Thus, being launched again into the gulf of misery, unless a miracle of grace prevent it, they everlastingly perish in their own deceivings.', who: 'christian', stage: true },
        { set: 'spokeBacksliding' },
        { journal: 'a5.backsliding' },
        { end: true }
      ],
      after: [
        { text: 'The nine steps are counted out on the road behind them, and there is no step of them that does not begin with something small.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // A man who keeps talking. Hopeful is beside him for the whole country, because
  // the book puts him there and because the one defence the ground has no answer
  // to is a companion with something to say.
  PG.content.scene('act5.ground.wake', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'wokeGround', then: 'again' } },
        { text: 'Hopeful took hold of his arm as a man takes hold of a sleeper who is still walking, and began to talk of the shepherds\' hill for no reason at all.', who: 'narrator' },
        { text: 'Keep talking, brother. Say anything at all. The ground does not care what it is, only that we are not quiet.', who: 'hopeful' },
        { text: 'Then I will tell you what the shepherds said of this country, and you shall tell me whether we are near the end of it.', who: 'christian' },
        { set: 'wokeGround' },
        { end: true }
      ],
      again: [
        { text: 'They walked a while in step, saying the small things a road needs said: the ruts, the weather, the mile they had made.', who: 'narrator' },
        { text: 'That is better. Keep at it. A man may be tired on this ground, but he must not be quiet on it.', who: 'hopeful' },
        { end: true }
      ]
    }
  });

  // What the ground does to a man who does not keep talking. It is not a death and
  // not a wound: it is an afternoon gone, and the road with it.
  PG.content.scene('act5.ground.nap', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sleptGround', then: 'after' } },
        { text: 'And Christian sat down at the roadside to rest his eyes, only for a moment, and the grass was warm and the air lay on him like a blanket put over a child.', who: 'narrator' },
        { text: 'He dreamed that he lay in the arbour he had passed, with the vines over him and the sun going down, and that he could not remember why he had ever needed to be anywhere.', who: 'narrator' },
        { text: 'Then he dreamed that someone called his name from a long way off, twice; and the second time he knew the voice, and it was Hopeful\'s, and it was frightened.', who: 'narrator' },
        { set: 'sleptGround' },
        { end: true }
      ],
      after: [
        { text: 'His eyes went shut of their own accord, and the road went on without him for a while, and when he came to himself the sun had moved and the grass was pressed flat where he had lain.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.arbour', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'An arbour of vine and woodbine trained over hoops, with a bench under it and the grass worn smooth in the shape of a man who lay down. The air in it is warm and sweet and heavy, and a sleeper would not wake before morning.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act5.ground', {
    name: 'The Enchanted Ground',
    act: 5,
    kind: 'plain',
    music: 'ground',
    tileset: 'field',
    screens: [
      { kind: 'plain', seed: 274 },
      { kind: 'plain', seed: 275 },
      { kind: 'plain', seed: 276 }
    ],
    camY: -4,
    patches: [
      // The crooked lane out of the country of Conceit, coming in slantwise from
      // the left and joining the highway at the first screen's seam.
      { x: 6, y: 8, rows: ['::'] },
      { x: 8, y: 7, rows: ['::'] },
      { x: 10, y: 6, rows: ['::::::'] },
      // The arbour beside the road: hoops of vine over a bench, with the grass
      // beaten flat underneath it.
      { x: 34, y: 5, rows: ['hhhhhhh'] },
      { x: 33, y: 6, rows: ['bh.....hb'] },
      { x: 33, y: 7, rows: ['bh.....hb'] },
      { x: 33, y: 8, rows: ['bb.....bb'] },
      // Orchards in the fields, in rows, going on out of sight.
      { x: 48, y: 5, rows: ['h.h.h.h.h.h'] },
      { x: 48, y: 6, rows: ['.b.b.b.b.b.'] },
      { x: 48, y: 7, rows: ['h.h.h.h.h.h'] },
      { x: 48, y: 8, rows: ['.b.b.b.b.b.'] },
      // A second arbour further on, and a hedge along the road's south side so the
      // ground reads as a country and not as a field with a road in it.
      { x: 66, y: 5, rows: ['hhhhh'] },
      { x: 65, y: 6, rows: ['bh...hb'] },
      { x: 65, y: 7, rows: ['bh...hb'] },
      { x: 65, y: 8, rows: ['bb...bb'] },
      { x: 20, y: 12, rows: ['ssssssssssssssssssssssssssssss'] },
      { x: 50, y: 14, rows: ['ssssssssssssssssssssssssssssss'] }
    ],
    start: { x: 3 * PG.TILE + 8, y: 10 * PG.TILE + 12 },
    entry: 'act5.ground.ignorance',
    // Out of the Enchanted Ground and into the country of Beulah.
    exitTo: 'act5.beulah',
    // The country itself, as a thing that happens to him rather than a thing that
    // is said: the air fills him up while he walks (and creeps after him while he
    // stands), and any conversation puts it down again. Filled, he sleeps, and
    // wakes a few poles back from where he lay down. The stations are the talk --
    // and so is Hopeful, who is beside him and can be spoken to.
    drowse: {
      rise: 0.085,
      idle: 0.03,
      fall: 0.6,
      warn: 0.62,
      warnText: 'His eyes are going heavy. Say something to him, or the ground will have him.',
      scene: 'act5.ground.nap',
      back: 56
    },
    // Ground that costs him: the grass lies deep over the road in two stretches,
    // and a man walks it at three-fifths of his pace.
    bands: [
      { x: 22 * PG.TILE, w: 9 * PG.TILE, kind: 'deep', slow: 0.6, tint: 'rgba(27,42,23,0.14)' },
      { x: 56 * PG.TILE, w: 8 * PG.TILE, kind: 'deep', slow: 0.6, tint: 'rgba(27,42,23,0.14)' }
    ],
    // The road talks as it is walked, in the strip at the bottom of the map. He
    // does not stop for any of it; it is the country saying what it is.
    say: [
      { x: 7 * PG.TILE, once: 'groundSaidAir',
        text: 'The air here is warm and still, and it smells of hay. The road goes on through grass that does not move.' },
      { x: 20 * PG.TILE, once: 'groundSaidBirds',
        text: 'No bird sings in this country. What sounds there are, are the grass and his own feet in it.' },
      { x: 31 * PG.TILE, once: 'groundSaidArbour',
        text: 'An arbour stands back from the road, with a bench in it and the grass worn flat. Somebody has slept here and gone on, or has not gone on.' },
      { x: 45 * PG.TILE, once: 'groundSaidOrchard',
        text: 'Orchards in rows, every tree heavy, and nobody in them to gather. The fruit is falling where it stands.' },
      { x: 60 * PG.TILE, once: 'groundSaidMiles',
        text: 'Two miles, Christian said, and then the ground would be behind them. The road does not look any shorter for being told.' },
      { x: 74 * PG.TILE, once: 'groundSaidEdge',
        text: 'The grass begins to thin, and there is a light on the sky ahead that is not the sun going down.' }
    ],
    // Stations closer together than they were: twenty-odd tiles of empty road
    // between one conversation and the next was a long time to be doing nothing,
    // and the country now says its own lines in the gaps.
    triggers: [
      { x: 16 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.ground.sleep', once: 'enteredGround' },
      { x: 33 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.ground.fear', once: 'spokeFear' },
      { x: 50 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.ground.temporary', once: 'spokeTemporary' },
      { x: 68 * PG.TILE, w: 6 * PG.TILE, scene: 'act5.ground.backslide', once: 'spokeBacksliding' }
    ],
    props: [
      { id: 'arbour', x: 36 * PG.TILE, y: 6 * PG.TILE, look: true,
        scene: 'look.arbour', stand: { x: 36 * PG.TILE + 8, y: 8 * PG.TILE + 12 } }
    ],
    cast: [
      // Hopeful, a step and a half behind him on the ground he trod, which is where
      // the book has him and where the country has to be answered from. The gold
      // mark comes up over him only once the air has got into Christian's eyes:
      // until then he is company, not a station.
      { id: 'hopeful', sprite: 'hopeful', x: 3 * PG.TILE - 32, y: 10 * PG.TILE + 12,
        if: ['hopefulJoined'],
        follow: { gap: 26 }, speed: 62, block: false,
        scene: 'act5.ground.wake', markWhen: 0.3,
        bark: [
          { once: 'hopeSaidArbour', say: 'A man might sleep a week in that arbour and swear it was a minute.' },
          { once: 'hopeSaidQuiet', say: 'It is not the walking that puts a man down here. It is the quiet.' },
          { once: 'hopeSaidTalk', say: 'Talk to me, brother. Anything at all will do.' }
        ] },
      { id: 'ignorance', sprite: 'street_man', x: 12 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        not: ['metIgnorance'],
        scene: 'act5.ground.ignorance',
        bark: [
          { say: 'I know my Lord\'s will, and I have been a good liver.', if: ['metIgnorance'] },
          { say: 'I was born in the country off there on the left, and I am going to the city.' }
        ] },
      // The sleeper in the arbour, who is what the ground does to a man who comes
      // into it alone.
      { id: 'sleeper', sprite: 'street_man', x: 36 * PG.TILE + 8, y: 7 * PG.TILE + 6,
        radius: 24,
        bark: [
          { say: 'Zzz. Only a little. Only a little while.' },
          { say: 'Sleep is sweet to the labouring man.' }
        ] }
    ]
  });
})(window.PG);
