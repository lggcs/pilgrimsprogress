(function (PG) {
  'use strict';

  const stack = {
    list: [],

    push(screen) {
      this.list.push(screen);
      if (screen.enter) screen.enter();
      return screen;
    },

    pop() {
      const s = this.list.pop();
      if (s && s.exit) s.exit();
      return s;
    },

    replace(screen) {
      const s = this.list.pop();
      if (s && s.exit) s.exit();
      return this.push(screen);
    },

    top() { return this.list[this.list.length - 1] || null; },

    update(dt) {
      const top = this.top();
      if (top && top.update) top.update(dt);
    },

    draw(ctx) {
      // draw from the lowest screen that is still opaque
      let start = 0;
      for (let i = this.list.length - 1; i >= 0; i--) {
        if (this.list[i].opaque) { start = i; break; }
        start = i;
      }
      for (let i = start; i < this.list.length; i++) {
        const s = this.list[i];
        if (s.draw) s.draw(ctx);
      }
    },

    tap(p) {
      const top = this.top();
      if (top && top.tap) return top.tap(p);
      return false;
    },

    key(k) {
      const top = this.top();
      if (top && top.key) return top.key(k);
      return false;
    }
  };

  PG.stack = stack;
})(window.PG);
