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

  // The mountain is not a sentence either. He stands at its foot with the crag
  // over him and the cliff on the screen, and the words come out of the rock.
  PG.content.scene('act1.wiseman.mountain', {
    mode: 'inline',
    entry: 'mountain',
    beats: {
      mountain: [
        { journal: 'a1.mountain' },
        { text: 'But the hill by the village was steep, and as he drew near it seemed to lean; and the mountain that stands by Legality\u2019s house looked as if it would fall upon his head.', who: 'narrator' },
        { sfx: 'bad' },
        { text: 'And there came words and fire out of the mountain, and the hair of his flesh stood up.', who: 'narrator' },
        { text: 'Cursed is every one that continueth not in all things which are written in the book of the law to do them. [Gal. 3:10]', who: 'narrator' },
        { text: 'Christian looked for nothing but death, and began to cry out lamentably; cursing the time in which he met with Mr. Worldly Wiseman, and calling himself a thousand fools.', who: 'narrator' },
        { goto: 'cry' }
      ],
      cry: [
        { choice: {
          prompt: 'The mountain is still there. You are still alive.',
          options: [
            { intent: 'answer', say: 'I was a fool. Turn around. Go back to the road.', goto: 'go' },
            { intent: 'ask', say: 'Is there yet hope for a man who turned aside?', goto: 'hope' },
            { intent: 'yield', say: 'Sit down in the road and weep.', goto: 'weep' }
          ]
        } }
      ],
      hope: [
        { text: 'He asked it of no one, and the mountain did not answer, and the silence was the worst thing that had happened to him all day.', who: 'narrator' },
        { end: true }
      ],
      weep: [
        { text: 'He wept until his eyes were sore, and then, because the road was still there and his feet still worked, he got up.', who: 'narrator' },
        { set: 'weptAtHill' },
        { end: true }
      ],
      go: [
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
    // a split boulder where the path narrows keep the eye moving.
    patches: [
      { x: 34, y: 13, rows: ['l'] },
      { x: 64, y: 13, rows: ['k'] },
      { x: 92, y: 13, rows: ['mn'] },
      { x: 118, y: 5, rows: ['qq'] },
      { x: 150, y: 12, rows: ['l'] }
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
    // The foot of Sinai: the shoulder above the road, under the crag, where the
    // cliff fills the top of the frame and the mountain can be seen leaning.
    mountain: {
      x: 40 * PG.TILE + 8, y: 7 * PG.TILE + 12,
      scene: 'act1.wiseman.mountain',
      back: 'act1.wiseman.back'
    },
    exitTo: 'act1.evangelist',
    triggers: [
      // The turning itself, behind him: a stretch of road that answers once.
      { x: 33 * PG.TILE, w: 3 * PG.TILE, scene: 'act1.wiseman.after', once: 'sawTurning' }
    ]
  });
})(window.PG);
