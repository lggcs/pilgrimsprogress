(function (PG) {
  'use strict';

  PG.content.entry('a1.gate',
    'Over the gate was written: Knock, and it shall be opened unto you. Good-will opened it.',
    [935, 1010], 1);
  PG.content.entry('a1.goodwill',
    'Good-will said: An open door is set before thee, and no man can shut it.',
    [1015, 1030], 1);

  // Coming up to the arch. This is the level's one question and it is asked where
  // the man is standing, on the road with the shut leaf in front of him: Bunyan's
  // gate begins with the sign and with a hand on the wood, and both are things the
  // dreamer does at the gate, not things read to him over it. The page that follows
  // the knock is a page because the keeper's questions are an argument, and an
  // argument belongs on its own screen.
  PG.content.scene('act1.gate.arrive', {
    mode: 'inline',
    entry: 'sign',
    beats: {
      // The sign is read once. A man who stood back from it and comes again comes
      // again to a question he has already read off the stone.
      sign: [
        { if: { flag: 'heardSign', then: 'again', else: 'read' } }
      ],
      read: [
        { text: 'So, in process of time, Christian got up to the gate. Now, over the gate there was written, Knock, and it shall be opened unto you.', who: 'narrator' },
        { journal: 'a1.gate' },
        { set: 'heardSign' },
        { goto: 'ask' }
      ],
      again: [
        { text: 'The gate was still shut, and the words over it had not changed.', who: 'narrator' },
        { goto: 'ask' }
      ],
      ask: [
        { choice: {
          prompt: 'The stone says to knock. Nothing on the other side of the leaf has made a sound.',
          options: [
            { intent: 'answer', say: 'Knock, then, as the sign says, and keep knocking.', goto: 'knock' },
            { intent: 'refuse', say: 'Stand back off the sill, and do not knock.', goto: 'stand' }
          ]
        } }
      ],
      // Knocking is the only thing in the level that opens anything. The flag set
      // here is what the next band reads to open the page; nothing else sets it,
      // and standing back leaves it unset.
      knock: [
        { sfx: 'knock' },
        { text: 'He knocked, therefore, more than once or twice.', who: 'narrator' },
        { set: 'gateKnocking' },
        { text: 'May I now enter here? Will he within open to sorry me, though I have been an undeserving rebel? Then shall I not fail to sing his lasting praise on high.', who: 'christian' },
        { end: true }
      ],
      // The refusal is a real one: the leaf stays shut, the castle keeps the road,
      // and he has to come back to the arch and knock like anybody else. It is the
      // book's own reading of the castle -- the arrows are for those coming up to
      // the gate, and a man who will not come in is still on the road under them.
      stand: [
        { text: 'He stepped back off the sill, and did not knock.', who: 'narrator' },
        { text: 'A shaft came down out of the castle and stood in the road where he had been standing, and another. The leaf did not move, and there was no sound from the far side of it.', who: 'narrator' },
        { text: 'If I am to be let in, I am to be let in by knocking. And I have not knocked.', who: 'christian' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.gate.knock', {
    mode: 'stage',
    entry: 'who',
    beats: {
      who: [
        // Good-will comes to the gate because a man knocked at it. He is not
        // standing in the road when the dreamer arrives -- he is behind a shut
        // door, and the door is what the knock is for -- and the walk that brings
        // him out ends with him looking at the man who called him, not at the way
        // he came.
        { call: function () {
          const a = PG.world.actors && PG.world.actors.find((x) => x.id === 'goodwill');
          if (a) PG.world.walkThenTurn(a, 57 * PG.TILE + 8, 10 * PG.TILE + 8);
        } },
        { text: 'At last there came a grave person to the gate, named Good-will, who asked who was there? and whence he came? and what he would have?', who: 'narrator' },
        { waitFor: 'goodwill' },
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
        // Opening the gate is a tile changed, not a flag consulted later: the
        // leaf swings back and the road is what is left in its place.
        { call: function () { PG.world.setDoor('gateOpened', true); } },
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
        // "Got in" is the end of the fire. The bows are for those coming up to the
        // gate, and the man who is through it is out of their reach whatever his
        // back does: the arch, and not the knock, is what the castle cannot shoot.
        { set: 'enteredGate' },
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
        // "Come a little way with me, and I will teach thee about the way thou must
        // go." He goes on ahead to the wall's end and stops there, so the gate is a
        // gate and not a man standing in the road -- and he turns when the last
        // step lands, because the last thing on the frame is a keeper telling him
        // the way, and not a back going away from him.
        { call: function () {
          const a = PG.world.actors && PG.world.actors.find((x) => x.id === 'goodwill');
          if (a) PG.world.walkThenTurn(a, 62 * PG.TILE + 8, 10 * PG.TILE + 8);
        } },
        // The last line is said with him standing at the wall's end and turned, not
        // with an order to go still in the air: the page closes when he gets there.
        { waitFor: 'goodwill' },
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
    music: 'gate',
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
    // The gate is a gatehouse, not an arch standing on the bank. Built from the
    // field atlas's own gate kit -- M is its gate wall, N the coping, L the
    // wicket -- it stands over the road with its stone coming down to the way on
    // both sides: the wall above, and the sill dressed across the road's south
    // edge. The passage is the road's own rows, so Christian walks through the
    // Wicket Gate instead of past a door standing beside it.
    patches: [
      { x: 55, y: 4, rows: ['NNN'] },
      { x: 55, y: 5, rows: ['MMM'] },
      { x: 55, y: 6, rows: ['MMM'] },
      { x: 55, y: 7, rows: ['MMM'] },
      { x: 55, y: 8, rows: ['MMM'] },
      { x: 55, y: 11, rows: ['MMM'] },
      // And down to the bottom of the walkable band. A gatehouse is a building:
      // stone over the arch, and stone under it too, or the verge is a road beneath
      // the gate and the gate is a doorway with a way round it. This is the piece
      // that gave the level a second way on -- down the bank, east along the verge,
      // under the sill and out at the rim without ever touching the leaf.
      { x: 55, y: 12, rows: ['MMM'] },
      { x: 55, y: 13, rows: ['MMM'] },
      // The gatehouse's west flank, joining its stone to the castle's east end.
      // Without it there is a three-tile gap between Beelzebub's wall and the gate,
      // over the bank, round the gatehouse's back and down onto the narrow way on
      // the far side of the leaf. The castle is one wall with the gate in it.
      { x: 52, y: 4, rows: ['MMM', 'MMM', 'MMM', 'MMM', 'MMM'] },
      // The wall the gate is set in. Bunyan's way from the gate is narrow and
      // straight, and this is what makes it a way instead of a field with a gate
      // in it: two courses along the north side of the narrow way and one along
      // the south, running east to the last stretch of open road before the rim.
      { x: 58, y: 7, rows: ['N'.repeat(8)] },
      { x: 58, y: 8, rows: ['M'.repeat(8)] },
      { x: 69, y: 7, rows: ['N'.repeat(31)] },
      { x: 69, y: 8, rows: ['M'.repeat(31)] },
      { x: 58, y: 11, rows: ['M'.repeat(42)] },
      // The south wall runs from the gate itself to the rim, not from thirty tiles
      // past it. The verge behind it is a bank under a wall: seen from the road and
      // not walked toward the next level, because between the gatehouse's sill and
      // the rim there is no gap in the wall to come down through.
      { x: 55, y: 11, rows: ['M'.repeat(64)] },
      // The crooked lane: a wide way butting down upon the narrow one, which is the
      // thing Good-will warns him of -- "there are many ways butt down upon this,
      // and they are crooked and wide". It runs north out of the wall and up onto
      // the height above it, and it is open: a man may walk it as often as he
      // likes, and it takes him nowhere he is not allowed to stand.
      { x: 66, y: 4, rows: ['===', '===', '===', '===', '==='] },
      // Where it comes out it ends: a stile across the top of the lane, with the
      // hedge running down either side of it. That is the look-out -- the whole of
      // the narrow way under him, and the castle off to the west -- and it is a
      // place to stand and see, not a road onto the bank. The way on is the road,
      // and the road is the only thing the rim lets through.
      { x: 65, y: 4, rows: ['c', 'c', 'd'] },
      { x: 69, y: 4, rows: ['d', 'd', 'c'] },
      { x: 66, y: 4, rows: ['cdc'] },
      // Beelzebub's castle, a little distance before the gate on the high bank: a
      // long curtain wall with merlons on it, a keep over the middle of it, and two
      // bowmen on the wall-walk. It runs most of the way from the rim of the zone
      // to the gate, so there is no stretch of approach the castle does not
      // overlook and no safe column to learn. The wall-walk is row 6, not row 4:
      // at 2x the frame's top edge is about y 56, and a man standing at row 4 had
      // his head cut off above it.
      { x: 44, y: 4, rows: ['mmmm'] },
      { x: 44, y: 5, rows: ['mnnm'] },
      { x: 40, y: 6, rows: ['HkHkHkHkHkHk'] },
      { x: 40, y: 7, rows: ['mmmmmmmmmmmm'] },
      { x: 40, y: 8, rows: ['mnmmmnmmmnmm'] },
      { x: 40, y: 9, rows: ['kHkHkHkHkHkH'] },
      { x: 26, y: 13, rows: ['cdcdcdcdcdcdcd'] },
      { x: 92, y: 5, rows: ['h'] },
      { x: 92, y: 6, rows: ['p'] }
    ],
    // The leaf itself. Three cells of wicket hung across the way, solid until
    // Good-will opens it and the road again once he has: the sill is the third
    // cell and stays stone, so an open gate is a threshold and not a hole. Loading
    // re-applies this from the flag, so a dream taken past the gate comes back to
    // an open one and a new dream to a shut one.
    doors: [
      { flag: 'gateOpened', x: 56, y: 9, shut: ['L', 'L', 'M'], open: [':', ':', 'M'] }
    ],
    start: { x: 40, y: 10 * PG.TILE + 12 },
    // A fall does not send him back to the rim of the zone: the castle is the
    // level, and the second attempt begins at the mouth of its fire.
    respawn: { x: 26 * PG.TILE, y: 10 * PG.TILE + 12 },
    // Two bands, and they are the two halves of one moment. The first offers the
    // sign and the knock while he is standing on the road with the leaf in front of
    // him: an inline scene, over the gate, so the knock is seen and not narrated. It
    // is re-enterable, because the sign is a question he may refuse -- walk away and
    // it is not put to him again until he comes back to the arch.
    //
    // The second is the page, and it waits for the first to have set `gateKnocking`.
    // The band is still under his feet when the inline scene ends, so the page opens
    // on the next frame: out of the knock and into Good-will. Nothing here is spent
    // by being walked into; `once` is spent when the page finishes.
    triggers: [
      { x: 54 * PG.TILE, w: 2 * PG.TILE, scene: 'act1.gate.arrive',
        reenter: true, not: ['gateOpened'] },
      { x: 54 * PG.TILE, w: 2 * PG.TILE, scene: 'act1.gate.knock',
        if: ['gateKnocking'], once: 'gateKnocked' }
    ],
    // The fire is for those coming up to the gate: Bunyan's men shoot "at those
    // that come up to this gate, if haply they may die before they can enter in",
    // and the entering is the end of it. It ends when he is got in, and not when he
    // knocks: a man who knocked and stood in the road is still in the road, and the
    // castle is still shooting at him.
    safeWhen: 'enteredGate',
    // The castle is drawn behind the road, so its own stone is not between a
    // bowman on the battlement and the man under him. Shafts pass through this
    // block of the map; every other wall, the gate's included, still stops them.
    shootOver: { x: 40 * PG.TILE, y: 4 * PG.TILE, w: 12 * PG.TILE, h: 6 * PG.TILE },
    // The way on is the narrow way's own two rows. The bank above the wall and the
    // verge below it reach the rim as ground does, but they are not the road, and
    // out here the rim carries only the road out of the level.
    exitRows: [9, 10],
    exitTo: 'act1.hill',
    cast: [
      // Goodwill keeps the gate, and is behind it until a man knocks. He stands on
      // the road inside the leaf, and the page calls him out to the door and leaves
      // him looking at the man who called him.
      { id: 'goodwill', sprite: 'goodwill', x: 60 * PG.TILE + 8, y: 10 * PG.TILE + 8,
        hidden: true, scene: 'act1.gate.goodwill' },
      // Two of Beelzebub's men on the battlement. They pace it in opposite
      // directions, so the angle of their fire sweeps the road below and the safe
      // step is never in the same place twice. They do not come down and they
      // cannot be reached: the only answer to them is to keep walking, and not to
      // be where the bow is pointing when it looses.
      { id: 'bowman1', sprite: 'hategood', x: 41 * PG.TILE + 8, y: 6 * PG.TILE,
        speed: 26, block: false, radius: 0,
        patrol: { x0: 40 * PG.TILE + 4, x1: 51 * PG.TILE + 4, y: 6 * PG.TILE, dir: 1, wall: true },
        shoot: { every: 2.9, delay: 1.0, speed: 168, spread: 4, dmg: 1, range: 340, draw: 0.7, shots: 2, pair: 12 },
        bark: [{ say: 'Come up to the gate and die at it.' }] },
      { id: 'bowman2', sprite: 'hategood', x: 49 * PG.TILE + 8, y: 6 * PG.TILE,
        speed: 34, block: false, radius: 0,
        patrol: { x0: 40 * PG.TILE + 4, x1: 51 * PG.TILE + 4, y: 6 * PG.TILE, dir: -1, wall: true },
        shoot: { every: 3.5, delay: 2.0, speed: 150, spread: 6, dmg: 1, range: 340, draw: 0.9, shots: 2, pair: 12 } }
    ],
    props: [
      { id: 'castle', x: 44 * PG.TILE, y: 6 * PG.TILE, look: true,
        stand: { x: 44 * PG.TILE + 8, y: 10 * PG.TILE + 14 } }
    ]
  });
})(window.PG);
