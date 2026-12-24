(function (PG) {
  'use strict';

  const canvas = document.getElementById('screen');

  const input = {
    tap: null,
    second: null,
    down: false,
    downAt: 0,
    downPos: { x: 0, y: 0 },
    pos: { x: 0, y: 0 },
    hold: 0,
    keys: Object.create(null),
    pressed: Object.create(null),
    _lastTapAt: 0,
    _lastTapPos: { x: 0, y: 0 },

    init() {
      const down = (e) => {
        if (e.cancelable) e.preventDefault();
        const p = PG.layout.toGame(e.clientX, e.clientY);
        this.down = true;
        this.downAt = performance.now();
        this.downPos = p;
        this.pos = p;
        this.hold = 0;
        if (PG.audio) PG.audio.unlock();
        if (PG.layout && screen.orientation && screen.orientation.lock) PG.layout.lockLandscape();
      };

      const move = (e) => {
        if (!this.down) return;
        this.pos = PG.layout.toGame(e.clientX, e.clientY);
      };

      const up = (e) => {
        if (!this.down) return;
        if (e.cancelable) e.preventDefault();
        const p = PG.layout.toGame(e.clientX, e.clientY);
        const dt = performance.now() - this.downAt;
        const moved = Math.hypot(p.x - this.downPos.x, p.y - this.downPos.y);
        this.down = false;

        if (dt < 450 && moved < 14) {
          const now = performance.now();
          const near = now - this._lastTapAt < 220 &&
            Math.hypot(p.x - this._lastTapPos.x, p.y - this._lastTapPos.y) < 14;
          if (near) {
            this.second = { x: p.x, y: p.y };
          } else {
            this.tap = { x: p.x, y: p.y };
          }
          this._lastTapAt = now;
          this._lastTapPos = p;
        }
      };

      canvas.addEventListener('pointerdown', down, { passive: false });
      canvas.addEventListener('pointermove', move, { passive: false });
      canvas.addEventListener('pointerup', up, { passive: false });
      canvas.addEventListener('pointercancel', () => { this.down = false; });
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      const block = ['touchstart', 'touchend', 'touchmove'];
      block.forEach((n) => canvas.addEventListener(n, (e) => e.preventDefault(), { passive: false }));

      window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
        if (!this.keys[e.key]) this.pressed[e.key] = true;
        this.keys[e.key] = true;
        if (PG.audio) PG.audio.unlock();
      });
      window.addEventListener('keyup', (e) => { this.keys[e.key] = false; });
      window.addEventListener('blur', () => { this.keys = Object.create(null); this.down = false; });
    },

    held(name) {
      const k = this.keys;
      switch (name) {
        case 'left': return !!(k.ArrowLeft || k.a || k.A);
        case 'right': return !!(k.ArrowRight || k.d || k.D);
        case 'up': return !!(k.ArrowUp || k.w || k.W);
        case 'down': return !!(k.ArrowDown || k.s || k.S);
        case 'action': return !!(k[' '] || k.Enter || k.e || k.E);
        default: return false;
      }
    },

    key(name) { return !!this.pressed[name]; },

    endFrame() {
      this.tap = null;
      this.second = null;
      this.pressed = Object.create(null);
    }
  };

  PG.input = input;
})(window.PG);
