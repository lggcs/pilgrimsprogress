(function (PG) {
  'use strict';

  const C = PG.render.C;

  // Three charges, and for each the book lies open at eight lines: one answers
  // the room and seven do not. Every line is Bunyan's own text, set here exactly
  // as it stands in the running book (the harness checks each against the source),
  // because a made-up verse would read as a puzzle and not as scripture.
  const PAGES = [
    {
      charge: 'You would leave your wife and children with no bread in the house.',
      key: 'there, where I go, is enough and to spare',
      answer: 'It is written: there is bread enough and to spare.',
      lines: [
        'Flee from the wrath to come.',
        'What shall I do to be saved?',
        'the wages of sin is death',
        'an inheritance incorruptible, undefiled, and that fadeth not away',
        'there, where I go, is enough and to spare',
        'it is laid up in heaven, and safe there',
        'made by Him that cannot lie.',
        'I will in no wise cast out'
      ]
    },
    {
      charge: 'The book has turned your head. You are mad, and the street knows it.',
      key: 'the just shall live by faith',
      answer: 'It is written: the just shall live by faith.',
      lines: [
        'Believe on the Lord Jesus Christ, and thou shalt be saved',
        'Strive to enter in at the strait gate',
        'few there be that find it',
        'wiser in their own eyes than seven men that can render a reason',
        "Remember Lot's Wife",
        "God's things unspeakable",
        'the just shall live by faith',
        'all is confirmed by the blood of Him that made it'
      ]
    },
    {
      charge: 'You will be back inside a week. They always come back inside a week.',
      key: 'I have laid my hand to the plough.',
      answer: 'It is written: no man, looking back, is fit for the kingdom.',
      lines: [
        'So he looked not behind him, but fled towards the middle of the plain.',
        'his wife and children, perceiving it, began to cry after him to return',
        'I have laid my hand to the plough.',
        'the man put his fingers in his ears, and ran on',
        'Life! life! eternal life!',
        'Flee from the wrath to come.',
        'the wages of sin is death',
        "Remember Lot's Wife"
      ]
    }
  ];

  // The candle is a clock with three burn states, not a bar: a wrong line costs
  // a whole state, and the state is what the room sees. Fourteen seconds a state
  // leaves time to read a page twice and no time to read it four times.
  const STATE_T = 14;
  const STATES = 3;
  const WRONG_HOLD = 1.15;
  const RIGHT_HOLD = 1.5;

  const BOOK = { x: 14, y: 14, w: 452, h: 242 };
  const PAGE_TOP = 74;
  const PAGE_H = 168;
  const ROW_H = 38;
  const LINE_CHARS = 31;

  const book = {
    active: false,
    page: 0,
    burn: 0,
    verdict: 0,      // 0 reading, 1 answered, -1 wrong, 2 burned out
    hold: 0,
    rows: [],

    get data() { return PAGES[this.page] || PAGES[0]; },

    start() {
      if (this.active) return true;
      if (PG.flags.has('keptSilence') || PG.flags.has('answeredRoom')) return false;
      this.active = true;
      this.page = 0;
      this.burn = STATE_T * STATES;
      this.verdict = 0;
      this.hold = 0;
      this.rows = [];
      PG.audio.sfx('page');
      PG.audio.duck(true);
      return true;
    },

    stop() {
      if (!this.active) return;
      this.active = false;
      this.verdict = 0;
      this.hold = 0;
      this.rows = [];
      PG.audio.duck(false);
    },

    // Which of the three burn states the candle is in: 3 tall, 2 half, 1 stub.
    state() {
      if (this.burn > STATE_T * 2) return 3;
      if (this.burn > STATE_T) return 2;
      if (this.burn > 0) return 1;
      return 0;
    },

    layout() {
      const out = [];
      for (let i = 0; i < 8; i++) {
        const right = i >= 4;
        const row = i % 4;
        out.push({
          x: right ? 248 : 28,
          y: PAGE_TOP + 2 + row * ROW_H,
          w: 204,
          h: ROW_H - 4,
          i
        });
      }
      this.rows = out;
      return out;
    },

    tap(p) {
      if (!this.active) return false;
      if (this.hold > 0 || this.verdict) return true;
      const rows = this.layout();
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
          this._answer(r.i);
          return true;
        }
      }
      return true;
    },

    _answer(i) {
      const d = this.data;
      this.picked = i;
      if (d.lines[i] === d.key) {
        this.verdict = 1;
        this.hold = RIGHT_HOLD;
        PG.audio.sfx('choice');
      } else {
        this.verdict = -1;
        this.hold = WRONG_HOLD;
        PG.audio.sfx('bad');
        // A wrong line costs a whole burn state, not a slice of one: the room can
        // see the candle drop, which is the only clock this scene has.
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
        if (this.verdict === 1) {
          if (this.page >= PAGES.length - 1) { this._finish(true); return; }
          this.page++;
          this.verdict = 0;
          PG.audio.sfx('page');
          return;
        }
        this.verdict = 0;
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
        PG.flags.set('keptSilence');
        PG.world.startScene('act1.parlour.kept');
      } else {
        PG.flags.set('answeredRoom');
        PG.world.startScene('act1.parlour.out');
      }
    },

    draw(ctx) {
      if (!this.active) return;
      const d = this.data;
      const rows = this.layout();

      ctx.fillStyle = 'rgba(13,11,15,0.74)';
      ctx.fillRect(0, 0, PG.W, PG.H);

      // The codex: leather board, a brass clasp at the spine, two laid pages.
      PG.render.panel(BOOK.x, BOOK.y, BOOK.w, BOOK.h, '#241a12', C.goldDark);
      ctx.fillStyle = '#17140f';
      ctx.fillRect(BOOK.x + 6, BOOK.y + 6, BOOK.w - 12, BOOK.h - 12);
      ctx.fillStyle = '#45301d';
      ctx.fillRect(BOOK.x + 10, BOOK.y + 10, BOOK.w - 20, BOOK.h - 20);
      // brass corner studs
      [[18, 18], [462, 18], [18, 252], [462, 252]].forEach((q) => {
        ctx.fillStyle = C.goldDark;
        ctx.fillRect(q[0] - 3, q[1] - 3, 6, 6);
        ctx.fillStyle = C.gold;
        ctx.fillRect(q[0] - 1, q[1] - 1, 2, 2);
      });

      // The two leaves, with a gutter between them.
      [28, 248].forEach((x) => {
        ctx.fillStyle = '#efe3c8';
        ctx.fillRect(x, PAGE_TOP, 204, PAGE_H);
        ctx.fillStyle = 'rgba(69,48,29,0.25)';
        ctx.fillRect(x, PAGE_TOP, 204, 1);
        ctx.fillRect(x, PAGE_TOP + PAGE_H - 1, 204, 1);
        ctx.fillRect(x, PAGE_TOP, 1, PAGE_H);
        ctx.fillRect(x + 203, PAGE_TOP, 1, PAGE_H);
      });
      ctx.fillStyle = 'rgba(36,26,18,0.55)';
      ctx.fillRect(236, PAGE_TOP - 2, 8, PAGE_H + 4);
      ctx.fillStyle = 'rgba(239,227,200,0.25)';
      ctx.fillRect(238, PAGE_TOP, 1, PAGE_H);

      // The charge, in the room's voice, and the candle in its niche.
      PG.text.draw(ctx, 'THEY SAY', 30, 20, C.goldLit, 1);
      const charge = PG.text.wrap(this.verdict === 1 ? d.answer
        : this.verdict === -1 ? 'That is not the answer to the charge.'
          : this.verdict === 2 ? 'The candle is out.'
            : d.charge, 54);
      const chargeColor = this.verdict === 1 ? C.goldLit
        : this.verdict === -1 ? C.bloodLit
          : this.verdict === 2 ? C.stoneLit : C.parchment;
      PG.text.drawLines(ctx, charge, 30, 32, chargeColor, 1, 10);

      this._candle(ctx);

      // Eight lines, four to a page: rows are the buttons, so they are wide and
      // a thumb finds one without aiming at a word.
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const line = d.lines[i];
        const isKey = line === d.key;
        let color = '#241a12';
        if (this.verdict === 1 && isKey) color = C.goldDark;
        else if (this.verdict === -1) color = 'rgba(36,26,18,0.45)';
        else if (this.verdict === 2) color = 'rgba(36,26,18,0.32)';
        if (this.verdict === 1 && !isKey) color = 'rgba(36,26,18,0.35)';
        if (this.verdict === -1 && r.i === this.picked) color = C.blood;

        // a rule under each row, the way a ruled page is ruled
        ctx.fillStyle = 'rgba(69,48,29,0.22)';
        ctx.fillRect(r.x + 6, r.y + r.h - 3, r.w - 12, 1);
        if (this.verdict === 1 && isKey) {
          ctx.fillStyle = 'rgba(184,134,42,0.22)';
          ctx.fillRect(r.x + 4, r.y, r.w - 8, r.h - 3);
        }
        const lines = PG.text.wrap(line, LINE_CHARS);
        PG.text.drawLines(ctx, lines, r.x + 8, r.y + 4, color, 1, 9);
      }

      PG.text.draw(ctx, 'TAP THE LINE THAT ANSWERS HIM', 30, 245, C.stone, 1);
      if (this.state() === 1 && this.verdict === 0) {
        PG.text.draw(ctx, 'the candle is guttering', 250, 245, C.clay, 1);
      }
    },

    _candle(ctx) {
      const img = PG.assets.img('candle');
      const st = this.state();
      const x = 410;
      const y = 18;
      if (img) {
        // four frames, tallest first; the strip is 16 x 24 a frame, drawn at 2x
        const sx = (3 - st) * 16;
        ctx.drawImage(img, sx, 0, 16, 24, x, y, 32, 48);
        return;
      }
      // no art yet: a candle the size of the clock, so the scene still works
      const h = 6 + st * 14;
      ctx.fillStyle = '#c4b9a3';
      ctx.fillRect(x + 10, y + 44 - h, 8, h);
      ctx.fillStyle = '#f0cf6a';
      ctx.fillRect(x + 12, y + 40 - h, 4, 4);
    }
  };

  PG.book = book;
})(window.PG);
