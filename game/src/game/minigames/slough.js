(function (PG) {
  'use strict';

  // The mire. Deliberate steps are cheap; hurry and you sink.
  // Sinking is never fatal: Help arrives, and the stones are given, not earned.

  const FILL = 0.30;      // sink per second while wading (about 3.3s of pushing)
  const DRAIN = 0.10;     // settles per second while standing still
  const STRUGGLE = 5.5;   // seconds held before Help arrives

  const slough = {
    active: false,
    sink: 0,
    bog: false,
    stuckT: 0,
    stuck: false,
    helped: false,
    lastTile: null,
    stepT: 0,
    splashT: 0,
    sfxT: 0,

    start() {
      this.active = true;
      this.sink = 0;
      this.bog = false;
      this.stuckT = 0;
      this.stuck = false;
      this.helped = false;
      this.lastTile = null;
      this.stepT = 0;
      this.splashT = 0;
      this.sfxT = 0;
    },

    stop() { this.active = false; },

    // kind: 0 ground, 1 mire
    onTile(tx, ty, kind) {
      if (!this.active) return;
      const key = tx + ',' + ty;
      if (key === this.lastTile) return;
      this.lastTile = key;
      this.bog = kind === 1;
      if (!this.bog || this.helped) return;
      this.splashT = 0.25;
      PG.audio.sfx('step_mud');
    },

    update(dt, player) {
      if (!this.active) return;
      this.splashT = Math.max(0, this.splashT - dt);

      if (this.stuck) {
        // Keep him moving in place: a silent lock reads as a frozen game, and
        // the beat only works if the wait feels like effort rather than a hang.
        this.stuckT += dt;
        if (this.stuckT - this.sfxT > 0.65) {
          this.sfxT = this.stuckT;
          PG.audio.sfx('step_mud');
        }
        if (this.stuckT > STRUGGLE && !this.helped && PG.world) PG.world.helpArrives();
        return;
      }

      if (!this.bog || this.helped) {
        // Off the mire the feet come clear. Without this the bar kept the half-sunk
        // reading of the last pool, so the next step into a puddle started with
        // sinking the dreamer had already walked off.
        if (this.sink > 0) this.sink = Math.max(0, this.sink - DRAIN * dt);
        return;
      }
      // The mire takes time, not a step count, so it reads as wading.
      if (player && player.moving) {
        this.sink = PG.util.clamp(this.sink + FILL * dt, 0, 1);
        if (this.sink >= 1) {
          this.stuck = true;
          this.stuckT = 0;
          this.sfxT = 0;
          if (PG.world) PG.world.haltPlayer();
        }
      } else if (this.sink > 0) {
        this.sink = Math.max(0, this.sink - DRAIN * dt);
      }
    },

    release() {
      this.helped = true;
      this.stuck = false;
      this.sink = 0;
    },

    draw(ctx) {
      if (!this.active) return;
      const w = 96;
      const x = 12;
      const y = PG.H - 26;

      const p = PG.world && PG.world.player;
      if (p && this.bog && (this.splashT > 0 || this.stuck)) {
        const t = PG.loop.time * 3;
        for (let i = 0; i < 3; i++) {
          const a = t + i * 2.1;
          const px = Math.round(p.x - PG.camera.x + Math.cos(a) * (5 + this.sink * 7));
          const py = Math.round(p.y - PG.camera.y - 2 + Math.sin(a) * 2);
          PG.render.rect(px, py, 2, 1, this.stuck ? 'rgba(163,38,43,0.85)' : 'rgba(90,74,50,0.85)');
        }
      }

      PG.render.rect(x - 2, y - 2, w + 4, 12, 'rgba(13,11,15,0.72)');
      PG.render.rect(x, y, w, 8, PG.render.C.soilDark);
      const fill = Math.round((w - 2) * Math.min(1, this.sink));
      const color = this.stuck || this.sink > 0.7 ? PG.render.C.bloodLit
        : this.sink > 0.4 ? PG.render.C.clay : PG.render.C.leafLit;
      PG.render.rect(x + 1, y + 1, fill, 6, color);
      PG.text.draw(ctx, this.stuck ? 'STRUGGLING' : 'FOOTING', x + 2, y - 11, PG.render.C.bone, 1);
    }
  };

  PG.slough = slough;
})(window.PG);
