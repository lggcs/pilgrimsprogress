(function (PG) {
  'use strict';

  PG.content.entry('a1.plough',
    'I have laid my hand to the plough. Obstinate went back; Pliable came on.',
    [475, 509], 1);
  PG.content.entry('a1.inheritance',
    'I seek an inheritance incorruptible, undefiled, and that fadeth not away.',
    [465, 474], 1);

  PG.content.scene('act1.pursuit.meet', {
    mode: 'stage',
    entry: 'hail',
    beats: {
      hail: [
        { text: 'The two men overtook him in the middle of the plain, and stood in the road, and would not be walked around.', who: 'narrator' },
        { text: 'Neighbours, wherefore are ye come?', who: 'christian' },
        { text: 'To persuade you to go back with us.', who: 'obstinate' },
        { goto: 'plead' }
      ],
      plead: [
        { text: 'That can by no means be. You dwell in the City of Destruction, the place also where I was born. And dying there, sooner or later, you will sink lower than the grave, into a place that burns with fire and brimstone.', who: 'christian' },
        { choice: {
          prompt: 'Obstinate has planted his feet.',
          options: [
            { intent: 'ask', say: 'What are the things you seek, since you leave all the world to find them?', goto: 'seek' },
            { intent: 'answer', say: 'Come with me. There is enough and to spare.', goto: 'come' },
            { intent: 'listen', say: 'Say nothing. Let him say it first.', goto: 'silent' },
            { intent: 'refuse', say: 'I will not turn back. Not for you.', goto: 'no' }
          ]
        } }
      ],
      seek: [
        { text: 'I seek an inheritance incorruptible, undefiled, and that fadeth not away; laid up in heaven, and safe there, to be bestowed on them that diligently seek it. Read it so, if you will, in my book.', who: 'christian' },
        { journal: 'a1.inheritance' },
        { goto: 'book' }
      ],
      come: [
        { text: 'If you will go along with me, and hold it, you shall fare as I myself; for there, where I go, is enough and to spare.', who: 'christian' },
        { text: 'Obstinate looked at the plain, and then at the city behind him, and his jaw worked.', who: 'narrator' },
        { goto: 'book' }
      ],
      silent: [
        { text: 'The silence went on long enough to be rude, and then longer, until it was Obstinate who had to fill it.', who: 'narrator' },
        { text: 'What! said Obstinate. And leave our friends and our comforts behind us?', who: 'obstinate' },
        { goto: 'comforts' }
      ],
      no: [
        { text: 'No, not I, because I have laid my hand to the plough. [Luke 9:62]', who: 'christian' },
        { goto: 'book' }
      ],
      book: [
        { text: 'What are the things you seek, since you leave all the world to find them?', who: 'obstinate' },
        { text: 'Tush! Away with your book; will you go back with us or no?', who: 'obstinate' },
        { text: 'No, not I, because I have laid my hand to the plough. [Luke 9:62]', who: 'christian' },
        { journal: 'a1.plough' },
        { goto: 'pliable' }
      ],
      comforts: [
        { text: 'Yes, said Christian; because all that you shall forsake is not worthy to be compared with a little of that which I am seeking to enjoy. [2 Cor. 4:18]', who: 'christian' },
        { goto: 'book' }
      ],
      pliable: [
        { text: 'Come, then, neighbour Pliable, let us turn again, and go home without him; there is a company of these crazy-headed coxcombs, that, when they take a fancy by the end, are wiser in their own eyes than seven men that can render a reason.', who: 'obstinate' },
        { text: 'Don\u2019t revile. If what the good Christian says is true, the things he looks after are better than ours: my heart inclines to go with my neighbour.', who: 'pliable' },
        { text: 'What! More fools still! Be ruled by me, and go back; who knows whither such a brain-sick fellow will lead you?', who: 'obstinate' },
        { goto: 'turn' }
      ],
      turn: [
        { choice: {
          prompt: 'Pliable is wavering.',
          options: [
            { intent: 'answer', say: 'There are such things to be had as I spoke of, and many more glorious besides.', goto: 'offer' },
            { intent: 'ask', say: 'Do you know the way to this desired place?', goto: 'way' },
            { intent: 'yield', say: 'Let him decide. Say nothing more.', goto: 'letgo' }
          ]
        } }
      ],
      offer: [
        { text: 'If you believe not me, read here in this book; and for the truth of what is expressed therein, behold, all is confirmed by the blood of Him that made it. [Heb. 9:17-22; 13:20]', who: 'christian' },
        { trust: ['pliable', 1] },
        { journal: 'a1.book' },
        { goto: 'pliableStays' }
      ],
      way: [
        { text: 'I am directed by a man, whose name is Evangelist, to speed me to a little gate that is before us, where we shall receive instructions about the way.', who: 'christian' },
        { trust: ['pliable', 1] },
        { goto: 'pliableStays' }
      ],
      letgo: [
        { text: 'Pliable looked at the road, and at his own house, and said nothing at all; which was answer enough for one of them.', who: 'narrator' },
        { trust: ['pliable', -1] },
        { goto: 'pliableStays' }
      ],
      pliableStays: [
        // The street comes out here in a neighbour's mouth: whatever the dreamer
        // answered at a doorstep, Obstinate throws back at him before he goes. The
        // tap scene he used to keep in the road said the same thing afterwards, to
        // a man who had already been told he turned back.
        { if: { flag: 'mocked.draper', then: 'quotedDraper' } },
        { if: { flag: 'mocked.carter', then: 'quotedCarter' } },
        { if: { flag: 'mocked.woman', then: 'quotedWoman' } },
        { goto: 'parting' }
      ],
      quotedDraper: [
        { text: '\u2018Who will pay for the bread, neighbour?\u2019 the draper asked you, and half the street heard him. Well? Who paid for it?', who: 'obstinate' },
        { goto: 'parting' }
      ],
      quotedCarter: [
        { text: '\u2018The road is no place for a book,\u2019 the carter said. He has driven it all his life and it has never once driven him.', who: 'obstinate' },
        { goto: 'parting' }
      ],
      quotedWoman: [
        { text: '\u2018And who will wash your shirt?\u2019 the woman at the door asked. She will be telling that one for a year.', who: 'obstinate' },
        { goto: 'parting' }
      ],
      parting: [
        { text: 'Well, neighbour Obstinate, I begin to come to a point; I intend to go along with this good man, and to cast in my lot with him.', who: 'pliable' },
        { text: 'And I will go back to my place. I will be no companion of such misled, fantastical fellows.', who: 'obstinate' },
        { text: 'You will be back inside a week. They always come back inside a week.', who: 'obstinate' },
        { text: 'Then I will be the first who was not.', who: 'christian' },
        { set: 'pliableFollows' },
        { text: 'Obstinate turned back, and the plain was quiet, and the two of them went on together.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act1.pursuit', {
    name: 'The Plain',
    act: 1,
    kind: 'plain',
    music: 'pursuit',
    tileset: 'field',
    screens: [
      { kind: 'plain', seed: 31 },
      { kind: 'plain', seed: 32 },
      { kind: 'plain', seed: 33 },
      { kind: 'plain', seed: 34 },
      { kind: 'plain', seed: 35 },
      { kind: 'plain', seed: 36 }
    ],
    // He starts a few tiles out on the plain with the road behind him, because the
    // two men who overtake him have to have somewhere to come from.
    start: { x: 9 * PG.TILE + 8, y: 10 * PG.TILE + 12 },
    // "The two men overtook him in the middle of the plain, and stood in the road,
    // and would not be walked around." That is a walk to watch: they come up the
    // road behind him, pass him, and plant themselves in his way, and only then
    // does anybody speak.
    greeting: {
      actors: [
        { id: 'obstinate', sprite: 'obstinate', from: 'road', at: -120, to: 30,
          leave: 'west', gone: 'obstinateGone' },
        { id: 'pliable', sprite: 'pliable', from: 'road', at: -90, to: 54,
          leave: 'stay', follow: { gap: 26 }, speed: 62 }
      ],
      scene: 'act1.pursuit.meet',
      flag: 'metObstinate',
      gone: 'obstinateGone'
    },
    exitTo: 'act1.talk',
    // The open plain: a milestone at the fork, a fallen trunk to sit on, two
    // wayside trees, a hurdle fence and a stretch of dry wall. Nothing here
    // blocks the road, so the two men can come up on him at a run.
    patches: [
      { x: 22, y: 13, rows: ['e'] },
      { x: 52, y: 13, rows: ['j'] },
      { x: 70, y: 4, rows: ['h'] },
      { x: 70, y: 5, rows: ['p'] },
      { x: 96, y: 14, rows: ['cdcdcdcdcdcdcdcd'] },
      { x: 120, y: 13, rows: ['bbbbbbbbbbbb'] },
      { x: 140, y: 4, rows: ['h'] },
      { x: 140, y: 5, rows: ['p'] }
    ],
    // The first visit walks him in with the other one. This puts him back when the
    // level is loaded again with the meeting already over, and he keeps the road
    // behind Christian, a step and a half back, on the ground Christian trod.
    cast: [
      {
        id: 'pliable', sprite: 'pliable', x: (9 * PG.TILE) - 40, y: 10 * PG.TILE + 10,
        if: ['metObstinate'],
        follow: { gap: 26 }, speed: 62, block: false,
        scene: 'act1.pursuit.meet'
      }
    ]
  });
})(window.PG);
