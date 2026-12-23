(function (PG) {
  'use strict';

  const C = PG.render.C;

  const ui = {
    hit(r, p) {
      return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
    },

    button(ctx, r, label, opts) {
      opts = opts || {};
      const fill = opts.dim ? '#171a26' : '#241a12';
      PG.render.panel(r.x, r.y, r.w, r.h, fill, opts.border || C.earth);
      if (opts.icon) this.icon(ctx, opts.icon, r.x + 10, r.y + r.h / 2 - 4, C.goldLit);
      const tx = opts.icon ? r.x + 26 : r.x + r.w / 2 - PG.text.width(label) / 2;
      PG.text.draw(ctx, label, tx, r.y + Math.floor(r.h / 2) - 4, opts.color || C.parchment, 1);
      return r;
    },

    // 7x7 intent glyphs, one shape each, readable without colour
    icon(ctx, intent, x, y, color) {
      ctx.fillStyle = color;
      const r = (dx, dy, w, h) => ctx.fillRect(x + dx, y + dy, w, h);
      switch (intent) {
        case 'ask':
          r(1, 1, 5, 3); r(2, 4, 2, 1); r(2, 5, 1, 1);
          break;
        case 'listen':
          r(1, 0, 3, 1); r(0, 1, 1, 3); r(1, 1, 4, 4); r(5, 2, 1, 2); r(3, 4, 2, 2);
          break;
        case 'answer':
          r(1, 0, 5, 1); r(1, 1, 1, 5); r(1, 2, 4, 1); r(1, 4, 4, 1); r(5, 1, 1, 5);
          break;
        case 'refuse':
          r(1, 2, 5, 2); r(1, 1, 1, 1); r(5, 1, 1, 1); r(1, 4, 1, 1); r(5, 4, 1, 1);
          break;
        case 'yield':
          r(1, 1, 5, 5); r(2, 2, 3, 3); r(3, 3, 1, 1);
          break;
        default:
          r(3, 3, 1, 1);
      }
    },

    card(x, y, w, h) {
      PG.render.panel(x, y, w, h, '#171a26', C.earth);
      PG.render.outline(x + 2, y + 2, w - 4, h - 4, 'rgba(148,112,63,0.35)');
    }
  };

  PG.ui = ui;
})(window.PG);
