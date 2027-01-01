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
    lad: { name: "The Carter's Lad", sprite: 'child' },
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
    // The palace Beautiful keeps its own house: the three women who have had the
    // armour out since morning, and the two men on the valley's border who turn
    // back with the evil report still on them. All five were speaking without a
    // name in the table, which is why their panel used to come up blank.
    discretion: { name: 'Discretion', sprite: 'street_woman' },
    piety: { name: 'Piety', sprite: 'street_woman' },
    charity: { name: 'Charity', sprite: 'street_woman' },
    prudence: { name: 'Prudence', sprite: 'street_woman' },
    men: { name: 'The Two Men', sprite: 'returner_1' },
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
    // The man met on the wilderness road who will not stop talking: no deed in
    // the book at all, only a mouth, and he leaves by the next turning.
    talkative: { name: 'Talkative', sprite: 'talkative' },
    // The giant who is too stiff to come out of his cave. A voice with no sheet:
    // he is never a figure on the road, and a portrait of nobody is the book.
    pagan: { name: 'The Old Man in the Cave', sprite: null },
    hategood: { name: 'Lord Hate-good', sprite: 'hategood' },
    envy: { name: 'Envy', sprite: 'street_man' },
    superstition: { name: 'Superstition', sprite: 'street_man' },
    pickthank: { name: 'Pickthank', sprite: 'street_man' },
    // The road out of the fair: the man who has never been inconvenienced by his
    // religion, the gentleman at the silver mine, and the giant in whose grounds
    // they lie down.
    byends: { name: 'Mr. By-ends', sprite: 'street_man' },
    demas: { name: 'Demas', sprite: 'street_man' },
    vain: { name: 'Vain-confidence', sprite: 'vain' },
    // Two 48x64 frames, not a walk sheet: he speaks through the castle's walls
    // as well as standing on the bypath, so his cell width travels with the entry
    // rather than with a live actor.
    despair: { name: 'Giant Despair', sprite: 'despair', cellW: 48 },
    // The giant's wife, who is the counsel and not the hand: she says the worst
    // of it from her bed upstairs, so she has no sheet and the book stands in her
    // frame, the way it does for the dreamer's own voice.
    diffidence: { name: 'Mistress Diffidence', sprite: null },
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
    // The picture behind a stage page, and how long it has been on screen: a
    // plate is a frame of the scene, not a decoration, so it changes when the
    // beat does and its own clock starts again from the cut.
    plate: null,
    plateT: 0,
    wait: 0,
    // A body the scene is waiting to arrive: the other man in the irons has to
    // reach his hole in the plank before the lid can come down on two pairs of
    // ankles, and a `wait` beat would be a guess at how long his walk takes.
    awaitId: null,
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
      this.awaitId = null;
      this.plate = null;
      this.plateT = 0;
      if (scene.onEnter) this.queue.push.apply(this.queue, scene.onEnter);
      this.queue.push({ goto: beatId || scene.entry });
      this.beatId = beatId || scene.entry;
      this._pump();
      return true;
    },

    _pump() {
      let guard = 0;
      while (this.active && !this.page && !this.choice && this.wait <= 0 && !this.awaitId) {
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
      if (step.take) { PG.flags.take(step.take, step.lost); return; }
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
        // The satchel can gate a scene: a door that wants the key wants the thing
        // in his hand, not the memory of having found it.
        if (c.item) ok = ok && PG.flags.item(c.item);
        if (c.noItem) ok = ok && !PG.flags.item(c.noItem);
        const target = ok ? c.then : c.else;
        if (target) this.queue.unshift({ goto: target });
        return;
      }
      if (step.choice) { this._choice(step.choice); return; }
      if (step.music) { PG.audio.music(step.music, step.part); return; }
      if (step.sfx) { PG.audio.sfx(step.sfx); return; }
      // The picture the page is read against. A plate names its own frame in the
      // assets, and `null` takes it away again, so a scene can be a cut-scene for
      // three beats and plain text for the fourth.
      if (step.plate !== undefined) {
        this.plate = step.plate;
        this.plateT = 0;
        return;
      }
      // The world can be changed from inside a sentence: a fire kindled, a prop
      // hidden, a man walked off the road, the dreamer led by the arm somewhere he
      // did not choose to go. `lead` and not `take`, because `take` above is the
      // flag step that removes an item from the dreamer's hands.
      if (step.prop && PG.world) { PG.world.propBeat(step.prop); return; }
      if (step.dawn && PG.world) { PG.world.startDawn(step.dawn); return; }
      if (step.throw && PG.world) { PG.world.throwAt(step.throw); return; }
      if (step.send && PG.world) { PG.world.sendOff(step.send); return; }
      // A body walked to a mark and left standing on it: Faithful brought out of
      // the hall and put at the post. `send` is the man who is going; this is the
      // man being taken somewhere and kept in sight.
      if (step.move && PG.world) { PG.world.moveActor(step.move); return; }
      // The other half of a walk-in. `moveActor` takes a follower's own feet
      // away for the length of the order; a scene that means him to be company
      // from here on gives them back, or the man who walked in to join stands
      // on the mark for the rest of the level.
      if (step.follow && PG.world) { PG.world.followActor(step.follow); return; }
      if (step.lead && PG.world) { PG.world.takeBy(step.lead); return; }
      if (step.wait) { this.wait = step.wait; return; }
      // A body the scene has just been told to walk somewhere: the lid of the
      // stocks is not shut until the man it is shut on has reached his hole, and
      // the pyre is not kindled over a post he has not got to yet.
      if (step.waitFor) { this.awaitId = step.waitFor; return; }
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
      // A plate costs the page its bottom third, so the words page at the width
      // and height that third actually holds; the old stage size would run the
      // last two lines off the scrim and into the picture.
      const maxChars = Math.floor((this.plate ? 58 : (stage ? 68 : 58)) / sc);
      const maxLines = this.plate ? 5 : (stage ? 8 : 3);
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
      // The plate keeps its own clock whatever the scene is waiting on: a walk,
      // a pause and a page are all time the picture is on screen, and a second
      // frame that only advanced between sentences would judder.
      if (this.plate) this.plateT += dt;
      if (this.wait > 0) {
        this.wait -= dt;
        // A wait that has run out is over, however far the frame clock overshot:
        // subtracting a sixtieth at a time off four tenths leaves a residue of
        // 7e-17, and a scene that tested `<= 0` for it stood on the last frame of
        // its pause with nothing left to show, forever.
        if (this.wait <= 1e-6) {
          this.wait = 0;
          this._pump();
        }
        return;
      }
      // A body the scene is waiting for: he is on his way, and the beat behind
      // this one opens when his last step has landed. Nothing is timed -- a walk
      // takes as long as the ground under it takes, and a man who cannot reach
      // his mark is stood on it by `moveActor` rather than left walking.
      if (this.awaitId) {
        const a = PG.world && PG.world.actors
          ? PG.world.actors.filter((x) => x.id === this.awaitId)[0] : null;
        if (!a || !a.path.length) {
          this.awaitId = null;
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
      this.awaitId = null;
      this.plate = null;
      this.plateT = 0;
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

    // The face in the box is the figure standing in the room, not the name in the
    // table: the dreamer's sheet changes at the cross and again at the armoury,
    // and a cast actor carries whichever sheet its zone loaded. Reading only
    // SPEAKERS gave a burdened Christian the portrait of a man who had already
    // left his load at the cross.
    portrait() {
      const sp = this.speaker;
      if (!sp || !sp.id) return null;
      let name = null;
      let body = null;
      const w = PG.world;
      if (sp.id === 'christian' && w && w.player) name = w.player.sprite;
      if (w && w.actors) body = w.actors.filter((x) => x.id === sp.id)[0] || null;
      if (!name && body) name = body.sprite;
      if (!name) name = sp.sprite;
      if (!name) return null;
      const img = PG.assets.img(name);
      if (!img) return null;
      const W = PG.actor.SPR_W;
      // A creature or a giant is a strip of tall cells rather than a walk sheet,
      // and only its own entry knows the cell's width: the giant is two 48x64
      // frames, and he speaks in the castle where he is a window and a voice and
      // not a figure in the cast, so the hint sits in the table and not on a live
      // actor.
      const entry = SPEAKERS[sp.id] || null;
      const cell = (body && body.cellW) || (entry && entry.cellW) || 0;
      if (cell) {
        const c = Math.min(cell, img.width, img.height);
        return { img, sx: 0, sy: 0, sw: c, sh: c, fit: true };
      }
      // A walk sheet is a 96-px page of 24x32 cells, and its third column is the
      // expression -- the face the scene is about. Height is what tells the two
      // apart: the giant's page is 64 tall and divides into 24-px columns all the
      // same, so a divisibility test framed him as a man.
      if (img.height === PG.actor.SHEET_H && img.width % W === 0 && img.width / W >= 3) {
        return { img, sx: W * 2, sy: 0, sw: W, sh: 16 };
      }
      return { img, sx: 0, sy: 0, sw: img.width, sh: img.height };
    },
    SPEAKERS
  };

  PG.dlg = dlg;
})(window.PG);
