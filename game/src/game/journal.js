(function (PG) {
  'use strict';

  const journal = {
    add(id, line, src, act) {
      if (!id) return;
      const s = PG.state;
      for (let i = 0; i < s.journal.length; i++) {
        if (s.journal[i].id === id) return;
      }
      s.journal.push({ id, line, src: src || null, act: act || s.act });
    },

    has(id) {
      return PG.state.journal.some((e) => e.id === id);
    },

    get(id) {
      return PG.state.journal.find((e) => e.id === id) || null;
    },

    count() { return PG.state.journal.length; },

    all() { return PG.state.journal.slice(); },

    // entries seen in a given act, used by the trial and the castle
    fromAct(act) {
      return PG.state.journal.filter((e) => e.act === act);
    }
  };

  PG.journal = journal;
})(window.PG);
