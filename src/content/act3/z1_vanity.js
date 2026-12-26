(function (PG) {
  'use strict';

  PG.content.entry('a3.vanity',
    'Then I saw in my dream, that when they were got out of the wilderness, they presently saw a town before them, and the name of that town is Vanity; and at the town there is a fair kept, called Vanity Fair.', [1500, 470], 3);
  PG.content.entry('a3.truth',
    'One chanced mockingly to say unto them, What will ye buy? But they, looking gravely upon him, answered, We buy the truth.', [1530, 500], 3);
  PG.content.entry('a3.cage',
    'They took them and beat them, and besmeared them with dirt, and then put them into the cage, that they might be made a spectacle to all the men of the fair.', [1560, 505], 3);
  PG.content.entry('a3.trial',
    'Their indictment was that they were enemies to and disturbers of their trade, and had won a party to their own most dangerous opinions, in contempt of the law of their prince.', [1600, 470], 3);
  PG.content.entry('a3.faithful',
    'Thus came Faithful to his end. He was scourged, buffeted, lanced, stoned, pricked, and last of all burned to ashes at the stake.', [1640, 500], 3);
  PG.content.entry('a3.hopeful',
    'One died to bear testimony to the truth, and another rises out of his ashes, to be a companion with Christian in his pilgrimage.', [1680, 508], 3);

  // The fair announces itself before it is walked into: what it is, when it was
  // set up, and who set it up. Bunyan gives a whole chapter to the town before
  // either pilgrim speaks in it, and the level takes the same time.
  PG.content.scene('act3.vanity.arrive', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'Then I saw in my dream, that when they were got out of the wilderness, they presently saw a town before them, and the name of that town is Vanity; and at the town there is a fair kept, called Vanity Fair: it is kept all the year long.', who: 'narrator' },
        { text: 'It beareth the name of Vanity Fair because the town where it is kept is lighter than vanity; and, also because all that is there sold, or that cometh thither, is vanity. As is the saying of the wise, "all that cometh is vanity." [Eccl. 1; 2:11,17; 11:8; Isa. 11:17]', who: 'narrator' },
        { goto: 'origin' }
      ],
      origin: [
        { text: 'This fair is no new-erected business, but a thing of ancient standing; I will show you the original of it.', who: 'narrator' },
        { text: 'Almost five thousand years agone, there were pilgrims walking to the Celestial City, as these two honest persons are: and Beelzebub, Apollyon, and Legion, with their companions, perceiving by the path that the pilgrims made, that their way to the city lay through this town of Vanity, they contrived here to set up a fair; a fair wherein, should be sold all sorts of vanity, and that it should last all the year long.', who: 'narrator' },
        { goto: 'wares' }
      ],
      wares: [
        { text: 'Therefore at this fair are all such merchandise sold, as houses, lands, trades, places, honours, preferments, titles, countries, kingdoms, lusts, pleasures, and delights of all sorts, as whores, bawds, wives, husbands, children, masters, servants, lives, blood, bodies, souls, silver, gold, pearls, precious stones, and what not.', who: 'narrator' },
        { text: 'And, moreover, at this fair there is at all times to be seen juggling cheats, games, plays, fools, apes, knaves, and rogues, and that of every kind.', who: 'narrator' },
        { text: 'Here are to be seen, too, and that for nothing, thefts, murders, adulteries, false swearers, and that of a blood-red colour.', who: 'narrator' },
        { goto: 'rows' }
      ],
      rows: [
        { text: 'Here is the Britain Row, the French Row, the Italian Row, the Spanish Row, the German Row, where several sorts of vanities are to be sold. But, as in other fairs, some one commodity is as the chief of all the fair, so the ware of Rome and her merchandise is greatly promoted in this fair; only our English nation, with some others, have taken a dislike thereat.', who: 'narrator' },
        { goto: 'road' }
      ],
      road: [
        { text: 'Now, as I said, the way to the Celestial City lies just through this town where this lusty fair is kept; and he that will go to the city, and yet not go through this town, must needs go out of the world. [1 Cor. 5:10]', who: 'narrator' },
        { text: 'The Prince of princes himself, when here, went through this town to his own country, and that upon a fair day too; yea, and as I think, it was Beelzebub, the chief lord of this fair, that invited him to buy of his vanities; yea, would have made him lord of the fair, would he but have done him reverence as he went through the town. [Matt. 4:8, Luke 4:5-7]', who: 'narrator' },
        { text: 'But he had no mind to the merchandise, and therefore left the town, without laying out so much as one farthing upon these vanities.', who: 'narrator' },
        { goto: 'entered' }
      ],
      entered: [
        { text: 'But, behold, even as they entered into the fair, all the people in the fair were moved, and the town itself as it were in a hubbub about them; and that for several reasons: for--', who: 'narrator' },
        { text: 'First, The pilgrims were clothed with such kind of raiment as was diverse from the raiment of any that traded in that fair. The people, therefore, of the fair, made a great gazing upon them: some said they were fools, some they were bedlams, and some they are outlandish men. [1 Cor. 2:7-8]', who: 'narrator' },
        { text: 'Secondly, And as they wondered at their apparel, so they did likewise at their speech; for few could understand what they said; they naturally spoke the language of Canaan, but they that kept the fair were the men of this world; so that, from one end of the fair to the other, they seemed barbarians each to the other.', who: 'narrator' },
        { text: 'Thirdly, But that which did not a little amuse the merchandisers was, that these pilgrims set very light by all their wares; they cared not so much as to look upon them; and if they called upon them to buy, they would put their fingers in their ears, and cry, Turn away mine eyes from beholding vanity, and look upwards, signifying that their trade and traffic was in heaven. [Ps. 119:37, Phil. 3:19-20]', who: 'narrator' },
        { set: 'enteredFair' },
        { journal: 'a3.vanity' },
        { end: true }
      ]
    }
  });

  // The hinge of the fair. Every booth asks the same question and every booth
  // gets one of two answers, and neither answer is safe.
  PG.content.scene('act3.vanity.buy', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'fairAnswer', then: 'again' } },
        { text: 'One chanced mockingly, beholding the carriage of the men, to say unto them,', who: 'narrator' },
        { text: 'What will ye buy?', who: 'fairman' },
        { choice: {
          prompt: 'The whole row of booths has gone quiet to hear the answer.',
          options: [
            { intent: 'answer', say: 'We buy the truth.', goto: 'truth' },
            { intent: 'refuse', say: 'Turn away mine eyes from beholding vanity.', goto: 'turned' },
            { intent: 'yield', say: 'Say nothing, and look upward.', goto: 'looked' }
          ]
        } }
      ],
      truth: [
        { text: 'But they, looking gravely upon him, answered, "We buy the truth." [Prov. 23:23]', who: 'narrator' },
        { set: ['boughtTruth', 'fairAnswer'] },
        { journal: 'a3.truth' },
        { goto: 'end' }
      ],
      turned: [
        { text: 'They put their fingers in their ears, and cried, Turn away mine eyes from beholding vanity, and looked upwards, signifying that their trade and traffic was in heaven. [Ps. 119:37, Phil. 3:19-20]', who: 'narrator' },
        { set: 'fairAnswer' },
        { journal: 'a3.truth' },
        { goto: 'end' }
      ],
      looked: [
        { text: 'The man waited for an answer and got none. They looked gravely over his head at the sky, and the silence went round the booth like a cold draught.', who: 'narrator' },
        { set: 'fairAnswer' },
        { goto: 'end' }
      ],
      end: [
        { text: 'At that there was an occasion taken to despise the men the more; some mocking, some taunting, some speaking reproachfully, and some calling upon others to smite them.', who: 'narrator' },
        { text: 'At last things came to a hubbub and great stir in the fair, insomuch that all order was confounded.', who: 'narrator' },
        { end: true }
      ],
      again: [
        { text: 'The booth is still open and the man still behind it. He has heard the answer, and he does not ask again.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.vanity.mob', {
    mode: 'stage',
    entry: 'start',
    beats: {
      // The journal entry, not the flag: a save can hold `caged` from a run whose
      // detention was never walked through, and then the examination was skipped
      // as already heard. The entry is written by the beat that puts him in.
      start: [
        { if: { journal: 'a3.cage', then: 'after' } },
        { text: 'Now was word presently brought to the great one of the fair, who quickly came down, and deputed some of his most trusty friends to take these men into examination, about whom the fair was almost overturned.', who: 'narrator' },
        { text: 'So the men were brought to examination; and they that sat upon them, asked them whence they came, whither they went, and what they did there, in such an unusual garb?', who: 'narrator' },
        { goto: 'answer' }
      ],
      answer: [
        { text: 'Whence come ye, and whither go ye, and what do ye here in such a garb?', who: 'fairman' },
        { text: 'The men told them that they were pilgrims and strangers in the world, and that they were going to their own country, which was the heavenly Jerusalem [Heb. 11:13-16], and that they had given no occasion to the men of the town, nor yet to the merchandisers, thus to abuse them, and to let them in their journey, except it was for that, when one asked them what they would buy, they said they would buy the truth.', who: 'narrator' },
        { goto: 'cage' }
      ],
      cage: [
        { text: 'But they that were appointed to examine them did not believe them to be any other than bedlams and mad, or else such as came to put all things into a confusion in the fair.', who: 'narrator' },
        { text: 'Therefore they took them and beat them, and besmeared them with dirt, and then put them into the cage, that they might be made a spectacle to all the men of the fair.', who: 'narrator' },
        { text: 'Behold Vanity Fair! the Pilgrims there\nAre chain\'d and stand beside:\nEven so it was our Lord pass\'d here,\nAnd on Mount Calvary died.', who: 'narrator', stage: true },
        { set: 'caged' },
        { journal: 'a3.cage' },
        // Not a sentence about a cage: he is walked into it, and what he has to say
        // in there is said from in there, with the bars shut on him.
        { lead: { legs: [{ x: 56 * PG.TILE + 8, y: 9 * PG.TILE + 6 }], scene: 'act3.vanity.cage' } },
        { end: true }
      ],
      after: [
        { text: 'The cage stands empty now, and the dirt is still on the cobbles round it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.vanity.cage', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'There, therefore, they lay for some time, and were made the objects of any man\'s sport, or malice, or revenge, the great one of the fair laughing still at all that befell them.', who: 'narrator' },
        { text: 'But the men being patient, and not rendering railing for railing, but contrariwise, blessing, and good words for bad, and kindness for injuries done, some men in the fair that were more observing, and less prejudiced than the rest, began to check and blame the baser sort for their continual abuses done by them to the men.', who: 'narrator' },
        { text: 'They, therefore, in angry manner, let fly at them again, counting them as bad as the men in the cage, and telling them that they seemed confederates, and should be made partakers of their misfortunes.', who: 'narrator' },
        { text: 'Thus, after divers words had passed on both sides, the men behaving themselves all the while very wisely and soberly before them, they fell to some blows among themselves, and did harm one to another.', who: 'narrator' },
        { goto: 'chain' }
      ],
      chain: [
        { text: 'Then were these two poor men brought before their examiners again, and there charged as being guilty of the late hubbub that had been in the fair.', who: 'narrator' },
        { text: 'So they beat them pitifully, and hanged irons upon them, and led them in chains up and down the fair, for an example and a terror to others, lest any should speak in their behalf, or join themselves unto them.', who: 'narrator' },
        // The chains are walked, not read, and both of them walk them: Bunyan has
        // the two men led up and down the fair together, and Faithful keeps to
        // Christian's road the whole way to the plank that takes both pairs of
        // feet. `chained` is what puts the iron between their hands on screen, and
        // `party` walks the second man on the same legs, so neither of them can
        // arrive first and neither can be left behind.
        { set: 'chained' },
        { lead: { legs: [
          { x: 68 * PG.TILE, y: 10 * PG.TILE + 14, caption: 'Led in chains up and down the fair, for an example and a terror to others.' },
          { x: 59 * PG.TILE + 4, y: 9 * PG.TILE + 14 }
        ], party: [{ id: 'faithful', behind: 22 }], scene: 'act3.vanity.stocks' } },
        { end: true }
      ]
    }
  });

  // The plank takes both pairs of feet. Bunyan puts them in the stocks together
  // and leaves them there "until further order should be taken with them", and
  // then has them brought forth to their trial -- so the scene does not end on a
  // sentence about a court that is somewhere else. It lifts them out of the irons
  // and walks them up the street and through the hall door, and the bench opens
  // the trial on the far side by itself.
  PG.content.scene('act3.vanity.stocks', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { journal: 'a3.trial', then: 'over' } },
        { if: { not: 'caged', then: 'early' } },
        { text: 'Then were they remanded to the cage again, until further order should be taken with them. So they put them in, and made their feet fast in the stocks.', who: 'narrator' },
        // The second hole is Faithful's. He is walked into it beside the dreamer
        // and the two of them stand in one plank, which is what the widened
        // stocks were cut for. The lid waits for him: a `waitFor` holds the beat
        // until his last step has landed, so the board comes down on two pairs of
        // ankles and not on one man and an empty hole.
        { move: { id: 'faithful', x: 61 * PG.TILE + 12, y: 9 * PG.TILE + 14, dir: 'down' } },
        { waitFor: 'faithful' },
        // Both of them held in it for a moment before anything else is said: this
        // is the fair's whole business with them, and a capture that is over in a
        // frame does not read as one.
        { wait: 0.6 },
        { prop: { id: 'stocks', frame: 1 } },
        { wait: 0.5 },
        { goto: 'mind' }
      ],
      mind: [
        { text: 'Here, therefore, they called again to mind what they had heard from their faithful friend Evangelist, and were the more confirmed in their way and sufferings by what he told them would happen to them.', who: 'narrator' },
        { text: 'They also now comforted each other, that whose lot it was to suffer, even he should have the best of it; therefore each man secretly wished that he might have that preferment: but committing themselves to the all-wise disposal of Him that ruleth all things, with much content, they abode in the condition in which they were, until they should be otherwise disposed of.', who: 'narrator' },
        { set: 'inStocks' },
        { goto: 'forth' }
      ],
      forth: [
        { text: 'Then a convenient time being appointed, they brought them forth to their trial, in order to their condemnation.', who: 'narrator' },
        // Both of them out of the plank and up the street: the irons come off
        // here, because a man is brought forth to his trial and not led in them
        // up and down the fair, and the hall is where they are going. The last
        // step is the doorstep, and the fade takes him through it into the room
        // where the bench is waiting.
        { unset: 'chained' },
        { move: { id: 'faithful', x: 79 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
        { lead: {
          legs: [{ x: 79 * PG.TILE + 8, y: 7 * PG.TILE + 12 }],
          enter: { zone: 'act3.court', scene: 'act3.court.enter' }
        } }
      ],
      // The stock still answers after they have been taken out of it, because the
      // fair's furniture outlasts the men it was built for: the lid is still down
      // on the empty plank, and nobody in the street has come to lift it.
      over: [
        { text: 'The lid is down on the empty plank and the padlock is still through it, and the straw under the posts has not been swept. The hall has them now.', who: 'narrator' },
        { end: true }
      ],
      early: [
        { text: 'The stocks stand empty with the lid up, and the straw round the posts has not been trodden. The fair has not taken anyone yet.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The sentence is carried out in the street, not over the bench. Bunyan has the
  // court bring him out to do with him according to their law, and the doing of it
  // is the whole town's business: so the hall empties, the condemned man is walked
  // back to the post he was taken from, and the dreamer is taken along and stood
  // at the ring of stones with the crowd. He is held there while it is done to
  // him, which is the one thing a player could not previously be made to watch.
  PG.content.scene('act3.vanity.burning', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'faithfulBurned', then: 'done' } },
        { if: { not: 'faithfulCondemned', then: 'early' } },
        { text: 'They therefore brought him out, to do with him according to their law; and the town came out with him, and stood along the street and in the mouths of the rows to see it done.', who: 'narrator' },
        { goto: 'out' }
      ],
      out: [
        { text: 'They had him by either arm. The multitude was let no nearer than the ring of stones, and the dreamer was put with it, at the edge of the crowd, with the officers\' staves behind him.', who: 'narrator' },
        // Led, not sent: he walks the street to the post and is left standing at
        // it, and the officers keep the dreamer where the crowd is.
        { move: { id: 'faithful_stake', x: 101 * PG.TILE + 8, y: 9 * PG.TILE + 8, dir: 'up' } },
        { lead: {
          legs: [{ x: 96 * PG.TILE + 8, y: 11 * PG.TILE + 14 }],
          scene: 'act3.vanity.stake',
          hold: true
        } }
      ],
      done: [
        { text: 'The stones round the post are still warm, and the crowd has gone back to its booths. There is nothing at the stake to be brought out again.', who: 'narrator' },
        { end: true }
      ],
      early: [
        { text: 'The street is full of people and nobody in it is being led anywhere. The fair has not condemned a man yet.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.vanity.stake', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { not: 'faithfulCondemned', then: 'wait' } },
        // Nothing is said over a man still walking and nothing is kindled over a
        // post he has not reached: the officers bring him the whole street to it,
        // the dreamer is walked to the ring and stopped there, and the sentence
        // begins when he is standing in the pile.
        { waitFor: 'faithful_stake' },
        { goto: 'scourged' }
      ],
      // Bunyan's sentence is a list of things done to him, so the town does them.
      // On each stop a man comes in out of the crowd, strikes, and goes back to
      // his place; the strikers are the watchers the street already stands round
      // the ring, so the town that came out to see it is the town that does it. A
      // blow is the man knocked off the post and straight back onto it, not a
      // sentence about a blow said over a man standing still.
      scourged: [
        { text: 'and, first, they scourged him, then they buffeted him, then they lanced his flesh with knives;', who: 'narrator' },
        { goto: 'blow1' }
      ],
      blow1: [
        { move: { id: 'watcher_1', x: 100 * PG.TILE + 6, y: 9 * PG.TILE + 14, dir: 'right' } },
        { waitFor: 'watcher_1' },
        { prop: { id: 'watcher_1', frame: 1 } },
        { wait: 0.18 },
        { prop: { id: 'watcher_1', frame: 2 } },
        { wait: 0.08 },
        { prop: { id: 'faithful_stake', x: 101 * PG.TILE + 11 } },
        { sfx: 'knock' },
        { wait: 0.27 },
        { prop: { id: 'faithful_stake', x: 101 * PG.TILE + 8 } },
        { prop: { id: 'watcher_1', frame: 0 } },
        { move: { id: 'watcher_1', x: 97 * PG.TILE + 10, y: 11 * PG.TILE + 12, dir: 'down' } },
        { goto: 'blow2' }
      ],
      blow2: [
        { move: { id: 'watcher_2', x: 102 * PG.TILE + 10, y: 9 * PG.TILE + 10, dir: 'left' } },
        { waitFor: 'watcher_2' },
        { prop: { id: 'watcher_2', frame: 1 } },
        { wait: 0.18 },
        { prop: { id: 'watcher_2', frame: 2 } },
        { wait: 0.08 },
        { prop: { id: 'faithful_stake', x: 101 * PG.TILE + 5 } },
        { sfx: 'knock' },
        { wait: 0.27 },
        { prop: { id: 'faithful_stake', x: 101 * PG.TILE + 8 } },
        { prop: { id: 'watcher_2', frame: 0 } },
        { move: { id: 'watcher_2', x: 99 * PG.TILE + 6, y: 11 * PG.TILE + 14, dir: 'down' } },
        { goto: 'blow3' }
      ],
      blow3: [
        { move: { id: 'watcher_3', x: 101 * PG.TILE + 2, y: 10 * PG.TILE + 2, dir: 'up' } },
        { waitFor: 'watcher_3' },
        { prop: { id: 'watcher_3', frame: 1 } },
        { wait: 0.18 },
        { prop: { id: 'watcher_3', frame: 2 } },
        { wait: 0.08 },
        { prop: { id: 'faithful_stake', y: 9 * PG.TILE + 5 } },
        { sfx: 'knock' },
        { wait: 0.27 },
        { prop: { id: 'faithful_stake', y: 9 * PG.TILE + 8 } },
        { prop: { id: 'watcher_3', frame: 0 } },
        { move: { id: 'watcher_3', x: 102 * PG.TILE + 12, y: 11 * PG.TILE + 10, dir: 'down' } },
        { goto: 'stoned' }
      ],
      stoned: [
        { text: 'after that, they stoned him with stones, then pricked him with their swords;', who: 'narrator' },
        { goto: 'stones' }
      ],
      // The stoning is the whole ring, not one man: all four turn to the post and
      // throw, the stones leave on a stagger, and each one lands on its own frame
      // with a puff and a jolt. They are in the air while the box is down between
      // the two clauses of Bunyan's line.
      stones: [
        { prop: { id: 'watcher_1', dir: 'right' } },
        { prop: { id: 'watcher_2', dir: 'right' } },
        { prop: { id: 'watcher_3', dir: 'left' } },
        { prop: { id: 'watcher_4', dir: 'left' } },
        { throw: { from: ['watcher_1', 'watcher_2', 'watcher_3', 'watcher_4'],
                   at: 'faithful_stake', stagger: 0.2, dur: 0.62, arc: 20 } },
        { wait: 1.75 },
        { goto: 'swords' }
      ],
      // The last clause of the sentence: they pricked him with their swords. The
      // fourth watcher comes in from the ring with his blade and drives it into
      // him twice, then goes back to his place; only then is the pile kindled.
      swords: [
        { move: { id: 'watcher_4', x: 102 * PG.TILE + 8, y: 9 * PG.TILE + 12, dir: 'left' } },
        { waitFor: 'watcher_4' },
        { prop: { id: 'watcher_4', frame: 1 } },
        { wait: 0.18 },
        { prop: { id: 'watcher_4', frame: 2 } },
        { wait: 0.07 },
        { prop: { id: 'faithful_stake', x: 101 * PG.TILE + 5 } },
        { sfx: 'knock' },
        { wait: 0.2 },
        { prop: { id: 'faithful_stake', x: 101 * PG.TILE + 8 } },
        { prop: { id: 'watcher_4', frame: 1 } },
        { wait: 0.14 },
        { prop: { id: 'watcher_4', frame: 2 } },
        { wait: 0.07 },
        { prop: { id: 'faithful_stake', x: 101 * PG.TILE + 5 } },
        { sfx: 'knock' },
        { wait: 0.2 },
        { prop: { id: 'faithful_stake', x: 101 * PG.TILE + 8 } },
        { prop: { id: 'watcher_4', frame: 0 } },
        { move: { id: 'watcher_4', x: 104 * PG.TILE + 6, y: 11 * PG.TILE + 14, dir: 'down' } },
        { goto: 'catches' }
      ],
      // The pile has been stacked and cold through all of it, and it takes only on
      // the words that burn him: the post goes out of the picture and the fire
      // takes its place at his feet, with him standing in it while the line is
      // read. It climbs in three stages as Bunyan's sentence goes through its
      // stops, and the last stage is the one where it closes over him.
      catches: [
        { prop: { id: 'stake', hidden: true } },
        { prop: { id: 'stake_fire', hidden: false, frame: 0, anim: 0 } },
        { set: 'faithfulLit' },
        { text: 'and, last of all, they burned him to ashes at the stake.', who: 'narrator' },
        { goto: 'takes' }
      ],
      takes: [
        { prop: { id: 'stake_fire', frame: 1, anim: 5 } },
        { wait: 0.9 },
        { goto: 'burned' }
      ],
      burned: [
        { prop: { id: 'stake_fire', frame: 2, anim: 8 } },
        { text: 'Thus came Faithful to his end.', who: 'narrator' },
        // The flames come over the man: the pyre is drawn in front of him now, and
        // by the next line there is nothing standing at the stake at all.
        { prop: { id: 'stake_fire', front: 8 } },
        { prop: { id: 'faithful_stake', hidden: true } },
        { goto: 'chariot' }
      ],
      chariot: [
        { text: 'Now I saw that there stood behind the multitude a chariot and a couple of horses, waiting for Faithful, who (so soon as his adversaries had despatched him) was taken up into it, and straightway was carried up through the clouds, with sound of trumpet, the nearest way to the Celestial Gate.', who: 'narrator' },
        { text: 'Brave FAITHFUL, bravely done in word and deed;\nJudge, witnesses, and jury have, instead\nOf overcoming thee, but shown their rage:\nWhen they are dead, thou\'lt live from age to age.', who: 'narrator', stage: true },
        // Two flags, because they answer two questions. `faithfulMartyred` is the
        // story ("he is dead, and the road goes on to Hopeful"); `faithfulBurned`
        // is this pyre's own bookkeeping ("this stake has had him in it"). They are
        // set together here, but a save written by the old spent-band trigger can
        // hold the first without the second -- and then he is still standing at the
        // stake to be burned properly, instead of the fire closing on nobody.
        { set: ['faithfulMartyred', 'faithfulBurned'] },
        { journal: 'a3.faithful' },
        { end: true }
      ],
      wait: [
        { text: 'The stake is stacked and the faggots are dry, but the court has not given its verdict, and the fire is not lit.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.vanity.after', {
    mode: 'stage',
    entry: 'start',
    onEnter: [{ music: 'relief' }],
    beats: {
      start: [
        { if: { not: 'faithfulMartyred', then: 'wait' } },
        { text: 'But as for Christian, he had some respite, and was remanded back to prison. So he there remained for a space; but He that overrules all things, having the power of their rage in his own hand, so wrought it about, that Christian for that time escaped them, and went his way. And as he went, he sang, saying--', who: 'narrator' },
        { text: 'Well, Faithful, thou hast faithfully profest\nUnto thy Lord; with whom thou shalt be blest,\nWhen faithless ones, with all their vain delights,\nAre crying out under their hellish plights:\nSing, Faithful, sing, and let thy name survive;\nFor though they kill\'d thee, thou art yet alive!', who: 'christian', stage: true },
        { goto: 'hopeful' }
      ],
      hopeful: [
        { text: 'Now I saw in my dream, that Christian went not forth alone, for there was one whose name was Hopeful (being made so by the beholding of Christian and Faithful in their words and behaviour, in their sufferings at the fair), who joined himself unto him, and, entering into a brotherly covenant, told him that he would be his companion.', who: 'narrator' },
        // The man the line just named has to be on the street before he speaks:
        // the cast keeps him out of sight at this end of the fair until the fire
        // has made him Hopeful, and this is the beat that brings him into the
        // open. He walks in and stops on the mark, and from here he follows.
        { move: { id: 'hopeful', x: 110 * PG.TILE + 8, y: 10 * PG.TILE + 14, dir: 'left' } },
        { waitFor: 'hopeful' },
        // The walk in was an order; the road out is his own. `moveActor` takes a
        // follower's feet away for the length of the order, so without this the
        // man who just became Hopeful stands at the east end of the fair while
        // Christian walks out of it.
        { follow: { id: 'hopeful', gap: 30 } },
        { text: 'I saw what was done to Faithful at the stake, and I will not go back to my booth. Take me with you.', who: 'hopeful' },
        { text: 'Thus, one died to bear testimony to the truth, and another rises out of his ashes, to be a companion with Christian in his pilgrimage. This Hopeful also told Christian, that there were many more of the men in the fair, that would take their time and follow after.', who: 'narrator' },
        { set: 'hopefulJoined' },
        { journal: 'a3.hopeful' },
        { end: true }
      ],
      wait: [
        { text: 'The road out of the fair is open, but there is a sound behind you that has not finished.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The east end of the fair is not a wall, and it must not behave like one: a
  // man who walks for the road while the fire is still to be lit is stopped by a
  // man with a staff and turned back into the street, in the fair's own words.
  PG.content.scene('act3.vanity.officer', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'turnedBackAtRim', then: 'again' } },
        { text: 'The street runs out at the east end of the fair into open country, and the way on is out there, between the last two booths.', who: 'narrator' },
        { text: 'Stand where you are. The fair is not done with you. There is a prisoner in this street not burned yet, and no man walks out of this town while the fire is still to be lit.', who: 'fairman' },
        { text: 'He does not lay a hand on you. He does not have to: the crowd has come up behind him, and the gap between the booths is not a way any more.', who: 'narrator' },
        { set: 'turnedBackAtRim' },
        { goto: 'back' }
      ],
      again: [
        { text: 'The officer has not moved and neither have the men behind him. He does not say the whole of it twice.', who: 'narrator' },
        { text: 'Not yet.', who: 'fairman' },
        { goto: 'back' }
      ],
      // Turned, not blocked: he is walked back into the street, and the fair can
      // be walked again from there.
      back: [
        { lead: { legs: [{ x: 110 * PG.TILE + 8, y: 11 * PG.TILE + 14 }] } },
        { end: true }
      ]
    }
  });

  // In the book the hall is the last thing that happens to them, and it happens
  // after the cage, the irons and the stocks. A door that opens at any time would
  // let the whole detention be walked round, so before the stocks it is a door
  // shut in his face -- by the fair's own officer, in the fair's own words.
  PG.content.scene('act3.vanity.court.shut', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'inStocks', then: 'open' } },
        { text: 'The hall stands at the top of the street with its door shut and the great one\'s seal pressed into the wax over the lock.', who: 'narrator' },
        { text: 'Stand off. The court does not sit for men the fair has not done with yet. Be caged first, and chained, and put where they put the like of you; the bench will have you when it is ready and not a minute before.', who: 'fairman' },
        { text: 'So the door stays shut, and the street is still the street: the cage behind you with the bars open, and the irons not yet on.', who: 'narrator' },
        { end: true }
      ],
      open: [
        { text: 'The seal has been broken and the door stands open. The fair has done with you, and the bench is waiting.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.fair', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The stalls are laid out in rows with their proper names, and the same ware is sold in every one of them: a title, a place, a pleasure, a purse. The cobbles are wet where the water has been thrown out.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Five booths, five trades, one question. The keepers have their own wares and
  // their own voices, and after the answer has gone round the fair they turn.
  function booth(id, ware, pitch, after) {
    PG.content.scene('act3.booth.' + id, {
      mode: 'inline',
      entry: 'start',
      beats: {
        start: [
          { text: pitch, who: 'narrator' },
          { text: ware, who: 'fairman' },
          { text: 'We buy the truth.', who: 'christian' },
          { text: after, who: 'fairman' },
          { end: true }
        ]
      }
    });
  }

  booth('titles', 'Titles, sir! Honours and preferments, and a place at the great one\'s table. Cheapest in the fair today.',
    'The first booth has a painted board over it: PLACES AND PREFERMENTS.',
    'Then you will buy nothing in my row, and you will be sorry for it before dark.');
  booth('lands', 'Houses and lands, and countries and kingdoms, all lawfully come by. Look at the deeds, look at the deeds.',
    'The second booth is hung with paper: maps, indentures, the seals of small far countries.',
    'Truth will not keep the rain off you, dreamer.');
  booth('pleasures', 'Lusts and pleasures and delights of all sorts. Games, plays, and a fool to laugh at, and no charge for looking.',
    'The third booth has a curtain across it, and the curtain is doing most of the selling.',
    'Go on, then. There is no law against being dull.');
  booth('gold', 'Silver and gold, pearls and precious stones. Weighed in the balance and found wanting, but sold by the ounce.',
    'The fourth booth has a set of scales and a man who never stops weighing.',
    'A pilgrim with no purse. I have seen the like before, and they come back.');
  booth('souls', 'Bodies and souls, lives and blood. Everything a man has, we will take in trade, and give him what he asks for it.',
    'The fifth booth keeps nothing on its counter. The man behind it looks at the pilgrims and not at the goods, which is worse.',
    'We buy the truth, he says. He will find out what it costs.');

  PG.content.scene('look.cage', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'An iron cage on a timber sled, with the door standing open. The straw inside it has been slept on, and the bars are cold.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The pile is the fair's furniture and answers for itself before the court has
  // spoken: a prop that does nothing at all reads as unfinished scenery, and the
  // book's wait is a sentence, not a silence.
  PG.content.scene('look.stake', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A post in a pile of faggots, stacked dry and bound, with an iron staple in the wood.', who: 'narrator' },
        { text: 'There is a ring of stones round the foot of it, and nothing has been lit. The fair keeps it ready, and does not keep it burning.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The showground. Bunyan's fair is not only counters and wares: in the same
  // breath as the merchandise he says what is to be seen, and it is the three
  // things a town can put on a mat and charge a penny for.
  PG.content.scene('act3.vanity.sights', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A mat on the cobbles, and a man under three cloth balls, thrown in a ring that never quite closes.', who: 'narrator' },
        { text: 'And, moreover, at this fair there is at all times to be seen juggling cheats, games, plays, fools, apes, knaves, and rogues, and that of every kind.', who: 'narrator' },
        { text: 'The fool works the crowd for him with his bells going, and the ape sits on its chain in a red coat, taking pennies out of the air and keeping them.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.ape', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'An ape in a red coat, chained to a stake, with a bowl of pennies at its feet. It has learned to take the coin and keep it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act3.vanity', {
    name: 'Vanity Fair',
    act: 3,
    kind: 'fair',
    music: 'vanity',
    tileset: 'fair',
    screens: [
      { kind: 'fair', seed: 231 },
      { kind: 'fair', seed: 232 },
      { kind: 'fair', seed: 233 },
      { kind: 'fair', seed: 234 }
    ],
    camY: -4,
    patches: [
      // The great one's hall of judgement at the east end of the fair. The town
      // can raise him no masonry; what it has is boards over a scaffold, lit
      // windows and a cloth skirt, standing on the one stone plinth in the place.
      // The court sits behind the door, and the fair's own booths are left to be
      // the rest of the town.
      { x: 76, y: 2, rows: ['IIIIIII',
                           'FKKJKKF',
                           'FKKJKKF',
                           'FKKKKKF',
                           'QQQQQQQ'] },
      // The five rows Bunyan names -- the Britain, French, Italian, Spanish and
      // German Rows -- and each one hangs its board from a lantern post at the
      // head of the row.
      { x: 4, y: 3, rows: ['L', 'T'] },
      { x: 28, y: 3, rows: ['L', 'T'] },
      { x: 52, y: 3, rows: ['L', 'T'] },
      { x: 88, y: 3, rows: ['L', 'T'] },
      { x: 112, y: 3, rows: ['L', 'T'] },
      // Straw where the beasts are penned and a barrel stood on the verge, in
      // place of the town's stone troughs.
      { x: 6, y: 12, rows: ['Y'] },
      { x: 92, y: 12, rows: ['O'] }
    ],
    start: { x: 16 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
    entry: 'act3.vanity.arrive',
    // The fair empties eastward onto the rough road out of it, which is where Act
    // IV begins.
    exitTo: 'act4.road',
    triggers: [
      // Each band reads the story, not its own history. `caged` can be in a save
      // whose detention was never walked through, and passing the stake used to
      // spend the burning before the court had spoken -- so the mob is gated on
      // the journal entry it writes, the chaining on the cage not yet ending in
      // the stocks, and the stake on a verdict it has not yet carried out.
      { x: 44 * PG.TILE, w: 6 * PG.TILE, scene: 'act3.vanity.mob',
        journal: 'a3.cage' },
      // Caged, and not yet in irons: quitting the fair mid-detention used to leave
      // a man who could walk the whole town untried, because the mob's band had
      // already been spent. Walking past the cage takes him the rest of the way.
      { x: 58 * PG.TILE, w: 8 * PG.TILE, scene: 'act3.vanity.cage', beat: 'chain',
        if: ['caged'], not: ['inStocks'] },
      // A verdict with no burning behind it is a hole in the street: the sentence
      // is carried out here, so this band opens the bringing-out rather than a
      // sentence about a fire that nobody sees lit.
      { x: 98 * PG.TILE, w: 5 * PG.TILE, scene: 'act3.vanity.burning',
        if: ['faithfulCondemned'], not: ['faithfulBurned'] },
      { x: 110 * PG.TILE, w: 5 * PG.TILE, scene: 'act3.vanity.after',
        if: ['faithfulMartyred'], journal: 'a3.hopeful' },
      // The way out of the fair is not open while the fair is still about its
      // business: an officer stands across the last stretch with the crowd behind
      // him, and a man who tries to leave meets a refusal and a walk back into the
      // street instead of an invisible wall at the rim.
      { x: 116 * PG.TILE, w: 3 * PG.TILE, scene: 'act3.vanity.officer',
        not: ['faithfulBurned'] }
    ],
    props: [
      // The court does not sit until the fair has done with them. Before the
      // stocks, the door is a door that answers through the wood; after them, it
      // is the hall, and the trial begins.
      { id: 'hall_door', x: 79 * PG.TILE, y: 6 * PG.TILE, enter: 'act3.court',
        if: ['inStocks'],
        stand: { x: 79 * PG.TILE + 8, y: 7 * PG.TILE + 12 } },
      { id: 'hall_door_shut', x: 79 * PG.TILE, y: 6 * PG.TILE, answer: 'act3.vanity.court.shut',
        not: ['inStocks'],
        stand: { x: 79 * PG.TILE + 8, y: 7 * PG.TILE + 12 } }
    ],
    cast: [
      // The two of them came out of the wilderness together, so the fair has both
      // of them in it until the court takes one away -- and the two of them are
      // what the fair sees: Faithful keeps the dreamer's own ground, a stride
      // behind him, the way Hopeful does after him.
      { id: 'faithful', sprite: 'faithful', x: 13 * PG.TILE + 8, y: 10 * PG.TILE + 14,
        not: ['faithfulCondemned'],
        follow: { gap: 34 },
        scene: 'act3.faithful.talk',
        bark: [
          { say: 'Keep your eyes before you and your hand off their wares.', if: ['fairAnswer'] },
          { say: 'This is a place with a price on everything. Even the air.', if: ['enteredFair'] },
          { say: 'Two of us went into the wilderness. Two of us will come out of this town.' }
        ] },
      // Faithful tied to the post: he stands in the pile with his back to the road,
      // the pyre round his feet, and the last of the fire is drawn over him. The
      // fire is cast before him so that at its first three frames he stands in
      // front of it, and the scene brings the flames over him when the sentence
      // gets to the burning.
      //
      // The pile is cold from the verdict until the sentence kindles it, which is
      // why `stake` is gated on `faithfulLit` and not on the verdict: a fire
      // already burning as the crowd brings him out has no ignition in it, and the
      // book lights the faggots under a man who is already tied. The post is drawn
      // `front` of him once he is at it -- a man bound to a stake is behind the
      // wood, and the board over his middle is what says bound.
      { id: 'stake', sprite: 'stake', cellW: 48, x: 101 * PG.TILE + 8, y: 9 * PG.TILE + 8,
        block: false, radius: 0, front: 6, not: ['faithfulLit'], scene: 'look.stake' },
      // The fire is in the cast from the verdict so that a scene can light it by
      // un-hiding it, but it is not on the frame until it is lit.
      { id: 'stake_fire', sprite: 'stake_fire', cellW: 48, x: 101 * PG.TILE + 8, y: 9 * PG.TILE + 8,
        block: false, radius: 0, hidden: true, anim: 0,
        if: ['faithfulCondemned'], not: ['faithfulLit'] },
      { id: 'stake_fire', sprite: 'stake_fire', cellW: 48, x: 101 * PG.TILE + 8, y: 9 * PG.TILE + 8,
        block: false, radius: 0, anim: 6, if: ['faithfulLit'] },
      // Faithful condemned: he comes out of the hall with the officers and is
      // walked back down the street to the post he was taken from. He starts at
      // the hall door because that is where the sentence leaves him, and the
      // burning scene is what puts him at the stake -- a man standing tied to it
      // before the court has spoken was never brought out of anywhere.
      { id: 'faithful_stake', sprite: 'faithful', x: 81 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        dir: 'down', speed: 78, if: ['faithfulCondemned'], not: ['faithfulBurned'],
        scene: 'act3.faithful.last',
        bark: [
          { say: 'Do not weep for me. Weep for the town that lights the fire.' }
        ] },
      // The multitude Bunyan puts behind the stake, with their backs to the road:
      // the fair comes out to watch one of the two men it was told not to touch.
      { id: 'watcher_1', sprite: 'street_man', x: 97 * PG.TILE + 10, y: 11 * PG.TILE + 12,
        block: false, radius: 0, dir: 'up', held: 'scourge', if: ['faithfulCondemned'],
        bark: [{ say: 'He would not buy. Let him burn.' }] },
      { id: 'watcher_2', sprite: 'street_woman', x: 99 * PG.TILE + 6, y: 11 * PG.TILE + 14,
        block: false, radius: 0, dir: 'up', held: 'cudgel', if: ['faithfulCondemned'],
        bark: [{ say: 'He said the truth. Well. Now he has it.' }] },
      { id: 'watcher_3', sprite: 'street_man', x: 102 * PG.TILE + 12, y: 11 * PG.TILE + 10,
        block: false, radius: 0, dir: 'up', held: 'knife', if: ['faithfulCondemned'],
        bark: [{ say: 'Buffet him again. He has the devil in his mouth.' }] },
      { id: 'watcher_4', sprite: 'street_woman', x: 104 * PG.TILE + 6, y: 11 * PG.TILE + 14,
        block: false, radius: 0, dir: 'up', held: 'sword', if: ['faithfulCondemned'],
        bark: [{ say: 'He could have bought. He could have bought anything.' }] },
      // Hopeful rises out of Faithful's ashes at the east end of the fair, and
      // from that hour he walks the road with Christian. He is cast twice and the
      // flag chooses: a man already joined stands at the dreamer's own start on a
      // later visit and keeps the road behind him; a man not yet joined waits out
      // of sight down the street until the after scene calls him out, because a
      // figure standing in the open through the burning would have joined before
      // the fire had taught him anything.
      { id: 'hopeful', sprite: 'hopeful', x: 16 * PG.TILE + 8 - 30, y: 10 * PG.TILE + 14,
        if: ['hopefulJoined'],
        follow: { gap: 30 }, speed: 62, block: false,
        bark: [
          { say: 'The road goes on past the last booth. It always did.' }
        ] },
      { id: 'hopeful', sprite: 'hopeful', x: 107 * PG.TILE + 8, y: 10 * PG.TILE + 14,
        hidden: true, speed: 62, block: false,
        not: ['hopefulJoined'] },

      // The keepers. Each has a stall, a ware and a price; the first one asks the
      // question the whole fair is built on.
      { id: 'keeper_1', sprite: 'street_woman', x: 10 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        scene: 'act3.vanity.buy',
        bark: [
          { say: 'The truth, is it? And who pays you for it?', if: ['fairAnswer'] },
          { say: 'What will ye buy? What will ye buy?' }
        ] },
      { id: 'keeper_2', sprite: 'street_man', x: 24 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        scene: 'act3.booth.lands',
        bark: [
          { say: 'Deeds, maps, and seals of countries you have never heard of.', if: ['fairAnswer'] },
          { say: 'Houses and lands, lawfully come by.' }
        ] },
      { id: 'keeper_3', sprite: 'street_woman', x: 35 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        scene: 'act3.booth.pleasures',
        bark: [
          { say: 'No charge for looking, dreamer. No charge at all.', if: ['fairAnswer'] },
          { say: 'Games and plays, and a fool to laugh at.' }
        ] },
      { id: 'keeper_4', sprite: 'street_man', x: 48 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        scene: 'act3.booth.gold',
        bark: [
          { say: 'Weighed in the balance. Sold by the ounce.', if: ['fairAnswer'] },
          { say: 'Silver and gold, pearls and precious stones.' }
        ] },
      { id: 'keeper_5', sprite: 'street_man', x: 62 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        scene: 'act3.booth.titles',
        bark: [
          { say: 'A place at the great one\u2019s table, and you would not take it.', if: ['fairAnswer'] },
          { say: 'Titles! Honours and preferments!' }
        ] },
      { id: 'keeper_6', sprite: 'street_woman', x: 72 * PG.TILE + 8, y: 7 * PG.TILE + 12,
        scene: 'act3.booth.souls',
        bark: [
          { say: 'He will find out what it costs. They all do.', if: ['fairAnswer'] },
          { say: 'Bodies and souls. Everything a man has.' }
        ] },

      // The showground Bunyan lists in the same breath as the wares: a juggling
      // cheat working under his balls, a fool in motley with his bells going, and
      // an ape kept on a chain in a coat -- the three things the town can put on a
      // mat. They stand out in the open of the square, between the counters and
      // the crowd, because that is where a fair's pennies are made.
      { id: 'juggler', sprite: 'juggler', x: 33 * PG.TILE + 8, y: 11 * PG.TILE + 12,
        scene: 'act3.vanity.sights',
        bark: [
          { say: 'Three in the air and one in the hand. Watch close, friend.' },
          { say: 'A penny to see it again. A penny is nothing in this town.' }
        ] },
      { id: 'fool', sprite: 'fool', x: 45 * PG.TILE + 8, y: 12 * PG.TILE + 10, speed: 66,
        wander: { x0: 41 * PG.TILE, x1: 50 * PG.TILE, y0: 10 * PG.TILE, y1: 12 * PG.TILE + 8 },
        bark: [
          { say: 'Bells and motley! Bells and motley! Who will laugh first?' },
          { say: 'I sell nothing and I am the richest man in the fair.' }
        ] },
      { id: 'ape', sprite: 'ape', x: 66 * PG.TILE + 8, y: 11 * PG.TILE + 12,
        scene: 'look.ape' },

      { id: 'stall_1', sprite: 'stall', cellW: 48, x: 11 * PG.TILE + 24, y: 9 * PG.TILE - 4,
        radius: 40 },
      { id: 'stall_2', sprite: 'stall', cellW: 48, x: 25 * PG.TILE + 24, y: 9 * PG.TILE - 4,
        radius: 40 },
      { id: 'stall_3', sprite: 'stall', cellW: 48, x: 36 * PG.TILE + 24, y: 9 * PG.TILE - 4,
        radius: 40 },
      { id: 'stall_4', sprite: 'stall', cellW: 48, x: 49 * PG.TILE + 24, y: 9 * PG.TILE - 4,
        radius: 40 },
      { id: 'stall_5', sprite: 'stall', cellW: 48, x: 63 * PG.TILE + 24, y: 9 * PG.TILE - 4,
        radius: 40 },
      { id: 'stall_6', sprite: 'stall', cellW: 48, x: 73 * PG.TILE + 24, y: 9 * PG.TILE - 4,
        radius: 40 },

      // The cage and the stocks are the fair's own furniture, and they stay after
      // the prisoners have been taken out of them. Both stand in front of the body
      // that is put in them -- the bars over a man, the plank over his ankles --
      // but only as far as their own footprint: a man walking past on the road
      // still covers them.
      { id: 'cage', sprite: 'cage', cellW: 48, x: 56 * PG.TILE + 8, y: 9 * PG.TILE + 6,
        block: false, radius: 0, front: 8, scene: 'look.cage' },
      // Cut to 64 wide because both men are put in it at once: the plank is laid
      // across two pairs of ankles, and the two holes are the two of them. The two
      // frames are the lid up and the lid down, and the frame is a state rather
      // than an animation -- a man reloaded into the middle of his sentence finds
      // it already shut on him, and it stays shut, because nobody in the fair is
      // coming to open it.
      { id: 'stocks', sprite: 'stocks', cellW: 64, x: 60 * PG.TILE + 8, y: 9 * PG.TILE + 14,
        block: false, radius: 0, front: 6, not: ['inStocks'], scene: 'act3.vanity.stocks' },
      { id: 'stocks', sprite: 'stocks', cellW: 64, x: 60 * PG.TILE + 8, y: 9 * PG.TILE + 14,
        block: false, radius: 0, front: 6, frame: 1, if: ['inStocks'],
        scene: 'act3.vanity.stocks' },

      // The fair at work: a crier working the road with the one question the town
      // knows how to ask, two buyers, a boy and his hoop, and a dog that belongs
      // to nobody in particular.
      { id: 'crier', sprite: 'street_man', x: 40 * PG.TILE, y: 10 * PG.TILE + 10,
        patrol: { x0: 30 * PG.TILE, x1: 70 * PG.TILE, y: 10 * PG.TILE + 10, dir: 1 },
        bark: [
          { say: 'What will ye buy? What will ye buy?' },
          { say: 'The truth, he says! Who ever paid a farthing for the truth?' }
        ] },
      { id: 'buyer_a', sprite: 'street_woman', x: 26 * PG.TILE, y: 12 * PG.TILE + 10,
        wander: { x0: 23 * PG.TILE, x1: 31 * PG.TILE, y0: 11 * PG.TILE, y1: 13 * PG.TILE + 10 },
        bark: [
          { say: 'I want the blue, not the green. The blue.' },
          { say: 'They say the tall one is a preacher. He looks hungry.' }
        ] },
      { id: 'buyer_b', sprite: 'street_man', x: 66 * PG.TILE, y: 12 * PG.TILE + 10,
        wander: { x0: 60 * PG.TILE, x1: 72 * PG.TILE, y0: 11 * PG.TILE, y1: 13 * PG.TILE + 10 },
        bark: [
          { say: 'A title, and cheap. A title, and cheap.' },
          { say: 'Mind your purse in this row. Mind your purse.' }
        ] },
      { id: 'boy', sprite: 'child', x: 18 * PG.TILE, y: 10 * PG.TILE + 12, speed: 74,
        route: [
          { x: 28 * PG.TILE, y: 10 * PG.TILE + 12, wait: 0.8 },
          { x: 18 * PG.TILE, y: 10 * PG.TILE + 12, wait: 0.8 }
        ] },
      { id: 'hoop', sprite: 'hoop', cellW: 16, x: 20 * PG.TILE, y: 10 * PG.TILE + 12,
        speed: 74, block: false, radius: 0,
        route: [
          { x: 27 * PG.TILE, y: 10 * PG.TILE + 12, wait: 0.8 },
          { x: 19 * PG.TILE, y: 10 * PG.TILE + 12, wait: 0.8 }
        ] },
      { id: 'dog', sprite: 'dog', cellW: 24, x: 44 * PG.TILE, y: 12 * PG.TILE + 12, speed: 70,
        wander: { x0: 38 * PG.TILE, x1: 56 * PG.TILE, y0: 10 * PG.TILE, y1: 13 * PG.TILE + 12 } }
    ]
  });
})(window.PG);
