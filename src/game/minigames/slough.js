(function (PG) {
  'use strict';

  // The mire. Deliberate steps are cheap; hurry and you sink.
  // Sinking is never fatal: Help comes once, and the stones are given, not earned.

  const FILL = 0.30;      // sink per second while wading (about 3.3s of pushing)
  const DRAIN = 0.10;     // settles per second while standing still
  const STRUGGLE = 5.5;   // seconds held before Help arrives
  const SELF = 2.6;       // a later fall, once the stones are known, is shorter

  const slough = {
    active: false,
    sink: 0,
    bog: false,
    stuckT: 0,
    stuck: false,
    helped: false,
    awaiting: false,
    stones: false,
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
      // Help comes once, and a save carries that: a later visit has the steps
      // from the start, so a fall off them is the self-rescue, not the rescue
      // scene a second time.
      this.helped = !!(PG.flags && PG.flags.has('pulledOut'));
      this.awaiting = false;
      this.stones = false;
      this.lastTile = null;
      this.stepT = 0;
      this.splashT = 0;
      this.sfxT = 0;
      // Coming back to the slough after Help must not find the way unmarked: the
      // steps were always there, so a second visit sees them from the start.
      if (PG.flags && PG.flags.has('pulledOut')) this.raiseStones();
    },

    stop() { this.active = false; },

    // The steps Help spoke of: broad flat stones down the middle of the road. They
    // are stamped into the live map, so the ground underfoot and the pathfinder
    // agree. Off the line the mire still takes the feet, which is what makes
    // following it a choice rather than a cutscene.
    raiseStones() {
      const w = PG.world;
      const z = w && w.zone;
      if (!w || !z || !z.causeway || this.stones) return false;
      this.stones = true;
      z.causeway.forEach((seg) => {
        for (let i = 0; i < seg.w; i++) w.stamp('5', seg.x + i, seg.y);
      });
      return true;
    },

    // kind: 0 ground, 1 mire
    onTile(tx, ty, kind) {
      if (!this.active) return;
      const key = tx + ',' + ty;
      if (key === this.lastTile) return;
      this.lastTile = key;
      this.bog = kind === 1;
      if (!this.bog) return;
      this.splashT = 0.25;
      PG.audio.sfx('step_mud');
    },

    update(dt, player) {
      if (!this.active) return;
      this.splashT = Math.max(0, this.splashT - dt);

      if (this.stuck) {
        // Help is already on his way: the hold is over and the walk-in owns the
        // beat, so the hold must not ask for him again every frame.
        if (this.awaiting) return;
        // Keep him moving in place: a silent lock reads as a frozen game, and
        // the beat only works if the wait feels like effort rather than a hang.
        this.stuckT += dt;
        if (this.stuckT - this.sfxT > 0.65) {
          this.sfxT = this.stuckT;
          PG.audio.sfx('step_mud');
        }
        // Help comes once. After that the stones are there to be kept to, and a
        // man who steps off them hauls himself out: the mire costs time, never
        // the run, however often he goes in.
        if (this.stuckT > (this.helped ? SELF : STRUGGLE)) {
          if (!this.helped && PG.world) {
            this.stuckT = 0;
            // If the walk-in cannot be staged, let the hold try again later rather
            // than freezing a man the mire has already taken.
            this.awaiting = !!PG.world.helpArrives();
          } else {
            this.selfRescue();
          }
        }
        return;
      }

      if (!this.bog) {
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

    // "Give me thy hand." The steps are raised under the hand that lifts him, and
    // he is set on the nearest one; with the meter alive again, leaving him at
    // the spot where he went under would re-take him the moment control returned.
    reached() {
      this.helped = true;
      this.awaiting = false;
      this.stuck = false;
      this.stuckT = 0;
      this.sink = 0;
      this.bog = false;
      this.lastTile = null;
      this.raiseStones();
      const w = PG.world;
      return !!(w && w.player && this.setDown(w.player, w));
    },

    // Feet on the stone nearest his own column. A scene replayed outside its zone
    // has no causeway to stand on, and he simply stays where he is.
    setDown(p, w) {
      const seg = w && w.zone && w.zone.causeway && w.zone.causeway[0];
      if (!seg) return false;
      const T = PG.TILE;
      const tx = Math.max(seg.x, Math.min(seg.x + seg.w - 1, Math.floor(p.x / T)));
      p.x = tx * T + T / 2;
      p.y = seg.y * T + T - 4;
      p.path = [];
      return true;
    },

    // A later fall: no second rescue scene. He hauls himself out onto the nearest
    // stone in his own time, with a short line over his head.
    selfRescue() {
      const w = PG.world;
      const p = w && w.player;
      this.stuck = false;
      this.stuckT = 0;
      this.sink = 0;
      this.bog = false;
      this.lastTile = null;
      if (!w || !p) return false;
      this.raiseStones();
      const placed = this.setDown(p, w);
      w.haltPlayer();
      PG.audio.sfx('lift');
      w.bark = { a: p, text: 'Out on the stones, on his hands and knees.', t: 2.6 };
      return placed;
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
