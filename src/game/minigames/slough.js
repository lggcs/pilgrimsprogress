(function (PG) {
  'use strict';

  // The mire. Deliberate steps are cheap; hurry and you sink.
  // Sinking is never fatal: Help arrives, and the stones are given, not earned.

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
      this.helped = false;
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

    // The steps Help spoke of: broad flat stones down the middle of the road,
    // jogged where the old masons had to skirt a pool. They are stamped into the
    // live map, so the ground underfoot and the pathfinder agree. Off the line
    // the mire still takes the feet, which is what makes following it matter.
    raiseStones() {
      const w = PG.world;
      const z = w && w.zone;
      if (!w || !z || !z.causeway || this.stones) return false;
      this.stones = true;
      z.causeway.forEach((seg) => {
        for (let i = 0; i < seg.w; i++) w.stamp('5', seg.x + i, seg.y);
      });
      PG.audio.sfx('lift');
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
          if (!this.helped && PG.world) PG.world.helpArrives();
          else this.selfRescue();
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

    // Pulled out onto the nearest stone or dry bank, in whichever direction it
    // lies. Nearest, not east: a man who stumbled off the west side of the
    // causeway should be set back on the west side of it, not carried across.
    selfRescue() {
      const w = PG.world;
      const p = w && w.player;
      this.stuck = false;
      this.sink = 0;
      this.stuckT = 0;
      this.bog = false;
      this.lastTile = null;
      if (!w || !p || !w.map) return false;
      const T = PG.TILE;
      const cx = Math.floor(p.x / T);
      const cy = Math.floor((p.y - 2) / T);
      let spot = null;
      for (let r = 0; r <= 10 && !spot; r++) {
        let best = null;
        let bestD = Infinity;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            const tx = cx + dx;
            const ty = cy + dy;
            if (tx < 1 || ty < 1 || tx >= w.map.w - 1 || ty >= w.map.h - 1) continue;
            if (w.map.solid[ty * w.map.w + tx]) continue;
            if (w.tileKind(tx, ty) !== 0) continue;
            const d = dx * dx + dy * dy;
            if (d < bestD) { bestD = d; best = { x: tx, y: ty }; }
          }
        }
        spot = best;
      }
      if (spot) {
        p.x = spot.x * T + T / 2;
        p.y = spot.y * T + T - 4;
      }
      w.haltPlayer();
      PG.audio.sfx('lift');
      if (spot) w.bark = { a: p, text: 'Out on the stones, on his hands and knees.', t: 2.6 };
      return true;
    },

    release() {
      const first = !this.helped;
      this.helped = true;
      this.stuck = false;
      this.sink = 0;
      // Help's own hand draws him onto sound ground; the steps show the way on.
      if (first) this.raiseStones();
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
