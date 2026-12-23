(function (PG) {
  'use strict';

  PG.util = {
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    lerp(a, b, t) { return a + (b - a) * t; },
    sign(v) { return v < 0 ? -1 : v > 0 ? 1 : 0; },
    dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); },

    aabb(ax, ay, aw, ah, bx, by, bw, bh) {
      return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    },

    // mulberry32: deterministic, seeded, tiny
    rng(seed) {
      let a = seed >>> 0;
      return function () {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },

    hexToRgb(hex) {
      const n = parseInt(hex.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },

    shade(rgb, k) {
      const f = (v) => PG.util.clamp(Math.round(v * k), 0, 255);
      return `rgb(${f(rgb[0])},${f(rgb[1])},${f(rgb[2])})`;
    },

    // stable id for a tile coordinate, used for deterministic scatter
    hash2(x, y, s) {
      let h = (x * 374761393 + y * 668265263 + (s || 0) * 362437) | 0;
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
  };
})(window.PG);
