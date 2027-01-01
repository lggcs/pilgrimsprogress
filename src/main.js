(function (PG) {
  'use strict';

  const worldScreen = {
    opaque: true,
    update(dt) { PG.world.update(dt); },
    draw(ctx) {
      PG.world.draw(ctx);
      PG.hud.draw(ctx);
      if (PG.toast) PG.toast.draw(ctx);
    },
    tap(p) {
      if (PG.hud.tap(p)) return true;
      return PG.world.tap(p);
    }
  };

  const game = {
    started: false,

    boot() {
      PG.layout.init();
      PG.input.init();

      PG.assets.add('font', 'assets/font.png');
      PG.assets.add('tiles_field', 'assets/tiles_field.png');
      PG.assets.add('tiles_fair', 'assets/tiles_fair.png');
      PG.assets.add('tiles_city', 'assets/tiles_city.png');
      PG.assets.add('tiles_interior', 'assets/tiles_interior.png');
      PG.assets.add('tiles_castle', 'assets/tiles_castle.png');
      PG.assets.add('items', 'assets/sprites/items.png');
      ['christian_burden', 'christian', 'christian_raiment', 'christian_armoured', 'christian_drawn',
        'christian_wounded', 'christian_champion', 'obstinate', 'pliable', 'help', 'wiseman', 'evangelist', 'goodwill', 'wife', 'lotwife', 'child',
        'street_woman', 'street_man', 'vain', 'juggler', 'fool', 'ape', 'shining', 'dog', 'cat', 'chicken', 'sheep', 'carriage', 'candle', 'burden',
        'handcart', 'bale', 'stall', 'hoop', 'bucket', 'apollyon', 'dragon', 'faithful', 'hopeful', 'hopeful_wounded', 'talkative', 'hategood', 'shepherd',
        'cage', 'stocks', 'chain', 'stake', 'stake_fire', 'despair', 'doubting_castle',
        'scourge', 'cudgel', 'knife', 'halter', 'vial', 'sword', 'stone', 'stone_hit',
        'returner_1', 'returner_2', 'hobgoblin', 'satyr', 'pit_dragon', 'imp', 'pit_fire',
        'quag_bubbles']
        .forEach((n) => PG.assets.add(n, 'assets/sprites/' + n + '.png'));

      // The castle's cut-scene plates: 240x135 pictures drawn at the castle's own
      // 2x, one per beat of the Doubting Castle episode. A stage page names one by
      // its file stem -- the same name the spec and the file carry -- and the page
      // is read over it.
      ['dungeon_door', 'cell', 'wife_bed', 'cudgel', 'beaten_floor', 'counsel_giant',
        'knife_light', 'hopeful_dark', 'giant_rage', 'swoon', 'bones_yard', 'beaten_back',
        'bed_talk', 'prayer', 'dawn_slot', 'key_bosom', 'key_lock', 'outward_door',
        'undercroft', 'meadow_caught', 'gate_creak', 'pillar']
        .forEach((n) => PG.assets.add('castle_' + n, 'assets/plates/castle_' + n + '.png'));

      PG.assets.loadAll().then((ok) => {
        PG.text.init(PG.assets.img('font'));
        if (!ok) console.warn('some assets are missing; the game will show their placeholders');
        this.started = true;
        if (!PG.devZone || !this.startAtZone(PG.devZone)) PG.stack.push(PG.title);
        PG.loop.start((dt) => this.update(dt), () => this.draw());
      });
    },

    newGame() {
      PG.flags.reset();
      PG.state.settings.mute = PG.audio.muted;
      PG.save.clear();
      PG.stack.replace(worldScreen);
      // The house places him itself: a coordinate hard-coded here was written for
      // the old 30x17 layout and left the dreamer under the floor when the rooms
      // were rebuilt at 2x.
      PG.world.load('act1.home');
    },

    // Dev entry from ?zone=. Deliberately does not touch the save: a jump to one
    // zone to re-test a fix must not overwrite the run in progress.
    startAtZone(zoneId) {
      const zone = PG.content.getZone(zoneId);
      if (!zone) {
        console.warn('no such zone ' + zoneId);
        return false;
      }
      PG.flags.reset();
      // A jump has to land in the clothes the book has him in by then, or the
      // level is tested with the load still on his back: Acts II to VI are all
      // past palace Beautiful, where the armour was given, and the palace's own
      // rooms inside Act I are past the cross but before the arming. A zone can
      // say `road` itself when neither rule covers it.
      const road = zone.road || ((zone.act || 1) >= 2 ? 'armoured' : 'burden');
      if (road === 'armoured') PG.flags.setAll(['crossed', 'raiment', 'armoured']);
      else if (road === 'raiment') PG.flags.setAll(['crossed', 'raiment']);
      // Hopeful joins at the stake in Vanity Fair and is company from then on,
      // so every zone after Act III has him in the cast and every zone before it
      // does not. A jump that skipped the fair has to carry that turn too, or the
      // castle and the road to the gate are entered alone.
      if ((zone.act || 1) >= 4) PG.flags.set('hopefulJoined');
      // Dev-entry extras: the flags a deep scene is gated on, and a tile to
      // stand on beside it. Both are opt-in query terms and leave normal play alone.
      if (PG.devFlags && PG.devFlags.length) PG.flags.setAll(PG.devFlags);
      const opts = { noSave: true };
      if (PG.devAt) {
        opts.player = { x: PG.devAt.x * PG.TILE + 8, y: PG.devAt.y * PG.TILE + 14 };
      }
      PG.state.settings.mute = PG.audio.muted;
      PG.stack.replace(worldScreen);
      PG.world.load(zone.id, opts);
      return true;
    },

    continueGame() {
      const data = PG.save.read();
      if (!data) return this.newGame();
      PG.save.apply(data);
      PG.audio.setMute(PG.state.settings.mute);
      PG.stack.replace(worldScreen);
      const loaded = PG.world.load(data.zone || 'act1.home',
        { player: data.player || null, silent: false });
      if (!loaded) {
        // A save naming a zone this build no longer has must not open on a black
        // screen with no player in it: start the journey again instead.
        PG.save.clear();
        PG.flags.reset();
        PG.world.load('act1.home');
      }
    },

    toTitle() {
      PG.stack.replace(PG.title);
    },

    openPause() {
      if (PG.stack.top() === PG.settingsUI) return;
      PG.stack.push(PG.settingsUI);
    },

    openJournal() {
      if (PG.stack.top() === PG.journalUI) return;
      PG.stack.push(PG.journalUI);
    },

    openSatchel() {
      if (PG.stack.top() === PG.satchelUI) return;
      PG.stack.push(PG.satchelUI);
    },

    update(dt) {
      if (!this.started) return;
      if (PG.toast) PG.toast.update(dt);

      if (PG.dlg.active) {
        // The world keeps ticking under the box. A scene is not only words: it
        // walks a man to a mark and waits on his last step, and it kindles a fire
        // that has to burn while the sentence that lit it is still being read.
        // Leaving the world out of the frame was how a scene waited forever for a
        // walk nobody was walking, with the box open and nothing left to turn.
        PG.world.update(dt);
        PG.dlg.update(dt);
        if (PG.input.tap) PG.dlgUI.tap(PG.input.tap);
        // The road can be walked from the keyboard, so the scene must be readable
        // from it too: space, enter and E turn the page, and 1-4 pick an answer.
        if (PG.input.key(' ') || PG.input.key('Enter') ||
            PG.input.key('e') || PG.input.key('E')) {
          if (PG.dlg.choice) {
            if (PG.dlg.choice.options.length) PG.dlg.choose(PG.dlg.choice.index);
          } else {
            PG.dlg.advance();
          }
        }
        if (PG.dlg.choice) {
          for (let i = 1; i <= 4 && i <= PG.dlg.choice.options.length; i++) {
            if (PG.input.key(String(i))) PG.dlg.choose(i - 1);
          }
        }
        if (PG.input.key('Escape')) PG.openPause();
        return;
      }

      if (PG.input.key('Escape')) { this.openPause(); return; }
      if (PG.input.key('j') || PG.input.key('J')) { this.openJournal(); return; }
      if (PG.input.key('i') || PG.input.key('I')) { this.openSatchel(); return; }

      const top = PG.stack.top();
      if (top === worldScreen) {
        if (PG.input.tap && top.tap(PG.input.tap)) return;
        top.update(dt);
      } else if (top) {
        top.update(dt);
      }
    },

    draw() {
      const ctx = PG.render.ctx;
      if (!this.started) {
        PG.render.clear(PG.render.C.ink);
        return;
      }
      PG.stack.draw(ctx);
      if (PG.dlg.active) PG.dlgUI.draw(ctx);
    }
  };

  PG.game = game;
  PG.worldScreen = worldScreen;

  window.addEventListener('load', () => game.boot());
})(window.PG);
