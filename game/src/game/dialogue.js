(function (PG) {
  'use strict';

  const SPEAKERS = {
    christian: { name: 'Christian', sprite: 'christian' },
    obstinate: { name: 'Obstinate', sprite: 'obstinate' },
    pliable: { name: 'Pliable', sprite: 'pliable' },
    help: { name: 'Help', sprite: 'help' },
    wiseman: { name: 'Mr. Worldly Wiseman', sprite: 'wiseman' },
    evangelist: { name: 'Evangelist', sprite: 'evangelist' },
    goodwill: { name: 'Goodwill', sprite: 'goodwill' },
    wife: { name: 'Wife', sprite: 'wife' },
    child: { name: 'Child', sprite: 'child' },
    // The street: the trades who stop him on the way out, and the room that
    // waits for him in the draper's parlour.
    draper: { name: 'The Draper', sprite: 'street_man' },
    carter: { name: 'The Carter', sprite: 'street_man' },
    woman: { name: 'The Woman at the Door', sprite: 'street_woman' },
    dame: { name: "The Draper's Wife", sprite: 'street_woman' },
    neighbour: { name: 'The Neighbour', sprite: 'pliable' },
    // The terrace doors are answered from behind the wood: a miller's wife, a
    // shoemaker with his hammer still up, a child at the letterbox, and a man at
    // an upstairs window who has read the book and is not ready.
    miller: { name: "The Miller's Wife", sprite: 'street_woman' },
    shoe: { name: 'The Shoemaker', sprite: 'street_man' },
    reader: { name: 'The Man at the Window', sprite: 'street_man' },
    // The two rooms the town keeps for its work, and the women who keep them.
    washer: { name: 'The Washerwoman', sprite: 'street_woman' },
    goodwife: { name: "The Neighbour's Wife", sprite: 'street_woman' },
    // The three who come to him at the cross, and speak in the order Bunyan
    // gives them: the first forgives, the second clothes, the third marks and
    // hands him the roll.
    shining1: { name: 'The First Shining One', sprite: 'shining' },
    shining2: { name: 'The Second Shining One', sprite: 'shining' },
    shining3: { name: 'The Third Shining One', sprite: 'shining' },
    // The fiend who holds the valley road. He has no name but his own, and he
    // speaks in the book's capitals.
    apollyon: { name: 'Apollyon', sprite: 'apollyon' },
    // The fair: the men and women behind the booths, the two who go through it
    // together, and the bench that tries them.
    fairman: { name: 'A Man of the Fair', sprite: 'street_man' },
    faithful: { name: 'Faithful', sprite: 'faithful' },
    hopeful: { name: 'Hopeful', sprite: 'hopeful' },
    hategood: { name: 'Lord Hate-good', sprite: 'hategood' },
    envy: { name: 'Envy', sprite: 'street_man' },
    superstition: { name: 'Superstition', sprite: 'street_man' },
    pickthank: { name: 'Pickthank', sprite: 'street_man' },
    // The road out of the fair: the man who has never been inconvenienced by his
    // religion, the gentleman at the silver mine, and the giant in whose grounds
    // they lie down.
    byends: { name: 'Mr. By-ends', sprite: 'street_man' },
    demas: { name: 'Demas', sprite: 'street_man' },
    vain: { name: 'Vain-confidence', sprite: 'street_man' },
    despair: { name: 'Giant Despair', sprite: 'despair' },
    // The Delectable Mountains: four shepherds who own the flocks, and the lad out
    // of the country of Conceit who will not come in at the gate.
    knowledge: { name: 'Knowledge', sprite: 'shepherd' },
    experience: { name: 'Experience', sprite: 'shepherd' },
    watchful: { name: 'Watchful', sprite: 'shepherd' },
    sincere: { name: 'Sincere', sprite: 'shepherd' },
    ignorance: { name: 'Ignorance', sprite: 'street_man' },
    // Beulah: the King's gardener, and the men in raiment that shone like gold.
    gardener: { name: 'The Gardener', sprite: 'shepherd' },
    shining: { name: 'A Shining One', sprite: 'shining' },
    narrator: { name: '', sprite: null }
  };

  const dlg = {
    active: false,
    scene: null,
    beatId: null,
    queue: [],
    page: null,
    typed: 0,
    choice: null,
    speaker: null,
    stage: false,
    wait: 0,
    ending: false,
    done: false,
    onFinish: null,

    start(sceneId, beatId, onFinish) {
      const scene = PG.content.get(sceneId);
      if (!scene) { console.warn('missing scene ' + sceneId); return false; }
      this.scene = scene;
      this.active = true;
      this.done = false;
      this.ending = false;
      this.onFinish = onFinish || null;
      PG.trace('scene ' + sceneId);
      this.queue = [];
      this.choice = null;
      this.page = null;
      this.typed = 0;
      this.wait = 0;
      if (scene.onEnter) this.queue.push.apply(this.queue, scene.onEnter);
      this.queue.push({ goto: beatId || scene.entry });
      this.beatId = beatId || scene.entry;
      this._pump();
      return true;
    },

    _pump() {
      let guard = 0;
      while (this.active && !this.page && !this.choice && this.wait <= 0) {
        // Four hundred steps with no line shown is a goto loop or a runaway onEnd.
        // Leaving the dialogue active with an empty queue used to freeze the game
        // behind an invisible box; failing the scene is the honest outcome.
        if (guard++ > 400) {
          console.warn('scene ' + (this.scene && this.scene.id) + ' ran 400 steps without a line');
          this.end();
          return;
        }
        if (!this.queue.length) {
          if (!this.ending && this.scene.onEnd) {
            this.ending = true;
            this.queue = this.scene.onEnd.slice();
            continue;
          }
          this.end();
          return;
        }
        const step = this.queue.shift();
        this._step(step);
      }
    },

    _step(step) {
      if (!step) return;
      if (step.goto) {
        const beat = this.scene.beats[step.goto];
        if (!beat) { console.warn('missing beat ' + step.goto + ' in ' + this.scene.id); this.end(); return; }
        this.beatId = step.goto;
        this.queue = beat.slice().concat(this.ending ? [] : []);
        return;
      }
      if (step.text) { this._line(step); return; }
      if (step.set) { PG.flags.setAll(Array.isArray(step.set) ? step.set : [step.set]); return; }
      if (step.unset) { (Array.isArray(step.unset) ? step.unset : [step.unset]).forEach((f) => PG.state.flags.delete(f)); return; }
      if (step.trust) { PG.flags.trust(step.trust[0], step.trust[1]); return; }
      if (step.give) { PG.flags.give(step.give); return; }
      if (step.take) { PG.flags.take(step.take); return; }
      if (step.journal) {
        const j = typeof step.journal === 'string' ? PG.content.getEntry(step.journal) : step.journal;
        if (j) PG.journal.add(j.id, j.line, j.src, j.act);
        return;
      }
      if (step.if) {
        const c = step.if;
        let ok = true;
        if (c.flag) ok = PG.flags.has(c.flag);
        if (c.not) ok = ok && !PG.flags.has(c.not);
        if (c.journal) ok = ok && PG.journal.has(c.journal);
        const target = ok ? c.then : c.else;
        if (target) this.queue.unshift({ goto: target });
        return;
      }
      if (step.choice) { this._choice(step.choice); return; }
      if (step.music) { PG.audio.music(step.music); return; }
      if (step.sfx) { PG.audio.sfx(step.sfx); return; }
      if (step.wait) { this.wait = step.wait; return; }
      if (step.end) { this.end(); return; }
      if (step.call && typeof step.call === 'function') { step.call(this); return; }
    },

    _line(step) {
      const who = step.who || 'narrator';
      const sp = SPEAKERS[who] || { name: who, sprite: who };
      // The scene decides once how it reads, and never changes its mind halfway.
      // A beat used to be promoted to the full screen by its own length, so one
      // long paragraph in a boxed conversation lifted the box away under the
      // reader; the long argument scenes declare `mode: 'stage'` instead.
      const stage = !!step.stage || this.scene.mode === 'stage';
      const sc = PG.state.settings.text === 2 ? 2 : 1;
      const maxChars = Math.floor((stage ? 68 : 58) / sc);
      const maxLines = stage ? 8 : 3;
      const pages = PG.text.page(step.text, maxChars, maxLines);
      this.stage = stage;
      this.speaker = { id: who, name: sp.name, sprite: sp.sprite };
      this.page = { pages, index: 0, text: pages[0] || '', stage, who, mood: step.mood || null, sc };
      this.typed = 0;
      this._rest = pages.slice(1);
    },

    _choice(c) {
      const opts = (c.options || []).filter((o) => {
        const r = o.requires;
        if (!r) return true;
        if (r.flag && !PG.flags.has(r.flag)) return false;
        if (r.not && PG.flags.has(r.not)) return false;
        if (r.journal && !PG.journal.has(r.journal)) return false;
        if (r.item && !PG.flags.item(r.item)) return false;
        return true;
      });
      this.choice = {
        prompt: c.prompt || '',
        options: opts,
        index: 0
      };
    },

    advance() {
      if (!this.active) return false;
      if (this.choice) return false;
      if (!this.page) return false;
      const full = this.page.text.length;
      if (this.typed < full) { this.typed = full; return true; }
      if (this._rest && this._rest.length) {
        this.page.index++;
        this.page.text = this._rest[0];
        this._rest = this._rest.slice(1);
        this.typed = 0;
        return true;
      }
      this.page = null;
      this._pump();
      return true;
    },

    choose(i) {
      if (!this.choice) return false;
      const opt = this.choice.options[i];
      if (!opt) return false;
      if (opt.set) PG.flags.setAll(Array.isArray(opt.set) ? opt.set : [opt.set]);
      if (opt.trust) PG.flags.trust(opt.trust[0], opt.trust[1]);
      if (opt.give) PG.flags.give(opt.give);
      if (opt.take) PG.flags.take(opt.take);
      if (opt.journal) {
        const j = typeof opt.journal === 'string' ? PG.content.getEntry(opt.journal) : opt.journal;
        if (j) PG.journal.add(j.id, j.line, j.src, j.act);
      }
      this.choice = null;
      PG.audio.sfx('choice');
      if (opt.goto) this.queue.unshift({ goto: opt.goto });
      this._pump();
      return true;
    },

    update(dt) {
      if (!this.active) return;
      if (this.wait > 0) {
        this.wait -= dt;
        if (this.wait <= 0) {
          this.wait = 0;
          this._pump();
        }
        return;
      }
      if (this.page && this.typed < this.page.text.length) {
        const speed = PG.state.settings.reduceMotion ? 9999 : 48;
        this.typed = Math.min(this.page.text.length, this.typed + speed * dt);
      }
    },

    end() {
      if (!this.active) return;
      this.active = false;
      this.page = null;
      this.choice = null;
      this.queue = [];
      this.done = true;
      const f = this.onFinish;
      this.onFinish = null;
      if (f) f();
    },

    visibleText() {
      if (!this.page) return '';
      return this.page.text.slice(0, Math.floor(this.typed));
    },

    isTyping() {
      return !!(this.page && this.typed < this.page.text.length);
    },

    speakerInfo() { return this.speaker; },
    SPEAKERS
  };

  PG.dlg = dlg;
})(window.PG);
