(function (PG) {
  'use strict';

  const C = PG.render.C;

  const dlgUI = {
    rows: [],

    draw(ctx) {
      const d = PG.dlg;
      if (!d.active) return;

      if (d.stage) this._stage(ctx, d);
      else this._inline(ctx, d);

      if (d.choice) this._choice(ctx, d);
    },

    _name(ctx, x, y) {
      const sp = PG.dlg.speakerInfo();
      if (!sp || !sp.name) return;
      PG.text.draw(ctx, sp.name.toUpperCase(), x, y, C.goldLit, 1);
    },

    _inline(ctx, d) {
      const boxY = 194;
      PG.render.panel(0, boxY, PG.W, PG.H - boxY, '#171a26', C.earth);
      PG.render.rect(0, boxY, PG.W, 1, C.earth);

      const sp = d.speakerInfo();
      if (sp && sp.sprite) {
        const img = PG.assets.img(sp.sprite);
        const fx = 10, fy = boxY + 14;
        PG.render.panel(fx, fy, 52, 52, '#0d0b0f', C.goldDark);
        if (img) {
          // A 72x96 sheet holds the face in the third column of the front row, so
          // the portrait is the head at 2x: the figure the scene is about is the
          // one whose trouble shows. The six unredrawn figures are still 16x24.
          const sheet = img.width === PG.actor.SHEET_W && img.height === PG.actor.SHEET_H;
          if (sheet) ctx.drawImage(img, PG.actor.SPR_W * 2, 0, PG.actor.SPR_W, 16,
            fx + 2, fy + 10, PG.actor.SPR_W * 2, 32);
          else ctx.drawImage(img, 0, 0, 16, 24, fx + 10, fy + 2, 32, 48);
        }
      }
      const tx = 72;
      const sc = d.page && d.page.sc ? d.page.sc : 1;
      this._name(ctx, tx, boxY + 8);
      const lines = PG.text.wrap(d.visibleText(), Math.floor(58 / sc));
      PG.text.drawLines(ctx, lines, tx, boxY + 22, C.parchment, sc, 10 * sc);

      if (!d.isTyping() && !d.choice) {
        const t = Math.floor(PG.loop.time * 2) % 2;
        PG.text.draw(ctx, '>', PG.W - 16, boxY + 58 - t, C.gold, 1);
      }
    },

    _stage(ctx, d) {
      PG.render.clear('rgba(13,11,15,0.92)');
      PG.render.panel(8, 8, PG.W - 16, PG.H - 16, '#171a26', C.earth);
      const sp = d.speakerInfo();
      const sc = d.page && d.page.sc ? d.page.sc : 1;
      this._name(ctx, 24, 22);
      const lines = PG.text.wrap(d.visibleText(), Math.floor(68 / sc));
      PG.text.drawLines(ctx, lines, 24, 40, C.parchment, sc, 12 * sc);
      if (!d.isTyping() && !d.choice) {
        PG.text.draw(ctx, '>', PG.W - 30, PG.H - 30, C.gold, 1);
      }
    },

    _choice(ctx, d) {
      const opts = d.choice.options;
      this.rows = [];
      const rowH = 30;
      const total = opts.length * (rowH + 4);
      let y = Math.max(26, 160 - total);
      opts.forEach((o, i) => {
        const r = { x: 24, y: y + i * (rowH + 4), w: PG.W - 48, h: rowH, i };
        this.rows.push(r);
        PG.render.panel(r.x, r.y, r.w, r.h, '#241a12', C.earth);
        PG.ui.icon(ctx, o.intent, r.x + 8, r.y + 11, C.goldLit);
        const sc = PG.state.settings.text === 2 ? 2 : 1;
        const label = PG.text.wrap(o.say, Math.floor(56 / sc))[0] || o.say;
        PG.text.draw(ctx, label, r.x + 24, r.y + 11, C.parchment, sc);
      });
      if (d.choice.prompt) {
        PG.text.draw(ctx, d.choice.prompt, 24, y - 14, C.bone, 1);
      }
    },

    tap(p) {
      const d = PG.dlg;
      if (!d.active) return false;
      if (d.choice) {
        for (let i = 0; i < this.rows.length; i++) {
          if (PG.ui.hit(this.rows[i], p)) {
            d.choose(this.rows[i].i);
            return true;
          }
        }
        return true;
      }
      d.advance();
      return true;
    }
  };

  PG.dlgUI = dlgUI;
})(window.PG);
