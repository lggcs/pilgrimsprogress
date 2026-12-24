(function (PG) {
  'use strict';

  const T = PG.TILE;

  // Frames a second a running channel steps. A faster tick reads as a stutter
  // and a slower one as a still pond, so it is roughly the pace of a walk.
  const WATER_FPS = 7;

  // Water is a trough, not a slab: shallow where it meets the bank and deepest
  // mid-stream, so a man walking in goes down step by step and finds the bottom
  // again before the far side. Bunyan gives no sounding, so the shape is the one
  // a channel has -- and four steps is as far as a wade goes before the body is
  // in up to the shoulders.
  const WATER_KIND = 2;
  const MAX_DEPTH = 4;

  const tilemap = {
    map: null,

    build(zone, image) {
      const rows = zone.rows;
      const h = rows.length;
      const w = rows[0].length;
      const grid = new Uint16Array(w * h);
      const solid = new Uint8Array(w * h);
      const kind = new Uint8Array(w * h);
      const legend = zone.legend;
      const variants = Object.create(null);
      // A legend entry may carry `frames`: the cells to follow its first. The
      // map keeps one list per entry and a cell-indexed pointer into it, so the
      // draw loop stays a lookup rather than a search.
      const frames = [];
      const frameIx = Object.create(null);
      const anim = new Uint16Array(w * h);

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
          if (def.kind) kind[i] = def.kind;
          if (def.frames) {
            let k = frameIx[ch];
            if (k === undefined) {
              k = frames.length;
              frames.push([cell].concat(def.frames)
                .map((c) => c[1] * 8 + c[0] + 1));
              frameIx[ch] = k;
            }
            anim[i] = k + 1;
          }
        }
      }

      // How deep the water runs. A channel is measured once, at build time, by
      // flooding in from every dry cell: a water cell is as deep as it is far
      // from the nearest bank, so the level's one river is shallow underfoot at
      // the edge of the water and deepest in the middle without either zone
      // naming a depth. Nothing else in the game can be waded, so a map with no
      // kind-2 tile pays one pass over its cells and stores zeroes.
      const depth = new Uint8Array(w * h);
      const queue = [];
      for (let i = 0; i < kind.length; i++) {
        if (kind[i] === WATER_KIND) depth[i] = MAX_DEPTH + 1;
        else queue.push(i);
      }
      for (let head = 0; head < queue.length; head++) {
        const i = queue[head];
        const d = depth[i] + 1;
        if (d > MAX_DEPTH) continue;
        const x = i % w;
        const y = (i - x) / w;
        const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1,
          y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
        for (let k = 0; k < 4; k++) {
          const j = nb[k];
          if (j < 0 || kind[j] !== WATER_KIND || depth[j] <= d) continue;
          depth[j] = d;
          queue.push(j);
        }
      }
      for (let i = 0; i < depth.length; i++) {
        if (depth[i] > MAX_DEPTH) depth[i] = MAX_DEPTH;
      }

      // The rows travel with the map, because a door is a tile: opening one
      // rewrites two or three characters of a row and rebuilds those cells, and
      // a level whose doors are only in its source text can never be unlocked.
      this.map = { w, h, grid, solid, kind, depth, image, legend, zone,
        rows: rows.slice(), frames, anim };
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

    // How deep the water is at a cell, in steps: 0 is dry ground, 1 is over the
    // ankle and 4 is up to the shoulders. The wade reads this at the walker's
    // feet, so the same tile is shallower under a man standing at the edge of the
    // channel than under one in the middle of it.
    depthAt(tx, ty) {
      const m = this.map;
      if (!m || !m.depth || tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return 0;
      return m.depth[ty * m.w + tx];
    },

    depthPx(px, py) {
      return this.depthAt(Math.floor(px / T), Math.floor((py - 2) / T));
    },

    // Which atlas cell a running cell shows at time `t`. The frame is stepped by
    // the row the cell stands on, so the crests travel down the channel instead
    // of blinking where they stand: what a row shows now is what the row above
    // it showed a tick ago.
    frameAt(tx, ty, t) {
      const m = this.map;
      if (!m) return 0;
      const i = ty * m.w + tx;
      const a = m.anim[i];
      if (!a) return m.grid[i];
      const f = m.frames[a - 1];
      const tick = Math.floor((t || 0) * WATER_FPS) + ty;
      return f[tick % f.length];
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
      const clock = (PG.loop && PG.loop.time) || 0;
      const x0 = Math.max(0, Math.floor(cam.x / T));
      const y0 = Math.max(0, Math.floor(cam.y / T));
      const x1 = Math.min(m.w, Math.ceil((cam.x + vw) / T) + 1);
      const y1 = Math.min(m.h, Math.ceil((cam.y + vh) / T) + 1);
      for (let ty = y0; ty < y1; ty++) {
        for (let tx = x0; tx < x1; tx++) {
          const id = m.anim[ty * m.w + tx]
            ? this.frameAt(tx, ty, clock)
            : m.grid[ty * m.w + tx];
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
