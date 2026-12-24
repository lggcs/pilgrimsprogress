(function (PG) {
  'use strict';

  // Ordered dithering for backgrounds that need to look like a gradient without
  // owning one. A 480x270 canvas has colour steps wide enough to read as bands,
  // and canvas gradients smooth them away into something no longer made of
  // pixels. A 4x4 Bayer threshold keeps every pixel one palette colour and lets
  // the eye do the blending.
  //
  // Everything is written into a Uint8ClampedArray and blitted as one image: a
  // full-screen gradient drawn as 130,000 fillRects is not something a phone does
  // at sixty frames a second. Build it once, keep the canvas, draw it each frame.

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const rgbCache = Object.create(null);

  function rgb(hex) {
    let c = rgbCache[hex];
    if (c) return c;
    const h = hex.charAt(0) === '#' ? hex.slice(1) : hex;
    c = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16),
      h.length >= 8 ? parseInt(h.slice(6, 8), 16) : 255];
    if (c[0] !== c[0]) c = [255, 0, 255, 255];
    rgbCache[hex] = c;
    return c;
  }

  const dither = {
    B4,

    // 0..1 threshold for a pixel, the ordered matrix offset by half a cell so a
    // 50% wash does not line up with the tile edges.
    at(x, y) {
      return (B4[((y & 3) << 2) + (x & 3)] + 0.5) / 16;
    },

    buf(w, h) {
      return { w: w, h: h, data: new Uint8ClampedArray(w * h * 4) };
    },

    clear(buf) {
      buf.data.fill(0);
    },

    put(buf, x, y, c) {
      if (x < 0 || y < 0 || x >= buf.w || y >= buf.h) return;
      const i = (y * buf.w + x) * 4;
      buf.data[i] = c[0];
      buf.data[i + 1] = c[1];
      buf.data[i + 2] = c[2];
      buf.data[i + 3] = c[3];
    },

    // Source-over for one pixel, so a glow can sit on a sky without erasing it.
    over(buf, x, y, c, alpha) {
      if (x < 0 || y < 0 || x >= buf.w || y >= buf.h) return;
      const i = (y * buf.w + x) * 4;
      const a = alpha === undefined ? c[3] / 255 : alpha;
      const d = buf.data;
      const da = d[i + 3] / 255;
      const oa = a + da * (1 - a);
      if (oa <= 0) return;
      d[i] = Math.round((c[0] * a + d[i] * da * (1 - a)) / oa);
      d[i + 1] = Math.round((c[1] * a + d[i + 1] * da * (1 - a)) / oa);
      d[i + 2] = Math.round((c[2] * a + d[i + 2] * da * (1 - a)) / oa);
      d[i + 3] = Math.round(oa * 255);
    },

    fill(buf, hex) {
      const c = rgb(hex);
      for (let i = 0; i < buf.data.length; i += 4) {
        buf.data[i] = c[0];
        buf.data[i + 1] = c[1];
        buf.data[i + 2] = c[2];
        buf.data[i + 3] = c[3];
      }
    },

    rect(buf, x, y, w, h, hex) {
      const c = rgb(hex);
      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x; xx < x + w; xx++) this.put(buf, xx, yy, c);
      }
    },

    // A vertical ramp through a list of colours, dithered between each pair.
    // `stops` is an array of hex strings, top to bottom; `opts.jag` adds a per-row
    // wobble so a field of two colours does not read as a ruled edge.
    ramp(buf, x, y, w, h, stops, opts) {
      opts = opts || {};
      const cs = stops.map(rgb);
      const n = cs.length - 1;
      const rows = opts.rowFn || null;
      for (let yy = 0; yy < h; yy++) {
        const t = rows ? rows(yy / Math.max(1, h - 1)) : yy / Math.max(1, h - 1);
        const f = Math.max(0, Math.min(n - 0.0001, t * n));
        const i = Math.floor(f);
        const k = f - i;
        const a = cs[i];
        const b = cs[Math.min(n, i + 1)];
        for (let xx = 0; xx < w; xx++) {
          const thr = this.at(x + xx, y + yy);
          this.put(buf, x + xx, y + yy, k > thr ? b : a);
        }
      }
    },

    // A dithered ellipse of light: coverage falls off from the centre, and the
    // matrix decides which pixels get it. This is the pixel-art sun.
    glow(buf, cx, cy, rx, ry, hex, strength, opts) {
      opts = opts || {};
      const c = rgb(hex);
      const falloff = opts.falloff || 1.6;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > 1) continue;
          const cov = strength * Math.pow(1 - d, falloff);
          if (this.at(x, y) < cov) this.put(buf, x, y, c);
        }
      }
    },

    // Deterministic grain: the same seed and coordinate always give the same
    // pixel, so a saved scene does not shimmer between frames.
    hash(x, y, seed) {
      let h = (x * 374761393 + y * 668265263 + (seed || 0) * 2147483647) | 0;
      h = (h ^ (h >> 13)) * 1274126177;
      h = h ^ (h >> 16);
      return ((h >>> 0) % 1000) / 1000;
    },

    speckle(buf, x, y, w, h, hex, density, seed) {
      const c = rgb(hex);
      for (let yy = 0; yy < h; yy++) {
        for (let xx = 0; xx < w; xx++) {
          if (this.hash(x + xx, y + yy, seed) < density) this.put(buf, x + xx, y + yy, c);
        }
      }
    },

    // Clip a run of pixels to a polygon by scanline: the road and the hills are
    // silhouettes, and drawing them as spans keeps their edges one pixel honest.
    span(buf, x0, x1, y, hex) {
      const c = rgb(hex);
      const a = Math.round(Math.min(x0, x1));
      const b = Math.round(Math.max(x0, x1));
      for (let x = a; x <= b; x++) this.put(buf, x, y, c);
    },

    canvas(buf) {
      if (typeof document === 'undefined') return null;
      const cv = document.createElement('canvas');
      cv.width = buf.w;
      cv.height = buf.h;
      const cx = cv.getContext('2d');
      if (!cx) return null;
      // A headless canvas answers every method with a no-op, so the only proof a
      // real backing store exists is an ImageData that comes back with pixels.
      const img = cx.createImageData ? cx.createImageData(buf.w, buf.h) : null;
      if (!img || !img.data || !img.data.set) return null;
      img.data.set(buf.data);
      if (!cx.putImageData) return null;
      cx.putImageData(img, 0, 0);
      return cv;
    }
  };

  PG.dither = dither;
})(window.PG);
