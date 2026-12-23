(function (PG) {
  'use strict';

  // A* over the 16px grid. 8-way with a corner test, so nobody walks through
  // the corner of a wall. `solid` is the per-tile blocked flags (1 = blocked),
  // NOT the tile-id grid: every painted tile has a non-zero id.
  const nav = {
    find(solid, w, h, sx, sy, tx, ty) {
      if (sx === tx && sy === ty) return [];
      if (!this.walk(solid, w, h, tx, ty)) {
        const near = this.nearest(solid, w, h, tx, ty);
        if (!near) return [];
        tx = near.x;
        ty = near.y;
      }
      const key = (x, y) => y * w + x;
      const open = [{ x: sx, y: sy, g: 0, f: 0 }];
      const came = new Map();
      const gScore = new Map([[key(sx, sy), 0]]);
      const closed = new Set();
      let guard = 0;

      while (open.length && guard++ < 20000) {
        let bi = 0;
        for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
        const cur = open.splice(bi, 1)[0];
        const ck = key(cur.x, cur.y);
        if (cur.x === tx && cur.y === ty) return this.rebuild(came, cur, w);
        if (closed.has(ck)) continue;
        closed.add(ck);

        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = cur.x + dx, ny = cur.y + dy;
            if (!this.walk(solid, w, h, nx, ny)) continue;
            if (dx && dy && (!this.walk(solid, w, h, cur.x + dx, cur.y) || !this.walk(solid, w, h, cur.x, cur.y + dy))) continue;
            const nk = key(nx, ny);
            if (closed.has(nk)) continue;
            const step = dx && dy ? 1.4142 : 1;
            const g = gScore.get(ck) + step;
            if (g < (gScore.get(nk) === undefined ? Infinity : gScore.get(nk))) {
              gScore.set(nk, g);
              came.set(nk, ck);
              const hCost = Math.hypot(tx - nx, ty - ny);
              open.push({ x: nx, y: ny, g, f: g + hCost });
            }
          }
        }
      }
      return [];
    },

    walk(solid, w, h, x, y) {
      if (x < 0 || y < 0 || x >= w || y >= h) return false;
      return !solid[y * w + x];
    },

    nearest(solid, w, h, tx, ty) {
      for (let r = 1; r <= 6; r++) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            if (this.walk(solid, w, h, tx + dx, ty + dy)) return { x: tx + dx, y: ty + dy };
          }
        }
      }
      return null;
    },

    rebuild(came, cur, w) {
      const out = [{ x: cur.x * PG.TILE + 8, y: cur.y * PG.TILE + 12 }];
      let k = cur.y * w + cur.x;
      while (came.has(k)) {
        const prev = came.get(k);
        const px = prev % w;
        const py = Math.floor(prev / w);
        out.push({ x: px * PG.TILE + 8, y: py * PG.TILE + 12 });
        k = prev;
      }
      out.reverse();
      // drop the start tile: the player is already standing on it
      if (out.length > 1) out.shift();
      return out;
    }
  };

  PG.nav = nav;
})(window.PG);
