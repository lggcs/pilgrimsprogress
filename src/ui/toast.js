(function (PG) {
  'use strict';

  // A thing put in his hand is said in the frame at once: the satchel can wait,
  // but a loaf that arrives in silence did not arrive. Pickups queue, because
  // the companions on the hill put bread, wine and raisins in his hands at once.
  const LIFE = 2.4;

  const toast = {
    queue: [],
    text: '',
    frame: -1,
    t: 0,

    show(text, frame) {
      if (!text) return;
      this.queue.push({ text, frame: frame === undefined ? -1 : frame });
      if (this.t <= 0) this._next();
    },

    _next() {
      const n = this.queue.shift();
      if (!n) {
        this.text = '';
        this.frame = -1;
        this.t = 0;
        return;
      }
      this.text = n.text;
      this.frame = n.frame;
      this.t = LIFE;
    },

    update(dt) {
      if (this.t <= 0) return;
      this.t -= dt;
      if (this.t <= 0) this._next();
    },

    draw(ctx) {
      if (!this.text || this.t <= 0) return;
      const icon = this.frame >= 0 ? 20 : 0;
      const w = PG.text.width(this.text) + icon + 14;
      const x = Math.round((PG.W - w) / 2);
      const y = 34;
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.t / 0.35);
      PG.render.panel(x, y, w, 20, 'rgba(23,26,38,0.82)', PG.render.C.earth);
      const img = PG.assets.img('items');
      if (img && this.frame >= 0) {
        ctx.drawImage(img, this.frame * 16, 0, 16, 16, x + 4, y + 2, 16, 16);
      }
      PG.text.draw(ctx, this.text, x + icon + 6, y + 6, PG.render.C.parchment, 1);
      ctx.restore();
    }
  };

  PG.toast = toast;
})(window.PG);
