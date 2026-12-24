(function (PG) {
  'use strict';

  const scenes = Object.create(null);
  const zones = Object.create(null);
  const entries = Object.create(null);
  const INTENTS = ['ask', 'listen', 'answer', 'refuse', 'yield'];

  const content = {
    scenes,
    zones,

    scene(id, def) {
      if (scenes[id]) throw new Error('duplicate scene: ' + id);
      def.id = id;
      scenes[id] = def;
      return def;
    },

    zone(id, def) {
      if (zones[id]) throw new Error('duplicate zone: ' + id);
      def.id = id;
      zones[id] = def;
      return def;
    },

    entry(id, line, src, act) {
      entries[id] = { id, line, src, act };
    },

    get(id) { return scenes[id] || null; },
    getZone(id) { return zones[id] || null; },
    getEntry(id) { return entries[id] || null; },

    // ---- validation -------------------------------------------------------

    validate() {
      const problems = [];
      Object.keys(scenes).forEach((id) => {
        const s = scenes[id];
        if (!s.entry || !s.beats || !s.beats[s.entry]) {
          problems.push(id + ': missing entry beat');
          return;
        }
        const reachable = new Set();
        const walk = (beatId) => {
          if (!beatId || reachable.has(beatId)) return;
          const beat = s.beats[beatId];
          if (!beat) { problems.push(id + ': goto to missing beat ' + beatId); return; }
          reachable.add(beatId);
          for (let i = 0; i < beat.length; i++) {
            const step = beat[i];
            if (step.goto) walk(step.goto);
            if (step.choice) {
              if (!step.choice.options || !step.choice.options.length) {
                problems.push(id + '/' + beatId + ': empty choice');
              }
              (step.choice.options || []).forEach((o) => {
                if (!o.intent || INTENTS.indexOf(o.intent) < 0) {
                  problems.push(id + '/' + beatId + ': bad intent ' + o.intent);
                }
                if (!o.say) problems.push(id + '/' + beatId + ': option without say');
                if (o.goto) walk(o.goto);
                if (o.requires && o.requires.flag) {
                  // checked at runtime; lint only requires it be a string
                  if (typeof o.requires.flag !== 'string') {
                    problems.push(id + '/' + beatId + ': requires.flag must be a string');
                  }
                }
              });
            }
            if (step['if']) {
              walk(step['if'].then);
              walk(step['if'].else);
            }
            if (step.text && !step.who) problems.push(id + '/' + beatId + ': line without speaker');
            if (step.journal && step.journal.id && !step.journal.line) {
              problems.push(id + '/' + beatId + ': journal entry without line');
            }
          }
        };
        walk(s.entry);
        Object.keys(s.beats).forEach((b) => {
          if (!reachable.has(b)) problems.push(id + ': unreachable beat ' + b);
        });
      });
      Object.keys(zones).forEach((id) => {
        const z = zones[id];
        if (!z.screens && !z.rows) problems.push(id + ': zone has no map');
        if (z.entry && !scenes[z.entry]) problems.push(id + ': entry scene missing ' + z.entry);
        if (z.exitTo && !zones[z.exitTo]) problems.push(id + ': exit to unknown zone ' + z.exitTo);
        (z.cast || []).forEach((c) => {
          if (c.scene && !scenes[c.scene]) problems.push(id + ': cast scene missing ' + c.scene);
        });
      });
      return problems;
    }
  };

  PG.content = content;
})(window.PG);
