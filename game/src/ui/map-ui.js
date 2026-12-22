(function (PG) {
  'use strict';

  const C = PG.render.C;

  const ROAD = [
    ['I', 'Destruction', 'act1.home'],
    ['I', 'The Plain', 'act1.pursuit'],
    ['I', 'The Slough', 'act1.slough'],
    ['I', 'The Wicket Gate', 'act1.gate'],
    ['II', 'Interpreter\u2019s House', 'act2.interpreter'],
    ['II', 'The Cross', 'act2.cross'],
    ['III', 'House Beautiful', 'act3.beautiful'],
    ['III', 'The Valley', 'act3.humiliation'],
    ['IV', 'Vanity Fair', 'act4.fair'],
    ['V', 'Doubting Castle', 'act5.castle'],
    ['V', 'The River', 'act5.river']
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
      let y = 48;
      ROAD.forEach((r, i) => {
        const reached = PG.state.act >= (i < 4 ? 1 : i < 6 ? 2 : i < 8 ? 3 : i < 9 ? 4 : 5);
        const current = here.indexOf(r[2]) === 0;
        ctx.strokeStyle = reached ? C.goldDark : C.shadow;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 18);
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
