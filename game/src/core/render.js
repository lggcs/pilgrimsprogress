(function (PG) {
  'use strict';

  const canvas = document.getElementById('screen');
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;

  const C = {
    ink: '#0d0b0f',
    night: '#171a26',
    shadow: '#2a2f42',
    stone: '#454b5c',
    stoneMid: '#6b7285',
    stoneLit: '#9aa3b3',
    white: '#e8e6df',
    bone: '#c4b9a3',
    soilDark: '#241a12',
    soil: '#45301d',
    earth: '#6b4a2c',
    clay: '#94703f',
    sand: '#c9a56a',
    goldDark: '#6e4f14',
    gold: '#b8862a',
    goldLit: '#f0cf6a',
    mossDark: '#1b2a17',
    moss: '#2f4a24',
    leaf: '#4a6f2e',
    leafLit: '#7d9c3f',
    paleLeaf: '#b7c46a',
    skinDark: '#3a2318',
    skin: '#7d4f31',
    skinLit: '#c08a5e',
    skyDark: '#101c2e',
    sky: '#24405f',
    skyLit: '#5d86a8',
    mist: '#a9c3cf',
    blood: '#5e1418',
    bloodLit: '#a3262b',
    parchment: '#efe3c8',
    pure: '#ffffff'
  };

  const render = {
    ctx, canvas, C,

    clear(color) {
      ctx.fillStyle = color || C.ink;
      ctx.fillRect(0, 0, PG.W, PG.H);
    },

    rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    },

    outline(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), y, w, 1);
      ctx.fillRect(Math.round(x), y + h - 1, w, 1);
      ctx.fillRect(x, Math.round(y), 1, h);
      ctx.fillRect(x + w - 1, Math.round(y), 1, h);
    },

    // A parchment panel: fill, 1px ink border, 1px inner light, corner nicks.
    panel(x, y, w, h, fill, border) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      ctx.fillStyle = fill || C.night;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = border || C.earth;
      ctx.fillRect(x, y, w, 1);
      ctx.fillRect(x, y + h - 1, w, 1);
      ctx.fillRect(x, y, 1, h);
      ctx.fillRect(x + w - 1, y, 1, h);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(x + 1, y + 1, w - 2, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
    },

    sprite(img, sx, sy, sw, sh, dx, dy, flip) {
      if (!img) return;
      dx = Math.round(dx); dy = Math.round(dy);
      if (flip) {
        ctx.save();
        ctx.translate(dx + sw, dy);
        ctx.scale(-1, 1);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
        ctx.restore();
      } else {
        ctx.drawImage(img, sx, sy, sw, sh, dx, dy, sw, sh);
      }
    },

    // tint a rectangular region for mood; multiply keeps pixel colors sane
    tint(x, y, w, h, color, alpha) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    },

    vignette(strength) {
      const g = ctx.createRadialGradient(PG.W / 2, PG.H / 2, 90, PG.W / 2, PG.H / 2, 290);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,' + strength + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, PG.W, PG.H);
    }
  };

  PG.render = render;
})(window.PG);
