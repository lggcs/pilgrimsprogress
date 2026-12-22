(function (PG) {
  'use strict';

  const T = PG.TILE;
  const ROWS = 17;
  const SCREEN_TILES = 30;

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
    '7': { t: [4, 9], solid: true },
    '8': { t: [5, 9], solid: true },
    '(': { t: [6, 9], solid: true },
    ')': { t: [7, 9], solid: true },
    '/': { t: [0, 10], solid: true },
    '?': { t: [1, 10], solid: true },
    '<': { t: [2, 10], solid: true },
    '&': { t: [3, 10], solid: true },
    '%': { t: [4, 10], solid: true },
    '9': { t: [5, 10], solid: true },

    // The village kit, ids 89-98: a slate roof in field and eave, a pantile roof
    // in field and eave, red brick and render and painted boards, a cottage
    // casement, and a sash and a door that carry their own stone surround so they
    // sit in any wall.
    ']': { t: [0, 11], solid: true },
    '{': { t: [1, 11], solid: true },
    '}': { t: [2, 11], solid: true },
    '@': { t: [3, 11], solid: true },
    'x': { t: [4, 11], solid: true },
    'z': { t: [5, 11], solid: true },
    '[': { t: [6, 11], solid: true },
    '$': { t: [7, 11], solid: true },
    '_': { t: [0, 12], solid: true },
    '`': { t: [1, 12], solid: true },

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

  // A village street was not built in one go. Each house brings its own wall and
  // its own roof, and the four walls cycle with the house index so that no two
  // neighbours wear the same one: that, more than the heights, is what keeps the
  // row from reading as a single building. The sash and the door carry their own
  // stone surround, so one of each serves every material; the stock brick house
  // keeps the brick-backed pair the street already had.
  const TOWN_WALLS = [
    { wall: '6', sash: '7', door: '8', plinth: '9' },
    { wall: 'x', sash: '_', door: '`', plinth: 'x' },
    { wall: 'z', sash: '_', door: '`', plinth: 'z' },
    { wall: '[', sash: '_', door: '`', plinth: '[' }
  ];
  const SLATE_ROOF = { field: ']', eave: '{' };
  const PANTILE_ROOF = { field: '}', eave: '@' };
  const CASEMENT = '$';

  // What one house decides for itself: how many storeys, which wall, which roof,
  // which bays carry windows and where the front door stands. A cottage is two
  // storeys with the eave a row lower and a warmer roof, which is enough for the
  // eye to read two neighbours as two buildings.
  function townStyle(seed, i, w) {
    const three = edge(seed, i, 0, 5) < 0.55;
    const eave = three ? (edge(seed, i, 1, 9) < 0.22 ? 2 : 3) : 4;
    const bays = w >= 6 ? [2, w - 2] : [2];
    return {
      three,
      eave,
      bays,
      wall: TOWN_WALLS[(i * 3 + seed) % TOWN_WALLS.length],
      roof: three ? SLATE_ROOF : PANTILE_ROOF,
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
      const top = y === s.eave + 1;

      if (y < s.eave) return s.roof.field;
      if (y === s.eave) {
        // The stack stands on the party wall a house ends with; the other party
        // column is the seam between two screens, where a stack would have no
        // wall behind it on the next one. Only a slate roof gets one, because
        // the stack tile is drawn through slate.
        if (party && s.three && house.lx === house.w - 1) return '/';
        return s.roof.eave;
      }
      if (y <= 6) {
        if (party) return y === 6 ? s.wall.plinth : s.wall.wall;
        if (!bay) return y === 6 ? s.wall.plinth : s.wall.wall;
        // Upstairs carries the windows, a smaller one at the very top; the ground
        // floor is the door, the shop, or one window, never a pane in every bay.
        if (top) return CASEMENT;
        if (y === 6) {
          if (house.lx === s.door) return s.wall.door;
          if (s.shop) return '%';
        }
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
      // asphalt.
      if (y === 14) return party && s.three ? '/' : s.roof.field;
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
    titleT: 0,
    exitArmed: false,
    chimneys: [],
    smoke: [],
    smokeT: 0,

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

    load(zoneId, opts) {
      const z = PG.content.getZone(zoneId);
      if (!z) { console.warn('missing zone ' + zoneId); return false; }
      opts = opts || {};
      this.zone = z;
      this.actors = [];
      this.props = (z.props || []).slice();
      this.talking = false;
      this.pendingTalk = null;
      this.exitArmed = false;
      this.exitWalking = false;
      this.fade = 0;
      this.titleT = 2.4;

      const rows = z.rows || this.genRows(z);
      const legend = Object.assign({}, LEGEND, z.legend || {});
      const img = PG.assets.img('tiles_' + (z.tileset || 'field'));
      this.map = PG.tilemap.build({ rows, legend, zone: z }, img);

      // Chimney smoke. A still sky over a lit terrace reads as a photograph, and
      // the puffs cost one fillRect each. They are seeded from the chimney tiles
      // the generator actually laid, so a zone without chimneys (the plain, the
      // mire) gets none for free.
      this.chimneys = [];
      this.smoke = [];
      this.smokeT = 0.2;
      const m = this.map;
      for (let ty = 0; ty < m.h; ty++) {
        // Only the far terrace smokes: the near side's stacks are on rows 14-16,
        // behind the player, so a puff from one would climb out of the frame with
        // no chimney in sight to explain it.
        if (ty > 8) break;
        for (let tx = 0; tx < m.w; tx++) {
          if (m.grid[ty * m.w + tx] === 81) this.chimneys.push({ x: tx * T + 8, y: ty * T + 3 });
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
      this.player = PG.actor.make({
        id: 'player',
        sprite: PG.flags.item('roll') ? 'christian' : (PG.flags.has('burdened') || !PG.flags.has('crossed') ? 'christian_burden' : 'christian'),
        x: start.x,
        y: start.y,
        speed: PG.flags.has('crossed') ? 72 : 56,
        block: true,
        radius: 16
      });

      (z.cast || []).forEach((c) => {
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
          self.startScene(z.entry);
        }, 380);
      }
      if (!opts.noSave) PG.save.autosave();
      return true;
    },

    startScene(id, onFinish) {
      if (!id) return false;
      this.talking = true;
      this.haltPlayer();
      const self = this;
      const ok = PG.dlg.start(id, null, () => {
        self.talking = false;
        if (onFinish) onFinish();
      });
      if (!ok) this.talking = false;
      return ok;
    },

    haltPlayer() {
      if (this.player) this.player.path = [];
    },

    helpArrives() {
      const z = this.zone;
      PG.slough.release();
      PG.flags.set('helped');
      this.haltPlayer();
      this.startScene(z.helpScene || 'act1.slough.help');
    },

    isSolidPx(x, y) {
      if (x < 6 || y < 6 || x > this.map.w * T - 6 || y > this.map.h * T - 4) return true;
      return PG.tilemap.solidPx(x, y + 2);
    },

    tileKind(tx, ty) {
      const m = this.map;
      if (!m || tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return 0;
      const ch = m.zone.rows ? m.zone.rows[ty][tx] : null;
      const def = ch ? m.legend[ch] : null;
      return def && def.kind ? def.kind : 0;
    },

    update(dt) {
      if (!this.player) return;
      if (this.fadeDir > 0) {
        this.fade = Math.min(1, this.fade + dt * 4);
        if (this.fade >= 1 && this.zone.exitTo) {
          const next = this.zone.exitTo;
          this.load(next);
          this.fadeDir = -1;
        }
        return;
      }
      if (this.fadeDir < 0) {
        this.fade = Math.max(0, this.fade - dt * 3);
        if (this.fade <= 0) this.fadeDir = 0;
      }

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

      if (this.talking) {
        // main.js drives PG.dlg while a scene runs; the world only watches for its end
        if (!PG.dlg.active) this.talking = false;
        return;
      }

      const p = this.player;

      // keyboard walk
      let kx = 0, ky = 0;
      if (PG.input.held('left')) kx -= 1;
      if (PG.input.held('right')) kx += 1;
      if (PG.input.held('up')) ky -= 1;
      if (PG.input.held('down')) ky += 1;
      // Wading: the mire slows the player, and slows them further as they sink.
      p.speedMul = PG.slough.active && PG.slough.bog
        ? Math.max(0.3, 0.6 - 0.25 * PG.slough.sink)
        : 1;
      if (kx || ky) {
        const held = PG.slough.active && PG.slough.stuck;
        if (!held) {
          const len = Math.hypot(kx, ky) || 1;
          const nx = p.x + (kx / len) * p.speed * p.speedMul * dt;
          const ny = p.y + (ky / len) * p.speed * p.speedMul * dt;
          if (!this.isSolidPx(nx, p.y)) p.x = nx;
          if (!this.isSolidPx(p.x, ny)) p.y = ny;
        }
        p.path = [];
        p.bobT += dt * 9;
        p.dir = Math.abs(kx) > Math.abs(ky) ? (kx > 0 ? 'right' : 'left') : (ky > 0 ? 'down' : 'up');
        p.flip = p.dir === 'left';
      } else {
        PG.actor.update(p, dt, this);
      }
      // The slough reads p.moving because the key/pad path never fills p.path,
      // so deciding "moving" from the path made the mire un-sinkable on a phone.
      p.moving = !!(kx || ky) || p.path.length > 0;

      this.actors.forEach((a) => {
        // A street with nobody moving in it is a backdrop. The cast may ask to
        // drift inside a box (a queue outside a shop, a hen in a yard) or to walk
        // a line and turn round (a carriage down the middle of the road).
        if (!this.talking) this.roam(a, dt);
        PG.actor.update(a, dt, this);
      });

      if (this.pendingTalk) {
        const a = this.pendingTalk;
        if (Math.hypot(a.x - p.x, a.y - p.y) < 30) {
          this.pendingTalk = null;
          this.talkTo(a);
        }
      }

      const tx = Math.floor(p.x / T);
      const ty = Math.floor((p.y - 2) / T);
      if (PG.slough.active) {
        PG.slough.onTile(tx, ty, this.tileKind(tx, ty));
        PG.slough.update(dt, p);
      }

      const mapW = this.map.w * T;
      // Outdoors the far rim is still the way on. Indoors it is not: a wall is a
      // wall, and the only way out is the door, so crossing the room -- or tapping
      // near the edge of a phone screen -- never ends the scene on its own.
      if (this.zone.kind !== 'interior' && p.x > mapW - 10 && this.zone.exitTo && !this.exitArmed) {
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
      const lift = this.zone.kind === 'interior' ? 8 : 48;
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

    // Idle life. A wanderer picks a fresh spot inside its box whenever it has
    // arrived and has stood a moment; a patroller walks a line, turns, and comes
    // back. Both go through the same pathfinder the player uses, so a villager
    // never walks through a wall or off the kerb.
    roam(a, dt) {
      if (a.patrol) {
        if (a.path.length) return;
        const p = a.patrol;
        const toward = p.dir >= 0 ? p.x1 : p.x0;
        if (PG.actor.moveTo(a, toward, p.y, this)) p.dir = -p.dir;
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
      this.haltPlayer();
      this.exitWalking = true;
      if (!PG.actor.moveTo(this.player, spot.x + spot.w / 2, spot.y + spot.h - 4, this)) {
        this.exitWalking = false;
        this.fadeDir = 1;
      }
      return true;
    },

    tap(p) {
      if (this.talking || this.fadeDir) return false;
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
        const d = Math.hypot(a.x - w.x, a.y - 12 - w.y);
        if (d < bestD) { bestD = d; best = a; }
      });
      if (!best) {
        this.props.forEach((pr) => {
          const d = Math.hypot(pr.x + 8 - w.x, pr.y + 8 - w.y);
          if (d < 20 && d < bestD) { bestD = d; best = pr; }
        });
      }

      if (best) {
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
      all.sort((a, b) => a.y - b.y);
      all.forEach((a) => {
        PG.actor.shadow(ctx, a, cam);
        PG.actor.draw(ctx, a, cam);
      });

      // interaction glint
      const z = cam.zoom || 1;
      this.actors.forEach((a) => {
        if (a.path.length || !a.scene || PG.dlg.active) return;
        const t = (PG.loop.time * 2) % 1;
        const sp = cam.toScreen(a.x, a.y - 30 - Math.round(t * 2));
        ctx.fillStyle = 'rgba(240,207,106,' + (0.45 + 0.35 * Math.sin(PG.loop.time * 4)) + ')';
        ctx.fillRect(Math.round(sp.x) - z, Math.round(sp.y), 3 * z, 3 * z);
      });

      if (PG.slough.active) PG.slough.draw(ctx);

      // A phone has no arrow keys and its screen edge belongs to the browser, so
      // the way on gets a button: tap it and the dreamer walks out.
      const btn = this.exitButton();
      if (btn) {
        const cx = btn.x + btn.w / 2;
        const cy = btn.y + btn.h / 2;
        PG.render.panel(btn.x, btn.y, btn.w, btn.h, 'rgba(23,26,38,0.82)', PG.render.C.earth);
        ctx.fillStyle = PG.render.C.parchment;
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

      if (this.fade > 0) {
        ctx.fillStyle = 'rgba(13,11,15,' + this.fade + ')';
        ctx.fillRect(0, 0, PG.W, PG.H);
      }
    }
  };

  PG.world = world;
})(window.PG);
