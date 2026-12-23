(function (PG) {
  'use strict';

  const C = PG.render.C;

  const ROAD = [
    ['I', 'Destruction', 'act1.home', 1],
    ['I', 'The Plain', 'act1.pursuit', 1],
    ['I', 'The Slough', 'act1.slough', 1],
    ['I', 'The Wicket Gate', 'act1.gate', 1],
    ['II', 'Interpreter\u2019s House', 'act2.interpreter', 2],
    ['II', 'The Cross', 'act2.cross', 2],
    ['III', 'House Beautiful', 'act3.beautiful', 3],
    ['III', 'The Valley', 'act3.humiliation', 3],
    ['IV', 'Vanity Fair', 'act4.fair', 4],
    ['V', 'Doubting Castle', 'act5.castle', 5],
    ['V', 'The River', 'act5.river', 5],
    ['V', 'The Mountains', 'act5.mountains', 5],
    ['V', 'Beulah', 'act5.beulah', 5],
    ['VI', 'The River of Death', 'act6.river', 6],
    ['VI', 'The Celestial City', 'act6.city', 6]
  ];

  const mapUI = {
    opaque: false,

    enter() {},

    update() {
      if (PG.input.tap) PG.stack.pop();
    },

    draw(ctx) {
      ctx.fillStyle = 'rgba(13,11,15,0.9)';
      ctx.fillRect(0, 0, PG.W, PG.H);
      PG.ui.card(20, 14, PG.W - 40, PG.H - 28);
      PG.text.centered(ctx, 'THE WAY', PG.W / 2, 24, C.parchment, 1);

      const here = PG.state.zone || '';
      const x = 50;
      let y = 44;
      ROAD.forEach((r) => {
        const reached = PG.state.act >= r[3];
        const current = here.indexOf(r[2]) === 0;
        ctx.strokeStyle = reached ? C.goldDark : C.shadow;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 13);
        ctx.stroke();
        ctx.fillStyle = current ? C.goldLit : reached ? C.gold : C.stone;
        ctx.fillRect(x - 2, y - 2, 5, 5);
        PG.text.draw(ctx, r[0], x + 12, y - 4, current ? C.goldLit : C.stone, 1);
        PG.text.draw(ctx, r[1], x + 26, y - 4, current ? C.parchment : reached ? C.bone : C.stone, 1);
        if (current) PG.text.draw(ctx, '>', x - 14, y - 4, C.goldLit, 1);
        y += 20.5;
      });

      PG.text.draw(ctx, 'TAP TO CLOSE', 26, PG.H - 28, C.stone, 1);
    },

    tap() { return true; }
  };

  PG.mapUI = mapUI;
})(window.PG);
