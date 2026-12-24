(function (PG) {
  'use strict';

  // Health, for the two levels where the road is actively trying to kill him: the
  // wicket gate, where Beelzebub's castle shoots at everyone who comes up to it,
  // and the valley of the shadow, where the ditch, the quag and the fiends are all
  // within reach. Most zones carry no hp and never show a pip.
  //
  // The meter is per level, not per journey. A fall costs a pip, three falls end
  // the attempt and the level starts again from its own beginning with the story
  // flags untouched: nothing that has been said is unsaid by dying.

  const HEARTS = 5;

  const health = {
    max: 0,
    hp: 0,
    inv: 0,
    flash: 0,
    dying: 0,
    lost: 0,

    begin(zone) {
      this.max = zone && zone.hp ? zone.hp : 0;
      this.hp = this.max;
      this.inv = 0;
      this.flash = 0;
      this.dying = 0;
      this.lost = 0;
      PG.arrows.clear();
    },

    get shown() { return this.max > 0; },

    // One hit is one pip, and a hit taken while still reeling from the last one
    // does not count: a volley of arrows is one wound, not five.
    hurt(n) {
      if (!this.max || this.dying > 0) return false;
      if (this.inv > 0) return false;
      this.hp = Math.max(0, this.hp - (n || 1));
      this.inv = 1.15;
      this.flash = 0.55;
      PG.audio.sfx('bad');
      if (this.hp <= 0) this.die();
      return true;
    },

    // Falling into the ditch is worse than an arrow, and it puts him back on the
    // road rather than leaving him in the hole.
    fall(n, spot) {
      if (!this.max || this.dying > 0) return false;
      this.inv = 1.6;
      this.flash = 0.7;
      this.hp = Math.max(0, this.hp - (n || 1));
      PG.audio.sfx('bad');
      const p = PG.world && PG.world.player;
      if (p && spot) {
        p.x = spot.x;
        p.y = spot.y;
        p.path = [];
      }
      if (this.hp <= 0) this.die();
      return true;
    },

    heal(n) {
      if (!this.max) return;
      this.hp = Math.min(this.max, this.hp + (n || 1));
    },

    die() {
      this.dying = 1.6;
      this.lost = 0;
      if (PG.world) PG.world.haltPlayer();
    },

    tick(dt) {
      if (this.inv > 0) this.inv = Math.max(0, this.inv - dt);
      if (this.flash > 0) this.flash = Math.max(0, this.flash - dt);
      if (this.dying > 0) {
        this.dying -= dt;
        if (this.dying <= 0) {
          this.dying = 0;
          if (PG.world) PG.world.restartZone();
        }
      }
    },

    // Five pips, four pixels of heart each, emptied from the right. They sit under
    // the act label where the eye already is, and they are drawn rather than
    // loaded so a pip can never be missing from a build.
    draw(ctx) {
      if (!this.shown) return;
      const y = 19;
      for (let i = 0; i < this.max; i++) {
        const x = 9 + i * 9;
        const full = i < this.hp;
        const col = full ? (this.hp === 1 ? '#c8452f' : '#a3262b') : 'rgba(13,11,15,0.55)';
        ctx.fillStyle = col;
        ctx.fillRect(x, y + 1, 2, 2);
        ctx.fillRect(x + 3, y + 1, 2, 2);
        ctx.fillRect(x, y + 2, 5, 2);
        ctx.fillRect(x + 1, y + 4, 3, 1);
        ctx.fillRect(x + 2, y + 5, 1, 1);
        if (full) {
          ctx.fillStyle = 'rgba(255,200,190,0.65)';
          ctx.fillRect(x + 1, y + 1, 1, 1);
        } else {
          ctx.fillStyle = 'rgba(196,185,163,0.35)';
          ctx.fillRect(x, y + 5, 5, 1);
        }
      }
      if (this.flash > 0) {
        ctx.fillStyle = 'rgba(163,38,43,' + (0.22 * this.flash).toFixed(3) + ')';
        ctx.fillRect(0, 0, PG.W, PG.H);
      }
      if (this.dying > 0) {
        const k = 1 - this.dying / 1.6;
        ctx.fillStyle = 'rgba(13,11,15,' + Math.min(0.82, k * 1.4).toFixed(3) + ')';
        ctx.fillRect(0, 0, PG.W, PG.H);
        PG.text.centered(ctx, 'THOU ART CAST DOWN', PG.W / 2, PG.H / 2 - 12, '#a3262b', 1);
        PG.text.centered(ctx, 'the road begins again', PG.W / 2, PG.H / 2 + 2, PG.render.C.bone, 1);
      }
    }
  };

  void HEARTS;

  // Arrows. A man on a wall draws a bow, and the shaft takes a moment to cross the
  // road, so the volley is something he has to walk through rather than a number
  // taken off him at the gate. Archers are ordinary actors carrying a `shoot`
  // entry, which is why the castle is in the level's cast and not in a script.
  const arrows = {
    list: [],

    clear() { this.list.length = 0; },

    // The block of the map a shaft flies over rather than into. A castle is drawn
    // behind the road, so the stone a bowman stands on is not between him and the
    // man below him; a zone names that block and nothing else in the map changes.
    over(q, w) {
      const r = w.zone && w.zone.shootOver;
      if (!r) return false;
      return q.x >= r.x && q.x < r.x + r.w && q.y >= r.y && q.y < r.y + r.h;
    },

    fire(a, p, s) {
      const spread = s.spread || 6;
      const tx = p.x + (Math.random() - 0.5) * spread * 2;
      const ty = p.y - 13 + (Math.random() - 0.5) * spread;
      this.fireAt(a, tx, ty, s);
    },

    fireAt(a, tx, ty, s) {
      const speed = s.speed || 150;
      const dx = tx - a.x;
      const dy = ty - a.y;
      const d = Math.hypot(dx, dy) || 1;
      this.list.push({
        x: a.x, y: a.y,
        vx: (dx / d) * speed,
        vy: (dy / d) * speed,
        t: 0,
        life: s.life || 2.4,
        dmg: s.dmg || 1,
        stuck: 0
      });
      PG.audio.sfx('knock');
    },

    // A drawn bow is aimed at a place, not at a man. `aim` was taken when the bow
    // came up; by the time the string is loosed he may have walked out of it, and
    // that is the whole of the dodge. A pair of shafts straddles the aim, so
    // standing still in the middle of it takes both.
    loose(a, s) {
      const aim = a.aim || { x: a.x, y: a.y + 60 };
      const n = s.shots || 1;
      const gap = s.pair || 12;
      const spread = s.spread || 0;
      for (let i = 0; i < n; i++) {
        const off = n > 1 ? (i - (n - 1) / 2) * gap : 0;
        const tx = aim.x + (Math.random() - 0.5) * spread;
        const ty = aim.y - 13 + off + (Math.random() - 0.5) * spread;
        this.fireAt(a, tx, ty, s);
      }
      a.aim = null;
    },

    tick(dt) {
      const w = PG.world;
      if (!w || !w.player || !w.zone) return;
      const p = w.player;
      // Some danger has an end written into the story rather than into the map: the
      // castle shoots at those coming up to the gate, and once he has knocked the
      // gate has him and the arrows cannot reach him again, in the air or out of it.
      const safe = !!(w.zone.safeWhen && PG.flags.has(w.zone.safeWhen));
      if (!w.talking && PG.health.dying <= 0 && !safe) {
        (w.actors || []).forEach((a) => {
          const s = a.shoot;
          if (!s || a.hidden) return;
          // A zone may say where its fire stops, because an archer's reach is a
          // circle and the thing he is shooting at is a line: the men of the castle
          // shoot at those coming up to the gate, and once a man is in the arch the
          // bows come down however close his back still is.
          const line = w.zone.fireline;
          if (line !== undefined && p.x >= line) {
            a.drawT = 0;
            a.aim = null;
            return;
          }
          const d = Math.hypot(a.x - p.x, a.y - p.y);
          if (d > (s.range || 300)) {
            // Out of reach the bow comes down: a shot aimed at a place he has
            // left is not kept for the next time he walks into range.
            a.drawT = 0;
            a.aim = null;
            return;
          }
          if (a.drawT > 0) {
            a.drawT -= dt;
            if (a.drawT > 0) return;
            a.drawT = 0;
            this.loose(a, s);
            a.fireT = s.every || 2.6;
            return;
          }
          a.fireT = (a.fireT === undefined ? (s.delay || 0.8) : a.fireT) - dt;
          if (a.fireT > 0) return;
          a.drawT = s.draw || 0;
          a.aim = { x: p.x, y: p.y };
          if (a.drawT <= 0) {
            this.loose(a, s);
            a.fireT = s.every || 2.6;
          }
        });
      }

      const cam = PG.camera;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const q = this.list[i];
        q.t += dt;
        if (q.stuck > 0) {
          q.stuck -= dt;
          if (q.stuck <= 0) this.list.splice(i, 1);
          continue;
        }
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        if (q.t > q.life) { this.list.splice(i, 1); continue; }
        // A shaft that hits a wall stays in it for a moment, which is the only
        // feedback that says the castle is shooting past him and not at nothing.
        // The castle's own stone is not a wall to its own arrows: it is drawn behind
        // the road, so a zone names the block they fly over and every other wall --
        // the gate's, the road's -- still stops them.
        if (!this.over(q, w) && w.isSolidPx(q.x, q.y + 6)) {
          q.stuck = 0.9;
          continue;
        }
        if (PG.health.dying > 0) continue;
        if (w.talking || safe) continue;
        const hx = p.x;
        const hy = p.y - 14;
        if (Math.hypot(q.x - hx, q.y - hy) < 10) {
          PG.health.hurt(q.dmg);
          this.list.splice(i, 1);
        }
      }
      void cam;
    },

    draw(ctx) {
      const cam = PG.camera;
      const w = PG.world;
      // The bow coming round: a line of faint flecks from the archer to the place
      // he has chosen. It is the only warning a shot gets, and it is what makes the
      // shot fair -- the shaft goes where the line ended, so stepping off it is the
      // whole answer.
      if (w && !w.talking && w.actors) {
        w.actors.forEach((a) => {
          const s = a.shoot;
          if (!s || a.hidden || !(a.drawT > 0) || !a.aim) return;
          const k = PG.util.clamp(1 - a.drawT / (s.draw || 0.7), 0, 1);
          const from = cam.toScreen(a.x, a.y - 8);
          const to = cam.toScreen(a.aim.x, a.aim.y - 13);
          ctx.fillStyle = 'rgba(240,207,106,' + (0.10 + 0.40 * k).toFixed(3) + ')';
          for (let i = 1; i <= 5; i++) {
            const t = i / 5;
            ctx.fillRect(Math.round(from.x + (to.x - from.x) * t),
              Math.round(from.y + (to.y - from.y) * t), 2, 2);
          }
        });
      }
      if (!this.list.length) return;
      this.list.forEach((q) => {
        const sp = cam.toScreen(q.x, q.y);
        const z = cam.zoom || 1;
        if (sp.x < -24 || sp.x > PG.W + 24 || sp.y < -24 || sp.y > PG.H + 24) return;
        const d = Math.hypot(q.vx, q.vy) || 1;
        const ux = q.vx / d;
        const uy = q.vy / d;
        const blk = Math.max(1, Math.round(z));
        // A shaft in the air is a line along its own flight, not a bar across the
        // screen: an arrow falling from a battlement leans down the way it was
        // loosed, and one shot level lies flat, from the same code. It is drawn
        // from the nock forward so the head, being the last block, is the tip.
        const len = Math.round((q.stuck > 0 ? 6 : 10) * z);
        for (let i = 0; i <= len; i += blk) {
          const back = len - i;
          ctx.fillStyle = i >= len - blk ? '#ece6d4' : '#c9b48a';
          ctx.fillRect(Math.round(sp.x - ux * back), Math.round(sp.y - uy * back), blk, blk);
        }
        // The fletching: two quills stepped out either side of the nock.
        const bx = sp.x - ux * len;
        const by = sp.y - uy * len;
        ctx.fillStyle = '#d8d2c4';
        ctx.fillRect(Math.round(bx - uy * blk), Math.round(by + ux * blk), blk, blk);
        ctx.fillRect(Math.round(bx + uy * blk), Math.round(by - ux * blk), blk, blk);
      });
    }
  };

  PG.health = health;
  PG.arrows = arrows;
})(window.PG);
