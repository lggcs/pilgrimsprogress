(function (PG) {
  'use strict';

  const C = PG.render.C;

  // The mangle in the washhouse. The washer will not wring the shirt for him:
  // she sets his own hand on the handle, and a shirt turned through by its
  // owner is a clean shirt that nobody gave him. That is the town's whole
  // doctrine in one handle -- Legality says a man may be helped off with his
  // burden by doing what is right in the village of Morality, and Civility his
  // son "can do it" -- and the cloth is what pays for it.
  //
  // Each tap turns the handle a notch. The drips stop at DRY and the cloth
  // reads dry there; the seam begins to give at once and goes at TEAR. Let the
  // rollers stand after DRY and the shirt comes out clean. Keep turning to be
  // sure of it and he goes out with the seam in his hand.
  const DRY = 5;
  const TEAR = 7;
  const NOTCHES = 8;
  const IDLE = 0.45;     // the handle let stand: long enough to look at the cloth
  const WIN_HOLD = 1.1;
  const TEAR_HOLD = 1.9;

  const FRAME = { x: 10, y: 10, w: 460, h: 250 };
  const ROLL_W = 186;
  const ROLL_X = 112;
  const ROLL_TOP = 112;
  const ROLL_BOT = 142;
  const PAIL = { x: 176, y: 204, w: 60, h: 36 };
  const GAUGE = { x: 368, w: 26, top: 104, bot: 228 };

  const wring = {
    active: false,
    notch: 0,
    verdict: 0,       // 0 turning, 1 the shirt is out, -1 the seam has gone
    hold: 0,
    idle: 0,

    get dry() { return this.notch >= DRY; },
    get turn() { return Math.min(1, this.notch / NOTCHES); },

    start() {
      if (this.active) return true;
      if (PG.flags.has('washedShirt') || PG.flags.has('tornShirt')) return false;
      this.active = true;
      this.notch = 0;
      this.verdict = 0;
      this.hold = 0;
      this.idle = 0;
      PG.audio.sfx('splash');
      PG.audio.duck(true);
      return true;
    },

    stop() {
      if (!this.active) return;
      this.active = false;
      this.verdict = 0;
      this.hold = 0;
      this.idle = 0;
      PG.audio.duck(false);
    },

    state() {
      if (this.verdict === -1) return 3;
      if (this.notch >= TEAR - 1) return 2;
      if (this.dry) return 1;
      return 0;
    },

    tap(p) {
      if (!this.active) return false;
      if (this.verdict || this.hold > 0) return true;
      this._turn();
      return true;
    },

    _turn() {
      this.notch += 1;
      this.idle = 0;
      PG.audio.sfx('lift');
      if (this.notch >= TEAR) {
        this.notch = TEAR;
        this.verdict = -1;
        this.hold = TEAR_HOLD;
        PG.audio.sfx('bad');
      }
    },

    update(dt) {
      if (!this.active) return;
      if (this.hold > 0) {
        this.hold -= dt;
        if (this.hold > 0) return;
        this.hold = 0;
        this._finish(this.verdict === 1);
        return;
      }
      if (this.verdict) return;
      this.idle += dt;
      // The handle let stand with the cloth already dry: she lifts it out.
      if (this.dry && this.idle >= IDLE) {
        this.verdict = 1;
        this.hold = WIN_HOLD;
        PG.audio.sfx('choice');
      }
    },

    _finish(won) {
      this.stop();
      if (won) {
        PG.flags.set('washedShirt');
        PG.world.startScene('act1.washhouse.washed');
      } else {
        PG.flags.set('tornShirt');
        PG.world.startScene('act1.washhouse.torn');
      }
    },

    draw(ctx) {
      if (!this.active) return;

      ctx.fillStyle = 'rgba(13,11,15,0.78)';
      ctx.fillRect(0, 0, PG.W, PG.H);

      PG.render.panel(FRAME.x, FRAME.y, FRAME.w, FRAME.h, '#241a12', C.goldDark);
      ctx.fillStyle = '#17140f';
      ctx.fillRect(FRAME.x + 6, FRAME.y + 6, FRAME.w - 12, FRAME.h - 12);
      // the steam of the room, banked against the far wall
      for (let y = 62; y < 96; y += 11) {
        ctx.fillStyle = 'rgba(196,185,163,' + (0.05 + (y - 62) * 0.002).toFixed(3) + ')';
        ctx.fillRect(FRAME.x + 8, y, FRAME.w - 16, 6);
      }

      PG.text.draw(ctx, 'THE MANGLE', 24, 22, C.goldLit, 1);
      PG.text.draw(ctx, 'TAP THE HANDLE. LIFT THE SHIRT OUT BEFORE THE SEAM GOES.',
        24, 36, C.stone, 1);

      this._machine(ctx);
      this._pail(ctx);
      this._seam(ctx);

      if (this.verdict === -1) {
        PG.text.draw(ctx, 'THE SEAM HAS GONE. THE SHIRT CAME OUT IN TWO.',
          24, 244, C.bloodLit, 1);
      } else if (this.verdict === 1) {
        PG.text.draw(ctx, 'THE SHIRT IS OUT. THE DRIPS HAVE STOPPED.',
          24, 244, C.goldLit, 1);
      } else if (this.notch === 0) {
        PG.text.draw(ctx, 'THE CLOTH IS SOAKED. TURN IT.', 24, 244, C.stone, 1);
      } else if (this.notch < DRY) {
        PG.text.draw(ctx, 'STILL RUNNING. KEEP TURNING.', 24, 244, C.stone, 1);
      } else {
        PG.text.draw(ctx, 'THE DRIPS HAVE STOPPED. LET THE HANDLE STAND.',
          24, 244, C.goldLit, 1);
      }
    },

    _machine(ctx) {
      const turn = this.turn;

      // the frame: two posts and a crossbar, dark oak gone pale with steam
      ctx.fillStyle = '#2a2016';
      ctx.fillRect(ROLL_X - 8, 62, 8, 180);
      ctx.fillRect(ROLL_X + ROLL_W + 2, 62, 8, 180);
      ctx.fillRect(ROLL_X - 8, 62, ROLL_W + 18, 8);

      // the crank, turning a little with every notch
      const a = -Math.PI * 0.5 + turn * Math.PI * 2.6;
      const cx = ROLL_X - 4;
      const cy = ROLL_TOP + 8;
      ctx.fillStyle = '#45301d';
      ctx.fillRect(Math.round(cx + Math.cos(a) * 26) - 2,
        Math.round(cy + Math.sin(a) * 26) - 2, 6, 6);
      ctx.fillStyle = '#6b4a2c';
      ctx.fillRect(Math.round(cx), Math.round(cy), 3, 3);
      const steps = 6;
      for (let k = 0; k <= steps; k++) {
        const t = (k / steps) * turn;
        const ang = -Math.PI * 0.5 + t * Math.PI * 2.6;
        ctx.fillRect(Math.round(cx + Math.cos(ang) * 14), Math.round(cy + Math.sin(ang) * 14), 3, 3);
      }

      // the wet shirt over the bar, then the rollers
      ctx.fillStyle = '#cfc6b2';
      ctx.fillRect(188, 70, 34, 42);
      ctx.fillStyle = 'rgba(120,140,150,' + (0.34 - turn * 0.24).toFixed(2) + ')';
      ctx.fillRect(188, 70, 34, 42);
      ctx.fillStyle = '#8e8676';
      ctx.fillRect(188, 70, 34, 1);
      ctx.fillRect(188, 111, 34, 1);

      this._roller(ctx, ROLL_X, ROLL_TOP, ROLL_W, 16);
      this._roller(ctx, ROLL_X, ROLL_BOT, ROLL_W, 16);

      // the shirt coming out below, narrower the more of it has gone through
      const w = 34 - Math.round(turn * 14);
      const x = 205 - Math.floor(w / 2);
      const top = ROLL_BOT + 16;
      const h = 46;
      ctx.fillStyle = '#cfc6b2';
      ctx.fillRect(x, top, w, h);
      ctx.fillStyle = 'rgba(120,140,150,' + (0.30 - turn * 0.28).toFixed(2) + ')';
      ctx.fillRect(x, top, w, h);
      // the twist: one diagonal of shadow down the hanging cloth
      ctx.fillStyle = 'rgba(69,48,29,0.30)';
      for (let k = 0; k < h; k += 4) ctx.fillRect(x + Math.floor(k / 2) % Math.max(1, w - 2), top + k, 1, 3);
      if (this.verdict === -1) {
        // the seam, open
        ctx.fillStyle = C.bloodLit;
        ctx.fillRect(x + 2, top + 18, w - 4, 1);
        ctx.fillRect(x + 4, top + 22, 3, 2);
        ctx.fillRect(x + w - 7, top + 16, 3, 2);
      }

      // the drips, while there is water left in the cloth
      const drops = Math.max(0, (DRY - this.notch) * 2);
      for (let k = 0; k < drops; k++) {
        const dy = top + 4 + ((k * 11) % 34);
        ctx.fillStyle = 'rgba(150,178,190,0.75)';
        ctx.fillRect(k % 2 ? x + w + 4 : x - 5, dy, 2, 3);
      }
    },

    _roller(ctx, x, y, w, h) {
      ctx.fillStyle = '#3a2c1c';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#6b5030';
      ctx.fillRect(x, y, w, 4);
      ctx.fillStyle = '#8a6a40';
      ctx.fillRect(x, y + 1, w, 1);
      ctx.fillStyle = '#241a12';
      ctx.fillRect(x, y + h - 2, w, 2);
      // the chalk mark a washer keeps on a roller to see it still turns
      const mx = x + 6 + ((this.turn * 3) % 1) * (w - 12);
      ctx.fillRect(Math.round(mx), y + 4, 2, h - 6);
    },

    _pail(ctx) {
      ctx.fillStyle = '#241a12';
      ctx.fillRect(PAIL.x, PAIL.y, PAIL.w, PAIL.h);
      ctx.fillStyle = '#45301d';
      ctx.fillRect(PAIL.x + 2, PAIL.y + 2, PAIL.w - 4, PAIL.h - 4);
      const lvl = Math.round((PAIL.h - 8) * this.turn);
      if (lvl > 0) {
        ctx.fillStyle = '#3f6b78';
        ctx.fillRect(PAIL.x + 3, PAIL.y + PAIL.h - 4 - lvl, PAIL.w - 6, lvl);
      }
      ctx.fillStyle = '#6b4a2c';
      ctx.fillRect(PAIL.x - 2, PAIL.y - 2, PAIL.w + 4, 3);
      PG.text.draw(ctx, 'WATER', PAIL.x + 6, PAIL.y + PAIL.h + 4, C.stone, 1);
    },

    _seam(ctx) {
      const g = GAUGE;
      PG.render.panel(g.x - 4, g.top - 4, g.w + 8, g.bot - g.top + 8, '#1b1610', C.earth);
      const strain = Math.max(0, Math.min(1, (this.notch - DRY + 1) / (TEAR - DRY + 1)));
      ctx.fillStyle = 'rgba(196,185,163,0.08)';
      ctx.fillRect(g.x, g.top, g.w, g.bot - g.top);
      const h = Math.round((g.bot - g.top) * strain);
      if (h > 0) {
        ctx.fillStyle = this.verdict === -1 || strain > 0.7 ? C.bloodLit : C.blood;
        ctx.fillRect(g.x, g.bot - h, g.w, h);
      }
      // the stitches the bar is counting
      ctx.fillStyle = 'rgba(13,11,15,0.55)';
      for (let y = g.top + 6; y < g.bot; y += 8) ctx.fillRect(g.x, y, g.w, 1);
      PG.text.draw(ctx, 'SEAM', g.x - 4, g.top - 14, C.stone, 1);
      PG.text.draw(ctx, this.verdict === -1 ? 'GONE' : 'HOLDS', g.x - 2, g.bot + 6,
        this.verdict === -1 ? C.bloodLit : C.stone, 1);
    }
  };

  PG.wring = wring;
})(window.PG);
