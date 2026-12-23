(function (PG) {
  'use strict';

  PG.content.entry('a1.evangelist',
    'Evangelist found me again: thy sin is very great, yet will the man at the gate receive thee.',
    [805, 900], 1);

  PG.content.scene('act1.evangelist.return', {
    mode: 'inline',
    entry: 'appear',
    onEnter: [{ music: 'burden' }],
    beats: {
      appear: [
        { text: 'And as he went, he saw Evangelist coming to meet him, and he began to be ashamed.', who: 'narrator' },
        { text: 'Art not thou the man that I found crying outside the walls of the City of Destruction?', who: 'evangelist' },
        { text: 'Yes, dear sir, I am the man.', who: 'christian' },
        { text: 'Did I not direct thee the way to the little wicket-gate?', who: 'evangelist' },
        { goto: 'confess' }
      ],
      confess: [
        { text: 'Then Christian fell at his feet, and said: I did turn aside into the way of Morality, but the mountain by it would have fallen on my head, and there I was forced to stop.', who: 'narrator' },
        { choice: {
          prompt: 'He has not turned away. He is waiting for you to speak.',
          options: [
            { intent: 'answer', say: 'I have sinned. I turned aside from the way you set me in.', goto: 'honest' },
            { intent: 'ask', say: 'Is there hope? May I go back to the gate, and not be sent away ashamed?', goto: 'hope' },
            { intent: 'listen', say: 'Say nothing. Let him look at you.', goto: 'silent' }
          ]
        } }
      ],
      honest: [
        { text: 'It is well that thou art not making excuses, said Evangelist; for a man who will not own his turning aside will turn aside again.', who: 'evangelist' },
        { goto: 'verdict' }
      ],
      hope: [
        { text: 'May my sin be forgiven?', who: 'christian' },
        { text: 'Thou hast asked the right question, which is more than many do.', who: 'evangelist' },
        { goto: 'verdict' }
      ],
      silent: [
        { text: 'Evangelist let the silence stand, and Christian found that it was not a punishment, and that was worse than a punishment.', who: 'narrator' },
        { goto: 'verdict' }
      ],
      verdict: [
        { text: 'Thy sin is very great, for by it thou hast committed two evils: thou hast forsaken the way that is good, to tread in forbidden paths.', who: 'evangelist' },
        { text: 'Yet will the man at the gate receive thee, for he has goodwill for men; only take heed that thou turn not aside again, lest thou perish from the way.', who: 'evangelist' },
        { journal: 'a1.evangelist' },
        { set: 'reconciled' },
        { goto: 'kiss' }
      ],
      kiss: [
        { text: 'Then did Christian address himself to go back; and Evangelist, after he had kissed him, gave him one smile, and bid him God-speed.', who: 'narrator' },
        { trust: ['christian', 1] },
        { text: 'So he went on with haste, neither spake he to any man by the way; nor, if any asked him, would he vouchsafe them an answer.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.evangelist.charge', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Three things, said Evangelist, thou must utterly abhor: his turning thee out of the way; his labouring to make the cross odious to thee; and his setting thy feet in the way that leadeth unto death.', who: 'evangelist' },
        { text: 'Thou camest to Mr. Legality for ease; but no man was ever rid of his burden by him. By the deeds of the law no man living can be rid of his burden.', who: 'evangelist' },
        { text: 'Evangelist called aloud to the heavens for confirmation; and with that there came words and fire out of the mountain under which poor Christian stood.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act1.evangelist', {
    name: 'The Road Again',
    act: 1,
    kind: 'plain',
    tileset: 'field',
    screens: [
      { kind: 'plain', seed: 71 },
      { kind: 'plain', seed: 72 },
      { kind: 'plain', seed: 73 },
      { kind: 'plain', seed: 74 }
    ],
    // The road after Sinai. The wayside cross the road is remembered by stands on
    // its own stone footing at the top of the rise; a fence and a tree keep the
    // plain from reading as empty.
    patches: [
      { x: 28, y: 6, rows: ['O'] },
      { x: 28, y: 7, rows: ['P'] },
      { x: 28, y: 8, rows: ['Q'] },
      { x: 64, y: 13, rows: ['cdcdcdcdcdcdcd'] },
      { x: 88, y: 4, rows: ['h'] },
      { x: 88, y: 5, rows: ['p'] }
    ],
    start: { x: 40, y: 10 * PG.TILE + 12 },
    entry: 'act1.evangelist.return',
    exitTo: 'act1.gate',
    cast: [
      { id: 'evangelist', sprite: 'evangelist', x: 250, y: 10 * PG.TILE + 4, scene: 'act1.evangelist.charge' }
    ]
  });
})(window.PG);
