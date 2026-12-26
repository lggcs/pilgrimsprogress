(function (PG) {
  'use strict';

  // The country of Beulah. Bunyan's last place before the river is a land on the
  // borders of heaven: sweet air, birds, the sun up night and day, vineyards with
  // their gates open on the highway, and the city in sight at the end of the road.
  // Nothing here is dangerous, and that is the level: the whole zone is a reward.
  PG.content.entry('a5.beulah',
    'Now I saw in my dream, that by this time the Pilgrims were got over the Enchanted Ground, and entering into the country of Beulah, whose air was very sweet and pleasant, the way lying directly through it, they solaced themselves there for a season.', [2450, 480], 5);
  PG.content.entry('a5.sick',
    'It was builded of pearls and precious stones, also the street thereof was paved with gold; so that by reason of the natural glory of the city, Christian with desire fell sick.', [2480, 470], 5);
  PG.content.entry('a5.vineyard',
    'They are the King\'s, and are planted here for his own delight, and also for the solace of pilgrims.', [2510, 480], 5);
  PG.content.entry('a5.shining',
    'You have but two difficulties more to meet with, and then you are in the city.', [2540, 460], 5);

  PG.content.scene('act5.beulah.arrive', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'enteredBeulah', then: 'again' } },
        { text: 'Now I saw in my dream, that by this time the Pilgrims were got over the Enchanted Ground, and entering into the country of Beulah, whose air was very sweet and pleasant, the way lying directly through it, they solaced themselves there for a season.', who: 'narrator' },
        { text: 'Yea, here they heard continually the singing of birds, and saw every day the flowers appear on the earth, and heard the voice of the turtle in the land. [Isa. 62:4, Song of Solomon 2:10-12]', who: 'narrator' },
        { text: 'In this country the sun shineth night and day; wherefore this was beyond the Valley of the Shadow of Death, and also out of the reach of Giant Despair, neither could they from this place so much as see Doubting Castle.', who: 'narrator' },
        { text: 'Here they were within sight of the city they were going to, also here met them some of the inhabitants thereof; for in this land the Shining Ones commonly walked, because it was upon the borders of heaven.', who: 'narrator' },
        { set: 'enteredBeulah' },
        { journal: 'a5.beulah' },
        { end: true }
      ],
      again: [
        { text: 'The sun stands high and does not go down, and the birds do not stop, and the gate is in sight at the end of the road.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The city seen from the road, and the sickness that comes of wanting it.
  PG.content.scene('act5.beulah.sick', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'fellSick', then: 'after' } },
        { text: 'Now as they walked in this land, they had more rejoicing than in parts more remote from the kingdom to which they were bound; and drawing near to the city, they had yet a more perfect view thereof.', who: 'narrator' },
        { text: 'It was builded of pearls and precious stones, also the street thereof was paved with gold; so that by reason of the natural glory of the city, and the reflection of the sunbeams upon it, Christian with desire fell sick; Hopeful also had a fit or two of the same disease.', who: 'narrator' },
        { text: 'Wherefore, here they lay by it a while, crying out, because of their pangs, If ye find my beloved, tell him that I am sick of love.', who: 'narrator' },
        { set: 'fellSick' },
        { journal: 'a5.sick' },
        { end: true }
      ],
      after: [
        { text: 'The city is still there over the last rise, and looking at it still costs something.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The gardener, the vineyards, and the sleep in the arbours.
  PG.content.scene('act5.beulah.gardener', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'sawVineyards', then: 'after' } },
        { text: 'But, being a little strengthened, and better able to bear their sickness, they walked on their way, and came yet nearer and nearer, where were orchards, vineyards, and gardens, and their gates opened into the highway.', who: 'narrator' },
        { text: 'Now, as they came up to these places, behold the gardener stood in the way, to whom the Pilgrims said, Whose goodly vineyards and gardens are these?', who: 'narrator' },
        { text: 'They are the King\'s, and are planted here for his own delight, and also for the solace of pilgrims.', who: 'gardener' },
        { text: 'So the gardener had them into the vineyards, and bid them refresh themselves with the dainties. [Deut. 23:24] He also showed them there the King\'s walks, and the arbours where he delighted to be; and here they tarried and slept.', who: 'narrator' },
        { text: 'Now I beheld in my dream that they talked more in their sleep at this time than ever they did in all their journey; and being in a muse thereabout, the gardener said even to me, Wherefore musest thou at the matter? It is the nature of the fruit of the grapes of these vineyards to go down so sweetly as to cause the lips of them that are asleep to speak.', who: 'narrator' },
        { set: 'sawVineyards' },
        { journal: 'a5.vineyard' },
        { end: true }
      ],
      after: [
        { text: 'The vines are heavy and the gates of the gardens stand open on the road, and the gardener is at his work among them.', who: 'narrator' }
      ]
    }
  });

  // The two shining men, and the two difficulties left.
  PG.content.scene('act5.beulah.shining', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'metShining', then: 'after' } },
        { text: 'So I saw that when they awoke, they addressed themselves to go up to the city; but, as I said, the reflection of the sun upon the city (for the city was pure gold) was so extremely glorious that they could not, as yet, with open face behold it, but through an instrument made for that purpose.', who: 'narrator' },
        { text: 'So I saw, that as I went on, there met them two men, in raiment that shone like gold; also their faces shone as the light. [Rev. 21:18, 2 Cor. 3:18]', who: 'narrator' },
        { text: 'These men asked the Pilgrims whence they came; and they told them. They also asked them where they had lodged, what difficulties and dangers, what comforts and pleasures they had met in the way; and they told them. Then said the men that met them,', who: 'narrator' },
        { text: 'You have but two difficulties more to meet with, and then you are in the city.', who: 'shining' },
        { text: 'Christian then, and his companion, asked the men to go along with them; so they told them they would. But, said they, you must obtain it by your own faith.', who: 'narrator' },
        { text: 'So I saw in my dream that they went on together, until they came in sight of the gate.', who: 'narrator' },
        { set: 'metShining' },
        { journal: 'a5.shining' },
        { end: true }
      ],
      after: [
        { text: 'The two men in raiment like gold walk with them yet, and the gate stands at the end of the road with the river in front of it.', who: 'narrator' }
      ]
    }
  });

  PG.content.scene('look.vines', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'Vines in rows with the fruit hanging heavy, and a gate in the wall that stands open on the highway, because the King planted them for pilgrims as much as for himself.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act5.beulah', {
    name: 'The Country of Beulah',
    act: 5,
    kind: 'plain',
    music: 'beulah',
    tileset: 'field',
    screens: [
      { kind: 'plain', seed: 277 },
      { kind: 'plain', seed: 278 },
      { kind: 'plain', seed: 279 }
    ],
    camY: -4,
    patches: [
      // The vineyards on both hands, their gates open on the road: rows of vines on
      // trellises, with the wall broken where the highway runs through.
      { x: 8, y: 5, rows: ['h.h.h.h.h.h.h.h.h'] },
      { x: 8, y: 6, rows: ['.b.b.b.b.b.b.b.b.'] },
      { x: 8, y: 7, rows: ['h.h.h.h.h.h.h.h.h'] },
      { x: 8, y: 8, rows: ['.b.b.b.b.b.b.b.b.'] },
      { x: 8, y: 12, rows: ['h.h.h.h.h.h.h.h.h'] },
      { x: 8, y: 13, rows: ['.b.b.b.b.b.b.b.b.'] },
      { x: 8, y: 14, rows: ['h.h.h.h.h.h.h.h.h'] },
      // The garden walls of the King's walks, with an arbour in each.
      { x: 40, y: 5, rows: ['cccccccccccc'] },
      { x: 40, y: 6, rows: ['c..h.h.h..hc'] },
      { x: 40, y: 7, rows: ['c..b.b.b..bc'] },
      { x: 40, y: 8, rows: ['cccc..cccccc'] },
      // The last rise before the gate, so the road climbs to the rim it leaves by.
      { x: 66, y: 12, rows: ['ssssssssssssssssssssssss'] },
      { x: 66, y: 13, rows: ['ssssssssssssssssssssssss'] },
      // The gate of the city standing in sight at the end of the way: the same
      // coursed wall, coping, posts and open wicket the city itself is built from,
      // so the gate Beulah sees on the horizon is the gate Act VI walks through.
      { x: 82, y: 4, rows: ['NNNNNNNN'] },
      { x: 82, y: 5, rows: ['MMMMMMMM'] },
      { x: 82, y: 6, rows: ['MMJKJKMM'] },
      { x: 82, y: 7, rows: ['MML::LMM'] },
      { x: 82, y: 8, rows: ['MML::LMM'] },
      { x: 82, y: 9, rows: ['MML::LMM'] },
      { x: 82, y: 10, rows: ['MML::LMM'] },
      { x: 82, y: 11, rows: ['MML::LMM'] },
      { x: 82, y: 12, rows: ['MMMMMMMM'] }
    ],
    start: { x: 3 * PG.TILE + 8, y: 10 * PG.TILE + 12 },
    entry: 'act5.beulah.arrive',
    // The gate is in sight; the river before it is Act VI's first place.
    exitTo: 'act6.river',
    triggers: [
      { x: 26 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.beulah.sick', once: 'fellSick' },
      { x: 52 * PG.TILE, w: 5 * PG.TILE, scene: 'act5.beulah.gardener', once: 'sawVineyards' },
      { x: 76 * PG.TILE, w: 6 * PG.TILE, scene: 'act5.beulah.shining', once: 'metShining' }
    ],
    props: [
      { id: 'vines', x: 14 * PG.TILE, y: 6 * PG.TILE, look: true,
        scene: 'look.vines', stand: { x: 14 * PG.TILE + 8, y: 8 * PG.TILE + 12 } }
    ],
    cast: [
      // He has walked with him since the fair, and Bunyan has him sick of love
      // here beside Christian -- "Hopeful also had a fit or two of the same
      // disease" -- so Beulah is not the one green country the road crosses
      // alone.
      { id: 'hopeful', sprite: 'hopeful', x: 2 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['hopefulJoined'],
        follow: { gap: 26 }, speed: 62, block: false,
        bark: [
          { say: 'I am sick of love too, brother. It is the sight of the city.', if: ['fellSick'] },
          { say: 'The sun does not go down here. I could walk in this country a long while.' }
        ] },
      { id: 'gardener', sprite: 'shepherd', x: 54 * PG.TILE + 8, y: 8 * PG.TILE + 12,
        scene: 'act5.beulah.gardener',
        bark: [
          { say: 'They are the King\'s, and are planted here for the solace of pilgrims.', if: ['sawVineyards'] },
          { say: 'The gates stand open. Come in and rest a while.' }
        ] },
      { id: 'shining_a', sprite: 'shining', x: 79 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['metShining'],
        bark: [
          { say: 'You must obtain it by your own faith.' }
        ] },
      { id: 'shining_b', sprite: 'shining', x: 81 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['metShining'],
        bark: [
          { say: 'Two difficulties more, and then you are in the city.' }
        ] }
    ]
  });
})(window.PG);
