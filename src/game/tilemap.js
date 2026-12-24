(function (PG) {
  'use strict';

  const T = PG.TILE;

  const tilemap = {
    map: null,

    build(zone, image) {
      const rows = zone.rows;
      const h = rows.length;
      const w = rows[0].length;
      const grid = new Uint16Array(w * h);
      const solid = new Uint8Array(w * h);
      const legend = zone.legend;
      const variants = Object.create(null);

      for (let y = 0; y < h; y++) {
        const line = rows[y];
        for (let x = 0; x < w; x++) {
          const ch = line[x] || ' ';
          const def = legend[ch];
          if (!def) continue;
          const i = y * w + x;
          let cell;
          if (def.v) {
            const k = PG.util.hash2(x, y, 7);
            cell = def.v[Math.floor(k * def.v.length)];
          } else {
            cell = def.t;
          }
          if (cell) grid[i] = cell[1] * 8 + cell[0] + 1;
          if (def.solid) solid[i] = 1;
        }
      }

      // The rows travel with the map, because a door is a tile: opening one
      // rewrites two or three characters of a row and rebuilds those cells, and
      // a level whose doors are only in its source text can never be unlocked.
      this.map = { w, h, grid, solid, image, legend, zone, rows: rows.slice() };
      return this.map;
    },

    at(tx, ty) {
      const m = this.map;
      if (!m || tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return 0;
      return m.grid[ty * m.w + tx];
    },

    solidTile(tx, ty) {
      const m = this.map;
      if (!m || tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
      return m.solid[ty * m.w + tx] === 1;
    },

    solidPx(px, py) {
      return this.solidTile(Math.floor(px / T), Math.floor(py / T));
    },

    draw(ctx, cam) {
      const m = this.map;
      if (!m || !m.image) return;
      // cam.zoom is whole-number here, so a 16-px cell lands on a 32-px square
      // and the pixels stay square: no smoothing, no half-pixel seams.
      const z = cam.zoom || 1;
      const vw = PG.W / z;
      const vh = PG.H / z;
      const size = T * z;
      const x0 = Math.max(0, Math.floor(cam.x / T));
      const y0 = Math.max(0, Math.floor(cam.y / T));
      const x1 = Math.min(m.w, Math.ceil((cam.x + vw) / T) + 1);
      const y1 = Math.min(m.h, Math.ceil((cam.y + vh) / T) + 1);
      for (let ty = y0; ty < y1; ty++) {
        for (let tx = x0; tx < x1; tx++) {
          const id = m.grid[ty * m.w + tx];
          if (!id) continue;
          const n = id - 1;
          const sx = (n % 8) * T;
          const sy = Math.floor(n / 8) * T;
          ctx.drawImage(m.image, sx, sy, T, T,
            (tx * T - cam.x) * z, (ty * T - cam.y) * z, size, size);
        }
      }
    },

    widthPx() { return this.map ? this.map.w * T : PG.W; },
    heightPx() { return this.map ? this.map.h * T : PG.H; }
  };

  PG.tilemap = tilemap;
})(window.PG);
