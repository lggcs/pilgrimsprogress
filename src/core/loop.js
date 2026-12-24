(function (PG) {
  'use strict';

  const STEP = 1 / 60;

  PG.loop = {
    running: false,
    time: 0,
    frame: 0,
    last: 0,
    acc: 0,
    update: null,
    draw: null,
    paused: false,

    start(update, draw) {
      this.update = update;
      this.draw = draw;
      this.running = true;
      this.last = performance.now();
      requestAnimationFrame((t) => this.tick(t));
    },

    tick(now) {
      if (!this.running) return;
      let dt = (now - this.last) / 1000;
      this.last = now;
      if (dt > 0.25) dt = 0.25;

      if (!this.paused) {
        this.acc += dt;
        let steps = 0;
        while (this.acc >= STEP && steps < 3) {
          this.update(STEP);
          this.time += STEP;
          this.acc -= STEP;
          steps++;
        }
        if (steps === 3) this.acc = 0;
      }

      this.draw();
      if (PG.input) PG.input.endFrame();
      this.frame++;
      requestAnimationFrame((t) => this.tick(t));
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      PG.loop.paused = true;
      if (PG.audio) PG.audio.duck(true);
      if (PG.save && PG.world) PG.save.autosave();
    } else {
      PG.loop.paused = false;
      PG.loop.last = performance.now();
      PG.loop.acc = 0;
      if (PG.audio) PG.audio.duck(false);
    }
  });
})(window.PG);
