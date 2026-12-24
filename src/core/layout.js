(function (PG) {
  'use strict';

  const canvas = document.getElementById('screen');
  const rotate = document.getElementById('rotate');

  PG.layout = {
    scale: 1,
    portrait: false,
    dismissed: false,

    init() {
      this.fit();
      window.addEventListener('resize', () => this.fit());
      window.addEventListener('orientationchange', () => setTimeout(() => this.fit(), 120));
      if (window.visualViewport) window.visualViewport.addEventListener('resize', () => this.fit());
      // A phone with rotation lock on would otherwise never reach the game.
      if (rotate && rotate.addEventListener) {
        rotate.addEventListener('pointerdown', (e) => {
          if (e.cancelable) e.preventDefault();
          this.dismissed = true;
          this.fit();
        }, { passive: false });
      }
    },

    fit() {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const portrait = vh > vw;
      this.portrait = portrait;

      let s = Math.min(vw / PG.W, vh / PG.H);
      const integer = Math.floor(s);
      if (integer >= 1 && integer / s >= 0.82) s = integer;

      canvas.style.width = Math.round(PG.W * s) + 'px';
      canvas.style.height = Math.round(PG.H * s) + 'px';
      this.scale = s;

      if (rotate) rotate.hidden = !portrait || this.dismissed;
      // fullscreen-ish on Android when rotated back
      if (!portrait && document.documentElement.requestFullscreen && PG.debug === false) {
        // no-op: fullscreen needs a gesture; the first tap handles it
      }
    },

    toGame(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      // Clamp: a pointer released while the canvas is being resized (rotation,
      // URL bar collapse) can land outside the new rect and would otherwise
      // become an absurd world coordinate.
      return {
        x: PG.util.clamp((clientX - r.left) * (PG.W / r.width), 0, PG.W),
        y: PG.util.clamp((clientY - r.top) * (PG.H / r.height), 0, PG.H)
      };
    },

    async lockLandscape() {
      try {
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape');
        }
      } catch (e) {
        /* unsupported: the rotate card covers it */
      }
    }
  };
})(window.PG);
