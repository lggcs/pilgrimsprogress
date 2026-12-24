(function (PG) {
  'use strict';

  PG.state = {
    flags: new Set(),
    items: new Set(),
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
    give(name) { PG.state.items.add(name); },
    take(name) { PG.state.items.delete(name); },

    trust(who, amount) {
      if (amount === undefined) return PG.state.trust[who] || 0;
      PG.state.trust[who] = PG.util.clamp((PG.state.trust[who] || 0) + amount, 0, 3);
    }
  };

  PG.flags = flags;
})(window.PG);
