(function (PG) {
  'use strict';

  const C = PG.render.C;

  const settings = {
    opaque: false,
    rows: [],

    enter() {
      this.rows = [
        { label: 'RESUME', action: () => PG.stack.pop() },
        { label: 'TEXT SIZE: ' + (PG.state.settings.text === 2 ? 'LARGE' : 'NORMAL'), action: () => {
          PG.state.settings.text = PG.state.settings.text === 2 ? 1 : 2;
          this.enter();
        } },
        { label: 'SOUND: ' + (PG.state.settings.mute ? 'OFF' : 'ON'), action: () => {
          PG.state.settings.mute = !PG.state.settings.mute;
          PG.audio.setMute(PG.state.settings.mute);
          this.enter();
        } },
        { label: 'EXPORT SAVE', action: () => PG.save.export() },
        { label: 'SAVE & TITLE', action: () => { PG.save.autosave(); PG.game.toTitle(); } }
      ];
    },

    update() {
      if (!PG.input.tap) return;
      for (let i = 0; i < this.rows.length; i++) {
        if (PG.ui.hit(this.rows[i].rect, PG.input.tap)) {
          this.rows[i].action();
          return;
        }
      }
    },

    draw(ctx) {
      ctx.fillStyle = 'rgba(13,11,15,0.78)';
      ctx.fillRect(0, 0, PG.W, PG.H);
      PG.ui.card(120, 40, 240, 196);
      PG.text.centered(ctx, 'PAUSE', PG.W / 2, 52, C.parchment, 1);
      this.rows.forEach((r, i) => {
        const rect = { x: 140, y: 72 + i * 30, w: 200, h: 24 };
        r.rect = rect;
        PG.ui.button(ctx, rect, r.label, { dim: i === 0 });
      });
    },

    tap() { return true; }
  };

  PG.settingsUI = settings;
})(window.PG);
