(function (PG) {
  'use strict';

  const C = PG.render.C;

  // The surveyors' loads for the Slough. The carter chalks the weight of every
  // bale on its face, because a cart loaded light-end-down walks its own tail
  // off on the first hill. Five bales, five places in the bed: rubble and lime
  // go on the floor, gravel and straw over them, and the books ride on top where
  // the surveyors can count them before they go in.
  const BALES = [
    { w: 3, name: 'gravel' },
    { w: 5, name: 'rubble' },
    { w: 2, name: 'straw' },
    { w: 4, name: 'lime' },
    { w: 1, name: 'books' }
  ];

  // The lantern in the doorway is the clock, and it is the same clock the parlour
  // keeps: three burn states, and a mistaken bale in hill order costs a whole
  // one. It is not there to hurry the hand; it is there so the yard has a night
  // in it. Loading for the count does not punish a light bale under a heavy one,
  // but the clock still runs while the carter stacks for the surveyors.
  const STATE_T = 10;
  const STATES = 3;
  const WRONG_HOLD = 0.9;
  const RIGHT_HOLD = 0.55;

  const FRAME = { x: 10, y: 10, w: 460, h: 250 };
  const BED = { x: 266, y: 96, w: 168, h: 118 };
  const FLOOR_Y = 200;
  const SLOT_H = 21;

  const sacks = {
    active: false,
    burn: 0,
    placed: [],
    picked: -1,
    verdict: 0,       // 0 loading, 1 good bale, -1 wrong bale, 2 dark
    hold: 0,
    slots: [],
    row: [],
    count: false,
    bad: false,

    get data() { return BALES; },

    start() {
      if (this.active) return true;
      if (PG.flags.has('loadedCart') || PG.flags.has('halfLoad')) return false;
      this.active = true;
      this.count = PG.flags.has('loadForCount');
      this.bad = false;
      this.burn = STATE_T * STATES;
      this.placed = [];
      this.picked = -1;
      this.verdict = 0;
      this.hold = 0;
      this.slots = [];
      this.row = [];
      PG.audio.sfx('door');
      PG.audio.duck(true);
      return true;
    },

    stop() {
      if (!this.active) return;
      this.active = false;
      this.verdict = 0;
      this.hold = 0;
      this.slots = [];
      this.row = [];
      PG.audio.duck(false);
    },

    state() {
      if (this.burn > STATE_T * 2) return 3;
      if (this.burn > STATE_T) return 2;
      if (this.burn > 0) return 1;
      return 0;
    },

    // Which bales are still on the floor: everything not already in the bed.
    left() {
      const out = [];
      for (let i = 0; i < BALES.length; i++) if (this.placed.indexOf(i) < 0) out.push(i);
      return out;
    },

    // The bed's places, bottom first. The cart is drawn from the axle up, so the
    // first slot is the one that carries the load and the last is the one that
    // only steadies it.
    layoutSlots() {
      const out = [];
      for (let i = 0; i < BALES.length; i++) {
        out.push({
          x: BED.x + 10,
          y: BED.y + BED.h - 20 - i * SLOT_H,
          w: BED.w - 20,
          h: SLOT_H - 2,
          i
        });
      }
      this.slots = out;
      return out;
    },

    // The bales on the floor, drawn where they lie, so a thumb and a mouse find
    // them at the same place.
    layoutRow() {
      const left = this.left();
      const out = [];
      for (let k = 0; k < left.length; k++) {
        const i = left[k];
        out.push({
          x: 34 + k * 44,
          y: FLOOR_Y - 12,
          w: 38,
          h: 40,
          i
        });
      }
      this.row = out;
      return out;
    },

    tap(p) {
      if (!this.active) return false;
      if (this.hold > 0 || this.verdict) return true;
      const row = this.layoutRow();
      for (let k = 0; k < row.length; k++) {
        const r = row[k];
        if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
          this._lift(r.i);
          return true;
        }
      }
      return true;
    },

    _lift(i) {
      const left = this.left();
      this.picked = i;

      if (this.count) {
        // The surveyors count loads, not axles: any bale may go on. The carter
        // still knows, and so does the lad, whether the heavy ones went under.
        const prev = this.placed.length ? BALES[this.placed[this.placed.length - 1]] : null;
        if (prev && BALES[i].w > prev.w) this.bad = true;
        this.placed.push(i);
        this.verdict = 1;
        this.hold = RIGHT_HOLD;
        PG.audio.sfx('choice');
        if (this.placed.length >= BALES.length) this.hold = 1.3;
        return;
      }

      let heaviest = left[0];
      for (let k = 1; k < left.length; k++) {
        if (BALES[left[k]].w > BALES[heaviest].w) heaviest = left[k];
      }
      if (i === heaviest) {
        this.placed.push(i);
        this.verdict = 1;
        this.hold = RIGHT_HOLD;
        PG.audio.sfx('choice');
        if (this.placed.length >= BALES.length) this.hold = 1.3;
      } else {
        this.verdict = -1;
        this.hold = WRONG_HOLD;
        PG.audio.sfx('bad');
        // A bale set down in the wrong place has to come off again, and the
        // lantern pays for the wasted lift: the yard can see the light drop.
        this.burn = Math.max(0, Math.floor((this.burn - 0.001) / STATE_T) * STATE_T);
        if (this.burn <= 0) {
          this.burn = 0;
          this.verdict = 2;
          this.hold = 1.9;
        }
      }
    },

    update(dt) {
      if (!this.active) return;
      if (this.hold > 0) {
        this.hold -= dt;
        if (this.hold > 0) return;
        this.hold = 0;
        if (this.verdict === 2) { this._finish(false); return; }
        if (this.placed.length >= BALES.length) { this._finish(true); return; }
        this.verdict = 0;
        this.picked = -1;
        return;
      }
      if (this.verdict) return;
      this.burn -= dt;
      if (this.burn <= 0) {
        this.burn = 0;
        this.verdict = 2;
        this.hold = 1.9;
        PG.audio.sfx('bad');
      }
    },

    _finish(won) {
      this.stop();
      if (won) {
        PG.flags.set('loadedCart');
        if (this.bad) PG.flags.set('loadedQuick');
        else PG.flags.set('loadedTrue');
        PG.world.startScene('act1.stable.loaded');
      } else {
        PG.flags.set('halfLoad');
        PG.world.startScene('act1.stable.half');
      }
    },

    draw(ctx) {
      if (!this.active) return;
      const slots = this.layoutSlots();
      const row = this.layoutRow();

      ctx.fillStyle = 'rgba(13,11,15,0.78)';
      ctx.fillRect(0, 0, PG.W, PG.H);

      // The cart-house, seen close: a boarded wall, the door frame, and the cart
      // standing where it was backed in.
      PG.render.panel(FRAME.x, FRAME.y, FRAME.w, FRAME.h, '#241a12', C.goldDark);
      ctx.fillStyle = '#17140f';
      ctx.fillRect(FRAME.x + 6, FRAME.y + 6, FRAME.w - 12, FRAME.h - 12);
      for (let x = FRAME.x + 10; x < FRAME.x + FRAME.w - 10; x += 22) {
        ctx.fillStyle = 'rgba(69,48,29,0.35)';
        ctx.fillRect(x, FRAME.y + 8, 1, FRAME.h - 16);
      }
      ctx.fillStyle = 'rgba(69,48,29,0.55)';
      ctx.fillRect(FRAME.x + 8, FRAME.y + 40, FRAME.w - 16, 1);

      PG.text.draw(ctx, 'THE LOADING', 24, 20, C.goldLit, 1);
      PG.text.draw(ctx,
        this.count
          ? 'LOAD HER AS SHE LIES. THE SURVEYORS COUNT LOADS, NOT AXLES.'
          : 'THE HEAVY BALES GO UNDER. TAP THEM, HEAVIEST FIRST.',
        24, 34, C.stone, 1);

      this._lantern(ctx);
      this._cart(ctx, slots);

      // The floor: a board edge, then the bales with the carter's chalk still
      // white on them.
      ctx.fillStyle = 'rgba(69,48,29,0.5)';
      ctx.fillRect(24, FLOOR_Y - 14, 220, 1);
      for (let k = 0; k < row.length; k++) {
        const r = row[k];
        this._bale(ctx, r, BALES[r.i]);
      }
      if (this.picked >= 0 && this.verdict === -1) {
        PG.text.draw(ctx, 'THAT ONE IS TOO LIGHT FOR THE BOTTOM.', 24, 244, C.bloodLit, 1);
      } else if (this.placed.length >= BALES.length) {
        PG.text.draw(ctx,
          this.bad ? 'THAT IS A LOAD FOR THE COUNT.' : 'THAT IS THE LOAD. IT WILL RIDE.',
          24, 244, this.bad ? C.stone : C.goldLit, 1);
      } else if (this.count && this.bad) {
        PG.text.draw(ctx, 'THE BOOKS ARE UNDER THE RUBBLE NOW.', 24, 244, C.bloodLit, 1);
      } else {
        PG.text.draw(ctx, 'THE CART IS EMPTY', 24, 244, C.stone, 1);
      }
    },

    _bale(ctx, r, s) {
      const img = PG.assets.img('bale');
      if (img) {
        ctx.drawImage(img, r.x, r.y, r.w, r.h);
      } else {
        const h = 12 + s.w * 4;
        const x = r.x + 6;
        const y = r.y + r.h - h;
        const w = r.w - 12;
        ctx.fillStyle = '#6b4a2c';
        ctx.fillRect(x, y + 3, w, h - 3);
        ctx.fillStyle = '#94703f';
        ctx.fillRect(x + 1, y + 4, w - 2, h - 5);
        ctx.fillStyle = '#6b4a2c';
        ctx.fillRect(x + w / 2 - 4, y - 3, 8, 5);
        ctx.fillStyle = '#45301d';
        ctx.fillRect(x + 2, y + 5, w - 4, 1);
      }
      ctx.fillStyle = '#241a12';
      ctx.fillRect(r.x + r.w / 2 - 4, r.y + 29, 8, 1);
      PG.text.draw(ctx, String(s.w), r.x + r.w / 2 - PG.text.width(String(s.w), 1) / 2,
        r.y + 15, '#efe3c8', 1);
    },

    _cart(ctx, slots) {
      // wheels
      ctx.fillStyle = '#241a12';
      ctx.fillRect(BED.x - 6, BED.y + BED.h - 6, 20, 20);
      ctx.fillRect(BED.x + BED.w - 12, BED.y + BED.h - 6, 20, 20);
      ctx.fillStyle = '#45301d';
      ctx.fillRect(BED.x - 4, BED.y + BED.h - 4, 16, 16);
      ctx.fillRect(BED.x + BED.w - 10, BED.y + BED.h - 4, 16, 16);
      // bed floor and the two standing boards
      ctx.fillStyle = '#45301d';
      ctx.fillRect(BED.x, BED.y + BED.h - 4, BED.w, 6);
      ctx.fillRect(BED.x, BED.y, 4, BED.h);
      ctx.fillRect(BED.x + BED.w - 4, BED.y, 4, BED.h);
      // the shafts, pointing back toward whoever is loading
      ctx.fillStyle = '#6b4a2c';
      ctx.fillRect(BED.x - 26, BED.y + BED.h - 2, 28, 3);

      for (let i = 0; i < slots.length; i++) {
        const sl = slots[i];
        if (i < this.placed.length) {
          this._cartBale(ctx, sl, BALES[this.placed[i]]);
        } else {
          ctx.fillStyle = 'rgba(196,185,163,0.10)';
          ctx.fillRect(sl.x, sl.y, sl.w, sl.h - 1);
        }
      }
    },

    _cartBale(ctx, sl, s) {
      const h = Math.min(sl.h - 1, 12 + s.w * 2);
      const y = sl.y + sl.h - h;
      ctx.fillStyle = '#241a12';
      ctx.fillRect(sl.x, y, sl.w, h);
      ctx.fillStyle = '#94703f';
      ctx.fillRect(sl.x + 1, y + 1, sl.w - 2, h - 2);
      ctx.fillStyle = '#6b4a2c';
      ctx.fillRect(sl.x + 1, y + 1, sl.w - 2, 2);
      ctx.fillStyle = '#45301d';
      ctx.fillRect(sl.x + Math.floor(sl.w * 0.25), y + 1, 2, h - 2);
      ctx.fillRect(sl.x + Math.floor(sl.w * 0.75), y + 1, 2, h - 2);
      PG.text.draw(ctx, String(s.w), sl.x + 4, y + 2, '#241a12', 1);
    },

    _lantern(ctx) {
      const st = this.state();
      const x = 412;
      const y = 20;
      const h = 6 + st * 16;
      ctx.fillStyle = '#c4b9a3';
      ctx.fillRect(x + 10, y + 44 - h, 8, h);
      if (st > 0) {
        ctx.fillStyle = '#f0cf6a';
        ctx.fillRect(x + 12, y + 40 - h, 4, 4);
      }
      ctx.fillStyle = C.stone;
      PG.text.draw(ctx, 'LIGHT', x - 4, y + 50, C.stone, 1);
    }
  };

  PG.sacks = sacks;
})(window.PG);
