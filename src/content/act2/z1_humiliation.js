(function (PG) {
  'use strict';

  PG.content.entry('a2.humiliation',
    'But now, in this Valley of Humiliation, poor Christian was hard put to it; for he had gone but a little way, before he espied a foul fiend coming over the field to meet him; his name is Apollyon.', [1140, 410], 2);
  PG.content.entry('a2.apollyon',
    'Nay, in all these things we are more than conquerors through him that loved us.', [860, 500], 2);

  // The way down into the valley. Bunyan sends the three companions down the
  // hill with him and leaves him at the bottom with bread, wine and raisins, so
  // the level opens on a road that has just stopped being a hill.
  PG.content.scene('act2.humiliation.arrive', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Then I saw in my dream that these good companions, when Christian was gone to the bottom of the hill, gave him a loaf of bread, a bottle of wine, and a cluster of raisins; and then he went on his way.', who: 'narrator' },
        { give: ['loaf', 'wine', 'raisins'] },
        { journal: 'a2.humiliation' },
        { text: 'The hill lets him down by a long slope, and the road goes on at the bottom of it, between banks that close the sky in.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Apollyon. The argument is Bunyan's and so is every answer; the fight is the
  // only part the game adds hands to.
  PG.content.scene('act2.humiliation.meet', {
    mode: 'stage',
    entry: 'sight',
    onEnter: [
      // The fiend straddles the way, so the sword comes out of the sheath before a
      // word is spoken: the man standing in the road is drawn levelled at him, and
      // the walk he came in on carried it on the hip.
      { set: 'drawn' },
      { call: function () { PG.world.dress(); PG.world.haltPlayer(); } }
    ],
    beats: {
      sight: [
        { text: 'But now, in this Valley of Humiliation, poor Christian was hard put to it; for he had gone but a little way, before he espied a foul fiend coming over the field to meet him; his name is Apollyon.', who: 'narrator' },
        { text: 'Then did Christian begin to be afraid, and to cast in his mind whether to go back or to stand his ground. But he considered again that he had no armour for his back; and therefore thought that to turn the back to him might give him the greater advantage with ease to pierce him with his darts.', who: 'narrator' },
        { text: 'Therefore he resolved to venture and stand his ground; for, thought he, had I no more in mine eye than the saving of my life, it would be the best way to stand.', who: 'narrator' },
        { goto: 'beast' }
      ],
      beast: [
        { text: 'So he went on, and Apollyon met him. Now the monster was hideous to behold; he was clothed with scales, like a fish, (and they are his pride,) he had wings like a dragon, feet like a bear, and out of his belly came fire and smoke, and his mouth was as the mouth of a lion.', who: 'narrator' },
        { text: 'Whence come you? and whither are you bound?', who: 'apollyon' },
        { text: 'I am come from the City of Destruction, which is the place of all evil, and am going to the City of Zion.', who: 'christian' },
        { goto: 'claim' }
      ],
      claim: [
        { text: 'By this I perceive thou art one of my subjects, for all that country is mine, and I am the prince and god of it. How is it, then, that thou hast run away from thy king? Were it not that I hope thou mayest do me more service, I would strike thee now, at one blow, to the ground.', who: 'apollyon' },
        { text: 'I was born, indeed, in your dominions, but your service was hard, and your wages such as a man could not live on, "for the wages of sin is death" [Rom 6:23]; therefore, when I was come to years, I did, as other considerate persons do, look out, if, perhaps, I might mend myself.', who: 'christian' },
        { text: 'There is no prince that will thus lightly lose his subjects, neither will I as yet lose thee; but since thou complainest of thy service and wages, be content to go back: what our country will afford, I do here promise to give thee.', who: 'apollyon' },
        { text: 'But I have let myself to another, even to the King of princes; and how can I, with fairness, go back with thee?', who: 'christian' },
        { goto: 'proverb' }
      ],
      proverb: [
        { text: 'Thou hast done in this, according to the proverb, "Changed a bad for a worse"; but it is ordinary for those that have professed themselves his servants, after a while to give him the slip, and return again to me. Do thou so too, and all shall be well.', who: 'apollyon' },
        { text: 'I have given him my faith, and sworn my allegiance to him; how, then, can I go back from this, and not be hanged as a traitor?', who: 'christian' },
        { text: 'Thou didst the same to me, and yet I am willing to pass by all, if now thou wilt yet turn again and go back.', who: 'apollyon' },
        { text: 'What I promised thee was in my nonage; and, besides, I count the Prince under whose banner now I stand is able to absolve me; yea, and to pardon also what I did as to my compliance with thee; and besides, O thou destroying Apollyon! to speak truth, I like his service, his wages, his servants, his government, his company, and country, better than thine; and, therefore, leave off to persuade me further; I am his servant, and I will follow him.', who: 'christian' },
        { goto: 'bill' }
      ],
      // The accusation is the whole of Act I read back to him: the mire, the
      // burden, the sleep, the lions. He does not deny it.
      bill: [
        { text: 'Thou didst faint at first setting out, when thou wast almost choked in the Gulf of Despond; thou didst attempt wrong ways to be rid of thy burden, whereas thou shouldst have stayed till thy Prince had taken it off; thou didst sinfully sleep and lose thy choice thing; thou wast, also, almost persuaded to go back at the sight of the lions; and when thou talkest of thy journey, and of what thou hast heard and seen, thou art inwardly desirous of vain-glory in all that thou sayest or doest.', who: 'apollyon' },
        { text: 'All this is true, and much more which thou hast left out; but the Prince whom I serve and honour is merciful, and ready to forgive; but, besides, these infirmities possessed me in thy country, for there I sucked them in; and I have groaned under them, been sorry for them, and have obtained pardon of my Prince.', who: 'christian' },
        { goto: 'rage' }
      ],
      rage: [
        { text: 'Then Apollyon broke out into a grievous rage, saying, I am an enemy to this Prince; I hate his person, his laws, and people; I am come out on purpose to withstand thee.', who: 'apollyon' },
        { text: 'Apollyon, beware what you do; for I am in the King\'s highway, the way of holiness; therefore take heed to yourself.', who: 'christian' },
        { text: 'Then Apollyon straddled quite over the whole breadth of the way, and said, I am void of fear in this matter: prepare thyself to die; for I swear by my infernal den, that thou shalt go no further; here will I spill thy soul.', who: 'apollyon' },
        { goto: 'dart' }
      ],
      dart: [
        { text: 'And with that he threw a flaming dart at his breast; but Christian had a shield in his hand, with which he caught it, and so prevented the danger of that.', who: 'narrator' },
        { text: 'Then did Christian draw, for he saw it was time to bestir him.', who: 'narrator' },
        { set: 'metApollyon' },
        { call: function () { PG.battle.start(); } },
        { end: true }
      ]
    }
  });

  // Tapping him after the first meeting starts the fight again; the sword is in
  // his hand now, and the argument is done.
  PG.content.scene('act2.humiliation.talk', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'apollyonSlain', then: 'gone', else: 'again' } }
      ],
      again: [
        { text: 'Thou art not gone yet. Stand, and answer the King\'s highway.', who: 'christian' },
        { if: { flag: 'apollyonPressed', then: 'pressed' } },
        // The fiend is still in the road: the sword is still out of the sheath.
        { set: 'drawn' },
        { call: function () { PG.world.dress(); PG.battle.start(); } },
        { end: true }
      ],
      pressed: [
        { text: 'His sword is in the road where it fell. He picks it up and comes on again.', who: 'narrator' },
        { unset: 'apollyonPressed' },
        { set: 'drawn' },
        { call: function () { PG.world.dress(); PG.battle.start(); } },
        { end: true }
      ],
      gone: [
        { text: 'The road is empty. There is a smell of smoke on the grass and the mark of a great body in it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('act2.humiliation.won', {
    mode: 'stage',
    entry: 'start',
    onEnter: [{ music: 'relief' }],
    beats: {
      start: [
        { text: 'And with that he threw a flaming dart at his breast; but Christian had a shield in his hand, with which he caught it, and so prevented the danger of that.', who: 'narrator' },
        { text: 'Apollyon wounded him in his head, his hand, and foot. This made Christian give a little back; Apollyon, therefore, followed his work amain, and Christian again took courage, and resisted as manfully as he could.', who: 'narrator' },
        { goto: 'fall' }
      ],
      fall: [
        { text: 'Then Apollyon, espying his opportunity, began to gather up close to Christian, and wrestling with him, gave him a dreadful fall; and with that Christian\'s sword flew out of his hand. Then said Apollyon, I am sure of thee now.', who: 'narrator' },
        { text: 'And with that he had almost pressed him to death, so that Christian began to despair of life; but as God would have it, while Apollyon was fetching of his last blow, thereby to make a full end of this good man, Christian nimbly stretched out his hand for his sword, and caught it.', who: 'narrator' },
        { goto: 'thrust' }
      ],
      thrust: [
        { text: 'Rejoice not against me, O mine enemy; when I fall I shall arise', who: 'christian', ref: 'Micah 7:8' },
        { text: 'and with that gave him a deadly thrust, which made him give back, as one that had received his mortal wound.', who: 'narrator' },
        { text: 'Christian perceiving that, made at him again, saying, Nay, in all these things we are more than conquerors through him that loved us.', who: 'narrator', ref: 'Rom. 8:37' },
        { set: ['apollyonSlain'] },
        { unset: 'apollyonPressed' },
        // The fiend spreads his wings and goes; the sword goes back in the sheath
        // with him, and the road carries it on the hip from here to the river.
        { unset: 'drawn' },
        { call: function () {
          PG.world.actors.forEach(function (a) { if (a.id === 'apollyon') a.hidden = true; });
          PG.world.dress();
        } },
        { journal: 'a2.apollyon' },
        { goto: 'away' }
      ],
      away: [
        { text: 'And with that Apollyon spread forth his dragon\'s wings, and sped him away, that Christian for a season saw him no more.', who: 'narrator', ref: 'James 4:7' },
        { text: 'In this combat no man can imagine, unless he had seen and heard as I did, what yelling and hideous roaring Apollyon made all the time of the fight--he spake like a dragon; and, on the other side, what sighs and groans burst from Christian\'s heart.', who: 'narrator' },
        { goto: 'thanks' }
      ],
      thanks: [
        { text: 'So when the battle was over, Christian said, "I will here give thanks to him that delivered me out of the mouth of the lion, to him that did help me against Apollyon." And so he did.', who: 'narrator' },
        { text: 'The valiant man by handling Sword and Shield, Doth make him, tho\' a Dragon, quit the field.', who: 'christian', stage: true },
        { end: true }
      ]
    }
  });

  // Losing is not an ending: Bunyan has him throw the sword away and get it
  // again, so the fall is a scene he stands up from.
  PG.content.scene('act2.humiliation.pressed', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'Then Apollyon, espying his opportunity, began to gather up close to Christian, and wrestling with him, gave him a dreadful fall; and with that Christian\'s sword flew out of his hand. Then said Apollyon, I am sure of thee now.', who: 'narrator' },
        { text: 'And with that he had almost pressed him to death, so that Christian began to despair of life.', who: 'narrator' },
        { text: 'But the sword is on the ground beside his hand, and the fiend has not gone. Tap him, and take it up.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.apollyon', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The print of the fiend\'s body is in the grass, wide as the road, and the grass is burnt where his belly was.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Three screens of the valley floor, seeded off the road that comes down from
  // the cross. The banks are already hedged by the generator; the patches cut
  // them into a throat and put the meeting place at the narrow part.
  PG.content.zone('act2.humiliation', {
    name: 'The Valley of Humiliation',
    act: 2,
    kind: 'hill',
    music: 'humiliation',
    tileset: 'field',
    screens: [
      { kind: 'hill', seed: 141 },
      { kind: 'hill', seed: 142 },
      { kind: 'hill', seed: 143 }
    ],
    camY: -8,
    patches: [
      // The banks close as he goes down: rock breaking out of the hedge line on
      // both sides, then thorns on the low side.
      { x: 12, y: 8, rows: ['\\\\..\\\\'] },
      { x: 12, y: 12, rows: ['..\\\\..'] },
      { x: 26, y: 8, rows: ['\\\\\\\\'] },
      { x: 30, y: 12, rows: ['\\\\\\\\'] },
      { x: 44, y: 8, rows: ['\\\\..\\\\'] },
      { x: 45, y: 12, rows: ['.\\\\..'] },
      // The narrow place: the way is squeezed to a single rut, because the fiend
      // straddles it.
      { x: 66, y: 8, rows: ['\\\\\\\\\\\\'] },
      { x: 68, y: 12, rows: ['\\\\\\\\\\\\'] },
      { x: 72, y: 8, rows: ['\\\\\\\\\\\\'] },
      { x: 73, y: 12, rows: ['\\\\\\\\\\\\'] },
      { x: 70, y: 14, rows: ['g..g'] },
      { x: 30, y: 14, rows: ['o.o....o'] },
      { x: 52, y: 15, rows: ['..g..'] },
      { x: 84, y: 13, rows: ['\\\\..\\\\'] }
    ],
    start: { x: 20 * PG.TILE + 8, y: 10 * PG.TILE + 14 },
    entry: 'act2.humiliation.arrive',
    exitTo: 'act2.shadow',
    // The meeting opens in the throat, two cells short of the fiend's body, so the
    // last of the narrow way is walked with the dragon filling it. It used to open
    // at the mouth of the throat, eight cells off, and the page took the walk up.
    //
    // And there is no walking round him. `hold` shuts the road at his near edge
    // until the duel is won, so no key, tap or path carries a man past a fiend he
    // has not beaten; the band that opens the argument is armed until it has been
    // had, and after that the same stretch of road opens the fight rather than the
    // argument, for a man who lost once and comes back at him.
    hold: { x: 71 * PG.TILE, until: 'apollyonSlain' },
    triggers: [
      { x: 70 * PG.TILE, w: 2 * PG.TILE, scene: 'act2.humiliation.meet',
        once: 'metApollyon', not: ['apollyonSlain'] },
      { x: 70 * PG.TILE, w: 2 * PG.TILE, scene: 'act2.humiliation.talk',
        if: ['metApollyon'], not: ['apollyonSlain', 'apollyonPressed'], reenter: true }
    ],
    cast: [
      // The fiend himself: a dragon with wings like a dragon's and feet like a
      // bear's, drawn from his own 48x48 strip rather than stretched out of a
      // man-sized cell. He faces the way Christian is coming.
      //
      // His strip is drawn head to the left of the cell, which is the opposite of
      // every walking sheet: his `flip` is the turn away from the road, not the
      // turn into it. Without `facesLeft` he stood with his back to Christian the
      // moment any of the world's turns -- a bark, a tap, the resume after a lost
      // duel -- set him facing a man standing west of him.
      { id: 'apollyon', sprite: 'dragon', cellW: 48, cellH: 48, dir: 'left',
        facesLeft: true,
        x: 72 * PG.TILE + 8, y: 10 * PG.TILE + 14,
        scene: 'act2.humiliation.talk',
        // A won duel is won for good: the fiend does not stand in the road again
        // when the valley is walked a second time.
        not: ['apollyonSlain'],
        bark: [
          { say: 'Here will I spill thy soul.', if: ['metApollyon'] },
          { say: 'Whither art thou bound, dreamer?' }
        ] }
    ]
  });
})(window.PG);
