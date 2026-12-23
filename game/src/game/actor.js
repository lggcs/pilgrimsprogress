(function (PG) {
  'use strict';

  // A sprite is one 96x96 sheet: four 24x32 columns (stand, the stride's first
  // contact, the expression, the stride's second contact) by three rows (front,
  // back, side, drawn facing right). Older 72x96 three-column sheets and the six
  // single 16x24 PNGs still load: the blitter reads the image size and picks the
  // layout, so a figure can be redrawn without touching the rest of the cast.
  const SPR_W = 24;
  const SPR_H = 32;
  const SHEET_W = 96;
  const SHEET_H = 96;
  // Walk order: contact, passing, the other contact, passing. The stand cell is
  // the passing pose, which is why the cycle needs it in the middle -- with only
  // the two contacts it is a hop.
  const WALK = [1, 0, 3, 0];
  // Pixels of travel per walk frame. Tying the cadence to distance instead of to
  // the clock is what stops the feet sliding when he is slowed in the mire.
  const STRIDE = 6;

  const actor = {
    SPR_W,
    SPR_H,
    SHEET_W,
    SHEET_H,

    make(def) {
      return {
        id: def.id || def.sprite,
        sprite: def.sprite,
        name: def.name || '',
        x: def.x,
        y: def.y,
        dir: def.dir || 'down',
        path: [],
        speed: def.speed || 58,
        talking: false,
        bobT: 0,
        flip: false,
        scene: def.scene || null,
        look: def.look || null,
        // A creature or a vehicle is a strip: frames laid side by side, feet on
        // the cell's bottom row. `cellW` is what tells the blitter which of the
        // three kinds of image it has been handed; `cellH` is only needed by the
        // things taller than a person, which is the gig.
        cellW: def.cellW || 0,
        cellH: def.cellH || 0,
        wander: def.wander || null,
        patrol: def.patrol || null,
        // A place it has business at, in order, each with the time it stands
        // there; and what makes a hen a hen -- it goes where it likes until
        // something comes at it.
        route: def.route || null,
        flee: def.flee || null,
        routeI: 0,
        wait: 0,
        block: def.block !== false,
        radius: def.radius || 22,
        hidden: !!def.hidden,
        tag: def.tag || null,
        face: def.face || null,
        onTap: def.onTap || null,
        // What this one calls out when the player comes near, first matching
        // line wins, and how long before they say another thing.
        bark: def.bark || null,
        barkT: 0,
        // A man on a wall with a bow: the interval, the range and what a hit
        // costs. The shafts themselves live in PG.arrows.
        shoot: def.shoot || null,
        fireT: undefined
      };
    },

    // Which cell of the sheet this actor is on. Row is the view he is seen from,
    // column is the walk frame -- and, standing still and facing the camera, the
    // expression the story has put on him. `lift` is the passing frame's half
    // step: the body rises a pixel between the two contacts.
    cell(a) {
      let row = 0;
      if (a.dir === 'up') row = 1;
      else if (a.dir === 'left' || a.dir === 'right') row = 2;
      // A held key moves the body without laying a path, so the pose has to read
      // `stepping` too: a man walking on ArrowRight used to keep his standing
      // cell while he slid east, and only a tapped walk ever strode.
      const moving = !!(a.path && a.path.length) || !!a.stepping;
      let col = 0;
      let lift = 0;
      if (moving) {
        const f = Math.floor(a.walk || 0) % 4;
        col = WALK[f];
        lift = col === 0 ? 1 : 0;
      } else if (row === 0 && a.face) {
        col = 2;
      }
      return { row: row, col: col, lift: lift };
    },

    moveTo(a, tx, ty, world) {
      const solid = world && world.map && world.map.solid;
      if (!solid) return false;
      const sx = Math.floor(a.x / PG.TILE);
      const sy = Math.floor((a.y - 2) / PG.TILE);
      const gx = Math.floor(tx / PG.TILE);
      const gy = Math.floor((ty - 2) / PG.TILE);
      a.path = PG.nav.find(solid, world.map.w, world.map.h, sx, sy, gx, gy);
      if (!a.path.length) return false;
      // The exact tap point is a destination only if a body can stand there. A tap
      // on a wall used to append it anyway, and the walker spent the whole path and
      // then stopped dead against the tile instead of settling in the nearest place.
      if (!world.isSolidPx(tx, ty)) a.path.push({ x: tx, y: ty });
      return true;
    },

    // The stride is ground covered, not time, so the walk clock has to be fed by
    // whoever moved the body -- the path walker or a held key. Two copies of this
    // sum is how the keys drifted out of step with the tap.
    walked(a, dist) {
      a.walk = ((a.walk || 0) + dist / STRIDE) % 4;
    },

    update(a, dt, world) {
      if (a.talking) return;
      if (!a.path.length) {
        a.bobT = 0;
        return;
      }
      const p = a.path[0];
      const dx = p.x - a.x;
      const dy = p.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d < 1.5) {
        a.path.shift();
        return;
      }
      const step = Math.min(d, a.speed * (a.speedMul || 1) * dt);
      const nx = a.x + (dx / d) * step;
      const ny = a.y + (dy / d) * step;
      if (a.block && world && world.isSolidPx(nx, ny)) {
        a.path = [];
        return;
      }
      a.x = nx;
      a.y = ny;
      // Strips -- the dog, the hens, the gig -- are timed; a figure's stride is
      // measured in ground covered, so a slowed walk shortens its steps instead
      // of dragging its feet through them.
      a.bobT += dt * 9;
      this.walked(a, step);
      if (Math.abs(dx) > Math.abs(dy)) {
        a.dir = dx > 0 ? 'right' : 'left';
      } else {
        a.dir = dy > 0 ? 'down' : 'up';
      }
      a.flip = a.dir === 'left';
    },

    draw(ctx, a, cam) {
      if (a.hidden) return;
      const z = (cam && cam.zoom) || 1;
      const img = PG.assets.img(a.sprite);
      if (!img) {
        ctx.fillStyle = '#a3262b';
        ctx.fillRect(Math.round((a.x - SPR_W / 2 - cam.x) * z),
          Math.round((a.y - SPR_H - cam.y) * z), SPR_W * z, SPR_H * z);
        return;
      }
      const inMire = a.id === 'player' && PG.slough && PG.slough.active;
      // Sinking has to show on the sprite, and a held player has to visibly
      // thrash: a motionless lock reads as a frozen game, not as a struggle.
      const sinkDrop = inMire ? Math.round(PG.slough.sink * 3) : 0;
      const jiggle = inMire && PG.slough.stuck ? Math.round(Math.sin(PG.loop.time * 14) * 1.5) : 0;
      const sheet = img.width === SHEET_W && img.height === SHEET_H;
      // A strip is one row of equal cells: the dog, the cat, the hen, the gig.
      // The cell width comes from the cast entry, because a carriage and a
      // chicken are the same kind of image and only the numbers differ.
      const cw = a.cellW || 0;
      // A strip is one row of cells, so its cell is as tall as the image unless
      // the cast says otherwise. Reading 32 here chopped the 48-px cage, the
      // 56-px stake, the 64-px giant and the 16-px hoop into a legacy 16x24 cell.
      const chh = a.cellH || (cw > 0 ? img.height : SPR_H);
      const strip = !sheet && cw > 0 && img.height === chh && img.width % cw === 0;
      const w = strip ? cw : (sheet ? SPR_W : 16);
      const h = strip ? chh : (sheet ? SPR_H : 24);
      let sx = 0;
      let sy = 0;
      let lift = 0;
      if (strip) {
        const frames = Math.max(1, Math.round(img.width / cw));
        sx = (frames > 1 ? Math.floor(a.bobT / 2) % frames : 0) * cw;
      } else if (sheet) {
        // Whoever is speaking wears their trouble on their face for the length of
        // the scene; the rest of the room stays neutral.
        const speaker = PG.dlg && PG.dlg.active && PG.dlg.speakerInfo ? PG.dlg.speakerInfo() : null;
        const shown = speaker && speaker.sprite === a.sprite
          ? { dir: a.dir, path: a.path, bobT: a.bobT, walk: a.walk, face: a.face || 'troubled' }
          : a;
        const c = this.cell(shown);
        sx = c.col * SPR_W;
        sy = c.row * SPR_H;
        lift = c.lift || 0;
        // A three-column sheet has no second contact: the far column folds back
        // onto the first step rather than blitting whatever sits at 72.
        if (img.width === 72 && sx > 48) sx = 24;
      }
      const dx = Math.round((a.x - w / 2 - cam.x) * z) + jiggle;
      const dy = Math.round((a.y - h - cam.y) * z) + sinkDrop * z - lift * z;
      ctx.save();
      if (a.flip) {
        ctx.translate(dx + w * z, dy);
        ctx.scale(-1, 1);
        ctx.drawImage(img, sx, sy, w, h, 0, 0, w * z, h * z);
      } else {
        ctx.drawImage(img, sx, sy, w, h, dx, dy, w * z, h * z);
      }
      ctx.restore();
    },

    shadow(ctx, a, cam) {
      const z = (cam && cam.zoom) || 1;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(Math.round((a.x - cam.x) * z), Math.round((a.y - cam.y - 1) * z),
        6 * z, 2 * z, 0, 0, Math.PI * 2);
      ctx.fill();
    },

    near(a, px, py, r) {
      return Math.hypot(a.x - px, a.y - py) < (r || a.radius);
    }
  };

  PG.actor = actor;
})(window.PG);
