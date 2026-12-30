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

  // The deep of a channel, in steps of depth: the water is over his waist and the
  // book's companion closes up. Shallower water is a wade; this is the place a man
  // can go under.
  const DEEP = 3;
  // Pixels the body drops per step of depth, and how much of the sprite must stay
  // above the surface, so even the deepest water leaves a head and shoulders.
  const DROP = 3;
  const KEEP = 8;

  // Items a watcher can hold. Every strip is drawn around a hand pivot (`ox`,
  // `oy` in the cell), folded onto the body's right hand and mirrored with the
  // body when he faces left: the lash and the club then reach forward, the knife
  // rises straight up from the man below the post, and the sword lies level in a
  // thrust.
  const HELD = {
    scourge: { cw: 20, ch: 16, ox: 4, oy: 13 },
    cudgel: { cw: 16, ch: 18, ox: 4, oy: 12 },
    knife: { cw: 10, ch: 18, ox: 5, oy: 15 },
    sword: { cw: 18, ch: 20, ox: 4, oy: 16 }
  };
  const HAND_X = 7;
  const HAND_Y = 15;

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
        // Frame clock for a strip. A cast frame is where the strip starts: the
        // blitter reads the cell off this, so a state frame has to be set here and
        // not only held later, or a zone loaded mid-detention would draw the lid up.
        bobT: def.frame != null ? def.frame * 2 : 0,
        flip: false,
        // A prop that owns its frame clock -- the fair's fire -- keeps turning
        // while it stands still; every other strip only animates under a step.
        anim: def.anim || 0,
        // A prop that is a state and not an animation: the fair's stocks are one
        // frame open and one frame shut on both pairs of legs, and the frame it
        // was put in has to survive standing still.
        frameHold: def.frame != null,
        // The object the town carries to the stake, and which of its poses is
        // showing. Kept apart from `bobT`, because a walking body turns `bobT`
        // and a watched man's sword must not swing without him swinging it.
        held: def.held || null,
        heldFrame: def.heldFrame || 0,
        // Pixels this thing stands in front of a body it is built around: the cage
        // whose bars are shut on a prisoner, the plank laid over his ankles. It is
        // a depth, not a layer -- a man who walks past the near side still covers
        // it, because he is nearer the glass than the bars are.
        front: def.front || 0,
        scene: def.scene || null,
        look: def.look || null,
        // A creature or a vehicle is a strip: frames laid side by side, feet on
        // the cell's bottom row. `cellW` is what tells the blitter which of the
        // three kinds of image it has been handed; `cellH` is only needed by the
        // things taller than a person, which is the gig.
        cellW: def.cellW || 0,
        cellH: def.cellH || 0,
        // A strip's one view is drawn facing right, so `flip` turns it west and
        // keeps it there. The dragon is drawn head to the left of his cell, the
        // only strip that is, so for him the flag is the other way round: every
        // "face the dreamer" in the world sets `flip` for a west-facing figure,
        // and without this he turned his back on the road the moment a man spoke
        // to him.
        facesLeft: !!def.facesLeft,
        wander: def.wander || null,
        patrol: def.patrol || null,
        // A place it has business at, in order, each with the time it stands
        // there; and what makes a hen a hen -- it goes where it likes until
        // something comes at it.
        route: def.route || null,
        flee: def.flee || null,
        // Somebody who walks the road with the dreamer. He keeps no fixed post:
        // he follows the ground Christian actually walked, `gap` pixels behind,
        // and waits when Christian waits. The trail below is his memory of it.
        follow: def.follow || null,
        trail: [],
        repathT: 0,
        sink: 0,
        inMire: false,
        leaving: false,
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
        // A companion carries no gold mark until the thing he is there to answer
        // is showing: the castle's reticle over a friend's head the whole way would
        // read as one more door to open.
        markWhen: def.markWhen == null ? null : def.markWhen,
        // A man on a wall with a bow: the interval, the range and what a hit
        // costs. The shafts themselves live in PG.arrows.
        shoot: def.shoot || null,
        // A thing that touches the dreamer and shoves him, with a wind-up so
        // the shove is something he can step out of rather than a surprise.
        touch: def.touch || null,
        touchT: 0,
        windT: 0,
        striking: false,
        // A prop that carries light through the valley's dark: the veil opens
        // around it and its colour spills a little way into the surrounding dark.
        light: def.light || null,
        // A fire and a patch of bubbles are not bodies on ground, so they do not
        // throw a body's shadow: the pool a thing stands over is its own.
        noShadow: !!def.noShadow,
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

    // How far behind the dreamer a companion keeps. In the deep of a channel the
    // book has Hopeful close up and hold his brother's head above the water, so
    // a companion that names `close` draws in to it wherever the dreamer is
    // standing in depth 3 or deeper, and lets the road go wide again on the far
    // side. Without `close` he keeps his road gap everywhere.
    followGap(a, world) {
      const gap = a.follow.gap || 26;
      if (!a.follow.close) return gap;
      const p = world && world.player;
      if (!p) return gap;
      return PG.tilemap.depthPx(p.x, p.y) >= DEEP ? a.follow.close : gap;
    },

    // A companion keeps to the road the dreamer walked, not to a line drawn
    // between the two of them: steering straight at his back cuts the corner of
    // every hedge, and a man who follows the trail keeps his feet where
    // Christian's were. The trail is sampled from the player and read backwards
    // by `gap` pixels, so standing still leaves the companion at a distance
    // instead of walking into him.
    followStep(a, dt, world) {
      const p = world.player;
      if (!p || !world.map) return;
      // A companion is never outwalked. The dreamer's dress sets his pace -- 56
      // under the load, 72 in the raiment, 76 in the armour -- and a follower cast
      // without a speed walks at 58, so the gap he was asked to keep opened for as
      // long as the dreamer kept walking and closed only when he stopped: halfway
      // down the fair, with a chain on, Christian could simply leave Faithful.
      // A man walking the same road walks as fast as the man in front. `pace` is
      // his own floor, kept apart from the walking speed below so that the hurry
      // of catching up cannot ratchet it upward for the rest of the level.
      if (!a.pace) a.pace = a.speed || 58;
      a.speed = Math.max(a.pace, (p.speed || 58) + 6);
      const t = a.trail;
      const last = t[t.length - 1];
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 4) {
        t.push({ x: p.x, y: p.y });
        if (t.length > 240) t.shift();
      }
      const gap = this.followGap(a, world);
      let tx = p.x, ty = p.y;
      let px = p.x, py = p.y;
      let acc = 0;
      for (let i = t.length - 1; i >= 0 && acc < gap; i--) {
        const seg = Math.hypot(px - t[i].x, py - t[i].y);
        if (acc + seg >= gap) {
          const k = seg > 0.001 ? (gap - acc) / seg : 0;
          tx = px + (t[i].x - px) * k;
          ty = py + (t[i].y - py) * k;
          acc = gap;
          break;
        }
        acc += seg;
        px = tx = t[i].x;
        py = ty = t[i].y;
      }

      // The mire takes whoever stands in it, companion as much as dreamer, and
      // a walker sinks faster than a man standing still. Nothing here can kill
      // him: he is only shown going down with Christian.
      const T = PG.TILE;
      const fkx = Math.floor(a.x / T);
      const fky = Math.floor((a.y - 2) / T);
      const mired = !!(PG.slough && PG.slough.active && world.tileKind(fkx, fky) === 1);
      a.inMire = mired;
      if (mired) {
        const wading = !!a.path.length || !!p.moving;
        a.sink = Math.min(1, a.sink + (wading ? 0.30 : 0.10) * dt);
      } else if (a.sink > 0) {
        a.sink = Math.max(0, a.sink - 0.30 * dt);
      }
      a.speedMul = mired ? Math.max(0.45, 0.7 - 0.2 * a.sink) : 1;

      if (a.leaving) return;
      // Nothing to follow until Christian has actually moved: a companion who
      // walks to the dreamer's own footprint at the start of a zone crowds him
      // off the road while the opening scene is still speaking.
      if (t.length < 2) return;
      a.repathT -= dt;
      const d = Math.hypot(tx - a.x, ty - a.y);
      // Level with him is not the same as beside him. A companion who was cast a
      // few tiles back -- Pliable on the plain starts two and a half -- walked the
      // level at exactly the dreamer's pace and so never closed that distance: the
      // trail behind him, never the trail beside. Out of position he mends his
      // pace, and the closer he comes the less of it he uses, so he arrives at his
      // gap and keeps it instead of running into the man's back.
      a.speed = Math.max(a.pace || 58,
        (p.speed || 58) + 6 + Math.min(24, Math.max(0, d - 6) * 0.9));
      if (d < 6) {
        a.path = [];
        a.legLaid = 0;
        return;
      }
      // Re-laying the path every frame would be A* on every step; a quarter of a
      // second is short enough to bend round a corner and long enough to cost
      // nothing. But a companion who has walked his leg out must not stand on it
      // waiting for the clock: at the dreamer's pace that wait is nearly a tile of
      // daylight between the two men, taken every leg, and it is what made a
      // follower walking at full speed still lose ground. He re-lays the road the
      // moment the last one is walked, and only the clock paces the rest. A leg
      // that laid nothing is not re-cut every frame: `legLaid` is what tells the
      // two apart without asking the map again.
      if (a.repathT <= 0 || (a.legLaid && !a.path.length)) {
        a.repathT = 0.28;
        this.moveTo(a, tx, ty, world);
        a.legLaid = a.path.length;
      }
    },

    update(a, dt, world) {
      // A companion sent home no longer follows, so nothing else would lift him
      // out of the mire: he climbs clear over the first second of his walk west.
      if (a.leaving && a.sink > 0) {
        a.sink = Math.max(0, a.sink - dt * 0.6);
        if (a.sink === 0) a.inMire = false;
      }
      // `railed` is a body the scene is walking: the road is laid for him beat by
      // beat, and a follower's own steering would fight it every quarter second.
      // A hidden follower is not on the street yet: letting him keep the gap
      // walked an unseen man down the whole fair behind the dreamer, and the only
      // thing that ever reached the screen was the shadow under his feet.
      if (a.follow && !a.hidden && !a.talking && !a.railed) this.followStep(a, dt, world);
      if (a.talking) return;
      // A walk a scene laid stops being an order once it has been walked out: he
      // stands on the mark he was sent to, and the street may talk to him again.
      // Until then the order outranks the talk (see `world.tryBark`).
      if (a.staged && !a.path.length) a.staged = false;
      if (!a.path.length) {
        // A prop with a clock of its own -- the fair's fire -- keeps its frame
        // count across the frames it stands still in, or the pose would reset to
        // the first cell every tick and a burning stake would never move. A prop
        // whose frame is a state -- the stocks, shut on two pairs of legs -- is
        // the same case with the clock stopped.
        if (!a.anim && !a.frameHold) a.bobT = 0;
        a.stepping = false;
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
      // The mire takes the companion too: a man walking into the slough beside
      // Christian goes down with him, and the pose has to show it.
      const inMire = !!(PG.slough && PG.slough.active) && (a.id === 'player' || a.inMire);
      const sink = a.id === 'player' ? PG.slough.sink : (a.sink || 0);
      // Sinking has to show on the sprite, and a held player has to visibly
      // thrash: a motionless lock reads as a frozen game, not as a struggle.
      const sinkDrop = inMire ? Math.round(sink * 3) : 0;
      const thrashing = a.id === 'player' ? PG.slough.stuck : sink > 0.85;
      const jiggle = inMire && thrashing ? Math.round(Math.sin(PG.loop.time * 14) * 1.5) : 0;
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
        // A fiend winding up for a shove holds its last frame: the strip's second
        // cell is the lean-in, and letting the walk clock turn under it would make
        // the blow look like another step.
        const held = frames > 1 &&
          (a.windT > 0 || (a.striking && a.touchT > 0.65)) ? frames - 1 : -1;
        const fi = held >= 0 ? held : (frames > 1 ? Math.floor(a.bobT / 2) % frames : 0);
        sx = fi * cw;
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
      // The wade. A man in the river is not standing on it: the water takes the
      // body to the depth of the cell under his feet, so the sprite is blitted
      // with its feet cut off at the waterline and the surface hides the legs.
      // He rises a pixel on the passing frames -- the only bob water gives him --
      // and the surface breaks in two dashes at his waist.
      const depth = PG.tilemap.depthPx ? PG.tilemap.depthPx(a.x, a.y) : 0;
      const wade = depth > 0 ? Math.min(depth * DROP, h - KEEP) : 0;
      const wadeBob = wade > 0 && (a.path.length || a.stepping)
        ? Math.round(Math.abs(Math.sin((a.walk || 0) * Math.PI / 2))) : 0;
      // Under the water entirely: the crossing's own moment. Nothing of him shows
      // above the surface but the water he moves.
      if (a.id === 'player' && PG.world && PG.world.underT > 0) {
        this.swirl(ctx, a, cam, z);
        return;
      }
      const sh = h - wade;
      const dy = Math.round((a.y - h - cam.y) * z) + sinkDrop * z - (lift + wadeBob) * z;
      ctx.save();
      if (a.facesLeft ? !a.flip : a.flip) {
        ctx.translate(dx + w * z, dy);
        ctx.scale(-1, 1);
        ctx.drawImage(img, sx, sy, w, sh, 0, 0, w * z, sh * z);
      } else {
        ctx.drawImage(img, sx, sy, w, sh, dx, dy, w * z, sh * z);
      }
      ctx.restore();
      if (a.held) this.drawHeld(ctx, a, cam, z);
      if (wade > 0) this.surface(ctx, a, cam, z, w, wade);
    },

    // The thing in a watcher's hand: drawn right after his body and in the same
    // depth order, so a nearer body still walks in front of his club, while the
    // lash or the sword can cross the space between him and the man at the post.
    drawHeld(ctx, a, cam, z) {
      const def = HELD[a.held];
      const img = PG.assets.img(a.held);
      if (!def || !img) return;
      const frames = Math.max(1, Math.round(img.width / def.cw));
      const f = Math.max(0, Math.min(frames - 1, a.heldFrame || 0));
      const sx = f * def.cw;
      const hx = a.x + (a.flip ? -HAND_X : HAND_X);
      const hy = a.y - HAND_Y;
      ctx.save();
      if (a.flip) {
        ctx.translate(Math.round((hx - cam.x) * z), Math.round((hy - cam.y) * z));
        ctx.scale(-1, 1);
        ctx.drawImage(img, sx, 0, def.cw, def.ch,
          -def.ox * z, -def.oy * z, Math.round(def.cw * z), Math.round(def.ch * z));
      } else {
        ctx.drawImage(img, sx, 0, def.cw, def.ch,
          Math.round((hx - def.ox - cam.x) * z),
          Math.round((hy - def.oy - cam.y) * z),
          Math.round(def.cw * z), Math.round(def.ch * z));
      }
      ctx.restore();
    },

    // The iron between two men's hands. Bunyan has them "led in chains up and
    // down the fair", and the chain is the object that makes the sentence true,
    // so it is drawn and not narrated: one link sprite laid at a stride's spacing
    // from one man's wrist to the other's, turned a quarter at every step, and
    // hanging in a catenary when they are not abreast. It belongs to the pair and
    // not to either body, so the world draws it at the depth of the nearer man
    // and a body that walks between them still covers it.
    chain(ctx, a, b, cam) {
      const img = PG.assets.img('chain');
      if (!img) return;
      const z = (cam && cam.zoom) || 1;
      const LW = 4;
      // A wrist is a third of the way down the cell from the shoulders, and each
      // man holds out the hand on his own side of the iron.
      const ax = a.x + 5;
      const ay = a.y - 14;
      const bx = b.x - 5;
      const by = b.y - 14;
      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy);
      // Further apart than a chain could reach is not a chain: two men that far
      // apart are not being led together, whatever the flag says.
      if (len < 2 || len > 140) return;
      const sag = Math.min(9, len * 0.16);
      const links = Math.max(1, Math.round(len / 3));
      for (let i = 0; i <= links; i++) {
        const t = i / links;
        const x = ax + dx * t;
        const y = ay + dy * t + Math.sin(Math.PI * t) * sag;
        ctx.drawImage(img, (i % 2) * LW, 0, LW, LW,
          Math.round((x - LW / 2 - cam.x) * z),
          Math.round((y - LW / 2 - cam.y) * z),
          Math.round(LW * z), Math.round(LW * z));
      }
    },

    // The waterline breaking round a body: two short dashes either side of him
    // where the surface cuts his waist, and when he has just gone under, the same
    // two dashes closing over the place he stood. Flat colour, because the river
    // is flat colour and a bright crest on it would read as foam.
    surface(ctx, a, cam, z, w, wade) {
      const x = Math.round((a.x - cam.x) * z);
      const y = Math.round((a.y - wade - cam.y) * z);
      const half = Math.max(2, Math.round(w * 0.6 * z));
      const dash = Math.max(2, Math.round(3 * z));
      ctx.fillStyle = 'rgba(214,238,250,0.85)';
      ctx.fillRect(x - half - dash, y, dash, Math.max(1, Math.round(z)));
      ctx.fillRect(x + half, y, dash, Math.max(1, Math.round(z)));
    },

    swirl(ctx, a, cam, z) {
      const x = Math.round((a.x - cam.x) * z);
      const y = Math.round((a.y - 2 - cam.y) * z);
      const t = (PG.loop && PG.loop.time) || 0;
      const r = Math.round((4 + Math.sin(t * 6) * 1.5) * z);
      ctx.fillStyle = 'rgba(214,238,250,0.7)';
      ctx.fillRect(x - r, y - Math.max(1, z), r * 2, Math.max(1, Math.round(z)));
      ctx.fillStyle = 'rgba(36,64,95,0.55)';
      ctx.fillRect(x - Math.round(r * 0.5), y - Math.round(2 * z),
        Math.round(r * 0.4), Math.max(1, Math.round(z)));
    },

    shadow(ctx, a, cam) {
      if (a.hidden || a.noShadow) return;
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
