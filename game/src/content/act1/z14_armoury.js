(function (PG) {
  'use strict';

  PG.content.entry('a1.armoury',
    'They harnessed him from head to foot with what was of proof, lest, perhaps, he should meet with assaults in the way.', [452, 466], 1);

  // The room the road down from the hill runs through. Bunyan does not let a man
  // walk into the Valley of Humiliation in the coat he was converted in: the
  // damsels of the Palace take him into the armoury first, and the game makes the
  // door out of it a door, so the armour is something he has to go and get.
  PG.content.scene('act1.armoury.arrive', {
    mode: 'inline',
    entry: 'start',
    onEnter: [{ music: 'gate' }],
    beats: {
      start: [
        { if: { flag: 'armoured', then: 'armed', else: 'first' } }
      ],
      first: [
        { text: 'The hill lets down into a stone room at the bottom of it, which no one built there and which has a door at the far end and no window at all.', who: 'narrator' },
        { text: 'Three women keep it, and the room is hung with the furniture of their Lord: sword, shield, helmet, breastplate, and shoes that will not wear out.', who: 'narrator' },
        { text: 'You are the pilgrim the gate spoke of. We have had the armour out since morning, and wondered when you would come for it.', who: 'discretion' },
        { text: 'The valley is on the other side of that door. It is not a place to go into in a coat.', who: 'piety' },
        { journal: 'a1.armoury' },
        { end: true }
      ],
      armed: [
        { text: 'The armoury is as it was: three stands, the third of them empty now, and the door at the end of the room standing open on the dark.', who: 'narrator' },
        { text: 'You are harnessed. Go down, and do not take it off in the valley because it is heavy.', who: 'charity' },
        { end: true }
      ]
    }
  });

  // The arming itself. Every line of the inventory is Bunyan's, and the last two
  // sentences are the ones he writes as Christian walks out of the palace.
  PG.content.scene('act1.armoury.take', {
    mode: 'inline',
    entry: 'start',
    onEnter: [{ music: 'gate' }],
    beats: {
      start: [
        { if: { flag: 'armoured', then: 'done', else: 'show' } }
      ],
      show: [
        { text: 'They had him into the armoury, where they showed him all manner of furniture, which their Lord had provided for pilgrims, as sword, shield, helmet, breastplate, All-prayer, and shoes that would not wear out.', who: 'narrator' },
        { text: 'And there was here enough of this to harness out as many men for the service of their Lord as there be stars in the heaven for multitude.', who: 'narrator' },
        { text: 'Discretion fitted the breastplate and buckled it at the side; Piety put the helmet on and turned it until he could see; Charity knelt and laced the shoes that would not wear out.', who: 'narrator' },
        { goto: 'pray' }
      ],
      pray: [
        { text: 'The sword they gave him last, because a man should carry it in his hand and not on his back.', who: 'narrator' },
        { text: 'Take All-prayer with the rest of it. It is the only piece here that never wants mending.', who: 'discretion' },
        { set: 'armoured' },
        { call: function () {
          PG.dlg.SPEAKERS.christian.sprite = 'christian_armoured';
          if (PG.world.player) {
            PG.world.player.sprite = 'christian_armoured';
            PG.world.player.speed = 76;
          }
        } },
        { sfx: 'door' },
        { text: 'Then they harnessed him from head to foot with what was of proof, lest, perhaps, he should meet with assaults in the way.', who: 'narrator' },
        { text: 'He being therefore thus accoutred, walketh out with his friends to the gate, and there he asked the porter if he saw any pilgrims pass by.', who: 'narrator' },
        { journal: 'a1.armoury' },
        { end: true }
      ],
      done: [
        { text: 'The stand is empty and the straps are hanging. There is nothing else in the room that will fit him.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The door will not open on a man in a coat. This is the sentence it says, and
  // it is not a locked door so much as a room that has not been finished with.
  PG.content.scene('act1.armoury.refuse', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'He put his hand to the door and it did not move, and the three women looked at one another and then at the stands.', who: 'narrator' },
        { text: 'Not in that coat. The valley will have the coat off you before you are a mile into it.', who: 'piety' },
        { text: 'The armour is on the middle stand, and it is yours. Stand in front of it and take it.', who: 'charity' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.armoury.discretion', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'armoured', then: 'armed', else: 'plain' } }
      ],
      armed: [
        { text: 'The breastplate sits as it should. If a dart finds the strap, come back and I will mend it.', who: 'discretion' },
        { end: true }
      ],
      plain: [
        { text: 'The middle stand. It has your name on the inside of the helmet, in a hand you will not know.', who: 'discretion' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.armoury.piety', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'armoured', then: 'armed', else: 'plain' } }
      ],
      armed: [
        { text: 'Apollyon has met better men than thee in worse harness, and they came out of the valley. Go on.', who: 'piety' },
        { end: true }
      ],
      plain: [
        { text: 'The valley has a ditch on the right hand and a quag on the left, and one rut between them. A coat is no use in either.', who: 'piety' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.armoury.charity', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'armoured', then: 'armed', else: 'plain' } }
      ],
      armed: [
        { text: 'The shoes will outlast the road. That is the whole of what they are for.', who: 'charity' },
        { end: true }
      ],
      plain: [
        { text: 'He was naked when he came to the cross and they clothed him. He is not to go into the dark in the same coat he was clothed in.', who: 'charity' },
        { end: true }
      ]
    }
  });

  // One room, hand-authored like the draper's house: the wall band is solid, the
  // floor is boards, and the three suits stand against the wall with the middle
  // one waiting. The door out is above the stands, so tapping the chevron walks
  // him under it and down into the valley.
  //
  //   W ceiling  f plaster  + wainscot  > boards  r rug  R window
  //   N n door  U dress form in armour  e chair  c coffer  u stool
  const ROOM = [
    'WWWWWWWWWWWWW',
    'fffNffRfffRff',
    '+++n+++++++++',
    '>>>>>>>>>>>>>',
    '>U>>>U>>>U>>>',
    '>>>>>>>>>>>>>',
    '>c>>>>e>>>>u>',
    '>r>>>r>>>r>>>',
    '>>>>>>>>>>>>>'
  ];

  PG.content.zone('act1.armoury', {
    name: 'The Armoury',
    act: 1,
    kind: 'interior',
    tileset: 'interior',
    zoom: 2,
    hp: 0,
    exitAt: { x: 3 * PG.TILE, y: 1 * PG.TILE },
    exitTo: 'act2.humiliation',
    // The door at the end of the room opens on the valley floor, where the road
    // from the hill comes down.
    exitSpawn: { x: 20 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
    // The road on is barred until he is wearing what the room is for. Tapping the
    // chevron unarmed starts the refusal scene instead of the fade.
    needFlag: 'armoured',
    refuseScene: 'act1.armoury.refuse',
    legend: {
      'W': { t: [3, 0], solid: true },                     // ceiling
      'f': { v: [[0, 0], [1, 0]], kind: 0, solid: true },   // plaster
      'R': { t: [2, 0], solid: true },                     // window
      '+': { t: [0, 2], solid: true },                     // wainscot
      '>': { t: [2, 2], kind: 0 },                         // boards
      'r': { t: [3, 2], kind: 0 },                         // rug
      'N': { t: [0, 3], solid: true },                     // door, top
      'n': { t: [1, 3], solid: true },                     // door, bottom
      'U': { t: [1, 6], solid: true },                     // dress form, in armour
      'c': { t: [0, 5], solid: true },                     // coffer
      'o': { t: [1, 5], solid: true },                     // barrel
      'e': { t: [6, 5], solid: true },                     // chair
      'u': { t: [7, 4], solid: true }                      // stool
    },
    rows: ROOM,
    // He comes in at the door and stands out on the floor of the room, clear of
    // the doorway button, so arriving is not the same tap as leaving.
    start: { x: 4 * PG.TILE + 8, y: 6 * PG.TILE + 14 },
    entry: 'act1.armoury.arrive',
    cast: [
      { id: 'discretion', sprite: 'street_woman', x: 9 * PG.TILE + 8, y: 6 * PG.TILE + 14,
        scene: 'act1.armoury.discretion',
        bark: [{ say: 'The middle stand. It is the one with your name in it.', if: ['armoured'] }] },
      { id: 'piety', sprite: 'street_woman', x: 7 * PG.TILE + 8, y: 6 * PG.TILE + 14,
        scene: 'act1.armoury.piety' },
      { id: 'charity', sprite: 'street_woman', x: 11 * PG.TILE + 8, y: 6 * PG.TILE + 14,
        scene: 'act1.armoury.charity' }
    ],
    props: [
      // The middle stand. Tapping it walks him round in front of it and arms him.
      { id: 'harness', x: 5 * PG.TILE, y: 4 * PG.TILE, use: 'harness',
        scene: 'act1.armoury.take',
        stand: { x: 5 * PG.TILE + 8, y: 6 * PG.TILE + 10 },
        look: true }
    ]
  });
})(window.PG);
