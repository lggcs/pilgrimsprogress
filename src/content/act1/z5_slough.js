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

  PG.content.scene('act1.slough.help', {
    // The mire stays on screen: the hand that lifts him has a man attached to it.
    mode: 'inline',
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
        // The line is the action: the steps rise under his hand and the dreamer is
        // set on the nearest one, so the mire does not take him again the moment
        // the box closes.
        { call: function () { PG.slough.reached(); } },
        { unset: 'inSlough' },
        { set: 'pulledOut' },
        { goto: 'ground' }
      ],
      ground: [
        { text: 'He gave him his hand, and drew him out, and set him upon sound ground, and bid him go on his way. [Ps. 40:2]', who: 'narrator' },
        // Pliable is down in the mire beside him, sunk to the shoulders since the
        // fall. The line below is the cue for his going, not the hand that took
        // Christian out: the splash is him heaving clear, and he is walking west
        // out of the mud while the sentence that sends him home is on the page.
        { sfx: 'splash' },
        { call: function () { PG.world.sendOffPliable(); } },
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
        // Bunyan's answer, in the breaths a man would actually take it in: the
        // scene is boxed on the mire now, and a paragraph written for the full
        // page would run under the box's floor.
        { text: 'This miry slough is such a place as cannot be mended; it is the descent whither the scum and filth that attends conviction for sin doth continually run.', who: 'help' },
        { text: 'Still, as the sinner is awakened about his lost condition, there ariseth in his soul many fears and doubts, which all get together and settle in this place.', who: 'help' },
        { text: 'There are, by the direction of the Law-giver, certain good and substantial steps, placed even through the very midst of this slough.', who: 'help' },
        { text: 'But at such time as this place doth much spew out its filth, these steps are hardly seen. Yet the ground is good when you are once got in at the gate.', who: 'help' },
        { if: { flag: 'loadedTrue', then: 'cartTrue' } },
        { if: { flag: 'loadedQuick', then: 'cartQuick' } },
        { if: { flag: 'ateBread', then: 'bread' } },
        { journal: 'a1.steps' },
        { goto: 'thanks' }
      ],
      cartTrue: [
        { text: 'You have seen the carts go down. Twenty thousand cart-loads, yea, millions of wholesome instructions, have been swallowed up here;', who: 'help' },
        { text: 'they are the best materials to make good ground of the place, and it is the Slough still.', who: 'help' },
        { journal: 'a1.steps' },
        { goto: 'thanks' }
      ],
      cartQuick: [
        { text: 'The carts that do not reach it are no loss to it. It is the Slough still.', who: 'help' },
        { journal: 'a1.steps' },
        { goto: 'thanks' }
      ],
      // The town's provision, carried onto the road. The neighbour wrapped the
      // loaf in a cloth and put it in his coat without asking whether he was
      // going; the mire takes it the way it takes the carts. Nothing preaches:
      // Help names the loss and lets the ruin of the bread make the point.
      bread: [
        { text: 'Something came out of the mire with him that did not go in. The loaf she wrapped in a cloth and put in his coat. The cloth is black to the elbow and the bread inside it is water.', who: 'narrator' },
        { take: 'bread', lost: 'The Slough took the stale loaf out of his coat.' },
        { text: 'You carried your dinner into the Slough. It has gone the way of the carts, and it will not be the last thing this road takes off you.', who: 'help' },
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

  PG.content.zone('act1.slough', {
    name: 'The Slough of Despond',
    act: 1,
    kind: 'mire',
    music: 'slough',
    tileset: 'field',
    mechanic: 'slough',
    helpScene: 'act1.slough.help',
    stonesScene: 'act1.slough.stones',
    // Help's steps: one continuous line of broad flat stones down the road, from
    // the west rim of the mire to the east rim (tiles 30-119). A player who keeps
    // to them crosses the whole slough dry; rows 9 and 11 are still mire, so
    // stepping off is always a choice.
    causeway: [
      { x: 30, y: 10, w: 90 }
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
    exitTo: 'act1.wiseman',
    // The fall is spoken where it happens, not on the way there. The plain is four
    // screens of walking from the start, and the narration used to open over it on
    // a timer, with the two men still a long way from any mud. Walking into the
    // mire opens it instead -- a couple of paces in, so Pliable has come in on
    // Christian's trail behind him -- and the flag it spends keeps a road already
    // walked from speaking again.
    triggers: [
      { x: 32 * PG.TILE, y: 9 * PG.TILE, w: 2 * PG.TILE, h: 3 * PG.TILE,
        scene: 'act1.slough.fall', once: 'fellInSlough' }
    ],
    // Nothing in the slough answers a tap. The old causeway at the entrance is
    // drawn by the map and marked by Help's scene; a hotspot over it put a gold
    // reticle in the mire before the steps had been named.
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
