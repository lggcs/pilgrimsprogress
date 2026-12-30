(function (PG) {
  'use strict';

  PG.state = {
    flags: new Set(),
    items: new Set(),
    // What the road took, and the line that says what became of it: the satchel
    // keeps the place, so a loss is neither silent nor forgotten.
    lost: Object.create(null),
    trust: { faithful: 0, hopeful: 0, pliable: 0 },
    journal: [],
    zone: null,
    act: 1,
    settings: { mute: false, text: 1, readAloud: false, reduceMotion: false, contrast: false },
    player: null
  };

  const flags = {
    reset() {
      PG.state.flags = new Set();
      PG.state.items = new Set();
      PG.state.lost = Object.create(null);
      PG.state.trust = { faithful: 0, hopeful: 0, pliable: 0 };
      PG.state.journal = [];
      PG.state.zone = null;
      PG.state.act = 1;
      PG.state.player = null;
    },

    set(name) { if (name) PG.state.flags.add(name); },
    has(name) { return PG.state.flags.has(name); },
    setAll(list) { (list || []).forEach((f) => PG.state.flags.add(f)); },
    // A door that is shut again -- the cell, every night of the four -- takes its
    // flag with it, or a save would remember a gate that opened and closed.
    clear(name) { if (name) PG.state.flags.delete(name); },

    item(name) { return PG.state.items.has(name); },
    // Both steps take a name or a list: the companions on the hill put bread,
    // wine and raisins in his hands in one sentence.
    give(name) {
      (Array.isArray(name) ? name : [name]).forEach((n) => {
        if (!n) return;
        if (PG.items) PG.items.give(n);
        else PG.state.items.add(n);
      });
    },

    take(name, why) {
      (Array.isArray(name) ? name : [name]).forEach((n) => {
        if (!n) return;
        if (PG.items) PG.items.take(n, why);
        else PG.state.items.delete(n);
      });
    },

    lost(name) { return !!(PG.state.lost && PG.state.lost[name]); },

    trust(who, amount) {
      if (amount === undefined) return PG.state.trust[who] || 0;
      PG.state.trust[who] = PG.util.clamp((PG.state.trust[who] || 0) + amount, 0, 3);
    }
  };

  PG.flags = flags;
})(window.PG);
