(function (PG) {
  'use strict';

  // The hall of judgement. Bunyan's trial is the longest set piece in the first
  // book, and it is a room, so the game gives it a room: a bench, a bar, a jury
  // box, three windows, and a door that is the way back into the fair.
  //
  //   W ceiling  f plaster  R window  + wainscot  > boards  r rug
  //   N n door   A a table  D d table legs  u stool  e chair
  const HALL = [
    'WWWWWWWWWWWWW',
    'ffRfffRfffRNf',
    '+++++++++++n+',
    '>>>>>>>>>>>>>',
    '>>>>>AaaDd>>>',
    '>>>>>>>>>>>>>',
    '>>u>>>>>>>u>>',
    '>>>>>>>>>>>>>',
    '>>>>>>>>>>>>>'
  ];

  PG.content.scene('act3.court.enter', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'faithfulCondemned', then: 'after' } },
        { if: { not: 'caged', then: 'early' } },
        { goto: 'arraign' }
      ],
      early: [
        { text: 'The hall is cold and empty. The bench is covered with a cloth, the jury box has not been swept, and the clerk\'s table has nothing on it but a candle that nobody has lit.', who: 'narrator' },
        { text: 'The court is not sitting. The fair is still going on outside.', who: 'narrator' },
        { end: true }
      ],
      after: [
        { text: 'The hall has emptied. The bench is bare, the straw by the bar is where the prisoner stood, and the door at the back is open on the noise of the fair.', who: 'narrator' },
        { end: true }
      ],
      arraign: [
        { text: 'Then a convenient time being appointed, they brought them forth to their trial, in order to their condemnation. When the time was come, they were brought before their enemies and arraigned. The judge\'s name was Lord Hate-good.', who: 'narrator' },
        { text: 'Their indictment was one and the same in substance, though somewhat varying in form, the contents whereof were this:--', who: 'narrator' },
        { text: '"That they were enemies to and disturbers of their trade; that they had made commotions and divisions in the town, and had won a party to their own most dangerous opinions, in contempt of the law of their prince."', who: 'narrator' },
        { goto: 'answer' }
      ],
      answer: [
        { text: 'Then Faithful began to answer, that he had only set himself against that which hath set itself against Him that is higher than the highest. And, said he, as for disturbance, I make none, being myself a man of peace; the parties that were won to us, were won by beholding our truth and innocence, and they are only turned from the worse to the better. And as to the king you talk of, since he is Beelzebub, the enemy of our Lord, I defy him and all his angels.', who: 'narrator' },
        { text: 'Now, FAITHFUL, play the man, speak for thy God:\nFear not the wicked\'s malice; nor their rod:\nSpeak boldly, man, the truth is on thy side:\nDie for it, and to life in triumph ride.', who: 'narrator', stage: true },
        { goto: 'witnesses' }
      ],
      witnesses: [
        { text: 'Then proclamation was made, that they that had aught to say for their lord the king against the prisoner at the bar, should forthwith appear and give in their evidence. So there came in three witnesses, to wit, Envy, Superstition, and Pickthank.', who: 'narrator' },
        { text: 'They were then asked if they knew the prisoner at the bar; and what they had to say for their lord the king against him.', who: 'narrator' },
        { set: 'arraigned' },
        { journal: 'a3.trial' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.court.envy', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { not: 'arraigned', then: 'early' } },
        { if: { flag: 'heardEnvy', then: 'again' } },
        { text: 'Then stood forth Envy, and said to this effect: My Lord, I have known this man a long time, and will attest upon my oath before this honourable bench, that he is--', who: 'narrator' },
        { text: 'Hold! Give him his oath.', who: 'hategood' },
        { text: '(So they sware him.) Then he said--', who: 'narrator' },
        { goto: 'evidence' }
      ],
      evidence: [
        { text: 'My Lord, this man, notwithstanding his plausible name, is one of the vilest men in our country. He neither regardeth prince nor people, law nor custom; but doth all that he can to possess all men with certain of his disloyal notions, which he in the general calls principles of faith and holiness.', who: 'envy' },
        { text: 'And, in particular, I heard him once myself affirm that Christianity and the customs of our town of Vanity were diametrically opposite, and could not be reconciled. By which saying, my Lord, he doth at once not only condemn all our laudable doings, but us in the doing of them.', who: 'envy' },
        { goto: 'more' }
      ],
      more: [
        { text: 'Hast thou any more to say?', who: 'hategood' },
        { text: 'My Lord, I could say much more, only I would not be tedious to the court. Yet, if need be, when the other gentlemen have given in their evidence, rather than anything shall be wanting that will despatch him, I will enlarge my testimony against him.', who: 'envy' },
        { text: 'So he was bid to stand by.', who: 'narrator' },
        { set: 'heardEnvy' },
        { end: true }
      ],
      early: [
        { text: 'The witness has nothing to say until the prisoner is at the bar and the indictment is read.', who: 'narrator' },
        { end: true }
      ],
      again: [
        { text: 'Envy stands by, sworn, and watching the prisoner more closely than the judge does.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.court.superstition', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { not: 'arraigned', then: 'early' } },
        { if: { flag: 'heardSuperstition', then: 'again' } },
        { text: 'Then they called Superstition, and bid him look upon the prisoner. They also asked, what he could say for their lord the king against him. Then they sware him; so he began.', who: 'narrator' },
        { text: 'My Lord, I have no great acquaintance with this man, nor do I desire to have further knowledge of him; however, this I know, that he is a very pestilent fellow, from some discourse that, the other day, I had with him in this town; for then, talking with him, I heard him say, that our religion was naught, and such by which a man could by no means please God.', who: 'superstition' },
        { goto: 'follows' }
      ],
      follows: [
        { text: 'Which sayings of his, my Lord, your Lordship very well knows, what necessarily thence will follow, to wit, that we do still worship in vain, are yet in our sins, and finally shall be damned; and this is that which I have to say.', who: 'superstition' },
        { set: 'heardSuperstition' },
        { end: true }
      ],
      early: [
        { text: 'The witness has nothing to say until the prisoner is at the bar and the indictment is read.', who: 'narrator' },
        { end: true }
      ],
      again: [
        { text: 'Superstition has said his say and stands down, wiping his hands as if the room had made them dirty.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.court.pickthank', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { not: 'arraigned', then: 'early' } },
        { if: { flag: 'heardPickthank', then: 'again' } },
        { goto: 'evidence' }
      ],
      evidence: [
        { text: 'My Lord, and you gentlemen all, This fellow I have known of a long time, and have heard him speak things that ought not to be spoke; for he hath railed on our noble prince Beelzebub, and hath spoken contemptibly of his honourable friends, whose names are the Lord Old Man, the Lord Carnal Delight, the Lord Luxurious, the Lord Desire of Vain Glory, my old Lord Lechery, Sir Having Greedy, with all the rest of our nobility.', who: 'pickthank' },
        { goto: 'more' }
      ],
      more: [
        { text: 'And he hath said, moreover, That if all men were of his mind, if possible, there is not one of these noblemen should have any longer a being in this town. Besides, he hath not been afraid to rail on you, my Lord, who are now appointed to be his judge, calling you an ungodly villain, with many other such like vilifying terms, with which he hath bespattered most of the gentry of our town.', who: 'pickthank' },
        { set: 'heardPickthank' },
        { end: true }
      ],
      early: [
        { text: 'The witness has nothing to say until the prisoner is at the bar and the indictment is read.', who: 'narrator' },
        { end: true }
      ],
      again: [
        { text: 'Pickthank has told his tale and will tell it again to anyone who buys him a drink.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The judge. He will not charge the jury until all three witnesses have been
  // sworn, which is the one piece of procedure in the fair that the player has to
  // honour: the room is walked, not watched.
  PG.content.scene('act3.court.judge', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'faithfulCondemned', then: 'closed' } },
        { if: { not: 'arraigned', then: 'early' } },
        { if: { not: 'heardEnvy', then: 'need' } },
        { if: { not: 'heardSuperstition', then: 'need' } },
        { if: { not: 'heardPickthank', then: 'need' } },
        { goto: 'rebuke' }
      ],
      early: [
        { text: 'The judge is arranging his papers. He does not look up. The court is not sitting yet.', who: 'narrator' },
        { end: true }
      ],
      need: [
        { text: 'My Lord, the king\'s evidence is not all in. Call the witnesses, and let them be sworn.', who: 'hategood' },
        { text: 'Envy, Superstition and Pickthank are standing in the hall. Each will give his evidence if he is asked for it.', who: 'narrator' },
        { end: true }
      ],
      rebuke: [
        { text: 'When this Pickthank had told his tale, the Judge directed his speech to the prisoner at the bar, saying,', who: 'narrator' },
        { text: 'Thou runagate, heretic, and traitor, hast thou heard what these honest gentlemen have witnessed against thee?', who: 'hategood' },
        { text: 'May I speak a few words in my own defence?', who: 'faithful' },
        { text: 'Sirrah! sirrah! thou deservest to live no longer, but to be slain immediately upon the place; yet, that all men may see our gentleness towards thee, let us hear what thou, vile runagate, hast to say.', who: 'hategood' },
        { goto: 'defence' }
      ],
      defence: [
        { text: '1. I say, then, in answer to what Mr. Envy hath spoken, I never said aught but this, That what rule, or laws, or customs, or people, were flat against the Word of God, are diametrically opposite to Christianity. If I have said amiss in this, convince me of my error, and I am ready here before you to make my recantation.', who: 'faithful' },
        { text: '2. As to the second, to wit, Mr. Superstition, and his charge against me, I said only this, That in the worship of God there is required a Divine faith; but there can be no Divine faith without a Divine revelation of the will of God. Therefore, whatever is thrust into the worship of God that is not agreeable to Divine revelation, cannot be done but by a human faith, which faith will not be profitable to eternal life.', who: 'faithful' },
        { text: '3. As to what Mr. Pickthank hath said, I say (avoiding terms, as that I am said to rail, and the like) that the prince of this town, with all the rabblement, his attendants, by this gentleman named, are more fit for a being in hell, than in this town and country: and so, the Lord have mercy upon me!', who: 'faithful' },
        { goto: 'charge' }
      ],
      charge: [
        { text: 'Then the Judge called to the jury (who all this while stood by, to hear and observe):', who: 'narrator' },
        { text: 'Gentlemen of the jury, you see this man about whom so great an uproar hath been made in this town. You have also heard what these worthy gentlemen have witnessed against him. Also you have heard his reply and confession. It lieth now in your breasts to hang him or save his life; but yet I think meet to instruct you into our law.', who: 'hategood' },
        { goto: 'law' }
      ],
      law: [
        { text: 'There was an Act made in the days of Pharaoh the Great, servant to our prince, that lest those of a contrary religion should multiply and grow too strong for him, their males should be thrown into the river. [Exo. 1:22]', who: 'hategood' },
        { text: 'There was also an Act made in the days of Nebuchadnezzar the Great, another of his servants, that whosoever would not fall down and worship his golden image, should be thrown into a fiery furnace. [Dan. 3:6]', who: 'hategood' },
        { text: 'There was also an Act made in the days of Darius, that whoso, for some time, called upon any god but him, should be cast into the lions\' den. [Dan. 6]', who: 'hategood' },
        { text: 'Now the substance of these laws this rebel has broken, not only in thought, (which is not to be borne), but also in word and deed; which must therefore needs be intolerable.', who: 'hategood' },
        { goto: 'law2' }
      ],
      law2: [
        { text: 'For that of Pharaoh, his law was made upon a supposition, to prevent mischief, no crime being yet apparent; but here is a crime apparent. For the second and third, you see he disputeth against our religion; and for the treason he hath confessed, he deserveth to die the death.', who: 'hategood' },
        { goto: 'jury' }
      ],
      jury: [
        { text: 'Then went the jury out, whose names were, Mr. Blind-man, Mr. No-good, Mr. Malice, Mr. Love-lust, Mr. Live-loose, Mr. Heady, Mr. High-mind, Mr. Enmity, Mr. Liar, Mr. Cruelty, Mr. Hate-light, and Mr. Implacable; who every one gave in his private verdict against him among themselves, and afterwards unanimously concluded to bring him in guilty before the Judge.', who: 'narrator' },
        { text: 'And first, among themselves, Mr. Blind-man, the foreman, said, I see clearly that this man is a heretic.', who: 'narrator' },
        { text: 'Then said Mr. No-good, Away with such a fellow from the earth.', who: 'narrator' },
        { text: 'Ay, said Mr. Malice, for I hate the very looks of him.', who: 'narrator' },
        { text: 'Then said Mr. Love-lust, I could never endure him.', who: 'narrator' },
        { text: 'Nor I, said Mr. Live-loose, for he would always be condemning my way.', who: 'narrator' },
        { text: 'Hang him, hang him, said Mr. Heady.', who: 'narrator' },
        { text: 'A sorry scrub, said Mr. High-mind.', who: 'narrator' },
        { text: 'My heart riseth against him, said Mr. Enmity.', who: 'narrator' },
        { text: 'He is a rogue, said Mr. Liar.', who: 'narrator' },
        { text: 'Hanging is too good for him, said Mr. Cruelty.', who: 'narrator' },
        { text: 'Let us despatch him out of the way, said Mr. Hate-light.', who: 'narrator' },
        { text: 'Then said Mr. Implacable, Might I have all the world given me, I could not be reconciled to him; therefore, let us forthwith bring him in guilty of death.', who: 'narrator' },
        { goto: 'sentence' }
      ],
      sentence: [
        { music: 'court', part: 2 },
        { text: 'And so they did; therefore he was presently condemned to be had from the place where he was, to the place from whence he came, and there to be put to the most cruel death that could be invented.', who: 'narrator' },
        { choice: {
          prompt: 'The clerk is writing out the sentence. The hall is waiting to see whether anyone will speak.',
          options: [
            { intent: 'answer', say: 'This man has spoken nothing but the truth, and you know it.', goto: 'speak' },
            { intent: 'yield', say: 'Keep silence, as he keeps it.', goto: 'silent' }
          ]
        } }
      ],
      speak: [
        { text: 'The clerk stops writing. The judge looks up for the first time. Nobody in the hall says a word in answer, and after a moment the pen goes on.', who: 'narrator' },
        { set: 'spokeForFaithful' },
        { goto: 'taken' }
      ],
      silent: [
        { text: 'You do not speak. He does not ask you to. The two of you stand in the same silence, and it is not the silence of men who have nothing to say.', who: 'narrator' },
        { set: 'keptSilenceAtTrial' },
        { goto: 'taken' }
      ],
      taken: [
        { text: 'They therefore brought him out, to do with him according to their law.', who: 'narrator' },
        { set: 'faithfulCondemned' },
        { journal: 'a3.trial' },
        // The hall empties and he is walked out through the door at the back, and
        // the sentence is carried out in the street where the fair can watch it:
        // the next thing that speaks is the crowd, not the bench.
        { text: 'The bench rose, and the jury with it, and the door at the back was opened on the noise of the fair. What the court had said was done, it said in the street.', who: 'narrator' },
        { lead: {
          legs: [{ x: 11 * PG.TILE + 8, y: 3 * PG.TILE + 14 }],
          enter: {
            zone: 'act3.vanity',
            spawn: { x: 79 * PG.TILE + 8, y: 7 * PG.TILE + 12 },
            scene: 'act3.vanity.burning'
          }
        } }
      ],
      closed: [
        { text: 'The court is adjourned. The judge has gone out by the back, and the jury with him, and the sentence is already being carried out in the street.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.court.faithful', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'faithfulCondemned', then: 'gone' } },
        { if: { not: 'arraigned', then: 'wait' } },
        { text: 'At the bar, with his hands bound, Faithful is looking at the windows and not at the bench.', who: 'narrator' },
        { text: 'Do not be afraid for me. A man can only die once, and I have been dying to this town since I came into it.', who: 'faithful' },
        { end: true }
      ],
      wait: [
        { text: 'The prisoner is not at the bar yet. The court has still to be called.', who: 'narrator' },
        { end: true }
      ],
      gone: [
        { text: 'The bar is empty. There is a mark on the boards where a man stood a long time without moving.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.faithful.talk', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'This fair is kept all the year long. There is no closing time, and no man leaves it poorer than he came in.', who: 'faithful' },
        { text: 'They will ask us what we buy. Answer them plainly, and do not answer them twice.', who: 'faithful' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act3.faithful.last', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Do not weep for me. Weep for the town that lights the fire, and for the men who will go home to their suppers and say that justice was done.', who: 'faithful' },
        { end: true }
      ]
    }
  });

  // The door in the middle of the trial. Bunyan's court does not adjourn for the
  // prisoner's convenience; a man who tries the door is turned round and put back
  // at the bar, and the room goes on with what it was doing.
  PG.content.scene('act3.court.risen', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'faithfulCondemned', then: 'late' } },
        { text: 'The clerk stops writing. The bailiff has already put himself between you and the door, and he does not lay a hand on you: he simply does not move.', who: 'narrator' },
        { text: 'The court has not risen. The king\'s evidence is not all in, and the prisoner is not condemned. Sit down.', who: 'hategood' },
        { text: 'The hall is waiting for you to go back to your place, and the bench is waiting for the next witness.', who: 'narrator' },
        { lead: { legs: [{ x: 6 * PG.TILE + 8, y: 7 * PG.TILE + 14 }] } },
        { end: true }
      ],
      late: [
        { text: 'The hall is empty. Whatever was said here has been said, and the sentence is being carried out in the street.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act3.court', {
    name: 'The Hall of Judgement',
    act: 3,
    kind: 'interior',
    music: 'court',
    tileset: 'interior',
    zoom: 2,
    exitAt: { x: 11 * PG.TILE, y: 1 * PG.TILE },
    exitTo: 'act3.vanity',
    exitSpawn: { x: 79 * PG.TILE + 8, y: 7 * PG.TILE + 12 },
    legend: {
      'W': { t: [3, 0], solid: true },
      'f': { v: [[0, 0], [1, 0]], kind: 0, solid: true },
      'R': { t: [2, 0], solid: true },
      '+': { t: [0, 2], solid: true },
      '>': { t: [2, 2], kind: 0 },
      'r': { t: [3, 2], kind: 0 },
      'N': { t: [0, 3], solid: true },
      'n': { t: [1, 3], solid: true },
      'A': { t: [3, 4], solid: true },
      'a': { t: [4, 4], solid: true },
      'D': { t: [5, 4], solid: true },
      'd': { t: [6, 4], solid: true },
      'u': { t: [7, 4], solid: true },
      'e': { t: [6, 5], solid: true }
    },
    rows: HALL,
    start: { x: 6 * PG.TILE + 8, y: 7 * PG.TILE + 14 },
    entry: 'act3.court.enter',
    // The trial is the one room in the book whose order is procedure, so the room
    // shows one mark at a time: the next witness to swear, and when all three have
    // been heard, the bench. Before the indictment nothing is marked, because the
    // court is not sitting.
    guide: [
      { id: 'envy', if: ['arraigned'], not: ['heardEnvy'] },
      { id: 'superstition', if: ['arraigned'], not: ['heardSuperstition'] },
      { id: 'pickthank', if: ['arraigned'], not: ['heardPickthank'] },
      { id: 'hategood', if: ['arraigned'], not: ['faithfulCondemned'] }
    ],
    // The door is not a way out of a court that is still sitting. A man who left
    // it walked the fair with the verdict unspoken: no fire could be lit for him,
    // the officer would not let him out of the town, and the only way on was a
    // door nobody had pointed at.
    exitShut: {
      if: ['arraigned'],
      not: ['faithfulCondemned'],
      scene: 'act3.court.risen'
    },
    cast: [
      { id: 'hategood', sprite: 'hategood', x: 7 * PG.TILE + 8, y: 3 * PG.TILE + 14,
        scene: 'act3.court.judge',
        bark: [
          { say: 'The court is sitting. Speak when you are spoken to.', if: ['arraigned'] },
          { say: 'The court is not sitting. Come back when the fair has done with you.' }
        ] },
      { id: 'faithful_bar', sprite: 'faithful', x: 3 * PG.TILE + 8, y: 6 * PG.TILE + 14,
        not: ['faithfulCondemned'],
        scene: 'act3.court.faithful' },
      { id: 'envy', sprite: 'street_man', x: 2 * PG.TILE + 8, y: 5 * PG.TILE + 14,
        scene: 'act3.court.envy',
        bark: [
          { say: 'One of the vilest men in our country. I will swear to it.', if: ['arraigned'] },
          { say: 'I know him. I have known him a long time.' }
        ] },
      { id: 'superstition', sprite: 'street_man', x: 2 * PG.TILE + 8, y: 7 * PG.TILE + 14,
        scene: 'act3.court.superstition',
        bark: [
          { say: 'A pestilent fellow. Our religion was naught, he said.', if: ['arraigned'] },
          { say: 'I have no great acquaintance with him. None at all.' }
        ] },
      { id: 'pickthank', sprite: 'street_man', x: 10 * PG.TILE + 8, y: 5 * PG.TILE + 14,
        scene: 'act3.court.pickthank',
        bark: [
          { say: 'He called my lord an ungodly villain. I heard him.', if: ['arraigned'] },
          { say: 'I am only telling what I know, my lord.' }
        ] },
      { id: 'clerk', sprite: 'street_man', x: 11 * PG.TILE + 8, y: 3 * PG.TILE + 14,
        bark: [
          { say: 'Silence in the court. Silence in the court.' }
        ] }
    ]
  });
})(window.PG);
