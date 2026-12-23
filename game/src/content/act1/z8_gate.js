(function (PG) {
  'use strict';

  PG.content.entry('a1.gate',
    'Over the gate was written: Knock, and it shall be opened unto you. Good-will opened it.',
    [935, 1010], 1);
  PG.content.entry('a1.goodwill',
    'Good-will said: An open door is set before thee, and no man can shut it.',
    [1015, 1030], 1);

  PG.content.scene('act1.gate.knock', {
    mode: 'inline',
    entry: 'sign',
    onEnter: [{ music: 'gate' }],
    beats: {
      sign: [
        { text: 'So in process of time Christian got up to the gate. Now, over the gate there was written, Knock, and it shall be opened unto you.', who: 'narrator' },
        { journal: 'a1.gate' },
        { goto: 'knock' }
      ],
      knock: [
        { sfx: 'knock' },
        { text: 'He knocked, therefore, more than once or twice.', who: 'narrator' },
        { text: 'May I now enter here? Will he within open to sorry me, though I have been an undeserving rebel?', who: 'christian' },
        { goto: 'who' }
      ],
      who: [
        { text: 'At last there came a grave person to the gate, named Good-will, who asked who was there? and whence he came? and what he would have?', who: 'narrator' },
        { text: 'Here is a poor burdened sinner. I come from the City of Destruction, but am going to Mount Zion, that I may be delivered from the wrath to come. I would know if you are willing to let me in.', who: 'christian' },
        { goto: 'answer' }
      ],
      answer: [
        { choice: {
          prompt: 'The gate is shut. He is on the other side of it.',
          options: [
            { intent: 'answer', say: 'I come because I was bid to come, and because I cannot go back.', goto: 'bid' },
            { intent: 'ask', say: 'Will you receive a man who turned aside on the way?', goto: 'turned' },
            { intent: 'listen', say: 'Say nothing. Wait at the gate.', goto: 'wait' }
          ]
        } }
      ],
      bid: [
        { text: 'Evangelist bid me come hither, and knock, as I did; and he said that you, sir, would tell me what I must do.', who: 'christian' },
        { goto: 'open' }
      ],
      turned: [
        { text: 'I turned aside to Morality, and the mountain by it would have fallen on my head. I came back. That is the whole of it.', who: 'christian' },
        { text: 'Then thou art the more welcome, said the gate, for having come back.', who: 'goodwill' },
        { set: 'ownedDetour' },
        { goto: 'open' }
      ],
      wait: [
        { text: 'He waited. The light over the gate did not go out, and nobody came to send him away.', who: 'narrator' },
        { goto: 'open' }
      ],
      open: [
        { text: 'I am willing with all my heart.', who: 'goodwill' },
        { sfx: 'door' },
        { set: 'gateOpened' },
        { goto: 'pull' }
      ],
      pull: [
        { text: 'And with that he opened the gate. So when Christian was stepping in, the other gave him a pull.', who: 'narrator' },
        { text: 'What means that?', who: 'christian' },
        { text: 'A little distance from this gate there is erected a strong castle, of which Beelzebub is the captain; from thence both he and them that are with him shoot arrows at those that come up to this gate, if haply they may die before they can enter in.', who: 'goodwill' },
        { text: 'Then said Christian, I rejoice and tremble.', who: 'narrator' },
        { goto: 'inside' }
      ],
      inside: [
        { text: 'So when he was got in, the man of the gate asked him who directed him thither.', who: 'narrator' },
        { text: 'Evangelist bid me come hither and knock, as I did; and he said that you, sir, would tell me what I must do.', who: 'christian' },
        { text: 'An open door is set before thee, and no man can shut it.', who: 'goodwill' },
        { journal: 'a1.goodwill' },
        { goto: 'alone' }
      ],
      alone: [
        { text: 'But how is it that you came alone?', who: 'goodwill' },
        { choice: {
          prompt: 'He asks it plainly, without blame.',
          options: [
            { intent: 'answer', say: 'None of my neighbours saw their danger as I saw mine.', goto: 'neighbours' },
            { intent: 'listen', say: 'Tell him about Pliable, and about yourself.', goto: 'pliable' },
            { intent: 'refuse', say: 'I would rather not speak of them.', goto: 'refuse' }
          ]
        } }
      ],
      neighbours: [
        { text: 'My wife and children saw me at the first, and called after me to turn again; and some of my neighbours stood crying and calling after me to return; but I put my fingers in my ears, and so came on my way.', who: 'christian' },
        { goto: 'pliable' }
      ],
      pliable: [
        { text: 'Both Obstinate and Pliable followed me; but when they saw they could not prevail, Obstinate went railing back, and Pliable came with me a little way.', who: 'christian' },
        { text: 'We came both together until we came at the Slough of Despond, into the which we also suddenly fell. And then was my neighbour discouraged, and would not venture further.', who: 'christian' },
        { text: 'Alas, poor man! Is the celestial glory of so small esteem with him, that he counteth it not worth running the hazards of a few difficulties to obtain it?', who: 'goodwill' },
        { goto: 'honest' }
      ],
      refuse: [
        { text: 'Then he did not press me, which was a kindness I had not expected from a gate.', who: 'christian' },
        { goto: 'honest' }
      ],
      honest: [
        { text: 'Truly, I have said the truth of Pliable; and if I should also say all the truth of myself, it will appear there is no betterment betwixt him and me. He went back to his own house, but I also turned aside to go in the way of death, being persuaded thereto by the carnal arguments of one Mr. Worldly Wiseman.', who: 'christian' },
        { text: 'Oh, did he light upon thee? He would have had thee seek for ease at the hands of Mr. Legality. They are both of them a very cheat. That mountain has been the death of many, and will be the death of many more; it is well thou escaped being by it dashed in pieces.', who: 'goodwill' },
        { goto: 'end' }
      ],
      end: [
        { text: 'Now, at the gate, the burden on his back was no lighter; but there was a roof over him, and a man who knew his name, and the road went on.', who: 'narrator' },
        { set: 'act1.done' },
        { trust: ['christian', 1] },
        { text: 'The road past the gate climbs, and the wall along it has a name.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.gate.goodwill', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Good-will keeps the gate, and has kept it a long while, and does not seem tired of it.', who: 'narrator' },
        { text: 'The road goes on from here, and it is narrower than the plain.', who: 'goodwill' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.castle', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A little distance from this gate there is erected a strong castle, of which Beelzebub is the captain. The wall of it is loopholed, and the loopholes are dark.', who: 'narrator' },
        { text: 'From thence both he and them that are with him shoot arrows at those that come up to this gate, if haply they may die before they can enter in.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act1.gate', {
    name: 'The Wicket Gate',
    act: 1,
    kind: 'gate',
    tileset: 'field',
    // The gate is under fire. Five pips, and a volley that catches him standing
    // still costs one of them; three falls and the approach begins again.
    hp: 5,
    screens: [
      { kind: 'gate', seed: 81 },
      { kind: 'gate', seed: 82 },
      { kind: 'gate', seed: 83 },
      { kind: 'gate', seed: 84 }
    ],
    // The gate stands in the wall: two posts with a lantern on the left one, and
    // the wicket itself between them. Goodwill keeps it from the road below.
    patches: [
      { x: 55, y: 4, rows: ['JK'] },
      { x: 55, y: 5, rows: ['JK'] },
      { x: 55, y: 6, rows: ['LL'] },
      // Beelzebub's castle, a little distance past the gate on the high bank: a
      // stone tower with merlons on it and two bowmen behind them. It is built on
      // the bank, not in the road, so the way through is narrow and watched.
      { x: 61, y: 4, rows: ['HkHkHk'] },
      { x: 61, y: 5, rows: ['mmmmmm'] },
      { x: 61, y: 6, rows: ['mnmmnm'] },
      { x: 61, y: 7, rows: ['mmmmmm'] },
      { x: 61, y: 8, rows: ['mmmmmm'] },
      { x: 61, y: 9, rows: ['kHkHkH'] },
      { x: 26, y: 13, rows: ['cdcdcdcdcdcdcd'] },
      { x: 92, y: 5, rows: ['h'] },
      { x: 92, y: 6, rows: ['p'] }
    ],
    start: { x: 40, y: 10 * PG.TILE + 12 },
    entry: 'act1.gate.knock',
    exitTo: 'act1.hill',
    cast: [
      { id: 'goodwill', sprite: 'goodwill', x: 900, y: 10 * PG.TILE + 8, scene: 'act1.gate.goodwill' },
      // Two of Beelzebub's men on the wall. They do not come down and they cannot
      // be reached: the only answer to them is to keep walking.
      { id: 'bowman1', sprite: 'hategood', x: 62 * PG.TILE + 8, y: 4 * PG.TILE,
        block: false, radius: 0, shoot: { every: 3.1, delay: 1.2, speed: 168, spread: 9, dmg: 1, range: 300 },
        bark: [{ say: 'Come up to the gate and die at it.' }] },
      { id: 'bowman2', sprite: 'hategood', x: 65 * PG.TILE + 8, y: 4 * PG.TILE,
        block: false, radius: 0, shoot: { every: 3.7, delay: 2.4, speed: 150, spread: 12, dmg: 1, range: 300 } }
    ],
    props: [
      { id: 'castle', x: 61 * PG.TILE, y: 4 * PG.TILE, look: true,
        stand: { x: 58 * PG.TILE + 8, y: 10 * PG.TILE + 14 } }
    ]
  });
})(window.PG);
