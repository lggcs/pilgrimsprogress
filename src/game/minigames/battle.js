(function (PG) {
  'use strict';

  const C = PG.render.C;

  // The duel in the Valley of Humiliation. Bunyan gives Apollyon two ways of
  // coming at a man and Christian two answers: the flaming dart is caught on the
  // shield, and the straddling rush is met with the sword. Everything here is one
  // choice made under a clock, five times at most.
  const FRAME = { x: 8, y: 6, w: 464, h: 258 };
  const GROUND = 198;
  const WINDOW = 2.2;
  const TELL_HOLD = 0.7;
  const DART = 0, RUSH = 1;
  const WOUNDS = ['head', 'hand', 'foot'];

  // He opens with the dart, since that is the order the book gives: the dart at
  // the breast, and the straddling of the way after the shield has caught it.
  const TELLS = [DART, RUSH, DART, RUSH, DART, RUSH];

  const battle = {
    active: false,
    phase: 'ready',   // ready | tell | struck | won | lost
    wait: 1.4,
    clock: 0,
    round: 0,
    move: DART,
    hp: 3,
    wounds: 0,
    good: false,
    flash: 0,
    answered: -1,

    start() {
      if (this.active) return true;
      if (PG.flags.has('apollyonSlain')) return false;
      this.active = true;
      this.phase = 'ready';
      this.wait = 1.4;
      this.clock = 0;
      this.round = 0;
      this.move = DART;
      this.hp = 3;
      this.wounds = 0;
      this.good = false;
      this.flash = 0;
      this.answered = -1;
      PG.audio.sfx('door');
      PG.audio.duck(true);
      return true;
    },

    stop() {
      if (!this.active) return;
      this.active = false;
      this.phase = 'ready';
      this.flash = 0;
      this.answered = -1;
      PG.audio.duck(false);
    },

    get remaining() { return Math.max(0, this.clock); },

    // The two answers, laid out as fat targets a thumb can find. Shield on the
    // left because it is what he already carries; sword on the right because it
    // is what he has to draw.
    layout() {
      return [
        { id: 'shield', x: 26, y: 208, w: 200, h: 40 },
        { id: 'sword', x: 254, y: 208, w: 200, h: 40 }
      ];
    },

    tap(p) {
      if (!this.active) return false;
      if (this.phase !== 'tell') return true;
      const bs = this.layout();
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
          this._answer(b.id === 'shield' ? DART : RUSH);
          return true;
        }
      }
      return true;
    },

    _tell() {
      this.phase = 'tell';
      this.clock = WINDOW;
      this.move = TELLS[this.round % TELLS.length];
      this.answered = -1;
      PG.audio.sfx('page');
    },

    // Answering late is the same as not answering: the dart lands, or the rush
    // goes over him. Both cost a wound, and a wound is one of the three the book
    // names.
    _answer(move) {
      if (this.phase !== 'tell') return;
      const right = move === this.move;
      this.answered = move;
      this.good = right;
      this.phase = 'struck';
      this.wait = right ? TELL_HOLD : 0.95;
      this.flash = right ? 0.5 : 0.7;
      if (right) {
        this.hp -= 1;
        PG.audio.sfx('choice');
      } else {
        this.wounds += 1;
        PG.audio.sfx('bad');
      }
    },

    update(dt) {
      if (!this.active) return;
      if (this.flash > 0) this.flash = Math.max(0, this.flash - dt);

      if (this.phase === 'tell') {
        this.clock -= dt;
        if (this.clock <= 0) {
          this.clock = 0;
          this._answer(-1);
        }
        return;
      }

      if (this.phase === 'struck') {
        this.wait -= dt;
        if (this.wait > 0) return;
        if (this.hp <= 0) {
          this.phase = 'won';
          this.wait = 1.7;
          this.flash = 0.9;
          PG.audio.sfx('leap');
          return;
        }
        if (this.wounds >= 3) {
          this.phase = 'lost';
          this.wait = 1.9;
          this.flash = 0.9;
          PG.audio.sfx('bad');
          return;
        }
        this.round += 1;
        this.phase = 'ready';
        this.wait = 0.8;
        return;
      }

      if (this.phase === 'ready') {
        this.wait -= dt;
        if (this.wait <= 0) this._tell();
        return;
      }

      if (this.phase === 'won' || this.phase === 'lost') {
        this.wait -= dt;
        if (this.wait > 0) return;
        this._finish(this.phase === 'won');
      }
    },

    _finish(won) {
      this.stop();
      if (won) {
        PG.flags.set('apollyonSlain');
        PG.world.startScene('act2.humiliation.won');
      } else {
        PG.flags.set('apollyonPressed');
        PG.world.startScene('act2.humiliation.pressed');
      }
    },

    draw(ctx) {
      if (!this.active) return;

      ctx.fillStyle = 'rgba(13,11,15,0.82)';
      ctx.fillRect(0, 0, PG.W, PG.H);
      PG.render.panel(FRAME.x, FRAME.y, FRAME.w, FRAME.h, '#12131a', C.goldDark);

      this._valley(ctx);

      PG.text.draw(ctx, 'THE VALLEY OF HUMILIATION', 22, 18, C.goldLit, 1);
      PG.text.draw(ctx, 'THE SHIELD FOR THE DART, THE SWORD FOR THE RUSH.', 22, 32, C.stone, 1);

      this._figures(ctx);
      this._tellBar(ctx);
      this._wounds(ctx);
      this._buttons(ctx);

      if (this.phase === 'ready') {
        PG.text.centered(ctx, 'HE COMES ON', PG.W / 2, 60, C.bloodLit, 1);
      } else if (this.phase === 'won') {
        PG.text.centered(ctx, 'HE IS GONE OVER THE FIELD', PG.W / 2, 60, C.goldLit, 1);
      } else if (this.phase === 'lost') {
        PG.text.centered(ctx, 'HE HAS PRESSED THEE DOWN', PG.W / 2, 60, C.bloodLit, 1);
      }
    },

    _valley(ctx) {
      // The valley floor, its sides steep enough to make the road a throat: the
      // place Bunyan calls the going down, where the way is narrow and watched.
      ctx.fillStyle = '#1b2230';
      ctx.fillRect(FRAME.x + 4, 44, FRAME.w - 8, GROUND - 44);
      ctx.fillStyle = '#232c3c';
      ctx.fillRect(FRAME.x + 4, 44, FRAME.w - 8, 34);
      ctx.fillStyle = '#2a3346';
      ctx.beginPath();
      ctx.moveTo(FRAME.x + 4, 78);
      ctx.lineTo(150, 44);
      ctx.lineTo(246, 82);
      ctx.lineTo(330, 46);
      ctx.lineTo(FRAME.x + FRAME.w - 4, 84);
      ctx.lineTo(FRAME.x + FRAME.w - 4, 78);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#2f4a24';
      ctx.fillRect(FRAME.x + 4, GROUND - 16, FRAME.w - 8, 16);
      ctx.fillStyle = '#243c1c';
      ctx.fillRect(FRAME.x + 4, GROUND - 6, FRAME.w - 8, 6);
      // the King's highway, narrow, crossing the frame
      ctx.fillStyle = '#7a6748';
      ctx.fillRect(FRAME.x + 4, GROUND - 8, FRAME.w - 8, 9);
      ctx.fillStyle = '#8d7855';
      ctx.fillRect(FRAME.x + 4, GROUND - 8, FRAME.w - 8, 2);
      // stones along the verge
      for (let x = 30; x < FRAME.w - 20; x += 46) {
        ctx.fillStyle = '#4b4335';
        ctx.fillRect(x, GROUND - 3, 5, 3);
      }
    },

    _figures(ctx) {
      // The duel is fought in the whole armour of God, so it draws the champion: the
      // same man as the soldier on the road, but with the shield of faith up and the
      // sword drawn. It is the profile cell, not the front one: he stands square to
      // the fiend with the blade levelled at him, because the buttons ask him to
      // catch a dart and meet a rush, and a man facing the camera with a sword is
      // posing for a portrait.
      const ch = PG.assets.img('christian_champion') || PG.assets.img('christian_drawn') ||
        PG.assets.img('christian_armoured') || PG.assets.img('christian_raiment');
      // A hit shoves Apollyon back a step; a missed answer shoves Christian.
      const push = this.phase === 'struck' && this.good ? 10 : 0;
      const ashift = this.phase === 'struck' && !this.good ? 8 : 0;
      if (ch) {
        // Row 2, column 1 of the sheet: the standing profile, which faces right,
        // the way the dragon stands.
        ctx.drawImage(ch, 24, 64, 24, 32, 96 + ashift, GROUND - 96, 72, 96);
      }
      // Apollyon is a dragon and is drawn as one: a 48x48 cell from his own strip,
      // two frames of wing beat, at 2x so the body is a body and not a 24x32 man
      // stretched until the pixels are bricks.
      const ap = PG.assets.img('dragon');
      if (ap) {
        const f = Math.floor((PG.loop.time || 0) * 3.2) % 2;
        ctx.drawImage(ap, f * 48, 0, 48, 48, 292 + push, GROUND - 104, 96, 96);
      }
      if (this.flash > 0) {
        ctx.fillStyle = this.good
          ? 'rgba(240,207,106,' + (0.22 * this.flash).toFixed(2) + ')'
          : 'rgba(163,38,43,' + (0.26 * this.flash).toFixed(2) + ')';
        ctx.fillRect(FRAME.x + 4, 44, FRAME.w - 8, GROUND - 44);
      }
      if (this.wounds > 0) {
        // Christian's three wounds sit on him as marks, not as a health bar.
        for (let i = 0; i < this.wounds; i++) {
          ctx.fillStyle = C.bloodLit;
          ctx.fillRect(120 - i * 4 + ashift, GROUND - 70 + i * 16, 3, 3);
        }
      }
    },

    _tellBar(ctx) {
      if (this.phase !== 'tell') return;
      const w = 300;
      const x = PG.W / 2 - w / 2;
      const y = 52;
      const left = this.clock / WINDOW;
      ctx.fillStyle = 'rgba(13,11,15,0.8)';
      ctx.fillRect(x, y, w, 16);
      PG.render.outline(x, y, w, 16, C.stone);
      ctx.fillStyle = this.move === DART ? C.bloodLit : C.gold;
      ctx.fillRect(x + 1, y + 1, Math.round((w - 2) * left), 14);
      const line = this.move === DART
        ? 'HE THREW A FLAMING DART AT THY BREAST'
        : 'HE STRADDLED THE WAY AND CAME AT THEE';
      PG.text.centered(ctx, line, PG.W / 2, y + 22, C.bone, 1);
    },

    _wounds(ctx) {
      for (let i = 0; i < 3; i++) {
        const x = 22 + i * 92;
        ctx.fillStyle = i < this.wounds ? C.bloodLit : C.shadow;
        ctx.fillRect(x, 190, 8, 8);
        PG.text.draw(ctx, WOUNDS[i].toUpperCase(), x + 12, 190, i < this.wounds ? C.bloodLit : C.stone, 1);
      }
      for (let i = 0; i < 3; i++) {
        const x = 366 + i * 14;
        ctx.fillStyle = i < this.hp ? C.goldLit : C.shadow;
        ctx.fillRect(x, 190, 10, 8);
      }
      PG.text.draw(ctx, 'HIS STRENGTH', 366, 176, C.stone, 1);
    },

    _buttons(ctx) {
      const bs = this.layout();
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        const id = b.id;
        const live = this.phase === 'tell';
        const chosen = this.phase === 'struck' && this.answered === (id === 'shield' ? DART : RUSH);
        const fill = chosen
          ? (this.good ? '#3c2f12' : '#3a1418')
          : (live ? '#241a12' : '#17140f');
        PG.render.panel(b.x, b.y, b.w, b.h, fill, chosen ? (this.good ? C.goldLit : C.bloodLit) : C.goldDark);
        const label = id === 'shield' ? 'SHIELD' : 'SWORD';
        PG.text.draw(ctx, label, b.x + 10, b.y + 9, chosen ? (this.good ? C.goldLit : C.bloodLit) : C.parchment, 1);
        const sub = id === 'shield' ? 'CATCH THE DART' : 'MEET THE RUSH';
        PG.text.draw(ctx, sub, b.x + 10, b.y + 23, C.stone, 1);
        if (id === 'shield') this._shieldIcon(ctx, b.x + b.w - 26, b.y + 9);
        else this._swordIcon(ctx, b.x + b.w - 26, b.y + 9);
      }
    },

    _shieldIcon(ctx, x, y) {
      ctx.fillStyle = C.stoneLit;
      ctx.fillRect(x + 4, y, 12, 14);
      ctx.fillRect(x + 2, y + 2, 16, 12);
      ctx.fillRect(x + 6, y + 14, 8, 4);
      ctx.fillStyle = C.gold;
      ctx.fillRect(x + 8, y + 4, 4, 10);
    },

    _swordIcon(ctx, x, y) {
      ctx.fillStyle = C.stoneLit;
      ctx.fillRect(x + 9, y, 4, 15);
      ctx.fillStyle = C.gold;
      ctx.fillRect(x + 4, y + 14, 14, 3);
      ctx.fillStyle = C.earth;
      ctx.fillRect(x + 9, y + 17, 4, 4);
    }
  };

  PG.battle = battle;
})(window.PG);
