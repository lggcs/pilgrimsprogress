(function (PG) {
  'use strict';

  const C = PG.render.C;

  // The book's own last words, set as a card rather than scrolled: Bunyan ends
  // with a poem and a warning against reading the dream only for its outside,
  // and both belong on the screen that sends the player back.
  const CONCLUSION = [
    'Now, Reader, I have told my dream to thee;',
    'See if thou canst interpret it to me,',
    'Or to thyself, or neighbour: but take heed',
    'Of misinterpreting; for that, instead',
    'Of doing good, will but thyself abuse:',
    'By misinterpreting, evil ensues.'
  ];

  const credits = {
    opaque: true,
    t: 0,
    buttons: [],

    enter() {
      this.t = 0;
      this.buttons = [];
    },

    update(dt) {
      this.t += dt;
      if (PG.input.tap) {
        for (let i = 0; i < this.buttons.length; i++) {
          if (PG.ui.hit(this.buttons[i], PG.input.tap)) {
            this.buttons[i].action();
            return;
          }
        }
      }
      if (PG.input.key('Enter') || PG.input.key(' ')) {
        const b = this.buttons[0];
        if (b) b.action();
      }
    },

    draw(ctx) {
      const t = this.t;
      PG.render.clear(C.ink);

      // Night, going up into morning: the sky behind the city warms as the card
      // sits, because the last place in the book is a place of light.
      for (let y = 0; y < PG.H; y++) {
        const k = y / PG.H;
        const r = Math.floor(10 + k * k * 46);
        const g = Math.floor(11 + k * k * 34);
        const b = Math.floor(20 + k * k * 20);
        ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
        ctx.fillRect(0, y, PG.W, 1);
      }
      for (let i = 0; i < 40; i++) {
        const x = (i * 89 + 7) % PG.W;
        const y = (i * 41 + 3) % 120;
        const tw = 0.25 + 0.2 * Math.sin(t * 1.6 + i);
        ctx.fillStyle = 'rgba(232,230,223,' + tw.toFixed(2) + ')';
        ctx.fillRect(x, y, 1, 1);
      }

      // The city on its hill, drawn in gold: wall, towers, and the gate standing
      // open as a lit doorway.
      const baseY = 150;
      ctx.fillStyle = C.goldDark;
      ctx.fillRect(120, baseY - 6, 240, 6);
      ctx.fillStyle = C.gold;
      for (let x = 120; x < 360; x += 12) ctx.fillRect(x, baseY - 12, 8, 6);
      for (let i = 0; i < 5; i++) {
        const bx = 132 + i * 48;
        ctx.fillStyle = C.gold;
        ctx.fillRect(bx, baseY - 38, 22, 26);
        ctx.fillStyle = C.goldDark;
        ctx.fillRect(bx + 3, baseY - 35, 5, 7);
        ctx.fillRect(bx + 14, baseY - 35, 5, 7);
        ctx.fillStyle = C.goldLit;
        ctx.fillRect(bx + 2, baseY - 40, 18, 2);
      }
      ctx.fillStyle = C.goldLit;
      ctx.fillRect(234, baseY - 30, 12, 24);
      ctx.fillStyle = 'rgba(240,207,106,0.28)';
      ctx.beginPath();
      ctx.moveTo(240, baseY - 30);
      ctx.lineTo(240 + 26, baseY + 4);
      ctx.lineTo(240 - 26, baseY + 4);
      ctx.closePath();
      ctx.fill();

      PG.text.centered(ctx, 'THE DREAMER\u2019S ROAD', PG.W / 2, 26, C.parchment, 2);
      PG.text.centered(ctx, 'from The Pilgrim\u2019s Progress \u2014 John Bunyan, 1678', PG.W / 2, 50, C.bone, 1);

      // Fading in a line at a time, so the card does not arrive all at once.
      CONCLUSION.forEach((line, i) => {
        const a = Math.max(0, Math.min(1, (t - 0.5 - i * 0.35) * 1.4));
        if (a <= 0) return;
        ctx.globalAlpha = a;
        PG.text.centered(ctx, line, PG.W / 2, 66 + i * 11, C.bone, 1);
        ctx.globalAlpha = 1;
      });

      PG.text.centered(ctx, 'So I awoke, and behold it was a dream.', PG.W / 2, 140, C.goldLit, 1);

      const bw = 132;
      this.buttons = [];
      const labels = [
        { label: 'DREAM AGAIN', action: () => PG.game.newGame() },
        { label: 'THE TITLE', action: () => PG.game.toTitle() }
      ];
      labels.forEach((b, i) => {
        const r = { x: PG.W / 2 - bw / 2, y: 186 + i * 32, w: bw, h: 24 };
        if (i === 0) {
          // Tappable as soon as the card is up: a player who wants to walk the
          // road again should not have to wait out the poem.
          this.buttons.push(Object.assign(r, { action: b.action }));
          PG.ui.button(ctx, r, b.label, {});
        } else {
          this.buttons.push(Object.assign(r, { action: b.action }));
          PG.ui.button(ctx, r, b.label, { dim: true });
        }
      });
    },

    tap() { return false; }
  };

  PG.credits = credits;
})(window.PG);
