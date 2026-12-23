(function (PG) {
  'use strict';

  const GW = 6, GH = 8, COLS = 16, FIRST = 32, COUNT = 96;
  const cache = Object.create(null);

  function atlasFor(color) {
    let c = cache[color];
    if (c) return c;
    const img = PG.text.atlas;
    if (!img) return null;
    c = document.createElement('canvas');
    c.width = COLS * GW;
    c.height = Math.ceil(COUNT / COLS) * GH;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = color;
    x.fillRect(0, 0, c.width, c.height);
    cache[color] = c;
    return c;
  }

  const text = {
    atlas: null,
    GW, GH,

    init(img) { this.atlas = img; },

    width(s, scale) {
      scale = scale || 1;
      return s.length * GW * scale;
    },

    wrap(s, maxChars) {
      if (!s) return [];
      const words = s.split(/\s+/);
      const lines = [];
      let line = '';
      for (let i = 0; i < words.length; i++) {
        let w = words[i];
        while (w.length > maxChars) {
          if (line) { lines.push(line); line = ''; }
          lines.push(w.slice(0, maxChars));
          w = w.slice(maxChars);
        }
        if (!line) line = w;
        else if (line.length + 1 + w.length <= maxChars) line += ' ' + w;
        else { lines.push(line); line = w; }
      }
      if (line) lines.push(line);
      return lines;
    },

    // Split into pages of at most maxLines, preferring a sentence end.
    page(s, maxChars, maxLines) {
      const lines = this.wrap(s, maxChars);
      const pages = [];
      let i = 0;
      while (i < lines.length) {
        let take = Math.min(maxLines, lines.length - i);
        if (take === maxLines && lines.length - (i + take) > 0) {
          for (let k = take - 1; k >= Math.max(1, take - 2); k--) {
            if (/[.!?;:]$/.test(lines[i + k])) { take = k + 1; break; }
          }
        }
        pages.push(lines.slice(i, i + take).join(' '));
        i += take;
      }
      return pages;
    },

    draw(ctx, s, x, y, color, scale) {
      scale = scale || 1;
      const img = atlasFor(color || '#e8e6df');
      if (!img) return;
      x = Math.round(x);
      y = Math.round(y);
      const adv = GW * scale;
      for (let i = 0; i < s.length; i++) {
        let code = s.charCodeAt(i);
        if (code === 0x2019) code = 39;
        if (code === 0x2018) code = 39;
        if (code === 0x201c || code === 0x201d) code = 34;
        if (code === 0x2014 || code === 0x2013) code = 45;
        if (code === 0x2026) code = '.';
        let idx = code - FIRST;
        if (idx < 0 || idx >= COUNT) idx = 63 - FIRST;
        const sx = (idx % COLS) * GW;
        const sy = Math.floor(idx / COLS) * GH;
        ctx.drawImage(img, sx, sy, GW, GH, x + i * adv, y, GW * scale, GH * scale);
      }
    },

    drawLines(ctx, lines, x, y, color, scale, lineH) {
      scale = scale || 1;
      lineH = lineH || GH * scale + 2;
      for (let i = 0; i < lines.length; i++) {
        this.draw(ctx, lines[i], x, y + i * lineH, color, scale);
      }
    },

    centered(ctx, s, cx, y, color, scale) {
      this.draw(ctx, s, cx - this.width(s, scale) / 2, y, color, scale);
    }
  };

  PG.text = text;
})(window.PG);
