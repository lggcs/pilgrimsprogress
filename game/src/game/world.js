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

  function genScreen(kind, seed) {
    const rows = [];
    for (let y = 0; y < ROWS; y++) {
      let line = '';
      for (let x = 0; x < SCREEN_TILES; x++) {
        const h = edge(seed, x, y, 1);
        const road = y >= 9 && y <= 11;
        let ch;
        if (kind === 'plain') {
          if (y <= 1) ch = h < 0.55 ? '#' : '^';
          else if (y >= 15) ch = h < 0.35 ? 'o' : '.';
          else if (road) ch = h < 0.5 ? '=' : '-';
          else if (h > 0.94) ch = '*';
          else if (h > 0.9) ch = '^';
          else ch = h < 0.5 ? '.' : ',';
        } else if (kind === 'mire') {
          // The road across the mire is mire. A dry road let a player walk the
          // whole slough without sinking, so Help never arrived at all.
          if (road) ch = h < 0.55 ? ';' : '~';
          else if (y <= 1) ch = h < 0.5 ? 'w' : '!';
          else if (y >= 15) ch = h < 0.4 ? 'w' : '~';
          else ch = h < 0.22 ? ';' : h < 0.3 ? '!' : '~';
        } else if (kind === 'town') {
          if (y <= 3) ch = 'W';
          else if (road) ch = h < 0.5 ? ':' : '-';
          else if (h > 0.93) ch = 'X';
          else ch = ':';
        } else if (kind === 'interior') {
          if (y <= 2) ch = 'W';
          else if (y === 3) ch = h < 0.5 ? 'F' : 'f';
          else ch = h < 0.04 ? 'r' : h < 0.5 ? 'F' : 'f';
        } else if (kind === 'gate') {
          if (y <= 4) ch = 'W';
          else if (road) ch = ':';
          else ch = h < 0.5 ? '.' : ',';
        } else {
          ch = '.';
        }
        line += ch;
      }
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

      // A zone may ask to be drawn magnified (the cottage interiors do); the
      // camera, the tile blitter and the actors all read it from here.
      PG.camera.zoom = z.zoom || 1;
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

      this.actors.forEach((a) => PG.actor.update(a, dt, this));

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

      PG.camera.follow(p.x, p.y - 8, mapW, this.map.h * T, dt);
    },

    talkTo(a) {
      if (!a) return;
      this.haltPlayer();
      this.player.dir = a.x > this.player.x ? 'right' : 'left';
      a.flip = a.x > this.player.x;
      if (a.scene) this.startScene(a.scene);
      else if (a.look) this.startScene('look.' + a.id);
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
