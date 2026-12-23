(function (PG) {
  'use strict';

  const C = PG.render.C;

  // The title is a place, not a menu over a colour: the City of Destruction behind
  // him on the left, the wicket gate lit on the right, and the road between. It is
  // built once into an offscreen image with ordered dithering -- a 480x270 sky as
  // 130,000 fillRects is not something a phone draws sixty times a second -- and
  // then only the mist, the embers and the walker move over it.

  const HORIZON = 150;
  const TITLE = 'THE DREAMER\u2019S ROAD';
  const SUBTITLE = 'THE PILGRIM\u2019S PROGRESS OF JOHN BUNYAN';

  const SKY = ['#0d0b0f', '#171a26', '#101c2e', '#24405f', '#4d7595'];
  const FAR_RIDGE = [[0, 134], [36, 126], [72, 137], [108, 127], [144, 135], [180, 125],
    [216, 138], [252, 129], [288, 139], [324, 131], [360, 141], [396, 133], [432, 140], [479, 131]];
  const NEAR_RIDGE = [[0, 147], [40, 141], [84, 149], [128, 143], [172, 151], [216, 145],
    [260, 152], [304, 146], [348, 151], [392, 145], [436, 151], [479, 147]];
  const TOWERS = [[12, 116, 26, 34], [42, 102, 18, 48], [64, 120, 22, 30],
    [90, 110, 16, 40], [110, 124, 14, 26], [128, 118, 10, 32]];
  const WINDOWS = [[18, 122], [26, 130], [47, 108], [54, 118], [70, 126], [96, 116],
    [101, 126], [114, 130], [133, 124]];

  function ridgeAt(pts, x) {
    for (let i = 1; i < pts.length; i++) {
      if (x <= pts[i][0]) {
        const a = pts[i - 1];
        const b = pts[i];
        const k = (x - a[0]) / Math.max(1, b[0] - a[0]);
        return Math.round(a[1] + (b[1] - a[1]) * k);
      }
    }
    return pts[pts.length - 1][1];
  }

  // The road rises to the gate: at the near edge of the frame it is at 196, and at
  // the gate it is the horizon itself.
  function roadTop(x) {
    return Math.round(197 - 47 * Math.min(1, x / 404));
  }

  const title = {
    opaque: true,
    t: 0,
    sel: 0,
    buttons: [],
    _bg: null,
    _mist: null,

    enter() {
      this.t = 0;
      this.sel = 0;
      this.layout();
    },

    layout() {
      const hasSave = !!PG.save.read();
      const bw = 208;
      const bh = 30;
      const bx = Math.round((PG.W - bw) / 2);
      const items = [];
      if (hasSave) {
        items.push({ x: bx, y: 190, w: bw, h: bh, label: 'CONTINUE',
          act: () => PG.game.continueGame() });
        items.push({ x: bx, y: 226, w: bw, h: bh, label: 'NEW JOURNEY',
          act: () => PG.game.newGame() });
      } else {
        items.push({ x: bx, y: 204, w: bw, h: bh, label: 'BEGIN THE JOURNEY',
          act: () => PG.game.newGame() });
      }
      this.buttons = items;
      this.footerY = hasSave ? 261 : 248;
      if (this.sel >= items.length) this.sel = items.length - 1;
      return items;
    },

    update(dt) {
      this.t += dt;
      const n = this.buttons.length;
      if (n) {
        if (PG.input.key('ArrowDown') || PG.input.key('s') || PG.input.key('S') ||
            PG.input.key('ArrowRight') || PG.input.key('d') || PG.input.key('D')) {
          this.sel = (this.sel + 1) % n;
          PG.audio.sfx('page');
        }
        if (PG.input.key('ArrowUp') || PG.input.key('w') || PG.input.key('W') ||
            PG.input.key('ArrowLeft') || PG.input.key('a') || PG.input.key('A')) {
          this.sel = (this.sel + n - 1) % n;
          PG.audio.sfx('page');
        }
        if (PG.input.tap) {
          for (let i = 0; i < n; i++) {
            if (PG.ui.hit(this.buttons[i], PG.input.tap)) {
              this.sel = i;
              this.buttons[i].act();
              return;
            }
          }
        }
        if (PG.input.key('Enter') || PG.input.key(' ')) {
          const b = this.buttons[this.sel] || this.buttons[0];
          if (b) b.act();
        }
      }
    },

    // --- the still picture -------------------------------------------------

    build() {
      const D = PG.dither;
      if (!D) return null;
      const b = D.buf(PG.W, PG.H);

      // Sky: five stops, dithered, crowded toward the horizon.
      D.ramp(b, 0, 0, PG.W, HORIZON, SKY, {
        rowFn: (t) => Math.pow(t, 1.45)
      });

      // Light coming through the gate, three washes of widening reach.
      D.glow(b, 404, 143, 190, 44, '#6e4f14', 0.26, { falloff: 2.4 });
      D.glow(b, 404, 143, 108, 30, '#b8862a', 0.30, { falloff: 2.2 });
      D.glow(b, 404, 141, 54, 20, '#f0cf6a', 0.42, { falloff: 1.8 });

      // Two ridges: haze behind, dark ground in front.
      for (let x = 0; x < PG.W; x++) {
        const fy = ridgeAt(FAR_RIDGE, x);
        for (let y = fy; y < HORIZON; y++) D.put(b, x, y, [42, 47, 66, 255]);
        D.put(b, x, fy, [58, 66, 90, 255]);
      }
      for (let x = 0; x < PG.W; x++) {
        const ny = ridgeAt(NEAR_RIDGE, x);
        for (let y = ny; y < PG.H; y++) D.put(b, x, y, [27, 42, 23, 255]);
        D.put(b, x, ny, [47, 74, 36, 255]);
      }

      // The road: earth, grit, and a worn crown down its middle.
      for (let x = 0; x < PG.W; x++) {
        const top = roadTop(x);
        for (let y = top; y < PG.H; y++) D.put(b, x, y, [69, 48, 29, 255]);
        D.put(b, x, top, [107, 74, 44, 255]);
        D.put(b, x, top + 1, [98, 68, 40, 255]);
      }
      D.speckle(b, 0, 150, PG.W, PG.H - 150, '#94703f', 0.035, 7);
      D.speckle(b, 0, 150, PG.W, PG.H - 150, '#241a12', 0.04, 19);

      // The hedge line where the road meets the grass.
      for (let x = 0; x < PG.W; x++) {
        const top = roadTop(x);
        for (let y = Math.max(HORIZON, top - 3); y < top; y++) {
          if (D.hash(x, y, 3) < 0.55) D.put(b, x, y, [47, 74, 36, 255]);
        }
      }

      // The City of Destruction, behind him and going out.
      TOWERS.forEach((t) => {
        D.rect(b, t[0], t[1], t[2], t[3] + HORIZON - (t[1] + t[3]), '#171a26');
        D.rect(b, t[0] + t[2] - 1, t[1], 1, HORIZON - t[1], '#2a2f42');
        D.rect(b, t[0], t[1], 1, HORIZON - t[1], '#0d0b0f');
      });
      D.rect(b, 8, 146, 132, 4, '#171a26');
      WINDOWS.forEach((w, i) => {
        D.put(b, w[0], w[1], i % 4 === 0 ? [240, 207, 106, 255] : [184, 134, 42, 255]);
      });

      // The wicket gate: two posts, a lintel, and a door that is only light.
      D.rect(b, 386, 123, 38, 5, '#6b4a2c');
      D.rect(b, 384, 120, 42, 3, '#94703f');
      D.rect(b, 390, 128, 4, 22, '#45301d');
      D.rect(b, 418, 128, 4, 22, '#45301d');
      for (let y = 128; y < 150; y++) {
        for (let x = 394; x < 418; x++) {
          const d = Math.abs(x - 406) / 12;
          if (PG.dither.at(x, y) < 0.9 - d * 0.5) D.put(b, x, y, [240, 207, 106, 255]);
        }
      }
      D.put(b, 406, 126, [255, 255, 255, 255]);

      return PG.dither.canvas(b);
    },

    mistTile() {
      const D = PG.dither;
      if (!D || this._mist) return this._mist;
      const b = D.buf(120, 18);
      for (let y = 0; y < 18; y++) {
        const edge = Math.sin((y / 17) * Math.PI);
        for (let x = 0; x < 120; x++) {
          const n = D.hash(x, y, 11);
          if (n < 0.16 * edge) D.put(b, x, y, [169, 195, 207, 255]);
        }
      }
      this._mist = D.canvas(b);
      return this._mist;
    },

    // --- drawing ------------------------------------------------------------

    draw(ctx) {
      if (!this._bg && !this._tried) {
        this._bg = this.build();
        this._tried = true;
      }
      if (this._bg) {
        ctx.drawImage(this._bg, 0, 0);
      } else {
        this._flat(ctx);
      }
      this._mistBands(ctx);
      this._embers(ctx);
      this._walker(ctx);
      this._scrim(ctx);

      // Title: a dark plate under gilded letters, a rule with three diamonds.
      PG.text.centered(ctx, TITLE, PG.W / 2 + 1, 20, '#0d0b0f', 2);
      PG.text.centered(ctx, TITLE, PG.W / 2, 18, C.goldLit, 2);
      const ry = 41;
      ctx.fillStyle = C.goldDark;
      ctx.fillRect(152, ry, 176, 1);
      this._diamond(ctx, 152, ry, 2);
      this._diamond(ctx, 240, ry, 3);
      this._diamond(ctx, 328, ry, 2);
      this._lettered(ctx, SUBTITLE, PG.W / 2, 47, C.bone, 1, 1);

      this._menu(ctx);
    },

    _diamond(ctx, cx, cy, r) {
      ctx.fillStyle = C.gold;
      for (let i = -r; i <= r; i++) {
        const w = r - Math.abs(i);
        ctx.fillRect(cx - w, cy + i, w * 2 + 1, 1);
      }
    },

    _lettered(ctx, s, cx, y, color, scale, gap) {
      const adv = PG.text.GW * scale + gap;
      const w = s.length * adv - gap;
      let x = Math.round(cx - w / 2);
      for (let i = 0; i < s.length; i++) {
        PG.text.draw(ctx, s.charAt(i), x, y, color, scale);
        x += adv;
      }
    },

    _flat(ctx) {
      // No offscreen canvas in this environment: bands of sky, a dark ground and
      // the road, so the screen still reads even without the dithered image.
      const bands = [C.ink, C.night, C.skyDark, C.sky, C.skyLit];
      const step = Math.ceil(HORIZON / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * step, PG.W, step);
      });
      ctx.fillStyle = C.mossDark;
      ctx.fillRect(0, HORIZON, PG.W, PG.H - HORIZON);
      ctx.fillStyle = C.soil;
      ctx.fillRect(0, 196, PG.W, PG.H - 196);
    },

    _mistBands(ctx) {
      const tile = this.mistTile();
      if (!tile) return;
      const t = this.t;
      ctx.save();
      for (let i = 0; i < 2; i++) {
        const y = 138 + i * 12;
        const off = Math.floor((t * (10 + i * 4) + i * 53) % 120);
        ctx.globalAlpha = 0.16 - i * 0.04;
        for (let x = -off; x < PG.W; x += 120) ctx.drawImage(tile, x, y);
      }
      ctx.restore();
    },

    _embers(ctx) {
      for (let i = 0; i < 14; i++) {
        const life = ((this.t * (0.24 + (i % 5) * 0.03) + i * 0.37) % 1);
        const x = 404 + Math.sin(this.t * 0.6 + i * 1.7) * (8 + (i % 4) * 7) - life * 6;
        const y = 146 - life * 42;
        const a = Math.max(0, 1 - life) * 0.8;
        ctx.fillStyle = 'rgba(240,207,106,' + a.toFixed(2) + ')';
        ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
    },

    // He walks the road with his burden still on him: the sheet's side row, the
    // same four-frame stride the game uses.
    _walker(ctx) {
      const img = PG.assets.img('christian_burden');
      if (!img || img.width < 72) return;
      const f = Math.floor(this.t * 7) % 4;
      const col = [1, 0, 3, 0][f];
      const dx = 224;
      const dy = 150 - (col === 0 ? 1 : 0);
      ctx.drawImage(img, col * 24, 2 * 32, 24, 32, dx, dy, 24, 32);
    },

    _scrim(ctx) {
      for (let y = 168; y < PG.H; y++) {
        const k = (y - 168) / (PG.H - 168);
        ctx.fillStyle = 'rgba(13,11,15,' + (0.86 * k * k + 0.04).toFixed(3) + ')';
        ctx.fillRect(0, y, PG.W, 1);
      }
    },

    _menu(ctx) {
      const bs = this.buttons;
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        const on = i === this.sel;
        const fill = on ? '#2b2014' : '#1a1510';
        PG.render.panel(b.x, b.y, b.w, b.h, fill, on ? C.gold : C.earth);
        if (on) {
          ctx.fillStyle = C.goldLit;
          ctx.fillRect(b.x + 5, b.y + 5, 2, b.h - 10);
        }
        PG.text.draw(ctx, b.label, b.x + b.w / 2 - PG.text.width(b.label) / 2,
          b.y + Math.floor(b.h / 2) - 4, on ? C.goldLit : C.parchment, 1);
      }
      this._lettered(ctx, 'A JOURNEY IN SIX ACTS', PG.W / 2, this.footerY, C.stone, 1, 1);
    },

    tap() { return false; }
  };

  PG.title = title;
})(window.PG);
