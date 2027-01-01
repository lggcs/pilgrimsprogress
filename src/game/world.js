(function (PG) {
  'use strict';

  const T = PG.TILE;
  const ROWS = 17;
  const SCREEN_TILES = 30;
  // The scene's stones and their landing puffs: one-row strips like every other
  // strip sprite, sized the same way the blitter reads the rest of them.
  const STONE = { cw: 6, ch: 6, frames: 4 };
  const STONE_HIT = { cw: 10, ch: 8, frames: 3 };

  // What a pool of sight takes out of the dark, as distance from its centre over
  // its radius: all of it at the centre, a soft shoulder past half, nothing at
  // the rim. The veil is drawn with this curve and the harness reads it back with
  // `poolKeep`, so the shape of a pool is one number in one place.
  const POOL_STOPS = [[0, 1], [0.55, 0.72], [1, 0]];

  const LEGEND = {
    ' ': { solid: true },
    '.': { t: [0, 0], kind: 0 },
    ',': { v: [[0, 0], [1, 0]], kind: 0 },
    '*': { t: [2, 0], kind: 0 },
    '=': { t: [0, 1], kind: 0 },
    '-': { v: [[0, 1], [1, 1]], kind: 0 },
    '^': { t: [2, 1], solid: true },
    '#': { t: [3, 1], solid: true },
    '~': { t: [0, 2], kind: 1 },
    ';': { v: [[0, 2], [1, 2]], kind: 1 },
    '!': { t: [2, 2], kind: 1 },
    'w': { t: [3, 2], solid: true, kind: 2 },
    ':': { t: [0, 3], kind: 0 },
    '|': { t: [3, 3], solid: true },
    'o': { t: [1, 3], solid: true },
    'D': { t: [2, 3], solid: true },

    // The field kit, ids 33-75 of the field atlas. A hedge, a wall, a cottage and
    // a boulder are solid: things you walk round. The bog's own ground -- reeds,
    // sedge, churned mud, pools, a sunken beam, a mud bank -- keeps kind 1 so the
    // slough still takes the player's feet, and only the old stepping stones are
    // kind 0.
    'a': { t: [0, 5], solid: true },
    'b': { t: [1, 5], solid: true },
    'c': { t: [6, 4], solid: true },
    'd': { t: [7, 4], solid: true },
    'e': { t: [4, 5], solid: true },
    'g': { t: [2, 5], solid: true },
    'h': { t: [5, 5], solid: true },
    'i': { t: [3, 5], solid: true },
    'j': { t: [2, 9], solid: true },
    'k': { t: [4, 8], solid: true },
    'l': { t: [1, 8], solid: true },
    'm': { t: [2, 8], solid: true },
    'n': { t: [3, 8], solid: true },
    'p': { t: [6, 5], solid: true },
    'q': { t: [5, 8], solid: true },
    's': { t: [7, 5], solid: true },
    't': { t: [3, 6], solid: true },
    'u': { t: [4, 6], solid: true },
    'v': { t: [0, 4], solid: true },
    'y': { t: [1, 4], solid: true },
    'A': { t: [2, 4], solid: true },
    'E': { t: [3, 4], solid: true },
    'G': { t: [4, 4], solid: true },
    'H': { t: [1, 9], solid: true },
    'I': { t: [5, 4], solid: true },
    'J': { t: [5, 6], solid: true },
    'K': { t: [6, 6], solid: true },
    'L': { t: [7, 6], solid: true },
    'M': { t: [6, 8], solid: true },
    'N': { t: [7, 8], solid: true },
    'O': { t: [0, 7], solid: true },
    'P': { t: [1, 7], solid: true },
    'Q': { t: [0, 9], solid: true },
    'U': { t: [0, 6], kind: 0 },
    'V': { t: [1, 6], kind: 1 },
    'Y': { t: [5, 7], kind: 1 },
    'Z': { t: [0, 8], kind: 1 },
    '0': { t: [3, 7], solid: true },
    '1': { t: [4, 7], solid: true },
    '2': { t: [7, 7], kind: 1 },
    '3': { t: [6, 7], kind: 1 },
    '4': { t: [2, 7], kind: 1 },
    '5': { t: [2, 6], kind: 0 },

    // The town kit, ids 76-86: brick, sash, slate roof, chimney, lamp, railings,
    // trough, shopfront and the painted plinth a terrace stands on.
    '6': { t: [3, 9], solid: true },
    '(': { t: [6, 9], solid: true },
    ')': { t: [7, 9], solid: true },
    '/': { t: [0, 10], solid: true },
    '?': { t: [1, 10], solid: true },
    '<': { t: [2, 10], solid: true },
    '&': { t: [3, 10], solid: true },
    '%': { t: [4, 10], solid: true },
    '9': { t: [5, 10], solid: true },

    // The village kit, ids 89-105: a wall in stock brick and one in render, a sash
    // and a doorway dressed in stone so one of each fits any wall, and slate in
    // three weatherings -- the cool blue-grey the kit is drawn in, a sun-bleached
    // pale and a soot-dark -- each as a field, an eave, and the stack that rises
    // through it. Roofs came from different quarries and aged at different rates,
    // so the tones are what tells one house's roof from the next while every roof
    // stays slate.
    ']': { t: [0, 11], solid: true },  // 89  roof, cool field
    '{': { t: [1, 11], solid: true },  // 90  roof, cool eave
    '}': { t: [2, 12], solid: true },  // 99  roof, pale field
    '@': { t: [3, 12], solid: true },  // 100 roof, pale eave
    'x': { t: [6, 12], solid: true },  // 103 stack, pale
    '[': { t: [4, 12], solid: true },  // 101 roof, dark field
    '8': { t: [5, 12], solid: true },  // 102 roof, dark eave
    '$': { t: [7, 12], solid: true },  // 104 stack, dark
    'z': { t: [5, 11], solid: true },  // 94  render
    '_': { t: [0, 12], solid: true },  // 97  sash, stone dressed
    '`': { t: [1, 12], solid: true },  // 98  door
    '7': { t: [0, 13], solid: true },  // 105 door, upper

    // The hill past the wicket, ids 107-109: the rock the hill is made of, and the
    // Sepulchre cut into that same rock -- a head and a mouth, because the mouth
    // is a doorway two tiles tall and the book's burden goes in at it.
    "'": { t: [2, 13], solid: true },   // 107 tomb mouth
    '"': { t: [3, 13], solid: true },   // 108 tomb mouth, upper
    '\\': { t: [4, 13], solid: true },  // 109 rock face

    'F': { t: [0, 0], kind: 0, interior: true },
    'f': { v: [[0, 0], [1, 0]], kind: 0, interior: true },
    'R': { t: [2, 0], kind: 0, interior: true },
    'W': { t: [3, 0], solid: true, interior: true },
    'T': { t: [0, 1], solid: true, interior: true },
    'B': { t: [1, 1], solid: true, interior: true },
    'S': { t: [2, 1], solid: true, interior: true },
    'C': { t: [3, 1], solid: true, interior: true },
    '+': { t: [0, 2], solid: true, interior: true },
    'X': { t: [1, 2], solid: true, interior: true },
    '>': { t: [2, 2], kind: 0, interior: true },
    'r': { t: [3, 2], kind: 0, interior: true }
  };

  function edge(seed, x, y, n) {
    return PG.util.hash2(x, y, seed + n);
  }

  // Vanity Fair is not built of the town's kit. Bunyan's fair is "kept all the
  // year long" out of poles and cloth by men selling titles and souls, so its
  // atlas carries canvas, bunting, boards and straw and no masonry at all -- the
  // one stone in it is the plinth the great one's scaffold stands on. The chars
  // live here, beside the generator that lays them, and are merged in only for a
  // zone that declares tileset 'fair'.
  const FAIR_LEGEND = {
    'k': { t: [0, 4], solid: true },   // 33 sky
    '1': { t: [1, 4], solid: true },   // 34 far tents
    '2': { t: [2, 4], solid: true },   // 35 far tents, low
    '3': { t: [3, 4], solid: true },   // 36 far tents, oxblood
    'Z': { t: [4, 4], solid: true },   // 37 inside a booth
    'z': { t: [5, 4], solid: true },   // 38 canvas, night

    'A': { t: [0, 1], solid: true },   // 9  awning, oxblood
    'B': { t: [1, 1], solid: true },   // 10 awning, ochre
    'C': { t: [2, 1], solid: true },   // 11 awning, baize
    'a': { t: [3, 1], solid: true },   // 12 valance, oxblood
    'b': { t: [4, 1], solid: true },   // 13 valance, ochre
    'c': { t: [5, 1], solid: true },   // 14 valance, baize
    'P': { t: [6, 1], solid: true },   // 15 pole
    'L': { t: [7, 1], solid: true },   // 16 pole and lantern

    'H': { t: [0, 2], solid: true },   // 17 counter
    'D': { t: [1, 2], solid: true },   // 18 counter, cloth
    'S': { t: [2, 2], solid: true },   // 19 board
    'T': { t: [3, 2], solid: true },   // 20 board, painted
    'u': { t: [4, 2], solid: true },   // 21 bunting
    'W': { t: [5, 2], solid: true },   // 22 wares on a rail
    'X': { t: [6, 2], solid: true },   // 23 crate
    'O': { t: [7, 2], solid: true },   // 24 barrel

    'E': { t: [0, 3], solid: true },   // 25 scaffold beam
    'F': { t: [1, 3], solid: true },   // 26 scaffold post
    'K': { t: [2, 3], solid: true },   // 27 hall boards
    'J': { t: [3, 3], solid: true },   // 28 hall, lit
    'I': { t: [4, 3], solid: true },   // 29 hall cornice
    'Q': { t: [5, 3], solid: true },   // 30 plinth
    'R': { t: [6, 3], solid: true },   // 31 hurdle pen
    'Y': { t: [7, 3], solid: true },   // 32 straw heap

    '.': { t: [2, 0] },                // 3  setts
    ',': { v: [[2, 0], [3, 0]] },      // 3/4 setts with straw
    'm': { t: [0, 0] },                // 1  mud
    'w': { t: [1, 0] },                // 2  mud, standing water
    'n': { t: [4, 0] },                // 5  straw and muck
    'v': { t: [5, 0] }                 // 6  worn verge
  };

  // The Celestial City is the one frame in the book with no green in it, so it
  // has a kit of its own rather than a recoloured hill. Bunyan's last page is
  // light: "the City shone like the sun; the streets also were paved with gold",
  // and the writing over the gate is "in letters of gold". Its atlas (drawn by
  // tools/build-city.py from tools/city-specs.py) is a cream sky with gold dust
  // in it, the city's towers over a jasper wall jointed in gold, the inscription
  // band, a pearl leaf, and a street of gold paving. Merged in only for a zone
  // that declares tileset 'city', so nothing of Act I's turf, hedge or boulder is
  // in reach of the last level.
  const CITY_LEGEND = {
    'k': { t: [0, 0], solid: true },   // 1  sky
    '1': { t: [1, 0], solid: true },   // 2  sky, lit horizon
    '2': { t: [2, 0], solid: true },   // 3  glory
    '3': { t: [3, 0], solid: true },   // 4  far spire
    '4': { t: [4, 0], solid: true },   // 5  far dome
    '5': { t: [5, 0], solid: true },   // 6  far wall
    '=': { t: [6, 0], kind: 0 },       // 7  street, lit
    '-': { v: [[6, 0], [7, 0]], kind: 0 },  // 7/8 street
    '.': { t: [0, 1], kind: 0 },       // 9  paving
    ',': { v: [[0, 1], [1, 1]], kind: 0 },  // 9/10 paving, scattered
    'h': { t: [2, 1], kind: 0 },       // 11 paving, light pool
    ':': { t: [3, 1], kind: 0 },       // 12 threshold
    'b': { t: [4, 1], solid: true },   // 13 kerb
    'M': { t: [5, 1], solid: true },   // 14 jasper
    'N': { t: [6, 1], solid: true },   // 15 crest
    'J': { t: [7, 1], solid: true },   // 16 inscription, upper
    'K': { t: [0, 2], solid: true },   // 17 inscription, lower
    'L': { t: [1, 2], solid: true },   // 18 gate leaf
    'p': { t: [2, 2], kind: 0 },       // 19 paving, worn
    '6': { t: [3, 2], solid: true }    // 20 radiance
  };

  // A terrace is a row of houses, not a row of bands. Each plan's widths share
  // their party walls, so a plan sums to 35 and the terrace is 30 columns wide;
  // the seam between two screens therefore always falls on a party wall. Each
  // house then decides its own height, its own door bay and whether it keeps a
  // shop, from its own seed.
  const TOWN_PLANS = [
    [6, 6, 6, 6, 6, 5],
    [7, 6, 5, 6, 6, 5],
    [5, 7, 6, 6, 6, 5],
    [6, 5, 7, 6, 6, 5],
    [5, 6, 6, 7, 6, 5],
    [6, 6, 5, 6, 7, 5]
  ];

  // Which house a column belongs to, and where the column sits inside it. A
  // width of 6 spans columns 0-5 and the next house starts at column 5, so the
  // party wall is one column that both houses share rather than two brick
  // columns pretending to be a gap.
  function townHouse(seed, x) {
    const plan = TOWN_PLANS[seed % TOWN_PLANS.length];
    let i = 0;
    let left = 0;
    while (i < plan.length - 1 && x > left + plan[i] - 1) {
      left += plan[i] - 1;
      i++;
    }
    return { i, w: plan[i], lx: x - left };
  }

  // A street has the grammar of its era, so the materials are the era's, not a
  // sampler: stock brick or stucco, slate over both, a white sash in a stone
  // surround on every upper floor, and a panelled door in the same surround. Two
  // walls, one roof, one window. What makes the houses different is their width,
  // their height, which bay holds the door and whether they keep a shop.
  const TOWN_WALLS = [
    { wall: '6', sash: '_', door: '`', plinth: '9' },
    { wall: 'z', sash: '_', door: '`', plinth: 'z' }
  ];
  // Three weatherings of one slate. Each house takes one by its index, so a
  // neighbour never wears the same roof and the row reads as several roofs under
  // one material -- which is how a street of re-roofed houses actually looks.
  const ROOFS = [
    { field: ']', eave: '{', stack: '/' },  // cool: the blue-grey the kit is drawn in
    { field: '}', eave: '@', stack: 'x' },  // pale: sun-bleached
    { field: '[', eave: '8', stack: '$' }   // dark: soot and Welsh slate
  ];
  const DOOR_HEAD = '7';

  // What one house decides for itself: how many storeys, which wall, which roof,
  // which bays carry windows and where the front door stands. The wall alternates
  // with the house and the roof tone cycles through three, so two neighbours never
  // match on either, and the eave steps with the storeys.
  function townStyle(seed, i, w) {
    const three = edge(seed, i, 0, 5) < 0.55;
    const eave = three ? 2 : 3;
    const bays = w >= 6 ? [2, w - 2] : [2];
    return {
      three,
      eave,
      bays,
      wall: TOWN_WALLS[i % TOWN_WALLS.length],
      roof: ROOFS[i % ROOFS.length],
      door: bays[edge(seed, i, 2, 6) < 0.5 ? 0 : bays.length - 1],
      shop: w >= 6 && edge(seed, i, 3, 7) < 0.34
    };
  }

  // Each outdoor screen is three bands: a solid top (the thing you cannot walk
  // through -- a hedgerow, a row of cottage roofs, a wall, or the mountain), the
  // road on rows 9-11, and the verge under it. The generator lays those bands and
  // a light scatter; every shape with a silhouette -- a cottage, a well, a cross,
  // a stump -- is a patch the zone authors, so a zone reads as a place and not as
  // a seed.
  function tileAt(kind, seed, x, y) {
    const h = edge(seed, x, y, 1);
    const g = edge(seed, x, y, 2);
    const road = y >= 9 && y <= 11;

    if (kind === 'mire') {
      // The road across the mire is mire. A dry road let a player walk the whole
      // slough without sinking, so Help never arrived at all.
      if (road) return h < 0.45 ? ';' : '~';
      if (y <= 1) return h < 0.55 ? '1' : 'a';
      if (y === 2) return h < 0.45 ? '4' : 'Y';
      if (y >= 15) return h < 0.55 ? '4' : '~';
      if (g < 0.05) return '0';
      if (g < 0.09) return '2';
      if (g < 0.15) return 'Y';
      if (g < 0.19) return 'V';
      if (g < 0.25) return 'Z';
      if (g < 0.28) return '3';
      return h < 0.45 ? ';' : '~';
    }

    if (kind === 'plain') {
      if (y <= 1) return h < 0.82 ? 'a' : 'b';
      if (y === 2) return h < 0.55 ? 'U' : (h < 0.92 ? '.' : 's');
      if (road) return h < 0.5 ? '=' : '-';
      if (y >= 15) return h < 0.12 ? 'o' : (h < 0.5 ? '.' : ',');
      if (g < 0.035) return 'U';
      if (g < 0.05) return 's';
      if (g < 0.075) return '*';
      return h < 0.5 ? '.' : ',';
    }

    if (kind === 'town') {
      // A Victorian terrace seen from the road, composed house by house. A house
      // is brick at its party walls, a sash in each window bay, one front door in
      // a bay of the ground floor, and a stack on the party wall at its right. A
      // tall house is three storeys and a cottage two, so the eave line steps
      // along the street; a shop gives the ground floor to a window. Laying the
      // terrace a row at a time instead put a pane wherever the hash happened to
      // fall, which read as scattered windows on one very long wall.
      const house = townHouse(seed, x);
      const s = townStyle(seed, house.i, house.w);
      const party = house.lx === 0 || house.lx === house.w - 1;
      const bay = s.bays.indexOf(house.lx) >= 0;

      if (y < s.eave) {
        // A stack stands on the party wall a house ends with; the other party
        // column is the seam between two screens, where a stack would have no
        // wall behind it on the next one. It sits one course up from the eave so
        // it breaks through the roof proper rather than the gutter.
        if (party && house.lx === house.w - 1 && y === s.eave - 1) return s.roof.stack;
        return s.roof.field;
      }
      if (y === s.eave) return s.roof.eave;
      if (y <= 6) {
        if (party || !bay) return y === 6 ? s.wall.plinth : s.wall.wall;
        // A doorway is two tiles tall -- the head over the door, then the door --
        // because a door in one 16-px tile came up to the dreamer's waist. The rest
        // of the bay is the same sash on every floor.
        if (y === 6) {
          if (house.lx === s.door) return s.wall.door;
          if (s.shop) return '%';
        }
        if (y === 5 && house.lx === s.door) return DOOR_HEAD;
        return s.wall.sash;
      }
      if (y === 7) {
        // Lamps stand where two houses meet, but only on the party wall a house
        // ends with: the other party column is the seam between two screens, and
        // a lamp there would be a lamp with no wall behind it on the next screen.
        if (house.lx === house.w - 1 && house.i % 2 === 0) return '?';
        return h < 0.9 ? '-' : ':';
      }
      if (y >= 8 && y <= 10) return h < 0.92 ? ':' : '-';
      if (y === 11) return party ? '<' : (h < 0.85 ? '-' : ':');
      // The near side of the street: the backs of the houses behind you, so the
      // frame ends on slate and a course of brick rather than on a field of
      // asphalt. The backs wear the same weathering as the front, so the street
      // never reads as two colours of roof.
      if (y === 14) return party ? s.roof.stack : s.roof.field;
      if (y === 15) return s.roof.eave;
      if (y === 16) return s.wall.wall;
      return h < 0.9 ? '-' : ':';
    }

    if (kind === 'gate') {
      // A walled approach: one coursed wall along the top of the map, capped. The
      // gate itself is a patch, so the zone decides where its wicket stands.
      if (y === 0) return 'N';
      if (y <= 3) return 'M';
      if (road) return ':';
      return h < 0.5 ? '.' : ',';
    }

    if (kind === 'pasture') {
      // The Delectable Mountains are Immanuel's land and a sheep walk, not the
      // cliff at Sinai: a crest along the top of the frame, the field under it,
      // a rail along the top of the field, and the highway under the rail. What
      // the camera lifts to is rows 3-11, so the crest, the rail, the grass the
      // flock grazes and the road are all of it a player ever sees.
      if (y <= 2) return h < 0.5 ? 'u' : 'q';
      if (y === 3) {
        // A rolling crest, not a ruled line: peaks about every ninth column with
        // saddles between them, so the skyline is a hillside and not a wall.
        const p = edge(seed, Math.floor(x / 3), 0, 5);
        return p > 0.45 ? 'u' : 't';
      }
      if (y === 4) return g < 0.04 ? 'l' : (h < 0.5 ? '.' : ',');
      // The rail: a post every ninth column, the rail running on between.
      if (y === 5) return x % 9 === 4 ? 'd' : 'c';
      if (y <= 8) return g < 0.012 ? 'l' : (h < 0.5 ? '.' : ',');
      if (road) return h < 0.5 ? '=' : '-';
      if (y === 12) return g < 0.06 ? 'l' : (h < 0.45 ? 'o' : ',');
      if (y <= 14) return h < 0.5 ? ',' : '.';
      return h < 0.35 ? 'o' : '.';
    }

    if (kind === 'mount') {
      // The foot of Sinai: a cliff hanging over the way for the whole crossing,
      // with grass on its shoulder so it is a mountain and not a wall.
      if (y <= 1) return h < 0.6 ? 'u' : 'q';
      if (y <= 4) return h < 0.7 ? 't' : 'q';
      if (road) return h < 0.5 ? '=' : '-';
      if (y >= 15) return h < 0.4 ? 'o' : '.';
      if (g < 0.05) return 'l';
      return h < 0.5 ? '.' : ',';
    }

    if (kind === 'hill') {
      // The way up to the cross. The highway is fenced on either side with a wall,
      // and Bunyan names that wall Salvation, so the road here is a walled lane
      // climbing through green: rock breaking out of the bank above it, flowers
      // and boulders on the ground falling away below. The wall is what makes the
      // climb read as a way and not as a field with a cross dropped in it.
      //
      // Its green is plants: 'g' is this zone's sapling and 'i' its wildflower,
      // declared in the zone because the hill had been dressed out of the signpost
      // cells and every bank came up in posts with arms on them.
      if (y <= 1) return h < 0.42 ? 'j' : (g < 0.18 ? 'p' : '\\');
      if (y <= 5) {
        if (g < 0.05) return 'g';
        if (g < 0.11) return 'i';
        if (g < 0.14) return '*';
        if (g < 0.18) return 'j';
        return h < 0.5 ? '.' : ',';
      }
      if (y <= 7) {
        if (g < 0.05) return 'i';
        if (g < 0.1) return '*';
        return h < 0.5 ? '.' : ',';
      }
      if (y === 8) return 'b';
      if (y <= 11) return h < 0.86 ? '=' : '-';
      if (y === 12) return 'b';
      if (y === 13) return h < 0.12 ? 'i' : (h < 0.5 ? '.' : ',');
      if (y === 14) return g < 0.12 ? 'o' : (h < 0.5 ? '.' : ',');
      return h < 0.07 ? 'o' : (g < 0.06 ? 'p' : (h < 0.5 ? '.' : ','));
    }

    if (kind === 'fair') {
      // A fair is not a street. The square is open -- five walkable rows where the
      // town gives three -- because a fair is a place people stand about in. The
      // skyline is a ridge of far tents and smoke, then a line of bunting, then the
      // near booths: canvas awnings on poles, a boarded row over every other
      // booth, the counter at head height and the dark of the booth behind it.
      const idx = Math.floor(x / 6);
      const lx = x % 6;
      const cloth = (idx + seed) % 3;

      if (y === 0) return 'k';
      if (y === 1) {
        if (edge(seed, x, 1, 3) > 0.92) return '3';
        return x % 5 < 3 ? '1' : '2';
      }
      if (y === 2) {
        // The row boards hang over every other booth; the bunting runs between
        // them, which is the one thing in the fair the city can never wear.
        if (lx === 2 && idx % 2 === 0) return idx % 4 === 0 ? 'T' : 'S';
        return 'u';
      }
      if (y === 3) {
        if (lx === 0) return idx % 3 === 0 ? 'L' : 'P';
        return cloth === 0 ? 'A' : (cloth === 1 ? 'B' : 'C');
      }
      if (y === 4) {
        if (lx === 0) return 'P';
        return cloth === 0 ? 'a' : (cloth === 1 ? 'b' : 'c');
      }
      if (y === 5) return 'Z';
      if (y === 6) {
        if (lx === 0 && idx % 3 === 1) return 'X';
        return idx % 2 === 0 ? 'H' : 'D';
      }
      if (y <= 11) {
        // Setts underfoot, straw trodden off the booths, and the puddles the town
        // throws its water into.
        const g2 = edge(seed, x, y, 4);
        if (g2 < 0.055) return 'm';
        if (g2 < 0.075) return 'w';
        if (y === 7 && h < 0.34) return 'n';
        return h < 0.45 ? '.' : ',';
      }
      if (y === 12) return h < 0.72 ? 'n' : (h < 0.82 ? 'm' : 'v');
      if (y === 13) {
        // The near side of the square: crates, barrels, a pen for the animals the
        // fair keeps, and heaps of straw.
        const q = edge(seed, x, 13, 6);
        if (q < 0.28) return 'X';
        if (q < 0.5) return 'O';
        if (q < 0.72) return 'R';
        return 'Y';
      }
      if (y === 14) return x % 4 === 0 ? 'W' : 'z';
      return 'z';
    }

    if (kind === 'city') {
      // The last frame in the book, and the only one not made of weather. Bunyan's
      // city is light: a cream sky with gold dust in it, the towers and domes of
      // the city standing on the far wall, the near wall jasper with a gold crest,
      // and the road the gold paving the book says the streets are. Four rows of
      // sky above, because a city seen over a wall has to be seen over something,
      // and a solid band of stone across the frame is a wall nobody looks past.
      if (y <= 4) return h < 0.42 ? '2' : 'k';
      if (y <= 6) {
        // Towers in threes: a spire, a dome, and the light between them. The tile
        // below a tower is the far wall, so each tower is a body standing on the
        // city's own wall instead of a shape floating in the sky -- and the gap
        // columns stay sky, so the skyline is a city and not a stripe of stone.
        const p = edge(seed, Math.floor(x / 3), 1, 5);
        if (y === 6) return p > 0.52 ? '5' : (h < 0.42 ? '2' : 'k');
        if (p > 0.74) return '3';
        if (p > 0.52) return '4';
        return h < 0.42 ? '2' : 'k';
      }
      if (y === 7) return 'N';
      if (y === 8) return 'M';
      if (road) return h < 0.04 ? 'h' : (h < 0.88 ? '=' : '-');
      if (y === 12) return 'b';
      if (h < 0.08) return 'h';
      if (h < 0.2) return 'p';
      return h < 0.6 ? '.' : ',';
    }

    if (kind === 'interior') {
      if (y <= 2) return 'W';
      if (y === 3) return h < 0.5 ? 'F' : 'f';
      return h < 0.04 ? 'r' : h < 0.5 ? 'F' : 'f';
    }
    return '.';
  }

  function genScreen(kind, seed) {
    const rows = [];
    for (let y = 0; y < ROWS; y++) {
      let line = '';
      for (let x = 0; x < SCREEN_TILES; x++) line += tileAt(kind, seed, x, y);
      rows.push(line);
    }
    return rows;
  }

  const world = {
    zone: null,
    map: null,
    player: null,
    actors: [],
    props: [],
    talking: false,
    fade: 0,
    fadeDir: 0,
    pendingTalk: null,
    pendingEnter: null,
    pendingUse: null,
    enterTarget: null,
    enterSpawn: null,
    enterThen: null,
    // An arm held on him past the last rail: the fair walks him to the crowd's
    // edge and keeps him there while the fire is lit, and a man who could walk
    // out of that was never brought to watch it.
    held: false,
    bark: null,
    barkCool: 0,
    caption: null,
    drowse: 0,
    drowseWarned: false,
    helpActor: null,
    helpWalk: false,
    frameLift: null,
    greetActor: null,
    greetMeeting: null,
    greetLine: [],
    greetParty: [],
    walkBacking: false,
    fadeSpot: null,
    fadeThen: null,
    shadow: 0,
    // The valley's weather: the dark lifts to true daylight over the morning
    // beat, and the mud bursts where he goes off the road are short-lived.
    dawn: 0,
    dawnOn: false,
    dawnSec: 2.4,
    splashes: [],
    titleT: 0,
    exitArmed: false,
    endingShown: false,
    chimneys: [],
    smoke: [],
    smokeT: 0,
    // Stones a scene has thrown, the puffs where they land, and the short jolts
    // they deal the man at the post. They live outside the cast because a stone
    // is not a body: it has a start, a parabola and an end.
    thrown: [],
    puffs: [],
    jolts: [],

    genRows(z) {
      const specs = z.screens || [{ kind: z.kind || 'plain', seed: 1 }];
      let rows = new Array(ROWS).fill('');
      for (let i = 0; i < specs.length; i++) {
        const s = typeof specs[i] === 'string' ? { kind: specs[i], seed: i + 1 } : specs[i];
        const scr = genScreen(s.kind, s.seed || i + 1);
        for (let y = 0; y < ROWS; y++) rows[y] += scr[y];
      }
      // authored overrides: patches of text placed at a tile offset
      (z.patches || []).forEach((p) => {
        const lines = p.rows;
        for (let y = 0; y < lines.length; y++) {
          const r = p.y + y;
          rows[r] = rows[r].slice(0, p.x) + lines[y] + rows[r].slice(p.x + lines[y].length);
        }
      });
      return rows;
    },

    // The three figures the book gives him, in its own order: the load until the
    // cross, the change of raiment the Shining Ones put on him there, and the
    // armour of palace Beautiful. The roll is a document, not a garment -- a
    // missing one never means the load has come back, which is what a roll-keyed
    // fallback said every time a zone was jumped into.
    road() {
      // A beaten man walks out of Doubting Castle in the armour he was beaten in:
      // `wounded` is the castle's flag and the gate puts it back, because the
      // sheet is a state of the road and not a costume for one room.
      if (PG.flags.has('wounded')) return { sprite: 'christian_wounded', speed: 62 };
      // The sword leaves the sheath for the one meeting the book fights. `drawn` is
      // the valley's, set when Apollyon straddles the way and put back by the scene
      // that lays him, so the road before and after carries it on the hip.
      if (PG.flags.has('armoured') && PG.flags.has('drawn'))
        return { sprite: 'christian_drawn', speed: 76 };
      if (PG.flags.has('armoured')) return { sprite: 'christian_armoured', speed: 76 };
      if (PG.flags.has('crossed')) return { sprite: 'christian_raiment', speed: 72 };
      return { sprite: 'christian_burden', speed: 56 };
    },

    // The live figure, for the scenes that change the road under him: the cross
    // that takes the load, the armoury that puts the steel on. Nothing else
    // should write `player.sprite` by hand, and nothing writes the speaker table.
    dress() {
      if (!this.player) return null;
      const r = this.road();
      this.player.sprite = r.sprite;
      this.player.speed = r.speed;
      return r.sprite;
    },

    // A body that changes inside a scene rather than at a zone's edge. The cast
    // only dresses an actor when the room loads, so the man who was beaten in the
    // dungeon would stand there unmarked until the next door; Hopeful is beaten
    // with him, and `dressActor` is how the beating reaches the sheet he stands in.
    dressActor(id, sprite) {
      if (!id || !sprite) return false;
      const a = this.actors.filter((x) => x.id === id)[0];
      if (!a) return false;
      a.sprite = sprite;
      return true;
    },

    // The live figure, for the scenes that change the road under him: the cross
    // that takes the load, the armoury that puts the steel on. Nothing else
    // should write `player.sprite` by hand, and nothing writes the speaker table.
    dress() {
      if (!this.player) return null;
      const r = this.road();
      this.player.sprite = r.sprite;
      this.player.speed = r.speed;
      return r.sprite;
    },

    load(zoneId, opts) {
      const z = PG.content.getZone(zoneId);
      if (!z) { console.warn('missing zone ' + zoneId); return false; }
      opts = opts || {};
      // A duel belongs to the road it was fought on. Changing zones, or a test
      // running the scenes in a row, must not leave the valley's overlay on the
      // next place.
      if (PG.battle && PG.battle.active) PG.battle.stop();
      this.zone = z;
      this.actors = [];
      // Which re-enterable bands the dreamer is already standing in. It belongs to
      // the ground, not to the zone definition, so walking into the gate a second
      // time in the same session is a fresh approach and not a spent one.
      this.trigIn = {};
      this.props = (z.props || []).slice();
      // A walk-in belongs to the mire it started in: leaving mid-rescue must not
      // leave a reference that opens the next zone's help scene.
      this.helpActor = null;
      this.helpWalk = false;
      this.frameLift = null;
      // A greeting belongs to the zone that staged it: a walk-in left unfinished
      // must not open the next place's meeting.
      this.greetActor = null;
      this.greetMeeting = null;
      this.greetLine = [];
      this.greetParty = [];
      this.walkBacking = false;
      this.fadeSpot = null;
      this.fadeThen = null;
      this.talking = false;
      this.pendingTalk = null;
      this.pendingEnter = null;
      this.pendingUse = null;
      this.enterTarget = null;
      this.enterSpawn = null;
      this.enterThen = null;
      this.held = false;
      this.bark = null;
      this.barkCool = 0;
      // A strip of road-talk and a sleeper's weight belong to the stretch that
      // wrote them: neither follows him into the next place. Neither does an arm
      // on his: a walk is laid in the room it was laid in, and rails left over
      // from the last zone would step into this one and fade him out of it.
      this.caption = null;
      this.rails = null;
      this.drowse = 0;
      this.drowseWarned = false;
      // Pliable leaves once, at the moment Help draws Christian out. This records
      // that the attempt has been made, so the walk west is not ordered again.
      this.pliableSent = false;
      this.dawn = (z.mechanic === 'shadow' && PG.flags.has('shadowMorning')) ? 1 : 0;
      this.dawnOn = false;
      this.dawnSec = 2.4;
      this.splashes = [];
      this.shadow = z.mechanic === 'shadow' ? this.shadowDark() : 0;
      this.exitWalking = false;
      // The closing card belongs to one visit. Without this a second journey
      // reaches the city with the card already spent and the dream never ends.
      this.endingShown = false;
      // Going under belongs to the crossing that wrote it. Nothing else in the
      // book puts him below the surface, and a level loaded after a scene left it
      // running must not open with him drowned.
      this.underT = 0;
      this.fade = 0;
      // A fade belongs to the place it was fading out of. A load that kept
      // `fadeDir` was still changing screens in the room it had just left: the
      // black stayed up and the next zone's opening frame never ran.
      this.fadeDir = 0;
      this.titleT = 2.4;

      const rows = z.rows || this.genRows(z);
      // A tileset may bring its own chars. The fair's canvas and the city's gold
      // are merged over the shared legend only for a zone that declares them, so a
      // zone that borrows the field kit never has either in reach -- and the city's
      // turf, hedge and boulder are the ones that must never come back.
      const own = z.tileset === 'fair' ? FAIR_LEGEND
        : (z.tileset === 'city' ? CITY_LEGEND : null);
      const legend = Object.assign({}, LEGEND, own, z.legend || {});
      const img = PG.assets.img('tiles_' + (z.tileset || 'field'));
      this.map = PG.tilemap.build({ rows, legend, zone: z }, img);
      this.applyDoors();

      // Chimney smoke. A still sky over a lit terrace reads as a photograph, and
      // the puffs cost one fillRect each. They are seeded from the chimney tiles
      // the generator actually laid, so a zone without chimneys (the plain, the
      // mire) gets none for free.
      this.chimneys = [];
      this.smoke = [];
      this.smokeT = 0.2;
      this.thrown = [];
      this.puffs = [];
      this.jolts = [];
      const m = this.map;
      // Smoke rises from a stack, and a stack wears the house's weathering, so
      // three tiles count, not one.
      const stacks = {};
      ROOFS.forEach((r) => {
        const t = LEGEND[r.stack].t;
        stacks[t[1] * 8 + t[0] + 1] = true;
      });
      for (let ty = 0; ty < m.h; ty++) {
        // Only the far terrace smokes: the near side's stacks are on rows 14-16,
        // behind the player, so a puff from one would climb out of the frame with
        // no chimney in sight to explain it.
        if (ty > 8) break;
        for (let tx = 0; tx < m.w; tx++) {
          if (stacks[m.grid[ty * m.w + tx]]) this.chimneys.push({ x: tx * T + 8, y: ty * T + 3 });
        }
      }

      // A start that lands outside the map or inside a wall leaves the dreamer
      // invisible and unable to move, so an override (a save written against an
      // older, bigger layout, or a caller passing coordinates) is only honoured
      // when it is somewhere he can actually stand.
      let start = opts.player || z.start;
      if (!start || this.isSolidPx(start.x, start.y)) {
        if (start && start !== z.start) {
          console.warn('spawn ' + start.x + ',' + start.y + ' is not walkable; using the zone start');
        }
        start = z.start;
      }
      // The clothes are the road's, not the zone's: `road()` decides once, so a
      // jump into a later zone, a save from the middle of it, and a walk into it
      // cannot dress him three different ways.
      const dress = this.road();
      this.player = PG.actor.make({
        id: 'player',
        sprite: dress.sprite,
        x: start.x,
        y: start.y,
        speed: dress.speed,
        block: true,
        radius: 16
      });

      // A level may carry a health meter. It is filled where the level begins, so
      // walking back into the gate with two pips left does not follow him home to
      // the cottage.
      PG.health.begin(z);

      (z.cast || []).forEach((c) => {
        // A cast entry can be conditional on the flags, the same way a bark line
        // is: the fiend the valley is done with must not stand in the road again
        // when the road is walked a second time.
        if (c.if && !c.if.every((f) => PG.flags.has(f))) return;
        if (c.not && c.not.some((f) => PG.flags.has(f))) return;
        this.actors.push(PG.actor.make(c));
      });

      // The whole game is drawn magnified: a 16-px tile fills 32 px, so a phone
      // shows a street or a room rather than a field with a matchstick man in
      // it. A zone may still override the factor, but none needs to.
      PG.camera.zoom = z.zoom || 2;
      PG.camera.reset(this.player.x, this.player.y, this.map.w * T, this.map.h * T);
      PG.state.zone = z.id;
      PG.state.act = z.act || PG.state.act;
      PG.trace('zone ' + z.id);
      if (z.mechanic === 'slough') PG.slough.start();
      else if (PG.slough) PG.slough.stop();
      if (z.music) PG.audio.music(z.music);

      if (z.entry && !opts.silent) {
        const self = this;
        setTimeout(() => {
          if (PG.world.zone !== z) return;
          // The entry must not open on top of the pause menu, the book, the yard or
          // the duel: 380 ms is a fade, not a promise that the road is still there.
          if (PG.stack.top() !== PG.worldScreen) return;
          if ((PG.book && PG.book.active) || (PG.sacks && PG.sacks.active) ||
              (PG.battle && PG.battle.active) || (PG.wring && PG.wring.active)) return;
          self.startScene(z.entry);
        }, 380);
      }
      // A zone whose story begins with someone walking in: the meeting opens when
      // he is standing there, not on a timer over an empty road. `flag` records
      // that it happened, so a later visit is just a road with nobody on it.
      // A greeting with a `gate` is not on a timer at all: the other man waits for
      // the dreamer to have walked to that tile, because "as he went, he saw
      // Evangelist coming to meet him" is a meeting at the end of a stretch of
      // road, and a figure already crossing the field as the zone opens is a man
      // who was standing behind the door.
      if (z.greeting && !opts.silent && !PG.flags.has(z.greeting.flag) &&
          z.greeting.gate == null) {
        const g = z.greeting;
        const self = this;
        setTimeout(() => {
          if (PG.world.zone !== z) return;
          if (PG.stack.top() !== PG.worldScreen) return;
          if ((PG.book && PG.book.active) || (PG.sacks && PG.sacks.active) ||
              (PG.battle && PG.battle.active) || (PG.wring && PG.wring.active)) return;
          self.greeterArrives(g);
        }, 380);
      }
      if (!opts.noSave) PG.save.autosave();
      return true;
    },

    startScene(id, onFinish, beat) {
      if (!id) return false;
      this.talking = true;
      // Speech takes the margin: a strip of the road's own words must not stand
      // under a box in which somebody is answering him.
      this.caption = null;
      this.haltPlayer();
      this.talkT = PG.loop.time;
      const self = this;
      const ok = PG.dlg.start(id, beat || null, () => {
        self.talking = false;
        // The arm the fair laid on him comes off when the scene that held him
        // ends: a hold nobody lets go of would leave him standing in the street
        // for the rest of the level, and a hold released early would let him
        // walk out of the burning before the fire has him.
        self.held = false;
        // Every word said is a word not slept through. On the Enchanted Ground the
        // conversation is the one answer the country has, so the time spent in it
        // comes off the weight -- a long argument clears him, a short word does not.
        const z = self.zone;
        if (z && z.drowse) {
          const spoke = Math.max(0.5, PG.loop.time - (self.talkT || PG.loop.time));
          self.drowse = Math.max(0, self.drowse - (z.drowse.fall || 0.6) * spoke);
        }
        if (onFinish) onFinish();
      });
      if (!ok) this.talking = false;
      return ok;
    },

    haltPlayer() {
      if (this.player) this.player.path = [];
    },

    // A body standing in the road is not a tile, and a band that opens a scene can
    // be spent: the zone names the x the road is shut at and the flag that opens
    // it, and no key, tap or path carries the dreamer across that line. Apollyon
    // straddling the way is the first of them: there is no walking round him,
    // only through him.
    holdPlayer() {
      const h = this.zone && this.zone.hold;
      const p = this.player;
      if (!h || !p || p.x <= h.x) return;
      if (h.until && PG.flags.has(h.until)) return;
      p.x = h.x;
      if (p.path && p.path.length) p.path = [];
    },

    // Falling to the last pip is not the end of the dream: the level starts again
    // from its own beginning, and everything the story has already said stays said.
    // The entry scene is skipped, because arriving was a one-time event and a
    // second reading of it would be the game forgetting he has been here. A level
    // whose hazard sits in one stretch of road may name a `respawn`, so the retry
    // begins at the mouth of it rather than at the rim of the map.
    restartZone() {
      const z = this.zone;
      if (!z) return false;
      this.fade = 0;
      this.fadeDir = 0;
      this.exitArmed = false;
      this.talking = false;
      return this.load(z.id, { silent: true, player: this.respawnPoint(z) });
    },

    // The valley remembers the last station he got through, so a cast-down does
    // not send him back to the rim; other zones keep their own `respawn` or start.
    respawnPoint(z) {
      let point = z.respawn || z.start;
      (z.checkpoints || []).forEach((cp) => {
        if (!cp.flag || PG.flags.has(cp.flag)) point = { x: cp.x, y: cp.y };
      });
      return point;
    },

    // Is this spot off the rut, in one of the zone's ditch or quag bands?
    inFall(x, y) {
      const falls = (this.zone && this.zone.falls) || [];
      for (let i = 0; i < falls.length; i++) {
        const f = falls[i];
        if (x >= f.x && x <= f.x + (f.w || T) && y >= f.y0 && y <= f.y1) return f;
      }
      return null;
    },

    // Help is a man on the bank before he is a voice in the box. He walks in from
    // the far side while the dreamer is held, and the rescue scene opens only when
    // he has reached him -- otherwise the hand that pulls Christian out belongs to
    // nobody, which is what the level used to show.
    helpArrives() {
      const z = this.zone;
      const p = this.player;
      if (!z || !p || this.helpWalk) return false;
      const T = PG.TILE;
      let from = Math.min(this.map.w * T - 20, p.x + 150);
      // A dead stump (char '0') is solid and can stand on the road; Help must not
      // step into one on the way in.
      for (let i = 0; i < 20 && from > p.x + 40 && this.isSolidPx(from, p.y); i++) from -= 6;
      const a = PG.actor.make({
        id: 'help', sprite: 'help',
        x: from, y: 10 * T + 10,
        speed: 64, block: false
      });
      a.goneFlag = 'helpGone';
      this.actors.push(a);
      this.helpActor = a;
      this.helpWalk = true;
      // Bring the frame down to the mire: at the road's lift the pair's feet sit
      // behind the dialogue box, and a rescue heard from behind a panel is the
      // thing this beat exists to stop.
      this.frameLift = 12;
      // If no road is found the scene still begins: a man at the edge is cheaper
      // than a hold that never ends, and the hand is the point of the beat.
      PG.actor.moveTo(a, p.x + 26, p.y, this);
      return true;
    },

    // The man who pulled him out does not stand in the mire for the rest of the
    // level: once the rescue is spoken he walks back east and is gone.
    sendOffHelp() {
      const a = this.helpActor;
      this.helpActor = null;
      this.helpWalk = false;
      if (!a || a.hidden) return false;
      a.leaving = true;
      const T = PG.TILE;
      const ok = PG.actor.moveTo(a, Math.min(a.x + 4 * T, this.map.w * T - 16), a.y, this);
      if (!ok) a.hidden = true;
      return ok;
    },

    // Pliable's way out of the story. He climbs the near bank and walks west off
    // the map; the flag keeps him out of the cast on every later visit, because
    // the book gives him no further road.
    sendOffPliable() {
      if (this.pliableSent) return false;
      const a = this.actors.filter((x) => x.id === 'pliable')[0];
      if (!a || a.hidden) return false;
      this.pliableSent = true;
      a.leaving = true;
      a.follow = null;
      a.speedMul = 1;
      const T = PG.TILE;
      const ok = PG.actor.moveTo(a, 8 * T, 10 * T + 10, this);
      if (!ok) {
        a.leaving = false;
        a.hidden = true;
        PG.flags.set('pliableGone');
      }
      return ok;
    },

    // A scene may walk somebody off the road it is playing on. The fair takes
    // Faithful away to the court at the end of the caging, and a man walked out of
    // the frame is a different thing from a figure deleted between two lines: he
    // goes, and he is gone when he arrives.
    sendOff(s) {
      if (!s || !s.id) return false;
      const a = this.actors.filter((x) => x.id === s.id)[0];
      if (!a || a.hidden) return false;
      const T = PG.TILE;
      a.leaving = true;
      a.follow = null;
      a.speedMul = 1;
      a.goneFlag = s.flag || ('gone_' + s.id);
      const tx = s.x != null ? s.x : Math.min(this.map.w * T - 20, a.x + 6 * T);
      const ty = s.y != null ? s.y : a.y;
      if (!PG.actor.moveTo(a, tx, ty, this)) {
        a.leaving = false;
        a.hidden = true;
      }
      return true;
    },

    // The two men the fair is leading, while the irons are on them. The chain is
    // a picture of a sentence and not a physics object: the rails walk both men on
    // the same legs, and this only says who is on either end of the iron.
    chainPair() {
      if (!PG.flags.has('chained')) return null;
      const p = this.player;
      const f = this.actors.filter((a) => a.id === 'faithful' && !a.hidden)[0];
      if (!p || !f) return null;
      return { a: p, b: f, near: p.y >= f.y ? p : f };
    },

    // And the other kind of walk: a body taken to a mark and left standing on it.
    // Faithful is led out of the hall and put at the post with the crowd round
    // him, and a man being led to his death is not a man sent away -- he is on
    // the frame until the fire has him. Where the road to the mark does not run
    // -- a body carried through a crowd -- he is stood there instead of missing.
    moveActor(s) {
      if (!s || !s.id) return false;
      const a = this.actors.filter((x) => x.id === s.id)[0];
      if (!a) return false;
      a.hidden = false;
      a.leaving = false;
      a.follow = null;
      a.speedMul = 1;
      const T = PG.TILE;
      const tx = s.x != null ? s.x : a.x;
      const ty = s.y != null ? s.y : a.y;
      if (s.dir) {
        a.dir = s.dir;
        a.flip = s.dir === 'left';
      }
      if (!PG.actor.moveTo(a, tx, ty, this)) {
        a.x = PG.util.clamp(tx, 8, this.map.w * T - 8);
        a.y = ty;
        a.path = [];
      }
      // This walk is an order, not a habit: the man being led to the post is
      // walked there by the scene, and the street's own talk must not call him
      // back. A bark empties a body's path to make him stop and face the dreamer,
      // and it emptied this one three pixels out of the hall door -- the scene's
      // `waitFor` then read the empty path as arrival and lit the fire over an
      // empty post. `staged` lasts as long as the path does.
      a.staged = true;
      return true;
    },

    // The other half of a walk-in: the body a scene walked to a mark is company
    // from here. `moveActor` takes a follower's own feet away for the length of
    // the order, and without this the man who walked in to join Christian stood
    // on the mark for the rest of the level.
    followActor(s) {
      if (!s || !s.id) return false;
      const a = this.actors.filter((x) => x.id === s.id)[0];
      if (!a) return false;
      a.hidden = false;
      a.leaving = false;
      a.follow = { gap: s.gap == null ? 26 : s.gap };
      if (s.close != null) a.follow.close = s.close;
      // A man given to the dreamer's heel is not also pacing a line: the cell's
      // Hopeful walks between the knife and the slot until the key turns, and a
      // patrol left standing would take his feet back every time the follower
      // came within his gap and cleared the path.
      a.patrol = null;
      return true;
    },

    // A body a scene has walked somewhere and then forgotten is left facing the
    // way of his last step, which is his back to the dreamer from the moment he
    // stops. The gate's keeper comes out to the man knocking and stays at the
    // leaf; if the order to come out is the whole of it, the level ends on a
    // man's shoulders. So the order may be marked: he walks, and the turn happens
    // when the last step lands. `moveActor` is the same walk for the street's own
    // purposes -- this is the walk that means him to be looking at Christian.
    walkThenTurn(a, tx, ty) {
      if (!a) return false;
      a.hidden = false;
      a.leaving = false;
      a.turnBack = true;
      if (!PG.actor.moveTo(a, tx, ty, this)) {
        a.path = [];
        this.facePlayer(a);
        a.turnBack = false;
      }
      return true;
    },

    // Which way a body stands to be looking at the dreamer: the sprite is flipped
    // for a leftward face, so he faces left when he is to the east of him.
    facePlayer(a) {
      if (!a || !this.player) return false;
      a.dir = a.x > this.player.x ? 'left' : 'right';
      a.flip = a.dir === 'left';
      return true;
    },

    // The turn at the end of a marked walk. The world has two actor passes -- the
    // quiet street's, and the one that keeps walking the cast while a scene has the
    // box open -- and the gate's keeper arrives in the second of them, because it
    // is the knock that brings him out. So both passes call this, or a man walked
    // to a mark under a scene stands on it with his back to the dreamer.
    arriveTurn(a) {
      if (!a.turnBack || a.path.length) return false;
      a.turnBack = false;
      return this.facePlayer(a);
    },

    // The fair does not ask. `takeBy` lays the road to a mark, shuts the steering
    // off until he stands on it, and opens a scene when he gets there: being put
    // into the cage and being led in chains are things done to him, and a man who
    // could steer out of them was never caged at all. The legs are walked one at a
    // time, so the same call carries him into the cage and then up and down the
    // fair to the stocks.
    takeBy(spec) {
      const p = this.player;
      if (!p || !spec) return false;
      const legs = spec.legs || (spec.x != null ? [{ x: spec.x, y: spec.y }] : []);
      if (!legs.length) return false;
      this.haltPlayer();
      this.pendingTalk = null;
      this.pendingEnter = null;
      this.pendingUse = null;
      this.pendingAnswer = null;
      this.rails = {
        legs: legs.slice(),
        // Whoever walks with him. A pair in irons walk the same legs on the same
        // road, so neither can arrive first and neither can be left behind: the
        // chain is only honest if the two of them are actually being walked.
        party: (spec.party || []).map((q) => ({
          id: q.id,
          behind: q.behind == null ? 20 : q.behind,
          x: q.x == null ? null : q.x,
          y: q.y == null ? null : q.y
        })),
        scene: spec.scene || null,
        // Where the walk ends, when it does not end where it began: the stocks
        // are walked out of and into the hall, and the fade carries him through
        // the door the last leg brought him to.
        enter: spec.enter || null,
        // The arm stays on him after the last step, until the scene that holds
        // him is done with him.
        hold: !!spec.hold
      };
      this.railParty(true);
      this.railsStep();
      return true;
    },

    // A companion walked by a scene is walked by the scene and not by his own
    // feet: his follow is switched off for the length of the walk, or the two of
    // them fight over the same ground every quarter of a second.
    railParty(on) {
      const r = this.rails;
      if (!r) return;
      const p = this.player;
      const pace = Math.max(0, (p && p.speed) || 58) + 6;
      r.party.forEach((q) => {
        const a = this.actors.filter((x) => x.id === q.id)[0];
        if (!a) return;
        a.railed = !!on;
        // A railed body is walked by the scene and not by `followStep`, and the
        // speed floor that keeps a companion at the dreamer's shoulder lives in
        // there. Without it here the man behind walked at his own pace while the
        // road walked the dreamer at his, so the dreamer drew away, the iron ran
        // out of reach and vanished, and it only came back when a leg turned him
        // round toward the man he had left.
        if (on) a.speed = Math.max(a.speed || 58, pace);
      });
    },

    // The mark a party member walks to on a leg: behind the dreamer on the road
    // he is walking, not beside him, because the fair's street is one cart wide
    // and a pair abreast puts a man in the stalls. The chain reads front to back
    // between their wrists, which is how two men in irons come through a crowd.
    partyMark(q, leg, p) {
      if (q.x != null) return { x: q.x, y: q.y == null ? leg.y : q.y };
      const dx = leg.x - p.x;
      const dy = leg.y - p.y;
      const len = Math.hypot(dx, dy) || 1;
      return {
        x: leg.x - (dx / len) * q.behind,
        y: leg.y - (dy / len) * q.behind
      };
    },

    // The next leg opens when every body on the road has reached its mark: a pair
    // in irons arrives together or not at all. Standing on the mark and not an
    // empty path is what decides it, because a path can be cut short by the crowd
    // the fair is full of: the rear man's road runs through a buyer's back, his
    // path is emptied where he stands, and the walk used to read that as arrival
    // and open the next leg on a man still half a street behind.
    railsArrived() {
      const r = this.rails;
      const p = this.player;
      if (!r || !p || p.path.length) return false;
      return r.party.every((q) => {
        const a = this.actors.filter((x) => x.id === q.id)[0];
        if (!a) return true;
        if (a.path.length) return false;
        const m = r.marks && r.marks[q.id];
        return !m || Math.hypot(a.x - m.x, a.y - m.y) < 8;
      });
    },

    // A railed companion stopped short of his mark has not arrived and cannot be
    // left standing there: the road is laid for him again, and where the crowd
    // will not let him through at all he is put on the mark the way `moveActor`
    // puts a man on his. Two men on one chain are walked together, or one of them
    // is being dragged.
    railsRepair() {
      const r = this.rails;
      if (!r || !r.marks) return;
      r.party.forEach((q) => {
        const a = this.actors.filter((x) => x.id === q.id)[0];
        const m = r.marks[q.id];
        if (!a || !m || a.path.length) return;
        if (Math.hypot(a.x - m.x, a.y - m.y) < 8) return;
        if (!PG.actor.moveTo(a, m.x, m.y, this)) {
          a.x = m.x;
          a.y = m.y;
          a.path = [];
        }
      });
    },

    // The iron is a length, and it is the one thing in the fair that the dreamer
    // does not get to decide. While the pair are walked railed and the chain
    // between their wrists is at the end of its reach, the man in front waits
    // where he stands: the man behind is the faster walker of the two, so he
    // closes up, and the chain never runs out of the picture halfway down the
    // street. `chainPair().a` is the dreamer, who is the one in front by
    // construction -- every party mark is laid behind the leg he is walking.
    railHeld() {
      const r = this.rails;
      if (!r || !r.party.length) return false;
      const p = this.player;
      if (!p || !p.path.length) return false;
      const pair = this.chainPair();
      if (!pair) return false;
      const reach = Math.hypot((pair.b.x - 5) - (pair.a.x + 5), pair.b.y - pair.a.y);
      return reach > 120;
    },

    // One leg at a time: he walks to the mark, and only when he has reached it
    // does the next open. A path laid through both at once would be cut short by
    // the first obstacle and leave him stopped halfway to nowhere.
    railsStep() {
      const r = this.rails;
      const p = this.player;
      if (!r || !p) return false;
      const leg = r.legs.shift();
      if (leg) {
        // A leg may carry the road's own words with it: the chaining is walked
        // under the sentence that says what is being done to him. It goes through
        // `say` so the strip has a clock and the next stretch can take it back.
        if (leg.caption != null) this.say(leg.caption);
        // Both ends of the iron take the leg. A party member marked `railed` has
        // his own feet switched off so he cannot fight the scene, so the scene
        // has to walk him: without this he stood where he was chained while the
        // road carried the dreamer away from him, and the chain ran out of reach
        // and vanished halfway down the fair. Where each of them is going is kept
        // on the roll as well as laid down: a mark is what the pair are measured
        // against when the leg is over, a path only says he has stopped trying.
        r.marks = {};
        r.party.forEach((q) => {
          const a = this.actors.filter((x) => x.id === q.id)[0];
          if (!a) return;
          const m = this.partyMark(q, leg, p);
          r.marks[q.id] = m;
          if (!PG.actor.moveTo(a, m.x, m.y, this)) {
            a.x = m.x;
            a.y = m.y;
            a.path = [];
          }
        });
        if (!PG.actor.moveTo(p, leg.x, leg.y, this)) {
          p.x = leg.x;
          p.y = leg.y;
          p.path = [];
          return this.railsStep();
        }
        return true;
      }
      // The walk is over, so the party's own feet are theirs again: a man left
      // `railed` would stand at the end of the road for the rest of the level.
      // It has to be said while the roll is still standing, because that roll is
      // where the names of the party are kept.
      this.railParty(false);
      this.rails = null;
      this.caption = null;
      // The walk may end at a door rather than at a scene: `enter` names the room
      // the last step led to, and the fade carries him through it. A scene named
      // with the walk opens on this side of the door and hands him over when it
      // ends, so the sentence that sends him out is spoken where he is sent from.
      if (r.enter) {
        const enter = r.enter;
        const through = () => {
          this.enterTarget = enter.zone;
          this.enterSpawn = enter.spawn || null;
          this.enterThen = enter.scene ? () => this.startScene(enter.scene) : null;
          this.fadeDir = 1;
        };
        if (r.scene) this.startScene(r.scene, through);
        else through();
        return true;
      }
      if (r.hold) this.held = true;
      if (r.scene) this.startScene(r.scene);
      return true;
    },

    // A scene may change a prop while it plays: the stake's fire is kindled on one
    // line, its flames close over the man on the next, and the cage can be shut on
    // a prisoner between two sentences.
    propBeat(b) {
      if (!b || !b.id) return false;
      // The dreamer is not in the cast array, but a scene still has to be able to
      // put a sword in his hand and take it out again.
      const a = b.id === 'player' ? this.player
        : this.actors.filter((x) => x.id === b.id)[0];
      if (!a) return false;
      if (b.frame != null) {
        a.bobT = b.frame * 2;
        // A frame set by a scene is a state the prop is left in: the stocks are
        // shut on both pairs of legs from the sentence that shuts them until the
        // zone reloads, and a strip with no clock would drop back to frame one.
        a.frameHold = true;
        a.heldFrame = b.frame;
      }
      if (b.held !== undefined) {
        a.held = b.held || null;
        if (b.frame == null) a.heldFrame = 0;
      }
      if (b.light !== undefined) a.light = b.light;
      if (b.dir) {
        a.dir = b.dir;
        a.flip = b.dir === 'left';
      }
      if (b.front != null) a.front = b.front;
      if (b.hidden != null) a.hidden = !!b.hidden;
      if (b.anim != null) a.anim = b.anim;
      if (b.x != null) a.x = b.x;
      if (b.y != null) a.y = b.y;
      return true;
    },

    // Scene stones: a throw is a list of throwers, a target and a stagger. Each
    // stone has a moment before it leaves the hand, then a fixed flight along a
    // parabola to the target's chest. The scene waits out the beat while the
    // world ticks these frames under the box, and the impacts jolt the target on
    // their own clocks instead of being written into the dialogue.
    throwAt(spec) {
      if (!spec) return false;
      const from = spec.from || spec.id;
      const ids = (Array.isArray(from) ? from : [from]).filter(Boolean);
      const target = this.actors.filter((a) => a.id === (spec.at || 'faithful_stake'))[0];
      if (!this.thrown) this.thrown = [];
      if (!this.puffs) this.puffs = [];
      if (!this.jolts) this.jolts = [];
      const stagger = spec.stagger != null ? spec.stagger : 0.18;
      const dur = spec.dur || 0.62;
      const arc = spec.arc != null ? spec.arc : 18;
      let n = 0;
      ids.forEach((id) => {
        const a = this.actors.filter((x) => x.id === id)[0];
        if (!a || a.hidden) return;
        const spread = [0, 2, -2, 3][n % 4];
        const sx = a.x + (a.flip ? -4 : 4);
        const sy = a.y - 16;
        const tx = target ? target.x + spread : sx;
        const ty = target ? target.y - 16 : sy;
        this.thrown.push({
          at: target ? target.id : null,
          sx: sx, sy: sy, tx: tx, ty: ty,
          x: sx, y: sy,
          t: -(n * stagger),
          dur: dur,
          arc: arc + (n % 2) * 4,
          spin: 14 + (n % 3) * 2,
          frame: 0
        });
        n++;
      });
      return n > 0;
    },

    settleJolt(a) {
      if (!a || !this.jolts) return;
      for (let i = this.jolts.length - 1; i >= 0; i--) {
        const j = this.jolts[i];
        if (j.actor === a) {
          a.x = j.x;
          a.y = j.y;
          this.jolts.splice(i, 1);
        }
      }
    },

    tickThrown(dt) {
      if (this.thrown && this.thrown.length) {
        for (let i = this.thrown.length - 1; i >= 0; i--) {
          const q = this.thrown[i];
          q.t += dt;
          if (q.t < 0) continue;
          const u = q.t / q.dur;
          if (u >= 1) {
            this.puffs.push({ x: q.tx, y: q.ty, t: 0, life: 0.26 });
            const target = this.actors.filter((a) => a.id === q.at)[0];
            if (target) {
              this.settleJolt(target);
              const dx = q.tx - q.sx;
              const dy = q.ty - q.sy;
              let jx = 0;
              let jy = 0;
              if (Math.abs(dx) >= Math.abs(dy)) jx = dx >= 0 ? 3 : -3;
              else jy = dy >= 0 ? 3 : -3;
              this.jolts.push({ actor: target, x: target.x, y: target.y, t: 0.13 });
              target.x += jx;
              target.y += jy;
            }
            if (PG.audio) PG.audio.sfx('knock');
            this.thrown.splice(i, 1);
            continue;
          }
          q.x = q.sx + (q.tx - q.sx) * u;
          q.y = q.sy + (q.ty - q.sy) * u - Math.sin(Math.PI * u) * q.arc;
          q.frame = Math.floor(q.t * q.spin) % STONE.frames;
        }
      }
      if (this.puffs) {
        for (let i = this.puffs.length - 1; i >= 0; i--) {
          const p = this.puffs[i];
          p.t += dt;
          if (p.t >= p.life) this.puffs.splice(i, 1);
        }
      }
      if (this.jolts) {
        for (let i = this.jolts.length - 1; i >= 0; i--) {
          const j = this.jolts[i];
          j.t -= dt;
          if (j.t <= 0) {
            if (j.actor) {
              j.actor.x = j.x;
              j.actor.y = j.y;
            }
            this.jolts.splice(i, 1);
          }
        }
      }
      if (this.splashes && this.splashes.length) {
        for (let i = this.splashes.length - 1; i >= 0; i--) {
          const s = this.splashes[i];
          s.t += dt;
          if (s.t >= s.life) this.splashes.splice(i, 1);
        }
      }
    },

    drawThrown(ctx) {
      const cam = PG.camera;
      const z = (cam && cam.zoom) || 1;
      if (this.puffs && this.puffs.length) {
        const img = PG.assets.img('stone_hit');
        if (img) {
          this.puffs.forEach((p) => {
            const f = Math.min(STONE_HIT.frames - 1,
              Math.floor((p.t / p.life) * STONE_HIT.frames));
            const dx = Math.round((p.x - STONE_HIT.cw / 2 - cam.x) * z);
            const dy = Math.round((p.y - STONE_HIT.ch / 2 - cam.y) * z);
            ctx.drawImage(img, f * STONE_HIT.cw, 0, STONE_HIT.cw, STONE_HIT.ch,
              dx, dy, Math.round(STONE_HIT.cw * z), Math.round(STONE_HIT.ch * z));
          });
        }
      }
      if (this.thrown && this.thrown.length) {
        const img = PG.assets.img('stone');
        if (!img) return;
        this.thrown.forEach((q) => {
          if (q.t < 0) return;
          const dx = Math.round((q.x - STONE.cw / 2 - cam.x) * z);
          const dy = Math.round((q.y - STONE.ch / 2 - cam.y) * z);
          ctx.drawImage(img, q.frame * STONE.cw, 0, STONE.cw, STONE.ch,
            dx, dy, Math.round(STONE.cw * z), Math.round(STONE.ch * z));
        });
      }
    },

    // Whoever has to walk in before he can speak. The zone names him, where he
    // comes from and what he says; until he is standing where he means to speak
    // from there is no box, because a meeting spoken over an empty road is the
    // thing this exists to stop. A party of two is `actors`, one is the zone's own
    // `greeting` object read as a party of one.
    greeterArrives(g) {
      const z = this.zone;
      const p = this.player;
      if (!z || !p || !g || this.greetLine.length) return false;
      const specs = g.actors || [g];
      const party = [];
      specs.forEach((spec, i) => {
        const a = this.greeterFigure(spec, i, specs.length, g);
        if (a) party.push({ a: a, spec: spec, target: null, done: false });
      });
      if (!party.length) return false;
      this.greetLine = party.slice();
      this.greetParty = party;
      this.greetMeeting = g;
      this.greetActor = party[0].a;
      // Both men above the box while they walk in and while they speak.
      this.frameLift = g.lift != null ? g.lift : 12;
      party.forEach((e) => this.stepGreeter(e));
      return true;
    },

    // Where one of them starts: over the field from the shoulder, or on the road
    // itself, `at` pixels ahead of (or behind) the dreamer and walking the way he
    // walks. Either way he is a figure in the world before he is a voice.
    greeterFigure(spec, i, n, g) {
      // A body already in the cast does not want a twin: the giant on the
      // by-path stands at his gate from the first screen, and the greeting
      // walks that same figure out to meet the dreamer instead of spawning a
      // second one beside him.
      const existing = this.actors.filter((a) => a.id === spec.id && !a.hidden)[0];
      if (existing) return existing;
      const T = PG.TILE;
      const p = this.player;
      let x;
      let y;
      if (spec.from === 'road') {
        y = p.y;
        x = Math.max(12, Math.min(this.map.w * T - 16,
          p.x + (spec.at != null ? spec.at : (i + 1) * 40)));
        // A wayside trunk or a stile can stand on the road: step along it until
        // the feet are on open ground.
        const dir = x < p.x ? 10 : -10;
        for (let k = 0; k < 20 && this.isSolidPx(x, y); k++) x += dir;
      } else {
        x = Math.min(this.map.w * T - 20, p.x + 120 + i * 26);
        y = 7 * T + 10;
        for (let k = 0; k < 14 && x > p.x + 40 && this.isSolidPx(x, y); k++) x -= 8;
      }
      const a = PG.actor.make({
        id: spec.id, sprite: spec.sprite, x: x, y: y,
        cellW: spec.cellW || 0, cellH: spec.cellH || 0,
        speed: spec.speed || 52, block: !!spec.block
      });
      a.goneFlag = spec.gone || g.gone || 'wisemanGone';
      this.actors.push(a);
      return a;
    },

    // Where he has to stand to say it, in the dreamer's own frame: the mark moves
    // with Christian, who may keep walking while the other one is still coming.
    greeterMark(e) {
      const p = this.player;
      return { x: p.x + (e.spec.to != null ? e.spec.to : 26), y: p.y };
    },

    stepGreeter(e) {
      const mark = this.greeterMark(e);
      e.target = mark;
      if (!PG.actor.moveTo(e.a, mark.x, mark.y, this)) {
        // No road: he starts where he means to stand rather than walking through
        // a wall.
        e.a.x = mark.x;
        e.a.y = mark.y;
      }
      // A greeting walk is an order: the man's own bark must not stop him
      // halfway to the dreamer he is coming out to meet.
      e.a.staged = true;
    },

    // The words are over. Whoever was only passing walks out of the frame -- back
    // along the road he came by, or down the verge -- and the flag keeps him out of
    // the level on every later visit. Whoever is keeping company walks the road
    // with the dreamer instead of being dismissed.
    greetersDepart() {
      const T = PG.TILE;
      const p = this.player;
      this.greetParty.forEach((e) => {
        const a = e.a;
        if (!a || a.hidden) return;
        const how = e.spec.leave || 'field';
        if (how === 'stay') {
          if (e.spec.follow) a.follow = e.spec.follow;
          a.leaving = false;
          e.done = true;
          return;
        }
        a.leaving = true;
        let tx;
        let ty = a.y;
        if (how === 'east') {
          tx = Math.min(this.map.w * T - 20, p.x + 240);
        } else if (how === 'west') {
          tx = Math.max(8, p.x - 240);
        } else {
          tx = Math.max(8 * T, Math.min(this.map.w * T - 20, p.x - 40));
          ty = 14 * T + 8;
        }
        if (!PG.actor.moveTo(a, tx, ty, this)) {
          a.leaving = false;
          a.hidden = true;
          PG.flags.set(a.goneFlag || 'wisemanGone');
        }
      });
      return this.greetParty.length;
    },

    // The turning is not a page: he leaves the road and stands at the foot of the
    // crag, where the mountain that leans is on the screen above him.
    toMountain() {
      const z = this.zone;
      const p = this.player;
      const m = z && z.mountain;
      if (!z || !p || !m) return false;
      let x = m.x;
      let y = m.y;
      // A dead tree can stand on the shoulder: find the grass, not the trunk.
      for (let i = 0; i < 8 && this.isSolidPx(x, y); i++) y = m.y + i * 6;
      if (this.isSolidPx(x, y)) return false;
      this.fadeSpot = { x: x, y: y, lift: m.lift != null ? m.lift : 12 };
      // A zone may use the turning for the ground alone: it sets him down at the
      // mouth of the way he turned into and lets him walk the rest of it, because
      // what stops him there is a hill and not a page. Only a zone that hangs a
      // scene on the turning gets one said on arrival.
      this.fadeThen = () => {
        if (m.scene) this.startScene(m.scene, () => this.walkBack());
      };
      this.fadeDir = 1;
      return true;
    },

    // Down from the foot of the mountain to the road he left. The way back is
    // walked, not cut, because the turn is the thing he has to take; the words
    // wait until he is standing on the road again.
    walkBack() {
      const z = this.zone;
      const m = z && z.mountain;
      const p = this.player;
      if (!z || !m || !p) return false;
      const T = PG.TILE;
      const back = { x: m.x, y: m.y + 3 * T };
      this.walkBacking = true;
      if (!PG.actor.moveTo(p, back.x, back.y, this)) {
        p.x = back.x;
        p.y = back.y;
        this.walkBacking = false;
        if (m.back) this.startScene(m.back, () => { this.frameLift = null; });
      }
      return true;
    },

    isSolidPx(x, y) {
      if (x < 6 || y < 6 || x > this.map.w * T - 6 || y > this.map.h * T - 4) return true;
      return PG.tilemap.solidPx(x, y + 2);
    },

    tileKind(tx, ty) {
      const m = this.map;
      if (!m || tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return 0;
      const ch = m.rows ? m.rows[ty][tx] : null;
      const def = ch ? m.legend[ch] : null;
      return def && def.kind ? def.kind : 0;
    },

    // Bunyan's "sometimes he would be quite gone down, and then, ere a while, he
    // would rise up again half dead". A scene calls this with the seconds he is
    // to stay under; the blitter stops drawing him and draws the water moving
    // over the place he stood until it runs out. Seconds, not a flag, because the
    // line is read at the reader's own pace and the crossing must not be able to
    // leave him under.
    wadeUnder(seconds) {
      this.underT = Math.max(0, +seconds || 0);
      return this.underT;
    },

    // A door in this game is three tiles in a wall, and the states are characters
    // in a row. Opening one rewrites the row and the cells the row feeds, so the
    // collision the pathfinder reads and the stone the player sees are the same
    // fact. Everything else about a castle follows from that.
    stamp(chars, x0, y0) {
      const m = this.map;
      if (!m || !m.rows) return false;
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const y = y0 + i;
        if (y < 0 || y >= m.h) continue;
        const row = m.rows[y];
        m.rows[y] = row.slice(0, x0) + ch + row.slice(x0 + 1);
        if (x0 < 0 || x0 >= m.w) continue;
        const def = m.legend[ch];
        const k = y * m.w + x0;
        let cell = 0;
        if (def) {
          cell = def.t ? def.t[1] * 8 + def.t[0] + 1 : 0;
          m.solid[k] = def.solid ? 1 : 0;
        } else {
          m.solid[k] = 1;
        }
        m.grid[k] = cell;
      }
      return true;
    },

    setDoor(flag, open) {
      const z = this.zone;
      if (!z || !z.doors) return false;
      // A gate can hang more than one leaf on the same word: the city's wicket is
      // two cells wide, and a door that stamped only its first column would open
      // half a gate and leave a stone post in the road.
      let hit = false;
      z.doors.forEach((door) => {
        if (door.flag !== flag) return;
        this.stamp(open ? door.open : door.shut, door.x, door.y);
        hit = true;
      });
      if (!hit) return false;
      if (open) PG.flags.set(flag);
      else PG.flags.clear(flag);
      return true;
    },

    // Loading re-applies every door from the flags, so a save taken on the far
    // side of the gate comes back to an open gate and never to a shut one, and a
    // new dream with the flags cleared walks into a castle that is locked.
    applyDoors() {
      const z = this.zone;
      if (!z || !z.doors) return;
      z.doors.forEach((d) => {
        this.stamp(PG.flags.has(d.flag) ? d.open : d.shut, d.x, d.y);
      });
    },

    // A prop is only in the room while its flags say so. The cell door carries
    // five props on one tile -- the giant's second visit, the yard, the barred
    // door, the key, the open door -- and which one answers the tap is the day.
    propLive(pr) {
      if (pr.if && !pr.if.every((f) => PG.flags.has(f))) return false;
      if (pr.not && pr.not.some((f) => PG.flags.has(f))) return false;
      return true;
    },

    // The room's own order. A place that is a sequence -- the castle's four days
    // and then its three doors -- declares `guide`, the things it expects next in
    // the order the book gives them, and only the first of them whose flags hold
    // is marked. Glinting every tap target at once was the castle's whole
    // difficulty: five small marks say "somewhere in here", and not one of them
    // says "this one, now".
    guideStep() {
      const list = this.zone && this.zone.guide;
      if (!list) return null;
      for (let i = 0; i < list.length; i++) {
        const g = list[i];
        if (g.if && !g.if.every((f) => PG.flags.has(f))) continue;
        if (g.not && g.not.some((f) => PG.flags.has(f))) continue;
        const hit = this.props.filter((pr) => pr.id === g.id && this.propLive(pr))[0];
        if (hit) return hit;
        // A person can be the next step too. The court's witnesses and its bench
        // are cast, not furniture, and a room that could only mark its props
        // guided nobody: three men drawn on the jury's own sheet, unmarked, in a
        // hall that will not proceed until all three have been heard.
        const who = this.actors.filter((a) =>
          a.id === g.id && !a.hidden && !a.path.length)[0];
        if (who) return { id: g.id, mark: { x: who.x, y: who.y - 26 } };
      }
      return null;
    },

    // Where the mark belongs: on the thing itself, not on the square he stands
    // in. A prop can name its own point -- the pages of an open book, the pane of
    // a window -- and otherwise the mark falls on the middle of whatever art the
    // prop drew, or on its cell when it drew none.
    markOf(pr) {
      if (pr.mark) return pr.mark;
      if (pr.art) return { x: pr.art.x + pr.art.w / 2, y: pr.art.y + pr.art.h / 2 };
      return { x: pr.x + 8, y: pr.y + 8 };
    },

    // How lit a mark is: nothing at two tiles, full inside a little over one, a
    // fade between, so gold arrives as he walks up to a thing instead of shining
    // across an empty room. The measure is from the point a thumb must stand on
    // when the prop names one: a wall-high slot's mark is two tiles above the
    // stand, and measuring from the mark put the glint dark exactly where the
    // player was told to stand.
    nearness(x, y, at) {
      const d = Math.hypot(x - this.player.x, y - this.player.y);
      // A prop with a stand is marked where a thumb must walk to, and the mark
      // is on the thing itself: a wall-high slot's mark sits two tiles above its
      // stand, so a flat two-tile reach measured from the mark left the glint
      // dark at the very spot the player was told to stand. The reach carries
      // past the mark by the mark-to-stand gap, so it still fades out a couple of
      // tiles away from the thing.
      const gap = at ? Math.hypot(x - at.x, y - at.y) : 0;
      const reach = 32 + gap;
      if (d >= reach) return 0;
      if (d <= reach - 14) return 1;
      return (reach - d) / 14;
    },

    // The one mark every level uses: a gold reticle on the point a thumb lands
    // on, a chevron breathing over it, and a soft halo so it reads in a cell kept
    // at half light. A zone that keeps a sequence shows the one thing the room
    // wants next. The argument is the tap point in map pixels, not a prop,
    // because a speaker is marked over the head and a door over the latch.
    // `fade` is how near the dreamer is (0 far, 1 close), so a mark comes up as
    // he walks toward it instead of standing lit in an empty room.
    drawGuide(ctx, cam, px, py, fade) {
      const k = fade === undefined ? 1 : fade;
      const z = cam.zoom || 1;
      const t = PG.loop.time;
      const pulse = 0.55 + 0.45 * Math.sin(t * 3.4);
      const at = cam.toScreen(px, py);
      const cx = Math.round(PG.util.clamp(at.x, 16, PG.W - 16));
      const cy = Math.round(PG.util.clamp(at.y, 28, PG.H - 24));
      const r = Math.max(6, Math.round(7 * z));
      const w = Math.max(1, Math.round(z));
      const arm = Math.max(2, Math.round(r * 0.55));
      if (ctx.createRadialGradient) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2);
        g.addColorStop(0, 'rgba(240,207,106,' + (0.2 * pulse * k).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(240,207,106,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);
      }
      ctx.fillStyle = 'rgba(240,207,106,' + (pulse * k).toFixed(2) + ')';
      ctx.fillRect(cx - r, cy - r, arm, w);
      ctx.fillRect(cx - r, cy - r, w, arm);
      ctx.fillRect(cx + r - arm, cy - r, arm, w);
      ctx.fillRect(cx + r - w, cy - r, w, arm);
      ctx.fillRect(cx - r, cy + r - w, arm, w);
      ctx.fillRect(cx - r, cy + r - arm, w, arm);
      ctx.fillRect(cx + r - arm, cy + r - w, arm, w);
      ctx.fillRect(cx + r - w, cy + r - arm, w, arm);
      const bob = Math.round(Math.sin(t * 2.6) * 2);
      const ay = cy - r - Math.round(8 * z) + bob;
      ctx.fillStyle = 'rgba(255,236,160,' + (0.7 + 0.3 * pulse).toFixed(2) + ')';
      [7, 5, 3, 1].forEach((wide, i) => {
        const bw = Math.max(1, wide * w);
        ctx.fillRect(Math.round(cx - bw / 2), ay + i * w, bw, w);
      });
    },

    update(dt) {
      if (!this.player) return;
      // The crossing holds him under for as long as the line takes to read and
      // then lets him up of its own accord, so a scene that is skipped cannot
      // leave him drowned in a level he is still walking.
      if (this.underT > 0) this.underT = Math.max(0, this.underT - dt);
      if (this.fadeDir > 0) {
        this.fade = Math.min(1, this.fade + dt * 4);
        if (this.fade >= 1) {
          // A place on this same map can be cut to as well as another zone: the
          // foot of the mountain is in this level, so the screen goes black and
          // he is standing there when it comes back.
          if (this.fadeSpot) {
            const s = this.fadeSpot;
            this.fadeSpot = null;
            this.player.x = s.x;
            this.player.y = s.y;
            this.player.path = [];
            if (s.lift != null) this.frameLift = s.lift;
            PG.camera.reset(this.player.x, this.player.y - (s.lift || 0),
              this.map.w * PG.TILE, this.map.h * PG.TILE);
            this.fadeDir = -1;
            return;
          }
          // A door and the far rim share one fade. Which place is next is settled
          // before the fade begins, and so is where he stands when he arrives: a
          // doorstep is a contract, not a guess at the zone's start. A scene can
          // end in another room as well as in the street it is played on, so the
          // fade may carry the thing that is waiting for him on the far side --
          // and a cut that carries a scene suppresses the zone's own entry, or
          // walking out of the hall would replay the fair's arrival speech.
          const next = this.enterTarget || this.zone.exitTo;
          const spawn = this.enterSpawn || this.zone.exitSpawn || null;
          const then = this.enterThen;
          this.enterTarget = null;
          this.enterSpawn = null;
          this.enterThen = null;
          if (next) {
            this.load(next, Object.assign(spawn ? { player: spawn } : {},
              then ? { silent: true } : {}));
          }
          if (then) then();
          // A fade with nowhere to go -- a doorway on a zone that declares no exit,
          // or a save written against an older map -- must not leave the screen
          // black forever: back it out instead of freezing at full opacity.
          this.fadeDir = -1;
        }
        return;
      }
      if (this.fadeDir < 0) {
        this.fade = Math.max(0, this.fade - dt * 3);
        if (this.fade <= 0) {
          this.fadeDir = 0;
          // What the cut was for, once he can see again.
          const then = this.fadeThen;
          this.fadeThen = null;
          if (then) then();
        }
      }
      // Nothing walks while the screen is changing: a keystroke under the black
      // would move the dreamer through a place that is no longer on screen.
      if (this.fadeDir) return;

      // The meter belongs to the room he is in. It runs before anything else so a
      // fall can end the attempt without the road carrying on underneath it.
      PG.health.tick(dt);
      if (PG.health.dying > 0) return;

      this.titleT = Math.max(0, this.titleT - dt);

      // Smoke keeps rising while the street is talking: a frozen sky behind a
      // dialogue box is the one thing that would give the backdrop away.
      this.smokeT -= dt;
      if (this.chimneys.length && this.smokeT <= 0) {
        this.smokeT = 0.22 + Math.random() * 0.45;
        const c = this.chimneys[Math.floor(Math.random() * this.chimneys.length)];
        this.smoke.push({
          x: c.x, y: c.y, age: 0,
          life: 2.4 + Math.random() * 1.4,
          drift: 3 + Math.random() * 4
        });
      }
      for (let i = this.smoke.length - 1; i >= 0; i--) {
        const s = this.smoke[i];
        s.age += dt;
        if (s.age >= s.life) { this.smoke.splice(i, 1); continue; }
        s.y -= dt * 9;
        s.x += s.drift * dt;
      }

      // Stones in the air and the jolts they deal have to keep their own clocks
      // while a scene is running: the stoning beat is a `wait` under the box, and
      // the world returns below as soon as the talking branch is done.
      this.tickThrown(dt);
      // The valley's dawn has to keep moving while the morning line is under the
      // box, for the same reason.
      this.tickShadow(dt);

      if (this.talking || PG.dlg.active) {
        // main.js drives PG.dlg while a scene runs; the world only watches for its end
        if (!PG.dlg.active) this.talking = false;
        // A scene is not a freeze-frame. A body it walks to a mark with `move`
        // has to get there -- the beat behind that order is a `waitFor` standing
        // on his own last step -- and a prop with an `anim` clock has to keep
        // burning while the box is open, or the pyre lights on a line and then
        // stands still under the fire it just described. Only `roam` and the
        // dreamer's own feet are suspended: nobody wanders and he does not walk
        // out from under a scene that is talking to him.
        this.actors.forEach((a) => {
          PG.actor.update(a, dt, this);
          this.arriveTurn(a);
          if (a.anim) a.bobT += dt * a.anim;
        });
        return;
      }

      // The book takes the whole room: while its page is open the dreamer does
      // not walk, and the village does not get to bark him back into the street.
      if (PG.book && PG.book.active) {
        PG.book.update(dt);
        return;
      }
      // The loading takes the yard the same way: the carter waits, the lantern
      // burns, and the dreamer does not walk out from under the sacks.
      if (PG.sacks && PG.sacks.active) {
        PG.sacks.update(dt);
        return;
      }
      // The duel takes the valley: the road stops walking him and the two of
      // them have the middle of the frame until one gives way.
      if (PG.battle && PG.battle.active) {
        PG.battle.update(dt);
        return;
      }
      // The mangle holds the room while the shirt is in the rollers: the handle
      // turns under the dreamer's own hand and the road outside waits.
      if (PG.wring && PG.wring.active) {
        PG.wring.update(dt);
        return;
      }
      // The third lock holds the whole frame while a hand is on it: the key, the
      // pins, and the doubt that pushes back.
      if (PG.lock && PG.lock.active) {
        PG.lock.update(dt);
        return;
      }

      // Two things the road does to him that no scene has to stop for: it talks
      // from a strip along the bottom of the map, and, in the one country that
      // makes a stranger drowsy, it lays its weight on him until he either speaks
      // or sleeps.
      this.drowseTick(dt, this.player);
      this.sayTick(dt, this.player);

      // The last zone may name a flag that ends the game. It is checked here,
      // between scenes, because a scene ends the dream by setting the flag and
      // the closing card must not fall on top of the last line of Scripture.
      if (this.zone.ending && !this.endingShown && PG.flags.has(this.zone.ending.flag)) {
        this.endingShown = true;
        this.haltPlayer();
        if (PG.credits) PG.stack.push(PG.credits);
        return;
      }

      const p = this.player;

      // keyboard walk
      let kx = 0, ky = 0;
      if (PG.input.held('left')) kx -= 1;
      if (PG.input.held('right')) kx += 1;
      if (PG.input.held('up')) ky -= 1;
      if (PG.input.held('down')) ky += 1;
      // Taken by the arm: while the fair is walking him somewhere the keys answer
      // nothing. The path is the one the scene laid, and a man being led does not
      // get to take a different street. `held` is the same arm with no road left
      // to walk: he is stood where the crowd stands and kept there until the
      // thing he was brought to see has been done.
      if (this.rails || this.held) { kx = 0; ky = 0; }
      // Wading: the mire slows the player, and slows them further as they sink.
      // Elsewhere the ground itself may cost him something -- scree that shifts
      // underfoot, the deep grass of the Enchanted Ground -- without any scene
      // having to stop him for it.
      p.speedMul = PG.slough.active && PG.slough.bog
        ? Math.max(0.3, 0.6 - 0.25 * PG.slough.sink)
        : this.slowGround(p);
      if (kx || ky) {
        const held = PG.slough.active && PG.slough.stuck;
        const ox = p.x, oy = p.y;
        if (!held) {
          const len = Math.hypot(kx, ky) || 1;
          const nx = p.x + (kx / len) * p.speed * p.speedMul * dt;
          const ny = p.y + (ky / len) * p.speed * p.speedMul * dt;
          if (!this.isSolidPx(nx, p.y)) p.x = nx;
          if (!this.isSolidPx(p.x, ny)) p.y = ny;
        }
        p.path = [];
        p.bobT += dt * 9;
        // The walk clock is ground covered, not clock time, so a man wading at
        // three-fifths speed takes shorter steps rather than slower ones. Held
        // keys never laid a path, so the sprite had nothing to count and he
        // walked the whole road in his standing pose.
        const moved = Math.hypot(p.x - ox, p.y - oy);
        PG.actor.walked(p, moved);
        p.stepping = moved > 0.05;
        p.dir = Math.abs(kx) > Math.abs(ky) ? (kx > 0 ? 'right' : 'left') : (ky > 0 ? 'down' : 'up');
        p.flip = p.dir === 'left';
      } else {
        p.stepping = false;
        // A chain has a length. The iron is drawn between the two wrists only
        // while they are inside its reach, so a road that carries him out of it
        // would leave the fair with two men "led together" a leg apart and no
        // iron between them at all: the man in front stands where he is until
        // the man behind -- the faster walker of the two -- has closed up.
        if (!this.railHeld()) PG.actor.update(p, dt, this);
      }
      // A shut road is shut to keys and taps alike, so the clamp runs after both
      // have moved him. A scene that is walking him somewhere owns the road and
      // is not clamped: nobody writes a walk through a fiend.
      if (!this.rails && !this.held) this.holdPlayer();
      // The slough reads p.moving because the key/pad path never fills p.path,
      // so deciding "moving" from the path made the mire un-sinkable on a phone.
      p.moving = !!(kx || ky) || p.path.length > 0;

      // Taken somewhere by somebody else: the next leg opens when he stands on
      // the last mark, and the scene that was waiting for him when there are no
      // legs left. Nothing is on a timer -- he arrives or he is still walking.
      // Whoever walks with him is waited for too: the pair in irons reach the
      // plank together, or the lid would come down on one man's ankles.
      if (this.rails) this.railsRepair();
      if (this.rails && this.railsArrived()) this.railsStep();

      this.actors.forEach((a) => {
        // A street with nobody moving in it is a backdrop. The cast may ask to
        // drift inside a box (a queue outside a shop, a hen in a yard) or to walk
        // a line and turn round (a carriage down the middle of the road).
        if (!this.talking) this.roam(a, dt, p);
        PG.actor.update(a, dt, this);
        // A body walked to a mark and left there keeps the heading of his last
        // step, which is his back to the dreamer the moment he stops. A scene that
        // means him to be looking at Christian marks the walk and the turn happens
        // on the last step, not on the order: a man who is still walking has not
        // arrived, and one who has is facing the man he came out for.
        this.arriveTurn(a);
        // A prop may hold a frame clock of its own. A strip's clock otherwise only
        // turns under a step, so the fair's fire would stand still: it burns with
        // nobody walking in it, and the pyre is lit before the player comes back
        // past it.
        if (a.anim) a.bobT += dt * a.anim;
        // A thing thrown ends when it arrives: the burden has no home to walk
        // back to, and an actor left standing at the tomb mouth would be a sack
        // beside the door for the rest of the level.
        if (a.tumble && !a.path.length) {
          a.tumble = false;
          a.hidden = true;
        }
        // A companion sent home walks off the map and stays gone: the flag keeps
        // him out of the cast on every later visit to the slough. Help walks off
        // the same way but belongs to no cast, so he names his own flag.
        if (a.leaving && !a.path.length) {
          a.leaving = false;
          a.hidden = true;
          PG.flags.set(a.goneFlag || 'pliableGone');
        }
        // The fiends of the valley do not fight: they come at him in the dark and
        // shove. The shove has a wind-up so it can be stepped out of; a shove that
        // finds the ditch is the ditch's business, so the push is applied here and
        // the fall is caught by the zone's falls below -- and a shove into a fall
        // costs one pip, not two.
        if (a.touch && !a.hidden && PG.health.dying <= 0) {
          a.touchT = Math.max(0, (a.touchT || 0) - dt);
          const d = Math.hypot(a.x - p.x, a.y - p.y);
          const r = a.touch.r || 18;
          if (a.windT > 0) {
            a.windT -= dt;
            a.dir = p.x >= a.x ? 'right' : 'left';
            a.flip = a.dir === 'left';
            if (d > r + 12) {
              // He stepped out of the lunge: the blow falls on the dark.
              a.windT = 0;
              a.striking = false;
              a.touchT = 0.45;
            } else if (a.windT <= 0) {
              a.windT = 0;
              a.touchT = 1.1;
              a.striking = true;
              const dx = (p.x - a.x) / (d || 1);
              const dy = (p.y - a.y) / (d || 1);
              const push = a.touch.push || 26;
              const nx = p.x + dx * push;
              const ny = p.y + dy * push;
              if (!this.isSolidPx(nx, p.y)) p.x = nx;
              if (!this.isSolidPx(p.x, ny)) p.y = ny;
              p.path = [];
              // If the shove lands him in a band the fall takes the pip below.
              if (!this.inFall(p.x, p.y)) PG.health.hurt(a.touch.dmg || 1);
            }
          } else if (d < r && a.touchT <= 0) {
            // Mark the lunge: the strip holds its strike frame, the eye glints
            // brighter, and he has the wind-up's worth of time to be elsewhere.
            a.windT = a.touch.windup != null ? a.touch.windup : 0.45;
            a.striking = false;
            a.path = [];
            a.dir = p.x >= a.x ? 'right' : 'left';
            a.flip = a.dir === 'left';
          }
        }
      });

      // Help has reached the rim of the mire: only now does the rescue speak, with
      // both men in the frame. Waiting for the walk-in is also what stops his hand
      // from arriving from nowhere.
      if (this.helpWalk && this.helpActor && !this.helpActor.path.length) {
        this.helpWalk = false;
        const ha = this.helpActor;
        ha.dir = ha.x >= p.x ? 'left' : 'right';
        ha.flip = ha.x < p.x;
        this.startScene(this.zone.helpScene || 'act1.slough.help', () => {
          this.sendOffHelp();
          // The frame goes back to the road's own lift once the hand has done its
          // work; the next frame eases it up rather than cutting.
          this.frameLift = null;
          // The steps are named once Help has spoken of them: a line of stones
          // standing in the road from the first step would have made the fall
          // impossible, and the fall is the point of the place.
          if (this.zone.stonesScene && !PG.flags.has('sawSteps')) {
            this.startScene(this.zone.stonesScene);
          }
        });
      }

      // Shafts already in the air keep flying while the road is walked, and the
      // castle keeps shooting at a man standing still long enough to be hit.
      PG.arrows.tick(dt);

      // The greeting: they walk in, and the first line waits until every one of
      // them is standing where he means to speak from.
      if (this.greetLine.length && this.greetMeeting) {
        const m = this.greetMeeting;
        let arrived = true;
        for (let i = 0; i < this.greetLine.length; i++) {
          const e = this.greetLine[i];
          const mark = this.greeterMark(e);
          if (!e.a.hidden &&
              Math.hypot(e.a.x - mark.x, e.a.y - mark.y) < 16) continue;
          arrived = false;
          // The dreamer may walk on while they are still coming: the mark is his
          // own frame, so the walk is re-laid rather than ended short.
          if (!e.target || Math.hypot(e.target.x - mark.x, e.target.y - mark.y) > 10) {
            this.stepGreeter(e);
          }
        }
        if (arrived) {
          this.greetLine = [];
          this.startScene(m.scene, () => {
            PG.flags.set(m.flag || 'metWiseman');
            if (m.then) this.startScene(m.then, () => this.greetersDepart());
            else this.greetersDepart();
          });
        }
      }

      // A greeting that waits for the road: the zone names the tile the dreamer
      // has to have reached, and until he reaches it there is nobody out there to
      // walk in. The walk-in itself is the ordinary one -- he is spied afar off and
      // closes the distance -- so what the gate changes is only when it starts.
      const gz = this.zone && this.zone.greeting;
      if (gz && gz.gate != null && !this.greetParty.length && !this.greetLine.length &&
          !PG.flags.has(gz.flag) && p.x >= gz.gate * T) {
        this.greeterArrives(gz);
      }

      // The meeting is over and the road is empty again: the frame comes back to
      // the road, and the zone's next station -- the turning to the mountain, where
      // he left the way -- is cut to only once nothing is walking out of it.
      if (this.greetParty.length &&
          this.greetParty.every((e) => e.done || e.a.hidden)) {
        this.greetParty = [];
        this.frameLift = null;
        if (this.zone && this.zone.mountain) this.toMountain();
      }

      // Down from the shoulder: the words wait until he is back on the road.
      if (this.walkBacking && !this.player.path.length) {
        this.walkBacking = false;
        const m = this.zone && this.zone.mountain;
        if (m && m.back) this.startScene(m.back, () => { this.frameLift = null; });
      }

      // A place that speaks. Tapping a person is how the street talks; a stretch
      // of ground does it by being walked into. What a trigger is gated on is the
      // story, not its own history: `if`/`not` read flags and `journal` an entry
      // already written, so a resumed save walks into the thing it has not done
      // yet instead of skipping it, and merely passing a place never spends it.
      // Nothing fires while a scene is leading him: the rails own the road. And
      // nothing fires under a scene that is already talking, either -- a body
      // walked to his mark inside a cutscene passes over every band on the way,
      // and the band that would have opened on his own two feet used to open on
      // his being walked instead, cutting the cutscene it was standing in.
      const triggers = (this.rails || this.talking || PG.dlg.active)
        ? [] : (this.zone.triggers || []);
      for (let i = 0; i < triggers.length; i++) {
        const tr = triggers[i];
        if (tr.once && PG.flags.has(tr.once)) continue;
        if (tr.if && !tr.if.every((f) => PG.flags.has(f))) continue;
        if (tr.not && tr.not.some((f) => PG.flags.has(f))) continue;
        if (tr.journal && PG.journal.has(tr.journal)) continue;
        const inside = !(p.x < tr.x || p.x > tr.x + (tr.w || T)) &&
          !(tr.y !== undefined && (p.y < tr.y || p.y > tr.y + (tr.h || T)));
        // A band that may be offered again is spent by walking out of it, not by
        // speaking in it. `once` is the station that has said its one thing; the
        // sign over the gate is a question a man is free to refuse, so it has to be
        // put to him each time he comes back to the arch -- and only then, or the
        // refusal he has just given would be asked again every frame he stands in
        // it. The state lives on the world and not on the zone: a fresh approach is
        // a fresh arrival even in the same session.
        if (tr.reenter) {
          if (!inside) { this.trigIn[i] = false; continue; }
          if (this.trigIn[i]) continue;
          this.trigIn[i] = true;
        } else if (!inside) continue;
        if (tr.scene) {
          // The band is spent by its scene finishing, not by being walked into.
          // Burning the flag first meant a station whose own opening beat asks
          // whether it has already happened read its own arrival as a return and
          // took the "again" branch: the gate never opened, the verdict never came.
          // A trigger whose scene cannot start keeps its flag, so a mistyped scene
          // id still cannot skip a station for the rest of the run.
          const once = tr.once;
          this.startScene(tr.scene, once ? () => { PG.flags.set(once); } : null, tr.beat);
          break;
        }
      }

      // The edge of the road. A zone may mark ground the road does not cover --
      // the ditch on the one hand and the quag on the other -- and stepping onto it
      // costs a pip and puts him back on the rut. The scene plays once; after that
      // the valley simply takes its toll without a speech.
      const falls = this.zone.falls || [];
      for (let i = 0; i < falls.length; i++) {
        const f = falls[i];
        if (p.x < f.x || p.x > f.x + (f.w || T)) continue;
        if (p.y < f.y0 || p.y > f.y1) continue;
        const spot = { x: PG.util.clamp(p.x, f.x + 8, f.x + (f.w || T) - 8), y: 10 * T + 12 };
        const first = !PG.flags.has('fell_' + (f.kind || 'edge'));
        // A short splash where he went over, before the road takes him back.
        this.splashes.push({ x: p.x, y: p.y, kind: f.kind || 'ditch', t: 0, life: 0.35 });
        PG.health.fall(f.dmg || 1, spot);
        if (first && f.scene && PG.health.dying <= 0) {
          PG.flags.set('fell_' + (f.kind || 'edge'));
          this.startScene(f.scene);
        }
        break;
      }

      if (this.pendingTalk) {
        const a = this.pendingTalk;
        if (Math.hypot(a.x - p.x, a.y - p.y) < 30) {
          this.pendingTalk = null;
          this.talkTo(a);
        }
      }

      if (this.pendingEnter) {
        const pr = this.pendingEnter;
        const at = pr.stand || { x: pr.x + 8, y: pr.y + 24 };
        if (Math.hypot(at.x - p.x, at.y - p.y) < 14) {
          this.pendingEnter = null;
          this.enterDoor(pr);
        }
      }

      if (this.pendingUse) {
        const pr = this.pendingUse;
        const at = pr.stand || { x: pr.x + 8, y: pr.y + 24 };
        if (Math.hypot(at.x - p.x, at.y - p.y) < 16) {
          this.pendingUse = null;
          this.useProp(pr);
        }
      }

      if (this.pendingAnswer) {
        const pr = this.pendingAnswer;
        const at = pr.stand || { x: pr.x + 8, y: pr.y + 26 };
        if (Math.hypot(at.x - p.x, at.y - p.y) < 14) {
          this.pendingAnswer = null;
          this.haltPlayer();
          this.startScene(pr.answer);
        }
      }

      // The street talks. A bark is the shortest scene in the game: one line
      // above one head, and the villager stops walking to say it. It is rate
      // limited per villager and across the street, or the row would babble.
      this.barkCool = Math.max(0, this.barkCool - dt);
      if (this.bark) {
        this.bark.t -= dt;
        if (this.bark.t <= 0) this.bark = null;
      }
      this.actors.forEach((a) => {
        if (a.barkT > 0) a.barkT -= dt;
      });
      if (!this.bark && this.barkCool <= 0 && this.zone && this.zone.kind !== 'interior') {
        this.tryBark(p);
      }

      const tx = Math.floor(p.x / T);
      const ty = Math.floor((p.y - 2) / T);
      if (PG.slough.active) {
        PG.slough.onTile(tx, ty, this.tileKind(tx, ty));
        PG.slough.update(dt, p);
      }
      // Pliable goes home on the line that says he did, not on the hand that took
      // Christian out: the scene calls `sendOffPliable` on that page, with both men
      // on the frame and the mud still round him. This is only the catch for a save
      // resumed after the hand and before the line -- and a scene is talking, so it
      // cannot fire early and take him out from under the page.
      if (!this.pliableSent && !this.talking && this.zone.mechanic === 'slough' &&
          PG.flags.has('pulledOut')) {
        this.sendOffPliable();
      }

      const mapW = this.map.w * T;
      // Outdoors the far rim is still the way on. Indoors it is not: a wall is a
      // wall, and the only way out is the door, so crossing the room -- or tapping
      // near the edge of a phone screen -- never ends the scene on its own.
      // A zone may also say which rows of the rim are the road. Where the book
      // makes one way and one only -- the gate's narrow way, with a bank above the
      // wall and a verge below it -- the ground that reaches the rim is not the
      // same as the way on, and a man who walked the wrong side of the wall must
      // not be carried to the next level by it.
      const row = Math.floor(p.y / T);
      const onRoad = !this.zone.exitRows || this.zone.exitRows.indexOf(row) >= 0;
      if (this.zone.kind !== 'interior' && p.x > mapW - 10 && this.zone.exitTo &&
          !this.exitArmed && onRoad) {
        this.exitArmed = true;
        this.fadeDir = 1;
      }
      if (p.x < mapW - 40) this.exitArmed = false;

      // He was sent through the door, so fade once he gets there. If a stool in
      // the way stopped him short, he stays in the room instead of dissolving.
      if (this.exitWalking) {
        const spot = this.exitSpot();
        if (!p.path.length) {
          this.exitWalking = false;
          if (spot && Math.hypot(p.x - (spot.x + spot.w / 2),
            p.y - (spot.y + spot.h - 4)) < 40) this.fadeDir = 1;
        }
      }

      // Outdoors the camera sits well above the dreamer's feet: a street is a
      // thing you look up at, and at the old bias the shopfronts sat above the
      // top of the frame, so all you saw was pavement and road. The lift is
      // deep enough that a house's roof field shows above its eaves, not just
      // the gutter. Indoors those rows would be plaster, so it applies outside.
      // A rescue sets its own lift: at the road's lift the pair's feet fall
      // behind the dialogue box, and the hand is the thing to see.
      const lift = this.zone.kind === 'interior' ? 8
        : (this.frameLift != null ? this.frameLift : 48);
      PG.camera.follow(p.x, p.y - lift, mapW, this.map.h * T, dt);
    },

    talkTo(a) {
      if (!a) return;
      this.haltPlayer();
      this.player.dir = a.x > this.player.x ? 'right' : 'left';
      a.flip = a.x > this.player.x;
      if (a.scene) this.startScene(a.scene);
      else if (a.look) this.startScene('look.' + a.id);
    },

    // The burden leaves him at the cross, and it is the only one of it in the game.
    // It does not walk: it is let go from his back, it tumbles down the bank, and
    // it is gone into the mouth of the sepulchre. The path is given as points
    // rather than found, because a thing that falls does not keep to the road.
    looseBurden() {
      const a = this.actors.filter((x) => x.id === 'burden')[0];
      const p = this.player;
      if (!a || !p) return false;
      const mouthX = 71 * T + 9;
      const mouthY = 13 * T + 13;
      a.hidden = false;
      a.x = p.x - 4;
      a.y = p.y - 14;
      a.speed = 92;
      a.tumble = true;
      a.path = [
        { x: p.x + 14, y: p.y + 12 },
        { x: p.x + 46, y: p.y + 26 },
        { x: mouthX - 34, y: mouthY - 30 },
        { x: mouthX - 10, y: mouthY - 10 },
        { x: mouthX, y: mouthY }
      ];
      return true;
    },

    // Three come to him while he stands weeping, and they stand where he can see
    // them: on the road under the three crosses, each in his own column.
    // The hill's three are `shining1`..`shining3` and nothing else: the men of
    // Beulah and of the city wear an underscore, and a page that says "they went
    // their way" on the hill must not empty the bank of the last level.
    shiningOnes() {
      this.actors.forEach((a) => {
        if (!/^shining\d$/.test(a.id)) return;
        a.hidden = false;
        a.dir = 'down';
        a.flip = false;
      });
    },

    // "So they went their way." The three go once, on the line that says they go,
    // and the page that says it is the one that takes them off the road: nothing
    // else hides them, so the narration and the empty bank are the same moment.
    shiningGone() {
      this.actors.forEach((a) => {
        if (/^shining\d$/.test(a.id)) a.hidden = true;
      });
    },

    // Bunyan has the three come to him where he weeps, and each of them say his own
    // word as he comes, so the walk is the beat: one of them is walked to the
    // dreamer's side and the page waits on the arrival before it gives the line.
    // Nothing is asked of the player -- there is no tap to make and no order of his
    // to get right, because the order is the scene's.
    comeTo(id, dx) {
      if (!this.player) return false;
      return this.moveActor({ id: id, x: this.player.x + (dx || 0), y: this.player.y });
    },

    // A line the villager will say when the dreamer comes near. The cast lists
    // its barks in order and the first whose flags fit is the one that is said,
    // so the same actor can mock him, then answer him, then fall quiet.
    barkLine(a) {
      const e = this.barkEntry(a);
      return e ? e.say : null;
    },

    // The whole line, not just its words, because the entry also decides whether
    // it has been said before.
    barkEntry(a) {
      const list = a.bark || [];
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        // A line marked `once` is said when the road first brings him within
        // earshot and never again, so a man walking a long way beside him has
        // several things to say rather than one thing said every four seconds.
        if (b.once && PG.flags.has(b.once)) continue;
        const need = b.if || [];
        const no = b.not || [];
        let ok = true;
        for (let k = 0; k < need.length; k++) if (!PG.flags.has(need[k])) ok = false;
        for (let k = 0; k < no.length; k++) if (PG.flags.has(no[k])) ok = false;
        if (ok && b.say) return b;
      }
      return null;
    },

    // The Shadow of Death is not a filter over the valley; it is the valley's own
    // weather. Four places lift it a little -- the ditch, the pit, the fiends and
    // the voice -- so the same road is walked darker before them and lighter
    // after, and coming back in brings the dark back. The morning beat runs a
    // `dawn` clock that clears the last of it into daylight.
    shadowDark() {
      if (!this.zone || this.zone.mechanic !== 'shadow') return 0;
      let lit = 0;
      ['shadowDitch', 'shadowPit', 'shadowFiends', 'shadowVoice'].forEach((f) => {
        if (PG.flags.has(f)) lit++;
      });
      const dark = Math.max(0.12, 0.84 - lit * 0.18);
      if (this.dawn > 0) return Math.max(0, dark * (1 - this.dawn));
      return dark;
    },

    startDawn(sec) {
      if (!this.zone || this.zone.mechanic !== 'shadow') return false;
      if (this.dawn >= 1) return false;
      this.dawnSec = sec || 2.4;
      this.dawnOn = true;
      return true;
    },

    tickShadow(dt) {
      if (this.dawnOn) {
        this.dawn = Math.min(1, this.dawn + dt / (this.dawnSec || 2.4));
        if (this.dawn >= 1) { this.dawn = 1; this.dawnOn = false; }
      }
      if (this.zone && this.zone.mechanic === 'shadow') this.shadow = this.shadowDark();
    },

    lightenShadow() { this.shadow = this.shadowDark(); },

    // The lights the dark is cut open around: the dreamer himself carrying a
    // small pool of sight, and any prop that declares a light (the mouth of hell).
    shadowLights() {
      const out = [];
      if (!this.zone || this.zone.mechanic !== 'shadow') return out;
      let lit = 0;
      ['shadowDitch', 'shadowPit', 'shadowFiends', 'shadowVoice'].forEach((f) => {
        if (PG.flags.has(f)) lit++;
      });
      const p = this.player;
      if (p) out.push({ x: p.x, y: p.y - 14, r: 42 + lit * 5, glow: 0 });
      (this.actors || []).forEach((a) => {
        if (a.hidden || !a.light) return;
        out.push({
          x: a.x, y: a.y - 14,
          r: a.light.r || 56,
          glow: a.light.glow == null ? 0.22 : a.light.glow,
          tint: a.light.tint || '240,160,80'
        });
      });
      return out;
    },

    // The veil the dark lays over the level, with a pool punched out of it for
    // every light. It cannot be one path with holes in it: even-odd counts
    // crossings over the whole path, so a point inside the veil and inside two
    // pools is inside an odd number of outlines and gets filled with pitch -- a
    // black disc exactly where two pools meet. Four tongues of fire and his own
    // sight all reach the rut at once, so the mouth of the pit was a scatter of
    // black circles, and walking into the fire's light turned his own pool black.
    // Laid on a layer and punched one pool at a time, each pool takes light out
    // of the veil and the removals compose: two pools can only add light where
    // they cross, never cut a hole in each other.
    veilLayer() {
      if (!this._veil || this._veil.width !== PG.W || this._veil.height !== PG.H) {
        const cv = document.createElement('canvas');
        cv.width = PG.W;
        cv.height = PG.H;
        this._veil = cv;
        this._veilCtx = cv.getContext('2d');
      }
      return this._veilCtx;
    },

    // What is left of the veil at a point once the pools have taken their share.
    // Each pool removes light along `POOL_STOPS` and the removals compose, so a
    // place lit by two pools keeps less dark than by either one. It is the veil as
    // arithmetic, for the harness: a parity fill would answer 1 -- filled, the far
    // side of the hole -- at exactly the spot where two pools meet.
    poolKeep(x, y, lights) {
      let keep = 1;
      (lights || []).forEach((l) => {
        const d = Math.hypot(x - l.x, y - l.y) / (l.r || 1);
        if (d >= 1) return;
        for (let i = 0; i < POOL_STOPS.length - 1; i++) {
          const d0 = POOL_STOPS[i][0];
          const v0 = POOL_STOPS[i][1];
          const d1 = POOL_STOPS[i + 1][0];
          const v1 = POOL_STOPS[i + 1][1];
          if (d <= d1) {
            keep *= 1 - (v0 + (v1 - v0) * ((d - d0) / (d1 - d0)));
            return;
          }
        }
      });
      return keep;
    },

    drawShadow(ctx, cam) {
      if (!this.zone || this.zone.mechanic !== 'shadow') return;
      this.shadow = this.shadowDark();
      const dusk = this.dawn > 0 ? this.dawn
        : (this.zone && PG.flags.has('shadowMorning') ? 0.75 : 0);
      if (!(this.shadow > 0) && dusk <= 0) return;
      const z = (cam && cam.zoom) || 1;
      const lights = this.shadowLights();
      const a = Math.min(0.9, this.shadow + Math.sin(PG.loop.time * 5.3) * 0.012);
      if (a > 0.002) {
        const vc = this.veilLayer();
        vc.setTransform(1, 0, 0, 1, 0, 0);
        vc.globalAlpha = 1;
        vc.globalCompositeOperation = 'source-over';
        vc.clearRect(0, 0, PG.W, PG.H);
        vc.fillStyle = 'rgba(6,5,9,' + a.toFixed(3) + ')';
        vc.fillRect(0, 0, PG.W, PG.H);
        // A pool lifts the veil from nothing at its rim to all of it at the
        // centre, so it has a soft edge, and the inner half is the sight he can
        // walk by. Where a pool takes out what a neighbour already took out there
        // is simply nothing left to take.
        vc.globalCompositeOperation = 'destination-out';
        lights.forEach((l) => {
          const sx = (l.x - cam.x) * z;
          const sy = (l.y - cam.y) * z;
          const r = l.r * z;
          if (sx + r < 0 || sx - r > PG.W || sy + r < 0 || sy - r > PG.H) return;
          vc.beginPath();
          vc.arc(sx, sy, r, 0, Math.PI * 2);
          if (vc.createRadialGradient) {
            const g = vc.createRadialGradient(sx, sy, 0, sx, sy, r);
            POOL_STOPS.forEach((s) => {
              g.addColorStop(s[0], 'rgba(0,0,0,' + s[1] + ')');
            });
            vc.fillStyle = g;
          } else {
            vc.fillStyle = 'rgba(0,0,0,1)';
          }
          vc.fill();
        });
        vc.globalCompositeOperation = 'source-over';
        ctx.drawImage(this._veil, 0, 0);
        ctx.save();
        // Warm light spills out of a lit prop into the dark around the hole.
        lights.forEach((l) => {
          if (!l.glow) return;
          const sx = (l.x - cam.x) * z;
          const sy = (l.y - cam.y) * z;
          const r = (l.r || 56) * z * 1.15;
          if (!ctx.createRadialGradient) return;
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
          g.addColorStop(0, 'rgba(' + (l.tint || '240,160,80') + ',' + l.glow.toFixed(3) + ')');
          g.addColorStop(1, 'rgba(' + (l.tint || '240,160,80') + ',0)');
          ctx.fillStyle = g;
          ctx.globalCompositeOperation = 'lighter';
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        });
        ctx.restore();
        // Eyes in the dark: fiends carry two glints over the veil and burn
        // brighter while they draw back for a shove.
        if (a > 0.35 && cam) {
          this.actors.forEach((fa) => {
            if (fa.hidden || !fa.touch) return;
            const sp = cam.toScreen(fa.x, fa.y - 15);
            if (sp.x < -8 || sp.x > PG.W + 8 || sp.y < -8 || sp.y > PG.H + 8) return;
            const hot = fa.windT > 0 ? 1 : 0.62;
            ctx.fillStyle = 'rgba(240,207,106,' + hot.toFixed(2) + ')';
            ctx.fillRect(Math.round(sp.x) - 3, Math.round(sp.y), 2, 2);
            ctx.fillRect(Math.round(sp.x) + 1, Math.round(sp.y), 2, 2);
          });
        }
      }
      if (dusk > 0) {
        // The morning comes up warm from the east once the dark has lifted.
        ctx.save();
        ctx.fillStyle = 'rgba(240,170,90,' + (0.10 * dusk).toFixed(3) + ')';
        ctx.fillRect(0, 0, PG.W, PG.H);
        if (ctx.createRadialGradient) {
          const g = ctx.createRadialGradient(PG.W, PG.H * 0.36, 0, PG.W, PG.H * 0.36, PG.W * 0.9);
          g.addColorStop(0, 'rgba(250,200,120,' + (0.24 * dusk).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(250,200,120,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, PG.W, PG.H);
        }
        ctx.restore();
      }
    },

    drawSplashes(ctx) {
      if (!this.splashes || !this.splashes.length) return;
      const cam = PG.camera;
      const z = (cam && cam.zoom) || 1;
      this.splashes.forEach((s) => {
        const k = s.t / (s.life || 0.35);
        const sp = { x: (s.x - cam.x) * z, y: (s.y - 10 - cam.y) * z };
        // The mire throws pale water, the ditch throws brown earth, and the mouth
        // of hell throws sparks: what comes up tells him what he stepped into.
        const col = s.kind === 'quag' ? '196,185,163'
          : (s.kind === 'lava' ? '250,150,60' : '107,74,44');
        ctx.fillStyle = 'rgba(' + col + ',' + (0.75 * (1 - k)).toFixed(3) + ')';
        const spread = Math.round((4 + k * 10) * z);
        const lift = Math.round((1 - k) * 7 * z);
        ctx.fillRect(Math.round(sp.x) - spread, Math.round(sp.y), Math.round(3 * z), Math.round(2 * z));
        ctx.fillRect(Math.round(sp.x) + spread, Math.round(sp.y), Math.round(3 * z), Math.round(2 * z));
        ctx.fillRect(Math.round(sp.x) - 2, Math.round(sp.y) - lift, Math.max(2, Math.round(4 * z)), Math.round(2 * z));
      });
    },

    tryBark(p) {
      let best = null;
      let bestD = 52;
      this.actors.forEach((a) => {
        if (a.hidden || !a.bark || a.barkT > 0) return;
        // A bark is a word said in passing, said by stopping. It must never stop a
        // man a scene is walking: the condemned man on his way to the post keeps
        // his road, because the scene behind that road is standing on his last
        // step. The crowd still jeers -- it just does not call him back.
        if (a.staged || a.railed) return;
        const d = Math.hypot(a.x - p.x, a.y - p.y);
        if (d < bestD) { bestD = d; best = a; }
      });
      if (!best) return;
      const line = this.barkEntry(best);
      if (!line) return;
      if (line.once) PG.flags.set(line.once);
      best.barkT = 7.5;
      best.path = [];
      best.dir = p.x >= best.x ? 'right' : 'left';
      best.flip = best.dir === 'left';
      this.barkCool = 3.2;
      this.bark = { a: best, text: line.say, t: 2.7 };
    },

    // Walking words. A long road is not a cutscene: it can say what is in it while
    // he walks it, in a strip along the bottom of the map, and nobody stops, and
    // nothing has to be answered. A zone lists them in `say` with the stretch of
    // road each belongs to, and `once` keeps the first stretch from being said
    // again on the way back.
    sayTick(dt, p) {
      if (this.caption) {
        this.caption.t -= dt;
        if (this.caption.t <= 0) this.caption = null;
      }
      if (!this.zone || this.talking || !p) return;
      const list = this.zone.say || [];
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (s.once && PG.flags.has(s.once)) continue;
        if (s.if && !s.if.every((f) => PG.flags.has(f))) continue;
        if (s.not && s.not.some((f) => PG.flags.has(f))) continue;
        if (p.x < s.x) continue;
        if (s.once) PG.flags.set(s.once);
        this.say(s.text);
        break;
      }
    },

    say(text) {
      if (!text) return;
      const lines = PG.text.wrap(text, 74);
      // Long enough to be read twice at walking pace, short enough that the next
      // stretch is not talking over this one.
      this.caption = { text: text, t: Math.min(8.5, 2.6 + lines.length * 1.4) };
    },

    // Ground that costs him while he is on it: scree shifting underfoot, the deep
    // grass of the Enchanted Ground. A band is a stretch of road the zone draws as
    // a scatter over its tiles, and the speed it divides him by is the same
    // arithmetic the mire uses for sinking, spent in daylight.
    slowGround(p) {
      const bands = (this.zone && this.zone.bands) || [];
      if (!p || !bands.length) return 1;
      for (let i = 0; i < bands.length; i++) {
        const b = bands[i];
        if (p.x < b.x || p.x > b.x + (b.w || T)) continue;
        if (b.y0 !== undefined && (p.y < b.y0 || p.y > b.y1)) continue;
        return b.slow == null ? 0.62 : b.slow;
      }
      return 1;
    },

    // The Enchanted Ground is walked, not fought. The air is the whole enemy in
    // it, and Bunyan's one defence is company and talk: the weight climbs while
    // he walks (and creeps after him even when he stands), and any speech puts it
    // down. Fill it and he sleeps, which is the arbour's business and the road's
    // loss -- he wakes a few poles back from where he lay down.
    drowseTick(dt, p) {
      const d = this.zone && this.zone.drowse;
      if (!d || !p) { this.drowse = 0; return; }
      if (this.talking || PG.dlg.active) {
        this.drowse = Math.max(0, this.drowse - (d.fall || 0.6) * dt);
        return;
      }
      if (this.drowse >= 1) return;
      const rise = p.moving ? (d.rise || 0.045) : (d.idle || 0.012);
      this.drowse = Math.min(1, this.drowse + rise * dt);
      if (!this.drowseWarned && this.drowse > (d.warn || 0.55)) {
        this.drowseWarned = true;
        if (d.warnText) this.say(d.warnText);
      }
      if (this.drowse < 1) return;
      // Asleep. The scene is the dream of it; the road he loses is walked back
      // when he wakes.
      this.drowse = 0.5;
      this.drowseWarned = false;
      const back = d.back == null ? 48 : d.back;
      this.startScene(d.scene || 'act5.ground.nap', () => {
        const q = this.player;
        if (!q) return;
        q.x = Math.max(8, q.x - back);
        q.y = 10 * T + 12;
        q.path = [];
        this.drowse = 0.45;
      });
    },

    // A door is a prop with somewhere to go: he walks to the step the zone names,
    // and only then does the street fade. Standing in the road and tapping a door
    // on the far side of it should not teleport him indoors.
    enterDoor(pr) {
      if (!pr || !pr.enter) return false;
      this.haltPlayer();
      this.enterTarget = pr.enter;
      this.enterSpawn = null;
      this.fadeDir = 1;
      PG.audio.sfx('door');
      return true;
    },

    useProp(pr) {
      if (!pr) return false;
      if (pr.use === 'book') {
        if (!PG.book.start()) this.startScene('look.parlour.book');
        return true;
      }
      if (pr.use === 'sacks') {
        if (!PG.sacks.start()) this.startScene('look.stable.cart');
        return true;
      }
      if (pr.use === 'battle') {
        if (!PG.battle.start()) this.startScene('act2.humiliation.talk');
        return true;
      }
      if (pr.use === 'wring') {
        if (!PG.wring.start()) this.startScene('look.linen');
        return true;
      }
      if (pr.scene) return this.startScene(pr.scene);
      if (pr.look) return this.startScene('look.' + pr.id);
      return false;
    },

    // One line, above one head, with a tail that points at the speaker. Parchment
    // so it reads against both the brick and the slate, and a panel the width of
    // the widest wrapped line rather than a fixed box.
    drawBubble(ctx) {
      const b = this.bark;
      if (!b || !b.a) return;
      const C = PG.render.C;
      const lines = PG.text.wrap(b.text, 22);
      if (!lines.length) return;
      let w = 0;
      lines.forEach((l) => { w = Math.max(w, PG.text.width(l)); });
      w += 12;
      const h = lines.length * 10 + 8;
      const head = PG.camera.toScreen(b.a.x, b.a.y - 30);
      let x = Math.round(head.x - w / 2);
      let y = Math.round(head.y - h - 6);
      x = PG.util.clamp(x, 4, PG.W - w - 4);
      y = Math.max(4, y);
      const tx = Math.round(PG.util.clamp(head.x, x + 10, x + w - 10));
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = C.earth;
        ctx.fillRect(tx - 5 + i, y + h - 1 + i, 10 - 2 * i, 1);
      }
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = C.parchment;
        ctx.fillRect(tx - 4 + i, y + h + i, 8 - 2 * i, 1);
      }
      PG.render.panel(x, y, w, h, C.parchment, C.earth);
      PG.text.drawLines(ctx, lines, x + 6, y + 4, '#241a12', 1, 10);
    },

    // The road's own words, in a strip along the bottom of the map. It is the same
    // parchment as a villager's bubble, but it belongs to nobody, so it has no tail
    // and it is pinned to the frame instead of to a head: the strip is the page the
    // road is written on, and it never covers the thing it is describing.
    drawCaption(ctx) {
      const c = this.caption;
      if (!c || this.talking || PG.dlg.active) return;
      const lines = PG.text.wrap(c.text, 74);
      if (!lines.length) return;
      const h = lines.length * 10 + 8;
      const x = 6;
      const w = PG.W - 12;
      const y = PG.H - h - 6;
      // It leaves the way it came, fading rather than vanishing under the eye.
      const a = Math.min(1, c.t / 0.45);
      ctx.globalAlpha = a;
      PG.render.panel(x, y, w, h, PG.render.C.parchment, PG.render.C.earth);
      PG.text.drawLines(ctx, lines, x + 8, y + 4, '#241a12', 1, 10);
      ctx.globalAlpha = 1;
    },

    // Ground that costs him. The scatter is seeded from the tile, so the same
    // stones are under his feet every time the stretch is walked, and it is drawn
    // in the frame's own pixels rather than laid into the map: a band is weather
    // on a piece of road, not a new tile for every author who wants one.
    drawBands(ctx, cam) {
      const bands = (this.zone && this.zone.bands) || [];
      if (!bands.length) return;
      const zm = cam.zoom || 1;
      const pal = {
        scree: ['#6f695c', '#8d8679', '#a39a8a'],
        sand: ['#a9834f', '#c9a56a', '#dcc08b'],
        ash: ['#3b3a42', '#55535c', '#6d6b74'],
        deep: ['#24391c', '#35502a', '#4a6f2e']
      };
      bands.forEach((b) => {
        const x0 = Math.floor(b.x / T);
        const x1 = Math.floor((b.x + (b.w || T)) / T);
        const y0 = Math.floor((b.y0 == null ? 9 * T : b.y0) / T);
        const y1 = Math.floor((b.y1 == null ? 12 * T : b.y1) / T);
        const cols = pal[b.kind] || pal.scree;
        const a = cam.toScreen(b.x, y0 * T);
        const a2 = cam.toScreen(b.x + (b.w || T), (y1 + 1) * T);
        if (a2.x < 0 || a.x > PG.W) return;
        ctx.fillStyle = b.tint || 'rgba(20,16,10,0.10)';
        ctx.fillRect(Math.round(a.x), Math.round(a.y),
          Math.round(a2.x - a.x), Math.round(a2.y - a.y));
        for (let ty = y0; ty <= y1; ty++) {
          for (let tx = x0; tx <= x1; tx++) {
            const n = 2 + Math.floor(PG.util.hash2(tx, ty, 11) * 3);
            for (let k = 0; k < n; k++) {
              const hx = PG.util.hash2(tx, ty, 20 + k);
              const hy = PG.util.hash2(tx, ty, 40 + k);
              const sp = cam.toScreen(tx * T + Math.floor(hx * 15), ty * T + Math.floor(hy * 15));
              if (sp.x < -8 || sp.x > PG.W + 8 || sp.y < -8 || sp.y > PG.H + 8) continue;
              ctx.fillStyle = cols[Math.floor(PG.util.hash2(tx, ty, 60 + k) * cols.length)];
              ctx.fillRect(Math.round(sp.x), Math.round(sp.y),
                Math.max(1, Math.round(2 * zm)), Math.max(1, Math.round(zm)));
            }
          }
        }
      });
    },

    // How much of the Enchanted Ground has got into him: a narrow gauge at the top
    // right, opposite the hearts, because that is where a state he wears rather
    // than a wound he took belongs. The eye beside it closes as the gauge fills.
    drawDrowse(ctx) {
      if (!this.zone || !this.zone.drowse) return;
      const C = PG.render.C;
      const k = PG.util.clamp(this.drowse, 0, 1);
      const w = 42;
      const h = 5;
      const x = PG.W - w - 9;
      const y = 17;
      PG.render.panel(x - 13, y - 4, w + 19, h + 8, 'rgba(13,11,15,0.45)', C.earth);
      const col = k > 0.78 ? C.bloodLit : (k > 0.5 ? C.gold : C.stoneMid);
      ctx.fillStyle = col;
      ctx.fillRect(x, y, Math.round(w * k), h);
      ctx.fillStyle = 'rgba(232,230,223,0.18)';
      ctx.fillRect(x, y, w, 1);
      // The eye: an almond of parchment with the lid coming down over it.
      const ex = x - 10;
      const ey = y + 2;
      ctx.fillStyle = k > 0.86 ? C.bloodLit : C.parchment;
      ctx.fillRect(ex, ey, 7, 1);
      ctx.fillRect(ex + 1, ey - 1, 5, 3);
      if (k < 0.86) {
        ctx.fillStyle = '#241a12';
        ctx.fillRect(ex + 3, ey - 1, 1, 3);
      }
      if (k > 0.35) {
        ctx.fillStyle = 'rgba(120,84,40,' + ((k - 0.35) * 0.3).toFixed(3) + ')';
        ctx.fillRect(0, 0, PG.W, PG.H);
      }
    },

    // Idle life. A wanderer picks a fresh spot inside its box whenever it has
    // arrived and has stood a moment; a patroller walks a line, turns, and comes
    // back; a route is a short list of places it has business at, each with the
    // time it stands there before going on -- which is how a street of errands
    // reads as work and not as drift. All three go through the same pathfinder
    // the player uses, so a villager never walks through a wall or off the kerb.
    roam(a, dt, p) {
      // A fiend drawing back to shove holds its ground: the lunge is a pose the
      // player can read, not another drift across the dark.
      if (a.windT > 0) return;
      // Hens, and anything else with no errand: it does not go anywhere in
      // particular until something comes at it, and then it goes quickly.
      if (a.flee && p) {
        const d = Math.hypot(a.x - p.x, a.y - p.y);
        if (d < a.flee.r && !a.path.length) {
          const ang = Math.atan2(a.y - p.y, a.x - p.x) + (Math.random() - 0.5) * 0.7;
          const w = a.wander || { x0: a.x - 72, x1: a.x + 72, y0: a.y - 40, y1: a.y + 40 };
          a.speedMul = a.flee.speed || 2.4;
          PG.actor.moveTo(a,
            PG.util.clamp(a.x + Math.cos(ang) * 68, w.x0, w.x1),
            PG.util.clamp(a.y + Math.sin(ang) * 44, w.y0, w.y1), this);
          return;
        }
        if (d > a.flee.r * 2) a.speedMul = 1;
      }
      if (a.route && a.route.length) {
        if (a.path.length) return;
        a.wait = (a.wait || 0) - dt;
        if (a.wait > 0) return;
        const r = a.route;
        const pt = r[(a.routeI || 0) % r.length];
        a.routeI = ((a.routeI || 0) + 1) % r.length;
        a.wait = PG.actor.moveTo(a, pt.x, pt.y, this) ? (pt.wait || 0) : 0.5;
        return;
      }
      if (a.patrol) {
        if (a.path.length) return;
        const p2 = a.patrol;
        const toward = p2.dir >= 0 ? p2.x1 : p2.x0;
        // A man on the battlement has no road under him -- the wall's own tiles are
        // solid, so the pathfinder answers [] and a watcher would stand there for
        // ever. He paces by hand instead: he is a silhouette with a bow, he never
        // collides with anything, and the walk is what keeps the fire moving.
        if (p2.wall) {
          const dx = toward - a.x;
          const step = (a.speed || 58) * (a.speedMul || 1) * dt;
          if (Math.abs(dx) <= step) {
            a.x = toward;
            p2.dir = -p2.dir;
            a.stepping = false;
          } else {
            a.x += Math.sign(dx) * step;
            a.stepping = true;
            PG.actor.walked(a, step);
          }
          a.dir = dx >= 0 ? 'right' : 'left';
          a.flip = a.dir === 'left';
          if (a.stepping) a.bobT += dt * 9;
          return;
        }
        if (PG.actor.moveTo(a, toward, p2.y, this)) p2.dir = -p2.dir;
        return;
      }
      if (!a.wander) return;
      a.wait = (a.wait || 0) - dt;
      if (a.path.length || a.wait > 0) return;
      const w = a.wander;
      const tx = w.x0 + Math.random() * (w.x1 - w.x0);
      const ty = w.y0 + Math.random() * (w.y1 - w.y0);
      a.wait = PG.actor.moveTo(a, tx, ty, this) ? 1.4 + Math.random() * 2.8 : 0.5;
    },

    // Indoors the way out is a place, not a rim: the doorway the zone declares, in
    // world pixels, with half a tile of slack so a thumb finds it. Tapping it means
    // "go"; tapping the boards anywhere else means "walk", so the dreamer can cross
    // the room as often as he likes without the house ending under his finger.
    exitSpot() {
      const z = this.zone;
      if (!z || !z.exitTo || z.kind !== 'interior' || !z.exitAt) return null;
      const pad = T / 2;
      return { x: z.exitAt.x - pad, y: z.exitAt.y - pad, w: T + pad * 2, h: T * 3 + pad };
    },

    // The chevron that marks the doorway, in screen pixels, so it rides with the
    // camera instead of being pinned to the edge of the page. A door off screen
    // gets no marker: a button floating beside a room he cannot see is a mystery,
    // not a sign.
    exitButton() {
      const spot = this.exitSpot();
      if (!spot || this.fadeDir || this.talking) return null;
      const p = PG.camera.toScreen(spot.x + spot.w / 2, spot.y + T);
      const w = 24;
      const h = 24;
      const x = Math.round(p.x - w / 2);
      const y = Math.round(p.y - h / 2);
      if (x < -8 || y < -8 || x + w > PG.W + 8 || y + h > PG.H + 8) return null;
      return { x, y, w, h };
    },

    walkToExit() {
      const spot = this.exitSpot();
      if (!spot) return false;
      // A way on barred by what he is not carrying yet: the armoury door into the
      // valley will not open on a man in a coat, and says so instead of fading.
      if (this.zone.needFlag && !PG.flags.has(this.zone.needFlag)) {
        if (this.zone.refuseScene) this.startScene(this.zone.refuseScene);
        return true;
      }
      // A room that is not finished with him yet. The hall of judgement is a trial
      // while it is sitting, and the door out of it is not a way out: stepping into
      // it turned the dreamer loose in a street with a verdict unspoken, a fire
      // that could not be lit, and no way on out of the fair.
      const shut = this.zone.exitShut;
      if (shut && (!shut.if || shut.if.every((f) => PG.flags.has(f))) &&
          !(shut.not && shut.not.some((f) => PG.flags.has(f)))) {
        if (shut.scene) this.startScene(shut.scene);
        return true;
      }
      this.haltPlayer();
      this.exitWalking = true;
      if (!PG.actor.moveTo(this.player, spot.x + spot.w / 2, spot.y + spot.h - 4, this)) {
        this.exitWalking = false;
        this.fadeDir = 1;
      }
      return true;
    },

    tap(p) {
      if (PG.book && PG.book.active) return PG.book.tap(p);
      if (PG.sacks && PG.sacks.active) return PG.sacks.tap(p);
      if (PG.battle && PG.battle.active) return PG.battle.tap(p);
      if (PG.wring && PG.wring.active) return PG.wring.tap(p);
      if (PG.lock && PG.lock.active) return PG.lock.tap(p);
      // Led by the arm: the road has been laid for him and no tap on the cobbles
      // takes it back. The cage would not be a cage if a thumb could walk out of it.
      if (this.talking || this.fadeDir || this.rails) return false;
      const w = PG.camera.toWorld(p);
      this.exitWalking = false;
      const spot = this.exitSpot();
      if (spot && w.x >= spot.x && w.x <= spot.x + spot.w &&
          w.y >= spot.y && w.y <= spot.y + spot.h) {
        return this.walkToExit();
      }
      let best = null;
      let bestD = 26;
      this.actors.forEach((a) => {
        if (a.hidden) return;
        // A body with nothing to say or open is scenery. It must not swallow a
        // tap meant for the prop it stands over: the carter's cart is cast so it
        // can be seen and walked round, and the bed of it is the room's one
        // button. Only a body that answers a tap can take one.
        if (!a.scene && !a.look && !a.onTap) return;
        const d = Math.hypot(a.x - w.x, a.y - 12 - w.y);
        if (d < bestD) { bestD = d; best = a; }
      });
      if (!best) {
        this.props.forEach((pr) => {
          if (!this.propLive(pr)) return;
          // A prop may declare the rectangle its art occupies, so the whole cart
          // is a thumb target and not only the cell at the middle of its bed.
          let d;
          if (pr.hit) {
            if (w.x < pr.hit.x || w.x > pr.hit.x + pr.hit.w ||
                w.y < pr.hit.y || w.y > pr.hit.y + pr.hit.h) return;
            d = 0;
          } else {
            d = Math.hypot(pr.x + 8 - w.x, pr.y + 8 - w.y);
            if (d >= 20) return;
          }
          if (d < bestD) { bestD = d; best = pr; }
        });
      }

      if (best) {
        const at = best.stand || null;
        if (best.enter) {
          const near = at
            ? Math.hypot(at.x - this.player.x, at.y - this.player.y) < 34
            : Math.hypot(best.x + 8 - this.player.x, best.y + 24 - this.player.y) < 34;
          if (near) this.enterDoor(best);
          else {
            PG.actor.moveTo(this.player, at ? at.x : best.x + 8, at ? at.y : best.y + 24, this);
            this.pendingEnter = best;
          }
          return true;
        }
        if (best.use) {
          const near = at
            ? Math.hypot(at.x - this.player.x, at.y - this.player.y) < 30
            : Math.hypot(best.x + 8 - this.player.x, best.y + 8 - this.player.y) < 30;
          if (near) {
            this.haltPlayer();
            this.useProp(best);
          } else {
            PG.actor.moveTo(this.player, at ? at.x : best.x, at ? at.y : best.y + 24, this);
            this.pendingUse = best;
          }
          return true;
        }
        // A door in a terrace is answered from inside, not opened: the street has
        // thirteen of them and only one leads anywhere, so the rest say a line
        // through the wood and stay shut.
        if (best.answer) {
          const near = at
            ? Math.hypot(at.x - this.player.x, at.y - this.player.y) < 30
            : Math.hypot(best.x + 8 - this.player.x, best.y + 26 - this.player.y) < 30;
          if (near) {
            this.haltPlayer();
            this.startScene(best.answer);
          } else {
            PG.actor.moveTo(this.player, at ? at.x : best.x + 8, at ? at.y : best.y + 26, this);
            this.pendingAnswer = best;
          }
          return true;
        }
        if (best.look && !best.scene && best.x !== undefined && !best.sprite) {
          this.startScene('look.' + best.id);
          return true;
        }
        const near = Math.hypot(best.x - this.player.x, best.y - this.player.y) < 42;
        if (near) this.talkTo(best);
        else {
          PG.actor.moveTo(this.player, best.x - 18, best.y, this);
          this.pendingTalk = best;
        }
        return true;
      }

      PG.actor.moveTo(this.player, w.x, w.y, this);
      return true;
    },

    draw(ctx) {
      const cam = PG.camera;
      cam.snap();
      PG.render.clear(PG.render.C.ink);
      PG.tilemap.draw(ctx, cam);
      // Ground that costs the walker something goes over the road and under the
      // people on it: it is the road's surface, not weather and not a thing.
      this.drawBands(ctx, cam);

      // Chimney smoke, over the roofs and behind the people: a puff widens and
      // fades as it climbs, and the drift carries it off the terrace the way a
      // westerly does.
      if (this.smoke.length) {
        const zm = cam.zoom || 1;
        this.smoke.forEach((s) => {
          const sp = cam.toScreen(s.x, s.y);
          const a = Math.max(0, 1 - s.age / s.life) * 0.4;
          const r = Math.max(1, Math.round((1 + s.age * 1.5))) * zm;
          ctx.fillStyle = 'rgba(214,209,199,' + a.toFixed(2) + ')';
          ctx.fillRect(Math.round(sp.x) - (r >> 1), Math.round(sp.y), r, r);
        });
      }

      const all = this.actors.concat([this.player]);
      // The two men the fair is leading, while the irons are on them. The chain
      // belongs to the pair and not to either body, so it is laid down when the
      // nearer of the two has been drawn: a body that walks between them still
      // covers it, and neither man's own sprite is drawn over his own iron.
      const chain = this.chainPair();
      // Depth is a number, not a layer: a thing built around a body -- the cage
      // shut on a prisoner, the plank over his ankles, the fire closing over the
      // man tied in it -- sorts as if it stood `front` pixels nearer the glass,
      // so it covers him without ever covering a body that walks past in the road.
      all.sort((a, b) => (a.y + (a.front || 0)) - (b.y + (b.front || 0)));
      all.forEach((a) => {
        // A shadow is what a body casts on ground. In the river the water takes
        // the body's place and the surface is lit, so a dark ellipse under a
        // wader would be a hole in the water with him standing over it.
        if (!PG.tilemap.depthPx(a.x, a.y)) PG.actor.shadow(ctx, a, cam);
        PG.actor.draw(ctx, a, cam);
        if (chain && a === chain.near) PG.actor.chain(ctx, chain.a, chain.b, cam);
      });

      // Shafts in the air sit over the road and its people: the only thing in the
      // frame that is neither standing on the ground nor part of the weather.
      PG.arrows.draw(ctx);
      this.drawThrown(ctx);
      this.drawSplashes(ctx);

      this.drawBubble(ctx);
      // The road's own words sit under the people, in the margin of the map.
      this.drawCaption(ctx);

      // The Enchanted Ground's weight, over the road it is laid on and under the
      // last of the daylight: a warm wash that thickens as he walks.
      this.drawDrowse(ctx);

      // A stone room at night is not a lit room tinted blue: the dark comes down
      // over everything, and the two lights in the castle are punched back out of
      // it. The cell has one bar of sky in it, the undercroft a lantern, and the
      // keep one window with the giant awake behind it.
      if (this.zone.dark) {
        ctx.fillStyle = 'rgba(7,8,13,' + this.zone.dark + ')';
        ctx.fillRect(0, 0, PG.W, PG.H);
        if (ctx.createRadialGradient) {
          (this.zone.lights || []).forEach((li) => {
            const sp = cam.toScreen(li.x, li.y);
            const r = li.r * (cam.zoom || 1) * 0.5;
            const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, r);
            g.addColorStop(0, 'rgba(' + li.c + ',' + li.a + ')');
            g.addColorStop(0.55, 'rgba(' + li.c + ',' + (li.a * 0.42).toFixed(3) + ')');
            g.addColorStop(1, 'rgba(' + li.c + ',0)');
            ctx.fillStyle = g;
            ctx.fillRect(sp.x - r, sp.y - r, r * 2, r * 2);
          });
        }
      }

      // The mark is one style on every level: the gold reticle a thumb lands on.
      // A zone that is a sequence shows the one thing the room wants next -- the
      // castle says the slot, then the knife, then the door, then which door, in
      // the order Bunyan tells it -- and every other zone shows every thing that
      // answers to a tap, because there a street or a pasture has no order and a
      // player should be free to take it in any. The one rule on all of them:
      // a mark is only lit when he is near it, so a room does not wear gold
      // over every prop the whole time he is in it.
      if (this.zone && this.zone.guide) {
        if (!this.talking && !this.fadeDir) {
          const next = this.guideStep();
          if (next) {
            const at = this.markOf(next);
            const near = this.nearness(at.x, at.y, next.stand);
            if (near > 0) this.drawGuide(ctx, cam, at.x, at.y, near);
          }
        }
      } else if (!this.talking && !this.fadeDir && !PG.dlg.active) {
        this.props.forEach((pr) => {
          if (!this.propLive(pr)) return;
          if (!(pr.enter || pr.use || pr.look || pr.answer)) return;
          const at = this.markOf(pr);
          const near = this.nearness(at.x, at.y, pr.stand);
          if (near <= 0) return;
          // The mark belongs to the thing it marks: a prop that has scrolled out of
          // the frame carries none. Inside the frame the reticle is drawn on the
          // prop's own centre, which drawGuide pins to the edge if it must.
          const body = cam.toScreen(at.x, at.y);
          if (body.x < -16 || body.x > PG.W + 16 || body.y < -16 || body.y > PG.H + 16) return;
          this.drawGuide(ctx, cam, at.x, at.y, near);
        });
        // A person with something to say is marked over the head, as a door is
        // marked over the latch.
        this.actors.forEach((a) => {
          // A body that is not on stage wears nothing. The hill's three stand off
          // the road until the cross page brings them on, and gold over a person
          // who is not drawn is gold on the empty cobbles.
          if (a.hidden || a.path.length || !a.scene) return;
          // A companion walking beside him is not a station in the road. He wears
          // no mark until the thing he is there to answer is on his friend: then
          // the gold comes up over the one person who can talk him awake.
          if (a.markWhen != null && this.drowse < a.markWhen) return;
          const near = this.nearness(a.x, a.y - 26);
          if (near > 0) this.drawGuide(ctx, cam, a.x, a.y - 26, near);
        });
      }

      if (PG.slough.active) PG.slough.draw(ctx);
      if (PG.book && PG.book.active) PG.book.draw(ctx);
      if (PG.sacks && PG.sacks.active) PG.sacks.draw(ctx);
      if (PG.battle && PG.battle.active) PG.battle.draw(ctx);
      if (PG.wring && PG.wring.active) PG.wring.draw(ctx);
      if (PG.lock && PG.lock.active) PG.lock.draw(ctx);

      // The valley's weather, laid over the road and the man on it: a sight pool
      // around Christian, warm light from the pit, glints of fiend eyes, and the
      // morning opening at the end of the dark.
      this.drawShadow(ctx, cam);

      // A phone has no arrow keys and its screen edge belongs to the browser, so
      // the way on gets a mark: tap the door it sits on and the dreamer walks out.
      // It is a glint, not a panel. The panel was an opaque black tile, and it sat
      // on the one doorway in the room, so the door the mark exists to point at
      // was the thing it hid.
      const btn = this.exitButton();
      if (btn) {
        const cx = btn.x + btn.w / 2;
        const cy = btn.y + btn.h / 2;
        const pulse = 0.55 + 0.45 * Math.sin(PG.loop.time * 3.4);
        if (ctx.createRadialGradient) {
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 20);
          g.addColorStop(0, 'rgba(240,207,106,' + (0.2 * pulse).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(240,207,106,0)');
          ctx.fillStyle = g;
          ctx.fillRect(cx - 20, cy - 20, 40, 40);
        }
        ctx.fillStyle = 'rgba(255,236,160,' + (0.7 + 0.3 * pulse).toFixed(2) + ')';
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(cx - 5 + i, cy - 6 + i, 2, 2);
          ctx.fillRect(cx - 5 + i, cy + 5 - i, 2, 2);
        }
      }

      if (this.titleT > 0 && this.zone) {
        const a = Math.min(1, this.titleT);
        ctx.fillStyle = 'rgba(13,11,15,' + (0.55 * a) + ')';
        ctx.fillRect(0, 34, PG.W, 40);
        PG.text.centered(ctx, this.zone.name || '', PG.W / 2, 48, PG.render.C.parchment, 1);
      }

      // The meter and the fall card sit under the scene but over the road, so a
      // dialogue never hides how much of him is left.
      PG.health.draw(ctx);

      if (this.fade > 0) {
        ctx.fillStyle = 'rgba(13,11,15,' + this.fade + ')';
        ctx.fillRect(0, 0, PG.W, PG.H);
      }
    }
  };

  PG.world = world;
})(window.PG);
