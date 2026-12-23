(function (PG) {
  'use strict';

  const C = PG.render.C;

  // The third lock. Bunyan gives it one sentence -- "that Lock went damnable
  // hard, yet the Key did open it" -- and one sound, the creak that wakes the
  // giant. So this is not a puzzle with a wrong answer: it is a hand held
  // against a spring that does not want to turn. Nothing here can be lost. The
  // only thing the player can do is stop, and the doubt comes back when they do.
  const PLATE = { x: 96, y: 30, w: 288, h: 188 };
  const BAR = { x: 116, y: 224, w: 248, h: 9 };
  const PINS = [0.34, 0.67, 1];
  const TURN_HI = 0.34;
  const TURN_LO = 0.22;
  const DECAY = 0.16;
  const WHISPERS = [
    'It will not turn.',
    'You have no business on that road.',
    'He is awake, and he is listening.',
    'Best go back down and lie still.'
  ];

  const lock = {
    active: false,
    t: 0,
    turn: 0,
    pins: 0,
    holding: false,
    result: 0,
    hold: 0,
    stall: false,
    whisper: 0,

    start() {
      if (this.active) return true;
      // A gate already open has no lock to turn, and a man without the key in his
      // bosom has nothing to put in it.
      if (PG.flags.has('gateOpen') || !PG.flags.has('hasKey')) return false;
      this.active = true;
      this.t = 0;
      this.turn = 0;
      this.pins = 0;
      this.holding = false;
      this.result = 0;
      this.hold = 0;
      this.stall = false;
      this.whisper = 0;
      PG.audio.sfx('knock');
      PG.audio.duck(true);
      return true;
    },

    stop() {
      if (!this.active) return;
      this.active = false;
      this.holding = false;
      this.result = 0;
      this.hold = 0;
      PG.audio.duck(false);
    },

    // The pins latch. A hand that slips loses the ground it made since the last
    // pin and no more, which is why the gate is hard and never impossible.
    floor() {
      return this.pins > 0 ? PINS[this.pins - 1] : 0;
    },

    update(dt) {
      if (!this.active) return;
      this.t += dt;
      if (this.result) {
        this.hold -= dt;
        if (this.hold <= 0) this._finish();
        return;
      }
      const holding = !!(PG.input.down || PG.input.held('action'));
      this.holding = holding;
      if (holding) {
        // Doubt is not strength going down over time -- that is a clock, and a
        // clock is a jump scare. It comes and goes while the hand is on the key,
        // so the gate gives in fits and the player feels each one.
        const res = TURN_LO + (TURN_HI - TURN_LO) * (0.5 + 0.5 * Math.sin(this.t * 2.1));
        this.turn = Math.min(1, this.turn + dt * res);
      } else {
        this.turn = Math.max(this.floor(), this.turn - dt * DECAY);
        if (this.t > 9) this.stall = true;
      }
      while (this.pins < PINS.length && this.turn >= PINS[this.pins]) {
        this.pins++;
        if (this.pins < PINS.length) PG.audio.sfx('knock');
      }
      if (this.turn >= 1) {
        this.turn = 1;
        this.result = 1;
        this.hold = 1.1;
        PG.audio.sfx('choice');
        return;
      }
      this.whisper = Math.floor(this.t / 5) % WHISPERS.length;
    },

    _finish() {
      this.stop();
      // The creak is the scene's, not the lock's: the gate waking the giant is a
      // thing that happens in the castle, and the castle is what says it.
      PG.world.setDoor('gateOpen', true);
      PG.world.startScene('act4.castle.creak');
    },

    tap() {
      // Every touch belongs to the key while the key is in the lock, or a tap on
      // the dark would walk the dreamer out from under the minigame.
      return true;
    },

    draw(ctx) {
      if (!this.active) return;
      const w = PLATE.w;
      const cx = PLATE.x + w / 2;

      ctx.fillStyle = 'rgba(7,8,13,0.82)';
      ctx.fillRect(0, 0, PG.W, PG.H);

      // The plate: iron, four rivets, and the keyhole in the middle of it.
      PG.render.panel(PLATE.x, PLATE.y, PLATE.w, PLATE.h, '#232a37', '#5b6579');
      ctx.fillStyle = '#171a26';
      ctx.fillRect(PLATE.x + 5, PLATE.y + 5, PLATE.w - 10, PLATE.h - 10);
      [[PLATE.x + 12, PLATE.y + 12], [PLATE.x + w - 12, PLATE.y + 12],
        [PLATE.x + 12, PLATE.y + PLATE.h - 12], [PLATE.x + w - 12, PLATE.y + PLATE.h - 12]]
        .forEach((q) => {
          ctx.fillStyle = '#5b6579';
          ctx.fillRect(q[0] - 2, q[1] - 2, 5, 5);
          ctx.fillStyle = '#8d97a8';
          ctx.fillRect(q[0] - 1, q[1] - 1, 2, 2);
        });

      const holeY = PLATE.y + 82;
      ctx.fillStyle = '#0d0b0f';
      ctx.beginPath();
      ctx.arc(cx, holeY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 4, holeY + 6);
      ctx.lineTo(cx + 4, holeY + 6);
      ctx.lineTo(cx + 6, holeY + 24);
      ctx.lineTo(cx - 6, holeY + 24);
      ctx.closePath();
      ctx.fill();

      // The key: a ring bow and a shaft with two wards, turned about the hole.
      // The angle is the progress bar the player actually reads, so it moves
      // through most of a right angle before the gate gives.
      const ang = -0.62 + this.turn * 1.25;
      ctx.save();
      ctx.translate(cx, holeY);
      ctx.rotate(ang);
      ctx.fillStyle = '#b8862a';
      ctx.fillRect(4, -3, 62, 6);
      ctx.fillStyle = '#f0cf6a';
      ctx.fillRect(4, -2, 62, 2);
      ctx.fillStyle = '#b8862a';
      ctx.fillRect(52, 3, 5, 9);
      ctx.fillRect(60, 3, 5, 12);
      ctx.strokeStyle = '#b8862a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-9, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#f0cf6a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(-9, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Three pins along the bar, so the gate is three labours and the player can
      // see which one they are on.
      ctx.fillStyle = '#171a26';
      ctx.fillRect(BAR.x, BAR.y, BAR.w, BAR.h);
      const filled = Math.max(0, Math.min(1, this.turn));
      ctx.fillStyle = this.result ? '#b8862a' : '#8d97a8';
      ctx.fillRect(BAR.x + 1, BAR.y + 1, Math.round((BAR.w - 2) * filled), BAR.h - 2);
      PINS.forEach((v, i) => {
        const px = BAR.x + Math.round(BAR.w * v) - 1;
        ctx.fillStyle = i < this.pins ? '#f0cf6a' : '#454e60';
        ctx.fillRect(px, BAR.y - 3, 3, BAR.h + 6);
      });

      PG.text.centered(ctx, 'THE IRON GATE', cx, 12, C.goldLit, 1);
      PG.text.centered(ctx, 'hold to turn the key', cx, 52, C.stone, 1);

      if (this.result) {
        PG.text.centered(ctx, 'The lock gives.', cx, 246, C.goldLit, 1);
      } else if (this.stall) {
        PG.text.centered(ctx, 'Hopeful says: hold, brother, and turn.', cx, 246, C.parchment, 1);
      } else {
        PG.text.centered(ctx, WHISPERS[this.whisper], cx, 246, C.clay, 1);
      }
      PG.text.centered(ctx, 'space or hold the screen', cx, 258, '#454e60', 1);
    }
  };

  PG.lock = lock;
})(window.PG);
