(function (PG) {
  'use strict';

  const C = PG.render.C;
  const COLS = 2;
  const CELL_W = 218;
  const CELL_H = 56;
  const GAP_X = 10;
  const GAP_Y = 8;
  const X0 = 17;
  const Y0 = 44;

  // The satchel is its own page, not a journal leaf: a thing in his hand is a
  // picture first and a quotation second, and a thing taken from him keeps its
  // place with the line that says what became of it.
  const satchelUI = {
    opaque: true,
    open: null,

    enter() { this.open = null; },

    cell(i) {
      const cx = i % COLS;
      const cy = Math.floor(i / COLS);
      return {
        x: X0 + cx * (CELL_W + GAP_X),
        y: Y0 + cy * (CELL_H + GAP_Y),
        w: CELL_W,
        h: CELL_H
      };
    },

    update() {
      if (!PG.input.tap) return;
      const p = PG.input.tap;
      if (this.open) { this.open = null; return; }
      const list = PG.items.entries();
      for (let i = 0; i < list.length; i++) {
        if (PG.ui.hit(this.cell(i), p)) { this.open = list[i].id; return; }
      }
      PG.stack.pop();
    },

    icon(ctx, id, x, y, size) {
      const img = PG.assets.img('items');
      const f = PG.items.frame(id);
      if (!img || f < 0) return;
      ctx.drawImage(img, f * 16, 0, 16, 16, x, y, size, size);
    },

    draw(ctx) {
      if (this.open) { this.card(ctx, PG.items.def(this.open)); return; }
      ctx.fillStyle = 'rgba(13,11,15,0.88)';
      ctx.fillRect(0, 0, PG.W, PG.H);
      PG.ui.card(16, 12, PG.W - 32, PG.H - 24);
      PG.text.centered(ctx, 'THE SATCHEL', PG.W / 2, 22, C.parchment, 1);

      const list = PG.items.entries();
      if (!list.length) {
        PG.text.centered(ctx, 'Nothing in it yet.', PG.W / 2, 120, C.bone, 1);
        PG.text.centered(ctx, 'What is put in your hand will be listed here.', PG.W / 2, 136, C.stone, 1);
      }
      list.forEach((d, i) => {
        const c = this.cell(i);
        const lost = PG.items.lost(d.id);
        ctx.save();
        if (lost) ctx.globalAlpha = 0.4;
        PG.render.panel(c.x, c.y, c.w, c.h, '#171a26', C.earth);
        this.icon(ctx, d.id, c.x + 8, c.y + 12, 32);
        PG.text.draw(ctx, d.name, c.x + 48, c.y + 10, C.parchment, 1);
        const note = lost ? PG.items.lostWhy(d.id) : 'In his hand.';
        const lines = PG.text.wrap(note, 26);
        for (let k = 0; k < lines.length && k < 3; k++) {
          PG.text.draw(ctx, lines[k], c.x + 48, c.y + 24 + k * 11, lost ? C.clay : C.bone, 1);
        }
        ctx.restore();
      });

      PG.text.draw(ctx, 'TAP TO CLOSE', 20, PG.H - 30, C.stone, 1);
      let carried = 0;
      list.forEach((d) => { if (!PG.items.lost(d.id)) carried++; });
      const count = carried + ' carried';
      PG.text.draw(ctx, count, PG.W - 20 - PG.text.width(count), PG.H - 30, C.stone, 1);
    },

    card(ctx, d) {
      if (!d) { this.open = null; return; }
      const lost = PG.items.lost(d.id);
      ctx.fillStyle = 'rgba(13,11,15,0.88)';
      ctx.fillRect(0, 0, PG.W, PG.H);
      PG.ui.card(24, 24, PG.W - 48, PG.H - 48);
      this.icon(ctx, d.id, 40, 40, 48);
      PG.text.draw(ctx, d.name, 96, 46, lost ? C.stone : C.goldLit, 1);

      let y = 74;
      const lines = PG.text.wrap(d.quote, 60);
      for (let i = 0; i < lines.length && i < 5; i++) {
        PG.text.draw(ctx, lines[i], 40, y, lost ? C.bone : C.parchment, 1);
        y += 12;
      }
      y += 6;
      const from = PG.text.wrap(d.from, 60);
      for (let i = 0; i < from.length && i < 2; i++) {
        PG.text.draw(ctx, from[i], 40, y, C.bone, 1);
        y += 11;
      }
      if (lost) {
        const why = PG.text.wrap(PG.items.lostWhy(d.id), 60);
        for (let i = 0; i < why.length && i < 2; i++) {
          PG.text.draw(ctx, why[i], 40, y + 4, C.clay, 1);
          y += 11;
        }
      }
      PG.text.centered(ctx, 'TAP TO GO BACK', PG.W / 2, PG.H - 44, C.stone, 1);
    },

    tap() { return true; }
  };

  PG.satchelUI = satchelUI;
})(window.PG);
