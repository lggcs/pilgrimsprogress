(function (PG) {
  'use strict';

  const C = PG.render.C;

  const hud = {
    pauseBtn: { x: PG.W - 30, y: 6, w: 22, h: 22 },
    journalBtn: { x: PG.W - 58, y: 6, w: 22, h: 22 },
    satchelBtn: { x: PG.W - 86, y: 6, w: 22, h: 22 },

    draw(ctx) {
      const b = this.pauseBtn;
      PG.render.panel(b.x, b.y, b.w, b.h, 'rgba(23,26,38,0.7)', C.earth);
      ctx.fillStyle = C.parchment;
      ctx.fillRect(b.x + 7, b.y + 6, 3, 10);
      ctx.fillRect(b.x + 13, b.y + 6, 3, 10);

      const j = this.journalBtn;
      PG.render.panel(j.x, j.y, j.w, j.h, 'rgba(23,26,38,0.7)', C.earth);
      ctx.fillStyle = C.parchment;
      ctx.fillRect(j.x + 6, j.y + 5, 10, 12);
      ctx.fillStyle = C.goldDark;
      ctx.fillRect(j.x + 6, j.y + 5, 1, 12);
      ctx.fillRect(j.x + 9, j.y + 8, 5, 1);
      ctx.fillRect(j.x + 9, j.y + 11, 5, 1);

      // The satchel: a pouch with a strap and a clasp, in the same hand as the
      // other two buttons.
      const s = this.satchelBtn;
      PG.render.panel(s.x, s.y, s.w, s.h, 'rgba(23,26,38,0.7)', C.earth);
      ctx.fillStyle = C.parchment;
      ctx.fillRect(s.x + 7, s.y + 4, 8, 2);
      ctx.fillRect(s.x + 5, s.y + 8, 12, 10);
      ctx.fillStyle = C.goldDark;
      ctx.fillRect(s.x + 5, s.y + 8, 12, 1);
      ctx.fillRect(s.x + 10, s.y + 12, 2, 2);

      if (PG.world && PG.world.zone) {
        const act = 'ACT ' + (PG.world.zone.act || 1);
        PG.text.draw(ctx, act, 8, 8, 'rgba(196,185,163,0.55)', 1);
      }

      if (PG.flags.has('mired') && PG.world && PG.world.zone && PG.world.zone.mechanic === 'slough') {
        PG.text.draw(ctx, 'mired', 8, 20, C.clay, 1);
      }
    },

    tap(p) {
      if (PG.ui.hit(this.pauseBtn, p)) { PG.game.openPause(); return true; }
      if (PG.ui.hit(this.journalBtn, p)) { PG.game.openJournal(); return true; }
      if (PG.ui.hit(this.satchelBtn, p)) { PG.game.openSatchel(); return true; }
      return false;
    }
  };

  PG.hud = hud;
})(window.PG);
