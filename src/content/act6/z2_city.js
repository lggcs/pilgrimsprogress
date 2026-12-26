(function (PG) {
  'use strict';

  // The last zone in the game. Bunyan takes them up a hill higher than the
  // clouds, and the city's gate is the end of the road: the inscription, the
  // certificates, the King's command to open, and then the transfiguration.
  // Nothing is asked of the player here but the climb and the knocking, and that
  // is right -- the book asks for nothing either, because the two difficulties
  // were the river and the gate, and both are passed by the time the gate opens.
  PG.content.entry('a6.host',
    'Now while they were thus drawing towards the gate, behold a company of the heavenly host came out to meet them; to whom it was said, by the other two Shining Ones, These are the men that have loved our Lord when they were in the world, and that have left all for his holy name.', [2820, 470], 6);
  PG.content.entry('a6.gate',
    'Now, when they were come up to the gate, there was written over it in letters of gold, "Blessed are they that do his commandments, that they may have right to the tree of life, and may enter in through the gates into the city." [Rev. 22:14]', [2840, 460], 6);
  PG.content.entry('a6.city',
    'Now, just as the gates were opened to let in the men, I looked in after them, and, behold, the City shone like the sun; the streets also were paved with gold.', [2860, 450], 6);

  // The host comes out, and the trumpeters with it.
  PG.content.scene('act6.city.host', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'metHost', then: 'again' } },
        { text: 'Now while they were thus drawing towards the gate, behold a company of the heavenly host came out to meet them; to whom it was said, by the other two Shining Ones, These are the men that have loved our Lord when they were in the world, and that have left all for his holy name; and he hath sent us to fetch them, and we have brought them thus far on their desired journey, that they may go in and look their Redeemer in the face with joy.', who: 'narrator' },
        { text: 'Then the heavenly host gave a great shout, saying, "Blessed are they which are called unto the marriage supper of the Lamb." [Rev. 19:9]', who: 'narrator' },
        { text: 'There came out also at this time to meet them, several of the King\'s trumpeters, clothed in white and shining raiment, who, with melodious noises, and loud, made even the heavens to echo with their sound. These trumpeters saluted Christian and his fellow with ten thousand welcomes from the world; and this they did with shouting, and sound of trumpet.', who: 'narrator' },
        { text: 'This done, they compassed them round on every side; some went before, some behind, and some on the right hand, some on the left, (as it were to guard them through the upper regions), continually sounding as they went, with melodious noise, in notes on high: so that the very sight was, to them that could behold it, as if heaven itself was come down to meet them.', who: 'narrator' },
        { text: 'Here also they had the city itself in view, and they thought they heard all the bells therein to ring, to welcome them thereto. But above all, the warm and joyful thoughts that they had about their own dwelling there, with such company, and that for ever and ever. Oh, by what tongue or pen can their glorious joy be expressed! And thus they came up to the gate.', who: 'narrator' },
        { set: 'metHost' },
        { journal: 'a6.host' },
        { end: true }
      ],
      again: [
        { text: 'The trumpeters stand along the road in white, and the city wall is above them, and the gate is open in it.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // The inscription, and the certificates carried in to the King.
  PG.content.scene('act6.city.gate', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { if: { flag: 'knockedGate', then: 'again' } },
        { text: 'Now, when they were come up to the gate, there was written over it in letters of gold, "Blessed are they that do his commandments, that they may have right to the tree of life, and may enter in through the gates into the city." [Rev. 22:14]', who: 'narrator' },
        { text: 'Then I saw in my dream that the Shining Men bid them call at the gate; the which, when they did, some looked from above over the gate, to wit, Enoch, Moses, and Elijah, &c., to whom it was said, These pilgrims are come from the City of Destruction, for the love that they bear to the King of this place.', who: 'narrator' },
        { text: 'And then the Pilgrims gave in unto them each man his certificate, which they had received in the beginning; those, therefore, were carried in to the King, who, when he had read them, said, Where are the men? To whom it was answered, They are standing without the gate.', who: 'narrator' },
        { text: 'The King then commanded to open the gate, "That the righteous nation," said he, "which keepeth the truth, may enter in." [Isa. 26:2]', who: 'narrator' },
        // The gate opens on the King's command and not before: the word is the
        // hinge, so the road through the arch is stone until this line has been
        // read, and stays open for a dream that comes back this way.
        { call: function () { if (PG.world) PG.world.setDoor('knockedGate', true); } },
        { set: 'knockedGate' },
        { journal: 'a6.gate' },
        { end: true }
      ],
      again: [
        { text: 'The writing over the gate is still there in its letters of gold, and the gate is open now, and the light comes out of it onto the road.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  // Inside. The harps, the crowns, the bells, and the last look back at the man
  // who had no certificate -- and then the dream ends, which is where the book
  // ends too.
  PG.content.scene('act6.city.inside', {
    mode: 'stage',
    entry: 'start',
    beats: {
      start: [
        { text: 'Now I saw in my dream that these two men went in at the gate: and lo, as they entered, they were transfigured, and they had raiment put on that shone like gold.', who: 'narrator' },
        { text: 'There was also that met them with harps and crowns, and gave them to them--the harps to praise withal, and the crowns in token of honour.', who: 'narrator' },
        { text: 'Then I heard in my dream that all the bells in the city rang again for joy, and that it was said unto them, "ENTER YE INTO THE JOY OF YOUR LORD."', who: 'narrator' },
        { text: 'I also heard the men themselves, that they sang with a loud voice, saying, "BLESSING AND HONOUR, AND GLORY, AND POWER, BE UNTO HIM THAT SITTETH UPON THE THRONE, AND UNTO THE LAMB, FOR EVER AND EVER." [Rev. 5:13]', who: 'narrator' },
        { text: 'Now, just as the gates were opened to let in the men, I looked in after them, and, behold, the City shone like the sun; the streets also were paved with gold, and in them walked many men, with crowns on their heads, palms in their hands, and golden harps to sing praises withal.', who: 'narrator' },
        { text: 'There were also of them that had wings, and they answered one another without intermission, saying, "Holy, holy, holy is the Lord." [Rev. 4:8] And after that they shut up the gates; which, when I had seen, I wished myself among them.', who: 'narrator' },
        { text: 'Now while I was gazing upon all these things, I turned my head to look back, and saw Ignorance come up to the river side; but he soon got over, and that without half that difficulty which the other two men met with. For it happened that there was then in that place, one Vain-hope, a ferryman, that with his boat helped him over.', who: 'narrator' },
        { text: 'So he, as the other I saw, did ascend the hill, to come up to the gate, only he came alone; neither did any man meet him with the least encouragement. When he was come up to the gate, he looked up to the writing that was above, and then began to knock, supposing that entrance should have been quickly administered to him.', who: 'narrator' },
        { text: 'But he was asked by the men that looked over the top of the gate, Whence came you, and what would you have? He answered, I have eat and drank in the presence of the King, and he has taught in our streets. Then they asked him for his certificate, that they might go in and show it to the King; so he fumbled in his bosom for one, and found none. Then said they, Have you none? But the man answered never a word.', who: 'narrator' },
        { text: 'Then they took him up, and carried him through the air to the door that I saw in the side of the hill, and put him in there. Then I saw that there was a way to hell, even from the gates of heaven, as well as from the City of Destruction. So I awoke, and behold it was a dream.', who: 'narrator' },
        { set: 'enteredCity' },
        { journal: 'a6.city' },
        { end: true }
      ]
    }
  });

  PG.content.scene('look.gatecity', {
    mode: 'inline',
    entry: 'start',
    beats: {
      start: [
        { text: 'The wall of the city runs the length of the hill, and the gate stands open in it, and over the gate the letters of gold: Blessed are they that do his commandments.', who: 'narrator' },
        { end: true }
      ]
    }
  });

  PG.content.zone('act6.city', {
    name: 'The Celestial City',
    act: 6,
    // The one frame in the book made of light rather than weather. It draws from
    // its own kit -- cream sky, gold paving, a jasper wall jointed in gold -- and
    // not from Act I's green hill, because "the City shone like the sun; the
    // streets also were paved with gold" and a grassy verge under that sentence
    // was the whole complaint.
    kind: 'city',
    music: 'city',
    tileset: 'city',
    screens: [
      { kind: 'city', seed: 283 },
      { kind: 'city', seed: 284 }
    ],
    camY: -4,
    patches: [
      // The gate is a gatehouse standing across the lane, and the lane runs
      // through it. The stone is the wall above the arch, rows 4 to 8; the sill
      // is the lane's south row, so the threshold is dressed stone; and the
      // passage is the lane's own two rows for the tower's whole depth, with a
      // jamb at each mouth and the leaf hung in the middle of the vault. A gate
      // drawn as a facade -- a wicket on solid stone -- can be seen and not
      // walked, so the way in here is the road itself.
      { x: 50, y: 4, rows: ['NNNNNNNN'] },
      { x: 50, y: 5, rows: ['MMMMMMMM'] },
      { x: 50, y: 6, rows: ['MMJKJKMM'] },
      { x: 50, y: 7, rows: ['MMMMMMMM'] },
      { x: 50, y: 8, rows: ['MMMMMMMM'] },
      { x: 50, y: 9, rows: ['::::::::'] },
      { x: 50, y: 10, rows: ['::::::::'] },
      { x: 50, y: 11, rows: ['MMMMMMMM'] },
      { x: 50, y: 12, rows: ['MMMMMMMM'] },
      // The city wall carried on past the frame on both sides, so the gate reads
      // as a way into something long and not as a free-standing arch.
      { x: 44, y: 7, rows: ['MMMMMMMMMM'] },
      { x: 44, y: 8, rows: ['MMMMMMMMMM'] },
      { x: 58, y: 7, rows: ['MMMMMMMMMM'] },
      { x: 58, y: 8, rows: ['MMMMMMMMMM'] }
    ],
    start: { x: 3 * PG.TILE + 8, y: 10 * PG.TILE + 12 },
    entry: 'act6.city.host',
    // The leaf, hung across the lane's own two rows in the middle of the vault,
    // with the sill its third cell so an open gate is a threshold and not a hole.
    // Two cells wide, because a city gate is; both carry the one flag -- the same
    // flag the knock sets, as the Wicket Gate's leaf does -- so a dream taken up
    // to the gate before this change comes back to an open one, and loading
    // re-applies it from the flag.
    doors: [
      { flag: 'knockedGate', x: 53, y: 9, shut: ['L', 'L', 'M'], open: [':', ':', 'M'] },
      { flag: 'knockedGate', x: 54, y: 9, shut: ['L', 'L', 'M'], open: [':', ':', 'M'] }
    ],
    // Nothing lies past the gate on this road.
    exitTo: null,
    // The gate is the end of the game: once the certificates are read and the
    // King's command given, the dream closes.
    ending: { flag: 'enteredCity' },
    triggers: [
      { x: 34 * PG.TILE, w: 5 * PG.TILE, scene: 'act6.city.gate', once: 'knockedGate' },
      // Inside the gate, under the arch: he steps past the open leaf and the
      // transfiguration plays with the city's light coming out of the gate he is
      // standing in, which is where Bunyan's dreamer is -- "I looked in after
      // them, and, behold, the City shone like the sun".
      { x: 55 * PG.TILE, w: 3 * PG.TILE, scene: 'act6.city.inside', once: 'enteredCity' }
    ],
    props: [
      { id: 'gate', x: 51 * PG.TILE, y: 7 * PG.TILE, look: true,
        scene: 'look.gatecity', stand: { x: 47 * PG.TILE + 8, y: 10 * PG.TILE + 12 } }
    ],
    cast: [
      // He came over the river with him, and Bunyan has the two of them go in
      // together -- "these two men went in at the gate". A follower, as he is on
      // the bank: the city is the one street in the book where nobody walks alone.
      { id: 'hopeful', sprite: 'hopeful', x: 2 * PG.TILE + 8, y: 10 * PG.TILE + 12,
        if: ['hopefulJoined'],
        follow: { gap: 26, close: 12 }, speed: 62, block: false,
        bark: [
          { say: 'Do you hear it, brother? All the bells in the city are ringing.', if: ['metHost'] },
          { say: 'Brother, I see the gate, and men standing by to receive us.' }
        ] },
      // The host compasses them, "some went before, some behind, and some on the
      // right hand, some on the left", so the two that come out to meet them walk
      // on the lane's two shoulders and leave its centre to the man walking in.
      { id: 'shining_a', sprite: 'shining', x: 36 * PG.TILE + 8, y: 9 * PG.TILE + 12,
        if: ['metFarMen'],
        bark: [{ say: 'They are the men that have loved our Lord, and he hath sent us to fetch them.' }] },
      { id: 'shining_b', sprite: 'shining', x: 27 * PG.TILE + 8, y: 11 * PG.TILE + 12,
        if: ['metFarMen'],
        bark: [{ say: 'Ten thousand welcomes from the world.' }] },
      { id: 'trumpeter_a', sprite: 'shining', x: 41 * PG.TILE + 8, y: 9 * PG.TILE + 12,
        if: ['metHost'],
        bark: [{ say: 'Blessed are they which are called unto the marriage supper of the Lamb.' }] },
      { id: 'trumpeter_b', sprite: 'shining', x: 45 * PG.TILE + 8, y: 11 * PG.TILE + 12,
        if: ['metHost'],
        bark: [{ say: 'Welcome, welcome, ten thousand welcomes.' }] }
    ]
  });
})(window.PG);
