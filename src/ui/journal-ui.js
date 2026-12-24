(function (PG) {
  'use strict';

  const C = PG.render.C;
  const PER = 7;

  const journalUI = {
    opaque: false,
    page: 0,

    enter() { this.page = 0; },

    update() {
      if (!PG.input.tap) return;
      const p = PG.input.tap;
      if (p.y > PG.H - 40) {
        if (p.x < PG.W / 2) this.page = Math.max(0, this.page - 1);
        else this.page = Math.min(Math.max(0, Math.ceil(PG.journal.count() / PER) - 1), this.page + 1);
        return;
      }
      PG.stack.pop();
    },

    draw(ctx) {
      ctx.fillStyle = 'rgba(13,11,15,0.88)';
      ctx.fillRect(0, 0, PG.W, PG.H);
      PG.ui.card(16, 12, PG.W - 32, PG.H - 24);
      PG.text.centered(ctx, 'THE JOURNAL', PG.W / 2, 22, C.parchment, 1);

      const all = PG.journal.all();
      if (!all.length) {
        PG.text.centered(ctx, 'Nothing yet. Look at what is put in front of you.', PG.W / 2, 120, C.bone, 1);
      }
      const start = this.page * PER;
      all.slice(start, start + PER).forEach((e, i) => {
        const y = 44 + i * 26;
        PG.text.draw(ctx, '\u00b7', 30, y, C.gold, 1);
        const lines = PG.text.wrap(e.line, 66);
        PG.text.draw(ctx, lines[0], 40, y, C.parchment, 1);
        if (lines[1]) PG.text.draw(ctx, lines[1], 40, y + 10, C.bone, 1);
      });

      const pages = Math.max(1, Math.ceil(all.length / PER));
      PG.text.centered(ctx, (this.page + 1) + ' / ' + pages, PG.W / 2, PG.H - 30, C.bone, 1);
      PG.text.draw(ctx, 'TAP TO CLOSE', 20, PG.H - 30, C.stone, 1);
    },

    tap() { return true; }
  };

  PG.journalUI = journalUI;
})(window.PG);
