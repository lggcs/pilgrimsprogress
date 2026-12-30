(function (PG) {
  'use strict';

  const KEY = 'dreamers-road.save.v1';
  const memory = { store: null, broken: false };

  function serialize() {
    const s = PG.state;
    return {
      v: 1,
      savedAt: Date.now(),
      zone: s.zone,
      act: s.act,
      flags: Array.from(s.flags),
      items: Array.from(s.items),
      lost: Object.assign({}, s.lost || {}),
      trust: Object.assign({}, s.trust),
      journal: s.journal.map((e) => ({ id: e.id, line: e.line, src: e.src, act: e.act })),
      settings: Object.assign({}, s.settings),
      player: s.player || null
    };
  }

  const save = {
    serialize,

    write() {
      if (!PG.state) return false;
      const json = JSON.stringify(serialize());
      try {
        localStorage.setItem(KEY, json);
        memory.broken = false;
        return true;
      } catch (e) {
        memory.store = json;
        if (!memory.broken) {
          memory.broken = true;
          console.warn('localStorage unavailable; keeping the save in memory. Export it before closing.');
        }
        return false;
      }
    },

    read() {
      let json = null;
      try { json = localStorage.getItem(KEY); } catch (e) { json = null; }
      if (!json) json = memory.store;
      if (!json) return null;
      try {
        const data = JSON.parse(json);
        if (!data || !data.v) return null;
        return data;
      } catch (e) {
        return null;
      }
    },

    apply(data) {
      const s = PG.state;
      s.zone = data.zone;
      s.act = data.act || 1;
      s.flags = new Set(data.flags || []);
      s.items = new Set(data.items || []);
      s.lost = Object.assign(Object.create(null), data.lost || {});
      // A run saved before the key was a thing in the satchel still has it: the
      // castle's flag is the same fact, and it must not leave an empty hand where
      // the dungeon door expects a key.
      if (s.flags.has('hasKey')) s.items.add('key');
      s.trust = Object.assign({ faithful: 0, hopeful: 0, pliable: 0 }, data.trust || {});
      s.journal = (data.journal || []).slice();
      s.settings = Object.assign({ mute: false, text: 1, readAloud: false, reduceMotion: false, contrast: false }, data.settings || {});
      s.player = data.player || null;
    },

    autosave() {
      if (!PG.state || !PG.state.zone) return;
      if (PG.world && PG.world.player) {
        PG.state.player = { x: Math.round(PG.world.player.x), y: Math.round(PG.world.player.y) };
      }
      this.write();
    },

    clear() {
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      memory.store = null;
    },

    export() {
      if (!PG.state) return;
      const blob = new Blob([JSON.stringify(serialize(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'dreamers-road-save.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
  };

  PG.save = save;
})(window.PG);
