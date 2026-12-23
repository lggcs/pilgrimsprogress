(function (PG) {
  'use strict';

  // The camera works in world pixels; `zoom` is how many screen pixels one world
  // pixel covers. Every zone renders at 2, so a 16-px tile fills 32 px and the eye
  // gets a street or a room rather than a field with a speck walking about it. A
  // zone may override the factor; `world.load` is what sets it.
  const camera = {
    x: 0,
    y: 0,
    zoom: 1,
    // Some places are about what stands above the walker -- a cross on a rise, a
    // cottage chimney -- and a frame centred on his feet cuts the top off them. A
    // zone may lift the frame by declaring `camY`, in world pixels; negative looks
    // up the map. Everything else stays centred.
    biasY: 0,

    viewW() { return PG.W / this.zoom; },
    viewH() { return PG.H / this.zoom; },

    follow(tx, ty, mapW, mapH, dt) {
      const vw = this.viewW();
      const vh = this.viewH();
      const targetX = tx - vw / 2;
      const targetY = ty - vh / 2 + this.biasY;
      const maxX = Math.max(0, mapW - vw);
      const maxY = Math.max(0, mapH - vh);
      const t = Math.min(1, dt * 7);
      this.x += (PG.util.clamp(targetX, 0, maxX) - this.x) * t;
      this.y += (PG.util.clamp(targetY, 0, maxY) - this.y) * t;
      if (mapW <= vw) this.x = (mapW - vw) / 2;
      if (mapH <= vh) this.y = (mapH - vh) / 2;
    },

    snap() {
      this.x = Math.round(this.x);
      this.y = Math.round(this.y);
    },

    reset(tx, ty, mapW, mapH) {
      const vw = this.viewW();
      const vh = this.viewH();
      this.x = PG.util.clamp(tx - vw / 2, 0, Math.max(0, mapW - vw));
      this.y = PG.util.clamp(ty - vh / 2 + this.biasY, 0, Math.max(0, mapH - vh));
    },

    toWorld(p) { return { x: p.x / this.zoom + this.x, y: p.y / this.zoom + this.y }; },
    toScreen(x, y) { return { x: (x - this.x) * this.zoom, y: (y - this.y) * this.zoom }; }
  };

  PG.camera = camera;
})(window.PG);
