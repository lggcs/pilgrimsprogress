(function (PG) {
  'use strict';

  const C = PG.render.C;

  const title = {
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

      // a road running out of the dark, toward a far light
      for (let y = 0; y < PG.H; y++) {
        const k = y / PG.H;
        const shade = Math.floor(10 + k * 12);
        ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 8})`;
        ctx.fillRect(0, y, PG.W, 1);
      }
      ctx.fillStyle = 'rgba(240,207,106,0.5)';
      ctx.fillRect(PG.W / 2 - 2, 92, 4, 4);
      ctx.fillStyle = 'rgba(240,207,106,0.18)';
      ctx.beginPath();
      ctx.moveTo(PG.W / 2, 96);
      ctx.lineTo(PG.W / 2 + 120, PG.H + 10);
      ctx.lineTo(PG.W / 2 - 120, PG.H + 10);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 26; i++) {
        const x = (i * 97 + Math.floor(t * 6)) % PG.W;
        const y = (i * 53) % 120;
        ctx.fillStyle = 'rgba(232,230,223,' + (0.05 + (i % 3) * 0.04) + ')';
        ctx.fillRect(x, y, 1, 1);
      }

      PG.text.centered(ctx, "THE DREAMER'S ROAD", PG.W / 2, 46, C.parchment, 2);
      PG.text.centered(ctx, 'from The Pilgrim\u2019s Progress', PG.W / 2, 72, C.bone, 1);

      const hasSave = !!PG.save.read();
      this.buttons = [];
      const bw = 150, bx = PG.W / 2 - bw / 2;
      const labels = hasSave ? ['CONTINUE', 'NEW JOURNEY'] : ['BEGIN'];
      labels.forEach((label, i) => {
        const y = 130 + i * 36;
        const r = { x: bx, y, w: bw, h: 28 };
        this.buttons.push(Object.assign(r, {
          action: () => (i === 0 && hasSave ? PG.game.continueGame() : PG.game.newGame())
        }));
        PG.ui.button(ctx, r, label, {});
      });

      PG.text.centered(ctx, 'a journey in five acts', PG.W / 2, PG.H - 26, C.soil, 1);
      PG.text.centered(ctx, 'tap to walk \u00b7 tap a glint to speak', PG.W / 2, PG.H - 14, C.stone, 1);
    },

    tap() { return false; }
  };

  PG.title = title;
})(window.PG);
