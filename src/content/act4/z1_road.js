(function (PG) {
  'use strict';

  PG.content.entry('a4.byends',
    'So I saw that quickly after they were got out of the fair, they overtook one that was going before them, whose name was By-ends: so they said to him, What countryman, Sir? and how far go you this way? He told them that he came from the town of Fair-speech, and he was going to the Celestial City (but told them not his name).', [1720, 485], 4);
  PG.content.entry('a4.demas',
    'A little off the road, over against the silver mine, stood Demas (gentlemanlike) to call to passengers to come and see.', [1790, 470], 4);
  PG.content.entry('a4.salt',
    'Remember Lot\'s Wife.', [1830, 500], 4);
  PG.content.entry('a4.river',
    'Now their way lay just upon the bank of the river; here, therefore, Christian and his companion walked with great delight; they drank also of the water of the river, which was pleasant, and enlivening to their weary spirits.', [1880, 470], 4);

  // By-ends is the fair's own logic in a hat: a man who keeps his religion for
  // the days when religion is in silver slippers. He is not a monster and not a
  // fool; he is a man who has never once been inconvenienced by his faith, and
  // Christian will not have him in the company.
  PG.content.scene('act4.road.byends', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'byendsMet', then: 'gone' } },
        { text: 'So I saw that quickly after they were got out of the fair, they overtook one that was going before them, whose name was By-ends: so they said to him, What countryman, Sir? and how far go you this way? He told them that he came from the town of Fair-speech, and he was going to the Celestial City (but told them not his name).', who: 'narrator' },
        { text: 'From Fair-speech! said Christian. Is there any good that lives there? [Prov. 26:25]', who: 'christian' },
        { text: 'Yes, said By-ends, I hope.', who: 'byends' },
        { text: 'Pray, Sir, what may I call you? said Christian.', who: 'narrator' },
        { text: 'I am a stranger to you, and you to me: if you be going this way, I shall be glad of your company; if not, I must be content.', who: 'byends' },
        { goto: 'town' }
      ],
      town: [
        { text: 'This town of Fair-speech, said Christian, I have heard of; and, as I remember, they say it is a wealthy place.', who: 'christian' },
        { text: 'Yes, I will assure you that it is; and I have very many rich kindred there.', who: 'byends' },
        { goto: 'kin' }
      ],
      kin: [
        { text: 'Pray, who are your kindred there? if a man may be so bold.', who: 'christian' },
        { text: 'Almost the whole town; and in particular, my Lord Turn-about, my Lord Time-server, my Lord Fair-speech, (from whose ancestors that town first took its name), also Mr. Smooth-man, Mr. Facing-both-ways, Mr. Any-thing; and the parson of our parish, Mr. Two-tongues, was my mother\'s own brother by father\'s side; and to tell you the truth, I am become a gentleman of good quality, yet my great-grandfather was but a waterman, looking one way and rowing another, and I got most of my estate by the same occupation.', who: 'byends' },
        { goto: 'married' }
      ],
      married: [
        { text: 'Are you a married man?', who: 'christian' },
        { text: 'Yes, and my wife is a very virtuous woman, the daughter of a virtuous woman; she was my Lady Feigning\'s daughter, therefore she came of a very honourable family, and is arrived to such a pitch of breeding, that she knows how to carry it to all, even to prince and peasant. It is true we somewhat differ in religion from those of the stricter sort, yet but in two small points: first, we never strive against wind and tide; secondly, we are always most zealous when religion goes in his silver slippers; we love much to walk with him in the street, if the sun shines, and the people applaud him.', who: 'byends' },
        { goto: 'aside' }
      ],
      aside: [
        { text: 'Then Christian stepped a little aside to his fellow, Hopeful, saying, It runs in my mind that this is one By-ends of Fair-speech; and if it be he, we have as very a knave in our company as dwelleth in all these parts.', who: 'narrator' },
        { text: 'Ask him; methinks he should not be ashamed of his name.', who: 'hopeful' },
        { text: 'Sir, you talk as if you knew something more than all the world doth; and if I take not my mark amiss, I deem I have half a guess of you: Is not your name Mr. By-ends, of Fair-speech?', who: 'christian' },
        { goto: 'name' }
      ],
      name: [
        { text: 'This is not my name, but indeed it is a nick-name that is given me by some that cannot abide me: and I must be content to bear it as a reproach, as other good men have borne theirs before me.', who: 'byends' },
        { text: 'But did you never give an occasion to men to call you by this name?', who: 'christian' },
        { text: 'Never, never! The worst that ever I did to give them an occasion to give me this name was, that I had always the luck to jump in my judgment with the present way of the times, whatever it was, and my chance was to get thereby; but if things are thus cast upon me, let me count them a blessing; but let not the malicious load me therefore with reproach.', who: 'byends' },
        { goto: 'fear' }
      ],
      fear: [
        { text: 'I thought, indeed, that you were the man that I heard of; and to tell you what I think, I fear this name belongs to you more properly than you are willing we should think it doth.', who: 'christian' },
        { text: 'Well, if you will thus imagine, I cannot help it; you shall find me a fair company-keeper, if you will still admit me your associate.', who: 'byends' },
        { goto: 'terms' }
      ],
      terms: [
        { text: 'If you will go with us, you must go against wind and tide; the which, I perceive, is against your opinion; you must also own religion in his rags, as well as when in his silver slippers; and stand by him, too, when bound in irons, as well as when he walketh the streets with applause.', who: 'christian' },
        { text: 'You must not impose, nor lord it over my faith; leave me to my liberty, and let me go with you.', who: 'byends' },
        { choice: {
          prompt: 'He waits in the road with his hat in his hand, and the whole road waits with him.',
          options: [
            { intent: 'refuse', say: 'Not a step further, unless you will do in what I propound as we.', goto: 'refused' },
            { intent: 'yield', say: 'Let him walk a mile with us, and show himself for what he is.', goto: 'walked' }
          ]
        } }
      ],
      refused: [
        { text: 'Not a step further, unless you will do in what I propound as we.', who: 'christian' },
        { goto: 'principles' }
      ],
      walked: [
        { text: 'So he fell in beside them, and talked of the weather and the price of corn, and the mile went slower for it. He did not once look at the far country, and he never once let go of his own.', who: 'narrator' },
        { set: 'byendsWalked' },
        { goto: 'principles' }
      ],
      principles: [
        { text: 'Then said By-ends, I shall never desert my old principles, since they are harmless and profitable. If I may not go with you, I must do as I did before you overtook me, even go by myself, until some overtake me that will be glad of my company.', who: 'byends' },
        { goto: 'part' }
      ],
      part: [
        { text: 'Now I saw in my dream that Christian and Hopeful forsook him, and kept their distance before him; but one of them looking back, saw three men following Mr. By-ends, and behold, as they came up with him, he made them a very low conge; and they also gave him a compliment.', who: 'narrator' },
        { text: 'The men\'s names were Mr. Hold-the-world, Mr. Money-love, and Mr. Save-all; men that Mr. By-ends had formerly been acquainted with; for in their minority they were schoolfellows, and were taught by one Mr. Gripe-man, a schoolmaster in Love-gain, which is a market town in the county of Coveting, in the north.', who: 'narrator' },
        { set: ['byendsMet', 'byendsGone'] },
        { journal: 'a4.byends' },
        { end: true }
      ],
      gone: [
        { text: 'By-ends has gone on ahead with his three companions, and his like is not seen in the way again.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The plain of Ease and the hill called Lucre. The plain is narrow and the hill
  // is a hole in the ground with a man beside it, and Bunyan names him before he
  // opens his mouth.
  PG.content.scene('act4.road.ease', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'They came to a delicate plain called Ease, where they went with much content; but that plain was but narrow, so they were quickly got over it.', who: 'narrator' },
        { text: 'Now at the further side of that plain was a little hill called Lucre, and in that hill a silver mine, which some of them that had formerly gone that way, because of the rarity of it, had turned aside to see; but going too near the brink of the pit, the ground being deceitful under them, broke, and they were slain.', who: 'narrator' },
        { text: 'Some also had been maimed there, and could not, to their dying day, be their own men again.', who: 'narrator' },
        { set: 'sawEase' },
        { end: true }
      ]
    }
  });

  // Demas at the mine. The invitation is the whole temptation of the act, and the
  // answer is Bunyan's: the treasure hinders a man in his pilgrimage.
  PG.content.scene('act4.road.demas', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'metDemas', then: 'again' } },
        { text: 'Then I saw in my dream, that a little off the road, over against the silver mine, stood Demas (gentlemanlike) to call to passengers to come and see; who said to Christian and his fellow,', who: 'narrator' },
        { text: 'Ho! turn aside hither, and I will show you a thing.', who: 'demas' },
        { text: 'What thing so deserving as to turn us out of the way to see it?', who: 'christian' },
        { text: 'Here is a silver mine, and some digging in it for treasure. If you will come, with a little pains you may richly provide for yourselves.', who: 'demas' },
        { text: 'Let us go see.', who: 'hopeful' },
        { choice: {
          prompt: 'The mine mouth is dark, and the ground between the road and it is cracked like a dry pan.',
          options: [
            { intent: 'ask', say: 'Walk with Hopeful to the brink and look in.', goto: 'brink' },
            { intent: 'refuse', say: 'Keep to the road, and hear no more of it.', goto: 'warn' }
          ]
        } }
      ],
      brink: [
        { text: 'They went a little way toward it, and the ground under their feet gave a crack and dropped a hand\'s breadth. Hopeful caught his arm, and they came back to the road with their hearts going.', who: 'narrator' },
        { set: 'sawMine' },
        { goto: 'warn' }
      ],
      warn: [
        { text: 'Not I, said Christian, I have heard of this place before now; and how many have there been slain; and besides that, treasure is a snare to those that seek it; for it hindereth them in their pilgrimage. [Hos. 14:8]', who: 'christian' },
        { text: 'Then Christian called to Demas, saying, Is not the place dangerous? Hath it not hindered many in their pilgrimage? [Hos. 14:8]', who: 'narrator' },
        { text: 'Not very dangerous, except to those that are careless, (but withal, he blushed as he spake).', who: 'demas' },
        { goto: 'names' }
      ],
      names: [
        { text: 'Then said Christian to Hopeful, Let us not stir a step, but still keep on our way.', who: 'narrator' },
        { text: 'I will warrant you, when By-ends comes up, if he hath the same invitation as we, he will turn in thither to see.', who: 'hopeful' },
        { text: 'No doubt thereof, for his principles lead him that way, and a hundred to one but he dies there.', who: 'christian' },
        { goto: 'roundly' }
      ],
      roundly: [
        { text: 'Then Demas called again, saying, But will you not come over and see?', who: 'narrator' },
        { text: 'Demas, thou art an enemy to the right ways of the Lord of this way, and hast been already condemned for thine own turning aside, by one of His Majesty\'s judges [2 Tim. 4:10]; and why seekest thou to bring us into the like condemnation? Besides, if we at all turn aside, our Lord and King will certainly hear thereof, and will there put us to shame, where we would stand with boldness before him.', who: 'christian' },
        { goto: 'son' }
      ],
      son: [
        { text: 'Demas cried again, that he also was one of their fraternity; and that if they would tarry a little, he also himself would walk with them.', who: 'narrator' },
        { text: 'What is thy name? Is it not the same by the which I have called thee?', who: 'christian' },
        { text: 'Yes, my name is Demas; I am the son of Abraham.', who: 'demas' },
        { text: 'I know you; Gehazi was your great-grandfather, and Judas your father; and you have trod in their steps. [2 Kings 5:20, Matt. 26:14,15, 27:1-5] It is but a devilish prank that thou usest; thy father was hanged for a traitor, and thou deservest no better reward. Assure thyself, that when we come to the King, we will do him word of this thy behaviour.', who: 'christian' },
        { set: 'metDemas' },
        { journal: 'a4.demas' },
        { goto: 'pit' }
      ],
      pit: [
        { text: 'By this time By-ends and his companions were come again within sight, and they, at the first beck, went over to Demas. Now, whether they fell into the pit by looking over the brink thereof, or whether they went down to dig, or whether they were smothered in the bottom by the damps that commonly arise, of these things I am not certain; but this I observed, that they never were seen again in the way.', who: 'narrator' },
        { set: 'byendsLost' },
        { text: 'By-ends and silver Demas both agree;\nOne calls, the other runs, that he may be\nA sharer in his lucre; so these do\nTake up in this world, and no further go.', who: 'narrator', stage: true },
        { end: true }
      ],
      again: [
        { text: 'Demas still stands by the mine with his hands behind him, gentlemanlike, and the pit is still open behind him.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Lot's wife. The monument is a woman made into a pillar of salt for looking
  // back at what she was leaving, and Hopeful sees his own heart in her.
  PG.content.scene('act4.road.salt', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'Now I saw that, just on the other side of this plain, the pilgrims came to a place where stood an old monument, hard by the highway side, at the sight of which they were both concerned, because of the strangeness of the form thereof; for it seemed to them as if it had been a woman transformed into the shape of a pillar.', who: 'narrator' },
        { text: 'At last Hopeful espied written above the head thereof, a writing in an unusual hand; but he being no scholar, called to Christian (for he was learned) to see if he could pick out the meaning; so he came, and after a little laying of letters together, he found the same to be this, "Remember Lot\'s Wife". So he read it to his fellow.', who: 'narrator' },
        { text: 'They both concluded that that was the pillar of salt into which Lot\'s wife was turned, for her looking back with a covetous heart, when she was going from Sodom for safety. [Gen. 19:26]', who: 'narrator' },
        { goto: 'hopeful' }
      ],
      hopeful: [
        { text: 'I am sorry that I was so foolish, and am made to wonder that I am not now as Lot\'s wife; for wherein was the difference betwixt her sin and mine? She only looked back; and I had a desire to go see. Let grace be adored, and let me be ashamed that ever such a thing should be in mine heart.', who: 'hopeful' },
        { text: 'True; and she may be to us both caution and example; caution, that we should shun her sin; or a sign of what judgment will overtake such as shall not be prevented by this caution.', who: 'hopeful' },
        { set: 'sawSalt' },
        { journal: 'a4.salt' },
        { end: true }
      ]
    }
  });

  // The river of the water of life, and the meadow where they lay down and slept.
  // It is the one unshadowed place in the middle of the book, and the level gives
  // it the whole bank: trees on either side, leaves for medicine, water loud
  // enough to lie down beside.
  PG.content.scene('act4.road.river', {
    mode: 'stage',
    entry: 'start',
    onEnter: [{ music: 'relief' }],
    beats: {
      start: [
        { text: 'Now their way lay just upon the bank of the river; here, therefore, Christian and his companion walked with great delight; they drank also of the water of the river, which was pleasant, and enlivening to their weary spirits.', who: 'narrator' },
        { text: 'Besides, on the banks of this river, on either side, were green trees, that bore all manner of fruit; and the leaves of the trees were good for medicine; with the fruit of these trees they were also much delighted; and the leaves they eat to prevent surfeits, and other diseases that are incident to those that heat their blood by travels.', who: 'narrator' },
        { goto: 'meadow' }
      ],
      meadow: [
        { text: 'On either side of the river was also a meadow, curiously beautified with lilies, and it was green all the year long. In this meadow they lay down, and slept; for here they might lie down safely.', who: 'narrator' },
        { text: 'When they awoke, they gathered again of the fruit of the trees, and drank again of the water of the river, and then lay down again to sleep. [Ps. 23:2, Isa. 14:30] Thus they did several days and nights.', who: 'narrator' },
        { set: 'sawRiver' },
        { journal: 'a4.river' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.pillar', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A pillar of salt, waist high and grained like a winter post, with the words cut over it: Remember Lot\'s Wife.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act4.road', {
    name: 'The Plain of Ease',
    act: 4,
    kind: 'plain',
    music: 'road',
    tileset: 'field',
    screens: [
      { kind: 'plain', seed: 261 },
      { kind: 'plain', seed: 262 },
      { kind: 'plain', seed: 263 }
    ],
    camY: -4,
    patches: [
      // The hill Lucre: a face of rock off the road with an adit cut into it, and
      // the ground round the mouth broken where men have been digging.
      { x: 40, y: 4, rows: ['\\\\\\\\\\\\'] },
      { x: 40, y: 5, rows: ['\\\\\\\\\\\\'] },
      { x: 41, y: 6, rows: ['"', '\''] },
      { x: 38, y: 7, rows: ['sssss'] },
      // The pillar of salt, one column of rock standing by itself at the roadside,
      // with the meadow grass grown up round its foot.
      { x: 58, y: 5, rows: ['\\\\'] },
      { x: 58, y: 6, rows: ['\\\\'] },
      { x: 58, y: 7, rows: ['\\\\'] },
      // The river of the water of life: a band of water across the top of the last
      // screen, with the trees of its banks above it and the meadow below, so the
      // road runs along the water rather than over it.
      { x: 68, y: 3, rows: ['aaaaaaaaaaaa'] },
      { x: 68, y: 4, rows: ['~~~~~~~~~~~~', ';;;;;;;;;;;;'] },
      { x: 68, y: 5, rows: [';;;;;;;;;;;;'] },
      { x: 68, y: 6, rows: ['.U....U...U.', '..*..U....*.'] }
    ],
    start: { x: 4 * PG.TILE + 8, y: 10 * PG.TILE + 12 },
    // The road runs east to the stile and the meadow. Act IV's second zone is on
    // the other side of it.
    exitTo: 'act4.bypath',
    // The road says what it is while it is walked. Nothing here stops him, and
    // nothing here has to be answered: the plain is the emptiest road in the book,
    // and a man crossing it alone should at least be told what he is crossing.
    say: [
      { x: 8 * PG.TILE, once: 'easeSaidHill',
        text: 'The hill rises on the left with a face of broken rock, and there is a black mouth in it with a path worn to the mouth.' },
      { x: 19 * PG.TILE, once: 'easeSaidTalk',
        text: 'By-ends talks as he walks, and every sentence of his is a step sideways. Hopeful says nothing and keeps his eyes on the road.' },
      { x: 38 * PG.TILE, once: 'easeSaidPillar',
        text: 'A column of rock stands by itself ahead, waist high, grained like a winter post. There is writing cut over it.' },
      { x: 62 * PG.TILE, once: 'easeSaidRiver',
        text: 'The air changes before the water is in sight: cold, and green, and moving. It is the river, and the road runs along its bank from here.' }
    ],
    triggers: [
      { x: 14 * PG.TILE, w: 3 * PG.TILE, scene: 'act4.road.byends', once: 'byendsMet' },
      { x: 22 * PG.TILE, w: 4 * PG.TILE, scene: 'act4.road.ease', once: 'sawEase' },
      { x: 44 * PG.TILE, w: 4 * PG.TILE, scene: 'act4.road.demas', once: 'metDemas' },
      { x: 56 * PG.TILE, w: 3 * PG.TILE, scene: 'act4.road.salt', once: 'sawSalt' },
      { x: 70 * PG.TILE, w: 6 * PG.TILE, scene: 'act4.road.river', once: 'sawRiver' }
    ],
    props: [
      { id: 'pillar', x: 58 * PG.TILE, y: 7 * PG.TILE, look: true,
        scene: 'look.pillar', stand: { x: 58 * PG.TILE + 8, y: 8 * PG.TILE + 12 } }
    ],
    cast: [
      // Hopeful came out of the fair with him, and the road's own words assume
      // him ("his fellow, Hopeful"), so he is company on this crossing and not a
      // man standing at a post: a step and a half behind, on ground Christian has
      // trodden, stopping when he stops. Without him the road spoke to a man who
      // was not in the zone.
      { id: 'hopeful', sprite: 'hopeful', x: 4 * PG.TILE - 18, y: 10 * PG.TILE + 12,
        if: ['hopefulJoined'],
        follow: { gap: 26 }, speed: 62, block: false },
      { id: 'byends', sprite: 'street_man', x: 16 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        not: ['byendsGone'],
        scene: 'act4.road.byends',
        bark: [
          { say: 'A fair day for it. A very fair day for it.' },
          { say: 'I never strive against wind and tide, and I have done very well by it.', if: ['byendsMet'] }
        ] },
      { id: 'demas', sprite: 'street_man', x: 45 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        scene: 'act4.road.demas',
        bark: [
          { say: 'Ho! turn aside hither, and I will show you a thing.' },
          { say: 'Not very dangerous, except to those that are careless.', if: ['metDemas'] }
        ] },
      { id: 'hold', sprite: 'street_man', x: 48 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['byendsMet'], not: ['byendsLost'],
        bark: [{ say: 'Save-all says the road is only worth what it yields.' }] },
      { id: 'moneylove', sprite: 'street_man', x: 50 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['byendsMet'], not: ['byendsLost'],
        bark: [{ say: 'A man may be religious and get on in the world. We are four who think so.' }] },
      { id: 'saveall', sprite: 'street_man', x: 52 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['byendsMet'], not: ['byendsLost'],
        bark: [{ say: 'Come over and see. There is room at the mouth for one more.' }] }
    ]
  });
})(window.PG);
