(function (PG) {
  'use strict';

  PG.content.entry('a1.evangelist',
    'Evangelist found me again: thy sin is very great, yet will the man at the gate receive thee.',
    [805, 900], 1);

  PG.content.scene('act1.evangelist.return', {
    mode: 'inline',
    entry: 'appear',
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
        { end: true }
      ]
    }
  });

  // The charge is a page: Bunyan's three things are an argument, and a box over
  // the road would keep cutting them in half. It opens where the reconciliation
  // left off, and it is where he takes his leave, because the smile and the
  // God-speed come after the charge in the book and not before it.
  PG.content.scene('act1.evangelist.charge', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'Three things, said Evangelist, thou must utterly abhor: his turning thee out of the way; his labouring to make the cross odious to thee; and his setting thy feet in the way that leadeth unto death.', who: 'evangelist' },
        { text: 'Thou camest to Mr. Legality for ease; but no man was ever rid of his burden by him. By the deeds of the law no man living can be rid of his burden.', who: 'evangelist' },
        // The words out of the mountain are said here, where Bunyan says them,
        // and not at the turning: Evangelist calls heaven to witness, and the hill
        // Christian is standing under answers with the verse. The turning is fear
        // and fire; the verse is the rebuke that follows it.
        { text: 'Evangelist called aloud to the heavens for confirmation; and with that there came words and fire out of the mountain under which poor Christian stood, that made the hair of his flesh stand up.', who: 'narrator' },
        { text: 'As many as are of the works of the law are under the curse; for it is written, Cursed is every one that continueth not in all things which are written in the book of the law to do them. [Gal. 3:10]', who: 'narrator' },
        { goto: 'speed' }
      ],
      speed: [
        { text: 'Then did Christian address himself to go back; and Evangelist, after he had kissed him, gave him one smile, and bid him God-speed.', who: 'narrator' },
        { trust: ['christian', 1] },
        { text: 'So he went on with haste, neither spake he to any man by the way; nor, if any asked him, would he vouchsafe them an answer.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act1.evangelist', {
    name: 'The Road Again',
    act: 1,
    kind: 'plain',
    music: 'evangelist',
    tileset: 'field',
    screens: [
      { kind: 'plain', seed: 71 },
      { kind: 'plain', seed: 72 },
      { kind: 'plain', seed: 73 },
      { kind: 'plain', seed: 74 }
    ],
    // The road after Sinai, and it is a bare road: nothing stands on it but a
    // fence and a tree. The cross is at the gate and on the hill, where Bunyan
    // puts it; out here there is nothing to look at but the man coming, and a
    // wayside cross would have been a monument at the one place the book is
    // about being ashamed to be seen.
    patches: [
      { x: 64, y: 13, rows: ['cdcdcdcdcdcdcd'] },
      { x: 88, y: 4, rows: ['h'] },
      { x: 88, y: 5, rows: ['p'] }
    ],
    start: { x: 40, y: 10 * PG.TILE + 12 },
    // He is a figure on the road before he is a voice in the box: Evangelist comes
    // to meet him along the way, and the meeting opens only once the two are
    // abreast. He goes on his way when the charge is said, and the flag keeps him
    // off the road on every later visit.
    // The gate is the walk. "As he went, he saw Evangelist coming to meet him" is a
    // meeting at the end of a stretch of road; a man already crossing the field the
    // instant the zone opens is a man who had been waiting behind the door, and it
    // leaves the mountain no room to be walked away from.
    greeting: {
      id: 'evangelist', sprite: 'evangelist', from: 'road', at: 150, leave: 'east',
      gate: 64,
      scene: 'act1.evangelist.return',
      then: 'act1.evangelist.charge',
      flag: 'metEvangelist',
      gone: 'evangelistGone'
    },
    exitTo: 'act1.gate'
  });
})(window.PG);
