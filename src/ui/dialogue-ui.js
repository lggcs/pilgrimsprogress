(function (PG) {
  'use strict';

  const C = PG.render.C;

  const dlgUI = {
    rows: [],

    draw(ctx) {
      const d = PG.dlg;
      if (!d.active) return;

      // A choice is a decision, not a remark. The box behind it belonged to the
      // last speaker and is empty while you pick, and there was never room over
      // it for the question, so the panel takes the screen.
      if (d.choice) {
        PG.render.clear('rgba(13,11,15,0.92)');
        this._choice(ctx, d);
        return;
      }

      // A scene is not only its pages. Between two lines it walks a man to a
      // mark, shuts a lid on him, or lights the pile, and those things happen on
      // the map. An empty page kept the full-screen panel over the world while
      // the road walked Faithful to the stake and brought Hopeful out of the
      // fair, so the player read about a thing happening behind the box.
      if (!d.page) return;

      if (d.stage) this._stage(ctx, d);
      else this._inline(ctx, d);
    },

    _name(ctx, x, y) {
      const sp = PG.dlg.speakerInfo();
      if (!sp || !sp.name) return;
      PG.text.draw(ctx, sp.name.toUpperCase(), x, y, C.goldLit, 1);
    },

    _inline(ctx, d) {
      const boxY = 194;
      PG.render.panel(0, boxY, PG.W, PG.H - boxY, '#171a26', C.earth);
      PG.render.rect(0, boxY, PG.W, 1, C.earth);

      // The left of the box always holds somebody. The frame used to be drawn
      // only when a portrait image happened to resolve, so a speaker missing
      // from the table -- or a narrator, who has no sheet at all -- left a hole
      // where the face belongs, and the same speaker could be framed in one
      // scene and blank in the next.
      const fx = 10, fy = boxY + 14;
      PG.render.panel(fx, fy, 52, 52, '#0d0b0f', C.goldDark);
      const p = d.portrait();
      if (p && p.fit) {
        // A giant or a creature: its top cell is already the right proportions,
        // so the portrait is that corner of the sheet rather than a person's crop.
        ctx.drawImage(p.img, p.sx, p.sy, p.sw, p.sh, fx + 2, fy + 2, 48, 48);
      } else if (p && p.sh === 16) {
        // A 24-px walk sheet: the head from the expression column at 2x.
        ctx.drawImage(p.img, p.sx, p.sy, p.sw, p.sh, fx + 2, fy + 10, 48, 32);
      } else if (p) {
        // A legacy 16x24 figure is all there is, so show all of it.
        ctx.drawImage(p.img, p.sx, p.sy, p.sw, p.sh, fx + 10, fy + 2, 32, 48);
      } else {
        this._book(ctx, fx + 13, fy + 13);
      }

      const tx = 72;
      const sc = d.page && d.page.sc ? d.page.sc : 1;
      this._name(ctx, tx, boxY + 8);
      const lines = PG.text.wrap(d.visibleText(), Math.floor(58 / sc));
      PG.text.drawLines(ctx, lines, tx, boxY + 22, C.parchment, sc, 10 * sc);

      if (!d.isTyping() && !d.choice) {
        const t = Math.floor(PG.loop.time * 2) % 2;
        PG.text.draw(ctx, '>', PG.W - 16, boxY + 58 - t, C.gold, 1);
      }
    },

    // The dreamer's own voice has no body standing in the room, and a blank frame
    // reads as a broken asset. He gets the book he is dreaming: two pages, a
    // spine and a few unreadable lines, at the size the portraits use.
    _book(ctx, x, y) {
      ctx.fillStyle = C.earth;
      ctx.fillRect(x + 1, y + 3, 22, 20);
      ctx.fillStyle = C.parchment;
      ctx.fillRect(x + 3, y + 5, 8, 16);
      ctx.fillRect(x + 13, y + 5, 8, 16);
      ctx.fillStyle = C.goldDark;
      ctx.fillRect(x + 11, y + 4, 2, 18);
      ctx.fillStyle = C.bone;
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(x + 4, y + 9 + i * 4, 6, 1);
        ctx.fillRect(x + 14, y + 9 + i * 4, 6, 1);
      }
    },

    _stage(ctx, d) {
      const img = d.plate ? PG.assets.img(d.plate) : null;
      if (!img) { this._stagePanel(ctx, d); return; }

      // A plate is 240x135, drawn at 2x: the whole frame, at the castle's own
      // pixel size. A two-frame plate is a strip, one cell per frame, and the
      // cell width is the plate's, not the image's.
      const FW = 240, FH = 135;
      const frames = Math.max(1, Math.round(img.width / FW));
      const calm = PG.state.settings.reduceMotion;
      const frame = (calm || frames < 2) ? 0 : Math.floor(d.plateT / 0.9) % frames;
      ctx.drawImage(img, frame * FW, 0, FW, Math.min(FH, img.height), 0, 0, PG.W, PG.H);

      // The cut: a plate arrives out of black rather than appearing under the
      // reader's eye, which is the whole difference between a page and a shot.
      if (!calm && d.plateT < 0.16) {
        PG.render.rect(0, 0, PG.W, PG.H,
          'rgba(13,11,15,' + (1 - d.plateT / 0.16).toFixed(3) + ')');
      }

      // The scrim: eight bands, not a gradient, so the bottom third is dark
      // enough for parchment and still reads as pixels.
      const TOP = PG.H - 96;
      for (let i = 0; i < 8; i++) {
        PG.render.rect(0, TOP + i * 12, PG.W, 12,
          'rgba(13,11,15,' + (0.32 + i * 0.088).toFixed(3) + ')');
      }

      const sc = d.page && d.page.sc ? d.page.sc : 1;
      this._name(ctx, 18, TOP + 8);
      const lines = PG.text.wrap(d.visibleText(), Math.floor(58 / sc));
      PG.text.drawLines(ctx, lines, 18, TOP + 22, C.parchment, sc, 11 * sc);
      if (!d.isTyping() && !d.choice) {
        const t = Math.floor(PG.loop.time * 2) % 2;
        PG.text.draw(ctx, '>', PG.W - 20, PG.H - 14 - t, C.gold, 1);
      }
    },

    // A stage scene with no plate: the page as it was before the pictures, for
    // the scenes that are only speech and do not want a frame built for them.
    _stagePanel(ctx, d) {
      PG.render.clear('rgba(13,11,15,0.92)');
      PG.render.panel(8, 8, PG.W - 16, PG.H - 16, '#171a26', C.earth);
      const sc = d.page && d.page.sc ? d.page.sc : 1;
      this._name(ctx, 24, 22);
      const lines = PG.text.wrap(d.visibleText(), Math.floor(68 / sc));
      PG.text.drawLines(ctx, lines, 24, 40, C.parchment, sc, 12 * sc);
      if (!d.isTyping() && !d.choice) {
        PG.text.draw(ctx, '>', PG.W - 30, PG.H - 30, C.gold, 1);
      }
    },

    // The prompt and every answer wrap to as many lines as they need and the
    // rows grow to hold them. Nothing here is allowed to cut a sentence: the
    // reported bug was a question ending at "It is the".
    _choice(ctx, d) {
      const opts = d.choice.options;
      this.rows = [];
      const want = PG.state.settings.text === 2 ? 2 : 1;
      const X = 32, W = PG.W - 64;
      const TOP = 16, BOTTOM = PG.H - 14;

      const lay = (sc) => {
        const lineH = 10 * sc + 2;
        const chars = Math.floor((W - 32) / (PG.text.GW * sc));
        const prompt = d.choice.prompt ? PG.text.wrap(d.choice.prompt, chars) : [];
        const labels = opts.map((o) => PG.text.wrap(o.say, chars));
        const heights = labels.map((ls) => Math.max(30, ls.length * lineH + 12));
        const promptH = prompt.length ? prompt.length * lineH + 10 : 0;
        const total = promptH + heights.reduce((n, h) => n + h + 4, 0);
        return { sc, lineH, prompt, labels, heights, promptH, total };
      };

      // A four-answer scene at the large text size is more lines than the screen
      // measures. Showing it smaller is honest; hiding the end of a question is
      // what we are here to stop.
      let L = lay(want);
      if (L.total > BOTTOM - TOP && want > 1) L = lay(1);

      const sc = L.sc;
      let y = TOP;
      L.prompt.forEach((ln, i) => {
        PG.text.draw(ctx, ln, X, y + i * L.lineH, C.bone, sc);
      });
      y += L.promptH;

      opts.forEach((o, i) => {
        const r = { x: X, y, w: W, h: L.heights[i], i };
        this.rows.push(r);
        PG.render.panel(r.x, r.y, r.w, r.h, '#241a12', C.earth);
        PG.ui.icon(ctx, o.intent, r.x + 8, r.y + 11, C.goldLit);
        PG.text.drawLines(ctx, L.labels[i], r.x + 24, r.y + 11, C.parchment, sc, L.lineH);
        y += r.h + 4;
      });
    },

    tap(p) {
      const d = PG.dlg;
      if (!d.active) return false;
      if (d.choice) {
        for (let i = 0; i < this.rows.length; i++) {
          if (PG.ui.hit(this.rows[i], p)) {
            d.choose(this.rows[i].i);
            return true;
          }
        }
        return true;
      }
      d.advance();
      return true;
    }
  };

  PG.dlgUI = dlgUI;
})(window.PG);
