(function (PG) {
  'use strict';

  PG.content.entry('a1.slough',
    'We fell into the Slough of Despond together. Pliable got out on the side nearest his own house.',
    [577, 600], 1);
  PG.content.entry('a1.steps',
    'Help said: Why did you not look for the steps? Fear followed me so hard, that I fled the next way and fell in.',
    [610, 626], 1);

  PG.content.scene('act1.slough.fall', {
    mode: 'inline',
    entry: 'fall',
    onEnter: [{ music: 'burden' }],
    beats: {
      fall: [
        { text: 'They drew near to a very miry slough, that was in the midst of the plain; and they, being heedless, did both fall suddenly into the bog.', who: 'narrator' },
        { sfx: 'splash' },
        { text: 'The name of the slough was Despond. Here they wallowed for a time, being grievously bedaubed with the dirt; and Christian, because of the burden on his back, began to sink in the mire.', who: 'narrator' },
        { journal: 'a1.slough' },
        { set: 'inSlough' },
        { goto: 'pliable' }
      ],
      pliable: [
        { text: 'Ah! neighbour Christian, where are you now?', who: 'pliable' },
        { text: 'Truly, I do not know.', who: 'christian' },
        { text: 'Is this the happiness you have told me of all this while? If we have such ill speed at our first setting out, what may we expect betwixt this and our journey\u2019s end?', who: 'pliable' },
        { text: 'May I get out again with my life, you shall possess the brave country alone for me.', who: 'pliable' },
        { sfx: 'splash' },
        // He does not leave here: he is still in the mire beside Christian, and
        // climbs out on his own side only when Help has drawn Christian clear.
        { text: 'The mire is deep. Move deliberately; hurry, and you will sink. The far bank is east.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.slough.help', {
    mode: 'stage',
    entry: 'cry',
    beats: {
      cry: [
        { text: 'Christian was left to tumble in the Slough of Despond alone; but still he endeavoured to struggle to that side of the slough which was furthest from his own house.', who: 'narrator' },
        { text: 'What do you there?', who: 'help' },
        { text: 'Sir, I was bid go this way by a man called Evangelist, who directed me also to yonder gate, that I might escape the wrath to come; and as I was going thither I fell in here.', who: 'christian' },
        { goto: 'steps' }
      ],
      steps: [
        { text: 'But why did you not look for the steps?', who: 'help' },
        { text: 'Fear followed me so hard, that I fled the next way, and fell in.', who: 'christian' },
        { journal: 'a1.steps' },
        { text: 'Give me thy hand.', who: 'help' },
        { sfx: 'lift' },
        { unset: 'inSlough' },
        { set: 'pulledOut' },
        { goto: 'ground' }
      ],
      ground: [
        { text: 'He gave him his hand, and drew him out, and set him upon sound ground, and bid him go on his way. [Ps. 40:2]', who: 'narrator' },
        // Pliable is drawn out at the same moment, on his own side, and goes home
        // -- the figure walks west off the map as this page is read.
        { sfx: 'splash' },
        { text: 'Pliable gave a desperate struggle or two, and got out of the mire on that side of the slough which was next to his own house: so away he went, and Christian saw him no more.', who: 'narrator' },
        { choice: {
          prompt: 'Help is still holding your arm.',
          options: [
            { intent: 'ask', say: 'Why is this place not mended, that travellers might pass safely?', goto: 'why' },
            { intent: 'answer', say: 'I will look for the steps from now on.', goto: 'thanks' },
            { intent: 'listen', say: 'Say nothing. Stand and breathe.', goto: 'breathe' }
          ]
        } }
      ],
      why: [
        { text: 'This miry slough is such a place as cannot be mended; it is the descent whither the scum and filth that attends conviction for sin doth continually run. Still, as the sinner is awakened about his lost condition, there ariseth in his soul many fears and doubts, which all get together and settle in this place.', who: 'help' },
        { text: 'There are, by the direction of the Law-giver, certain good and substantial steps, placed even through the very midst of this slough; but at such time as this place doth much spew out its filth, these steps are hardly seen. Yet the ground is good when you are once got in at the gate.', who: 'help' },
        { journal: 'a1.steps' },
        { goto: 'thanks' }
      ],
      thanks: [
        { text: 'Then he bid him go on his way.', who: 'narrator' },
        { end: true }
      ],
      breathe: [
        { text: 'Help waited, without impatience, until the shaking stopped.', who: 'narrator' },
        { text: 'You are on sound ground now. Go on.', who: 'help' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act1.slough.stones', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'A line of broad flat stones runs through the mire, half sunk, their edges worn round by other feet.', who: 'narrator' },
        { text: 'Somebody set these here, a long time ago, for people exactly like you.', who: 'narrator' },
        { set: 'sawSteps' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act1.slough', {
    name: 'The Slough of Despond',
    act: 1,
    kind: 'mire',
    tileset: 'field',
    mechanic: 'slough',
    helpScene: 'act1.slough.help',
    stonesScene: 'act1.slough.stones',
    // The causeway Help speaks of: broad flat stones down the middle of the road,
    // jogged where the old masons had to skirt a pool. The engine stamps these
    // when Help draws him out (and again on any later visit), so the line is
    // there to follow and the mire off it still takes the feet.
    causeway: [
      { x: 30, y: 10, w: 16 },
      { x: 45, y: 9, w: 7 },
      { x: 51, y: 10, w: 16 },
      { x: 66, y: 11, w: 8 },
      { x: 73, y: 10, w: 16 },
      { x: 88, y: 9, w: 8 },
      { x: 95, y: 10, w: 25 }
    ],
    screens: [
      { kind: 'plain', seed: 51 },
      { kind: 'mire', seed: 52 },
      { kind: 'mire', seed: 53 },
      { kind: 'mire', seed: 54 },
      { kind: 'plain', seed: 55 }
    ],
    // The slough proper: an old stone causeway at the entrance that breaks after
    // a few paces, dead stumps standing out of the mud to steer by, a half-buried
    // beam, standing water and marsh grass, brambles along the rim, and the mud
    // bank he climbs out onto. The road across the mire stays mire, or Help never
    // comes.
    patches: [
      { x: 31, y: 12, rows: ['55555555'] },
      { x: 50, y: 6, rows: ['0'] },
      { x: 58, y: 8, rows: ['VVV'] },
      { x: 62, y: 12, rows: ['22'] },
      { x: 66, y: 12, rows: ['0'] },
      { x: 72, y: 11, rows: ['33'] },
      { x: 84, y: 5, rows: ['0'] },
      { x: 96, y: 13, rows: ['VVVV'] },
      { x: 104, y: 13, rows: ['0'] },
      { x: 110, y: 6, rows: ['222'] },
      { x: 120, y: 2, rows: ['1111111111'] }
    ],
    start: { x: 40, y: 10 * PG.TILE + 12 },
    entry: 'act1.slough.fall',
    exitTo: 'act1.wiseman',
    props: [
      { id: 'stones', x: 34 * PG.TILE, y: 9 * PG.TILE, look: true }
    ],
    cast: [
      // He followed Christian into the mire and goes down beside him. Once Help
      // has drawn Christian out, he climbs the near bank and walks west off the
      // map; `pliableGone` keeps him out of any later visit.
      {
        id: 'pliable', sprite: 'pliable',
        x: 40 - 26, y: 10 * PG.TILE + 10,
        follow: { gap: 26 }, speed: 62, block: false,
        not: ['pliableGone']
      }
    ]
  });
})(window.PG);
