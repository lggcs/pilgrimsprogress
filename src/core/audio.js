(function (PG) {
  'use strict';

  // Small procedural audio: a two-voice loop plus one-shot effects.
  // Nothing ships as an audio file; all of it is oscillators.
  //
  // One tune per level, keyed by the zone's own name after the act. Each cue is
  // a grid of eighth notes at its own tempo: `bass` and `lead` are MIDI numbers
  // (69 = A4) one step each, `null` is a rest, and the loop is as long as the
  // lead. `perc` is one letter per step -- k kick, s snare, h hat, anything else
  // a rest. The lead lines were minted through the 8bits-music MCP's
  // create_8bit_melody (note range, count and tempo validated before the track
  // exists); the bass and the kits are written to the same plan.
  const DEFAULT_LEAD = 0.9;
  const DEFAULT_BASS = 1.7;

  const CUES = {
    // Act I -- the City of Destruction to the cross.
    home: {
      bpm: 60,
      bass: [38, 38, 41, 38, 46, 45, 43, 45],
      lead: [65, 64, 62, 60, 58, 57, 53, 50],
      leadType: 'triangle', bassType: 'sine',
      leadHold: 1.6, bassHold: 2.2,
      leadGain: 0.05, bassGain: 0.11
    },
    street: {
      bpm: 92,
      bass: [45, 45, 40, 45, 41, 41, 43, 43],
      lead: [69, 72, 71, 69, 67, 69, 72, 71, 69, 67, 65, 64, 62, 64, 69, 69],
      perc: 'k.h.k.hsk.h.k.hs',
      leadGain: 0.042, bassGain: 0.085
    },
    pursuit: {
      bpm: 120,
      bass: [40, 40, 40, 43, 40, 40, 38, 47],
      lead: [76, 79, 78, 76, 74, 76, 71, 76, 76, 79, 81, 79, 78, 76, 74, 71],
      perc: 'k.hsk.h.k.hsk.h.',
      leadHold: 0.6, bassHold: 0.95,
      leadGain: 0.04, bassGain: 0.085
    },
    talk: {
      bpm: 84,
      bass: [43, 43, 50, 43, 48, 48, 50, 50],
      lead: [67, 71, 74, 76, 74, 72, 71, 67],
      leadType: 'triangle', leadHold: 1.2, bassHold: 1.9
    },
    slough: {
      bpm: 60,
      bass: [41, 40, 39, 38, 37, 36, 37, 38],
      lead: [68, 67, 65, 64, 63, 62, 60, 62],
      leadType: 'sawtooth', bassType: 'sine',
      leadHold: 1.4, bassHold: 2.2,
      leadGain: 0.035, bassGain: 0.1
    },
    wiseman: {
      bpm: 88,
      bass: [48, 48, 45, 45, 41, 41, 43, 43],
      lead: [76, 74, 72, 71, 69, 68, 67, 67, 76, 74, 72, 71, 69, 67, 65, 67],
      leadType: 'triangle', leadHold: 1.1, bassHold: 1.8,
      leadGain: 0.05, bassGain: 0.08
    },
    evangelist: {
      bpm: 76,
      bass: [38, 38, 45, 38, 48, 48, 50, 50],
      lead: [69, 72, 74, 72, 69, 67, 69, 62],
      leadType: 'triangle', leadHold: 1.25, bassHold: 2
    },
    gate: {
      bpm: 66,
      bass: [41, 41, 48, 41, 45, 45, 48, 43],
      lead: [65, 69, 72, 69, 65, 64, 62, 64],
      leadType: 'triangle', leadHold: 1.35, bassHold: 2.1,
      leadGain: 0.06, bassGain: 0.09
    },
    parlour: {
      bpm: 84,
      bass: [41, 41, 48, 41, 46, 46, 48, 48],
      lead: [72, 74, 77, 74, 72, 70, 69, 72, 77, 76, 74, 72, 69, 70, 72, 72],
      leadType: 'triangle', leadHold: 1.1, bassHold: 1.8,
      perc: 'h...h...h...h...',
      leadGain: 0.05, bassGain: 0.08
    },
    hill: {
      bpm: 60,
      bass: [48, 43, 48, 43, 41, 48, 43, 43],
      lead: [64, 67, 72, 76, 74, 72, 67, 72, 76, 79, 84, 79, 76, 74, 72, 72],
      leadType: 'triangle', leadHold: 1.5, bassHold: 2.2,
      leadGain: 0.055, bassGain: 0.09
    },
    stable: {
      bpm: 96,
      bass: [43, 50, 43, 50, 48, 43, 50, 50],
      lead: [71, 74, 71, 67, 69, 71, 74, 76, 74, 71, 69, 67, 69, 71, 67, 67],
      perc: 'k..hk..hk..hk..h',
      leadHold: 0.75, bassHold: 1.3,
      leadGain: 0.04, bassGain: 0.085
    },
    washhouse: {
      bpm: 92,
      bass: [38, 38, 41, 38, 45, 45, 43, 43],
      lead: [74, 72, 69, 72, 74, 77, 74, 72, 69, 72, 74, 72, 69, 67, 69, 69],
      perc: 'k..hk..sk..hk..s',
      leadHold: 0.8, bassHold: 1.4
    },
    kitchen: {
      bpm: 100,
      bass: [41, 48, 41, 48, 46, 48, 41, 43],
      lead: [72, 74, 77, 72, 74, 72, 69, 72, 77, 79, 77, 74, 72, 70, 72, 72],
      perc: 'h...h...h...h...',
      leadType: 'triangle', leadHold: 0.75, bassHold: 1.3,
      leadGain: 0.045, bassGain: 0.08
    },
    armoury: {
      bpm: 108,
      bass: [38, 38, 38, 41, 38, 38, 41, 45],
      lead: [74, 74, 77, 74, 72, 69, 65, 69, 74, 74, 77, 79, 77, 74, 72, 74],
      perc: 'k.hsk.hkk.hsk.hk',
      leadHold: 0.65, bassHold: 1.05,
      leadGain: 0.042, bassGain: 0.095
    },

    // Act II -- the valleys.
    humiliation: {
      bpm: 60,
      bass: [40, 40, 43, 40, 36, 38, 40, 40],
      lead: [76, 74, 71, 67, 64, 67, 71, 71],
      leadType: 'triangle', bassType: 'sine',
      leadHold: 1.5, bassHold: 2.2,
      leadGain: 0.045, bassGain: 0.1
    },
    shadow: {
      bpm: 60,
      bass: [36, 36, 42, 36, 41, 41, 36, 36],
      lead: [76, 75, 72, 71, 68, 67, 64, 63],
      leadType: 'pulse', bassType: 'sine',
      leadHold: 1.5, bassHold: 2.3,
      leadGain: 0.03, bassGain: 0.12
    },

    // Act III -- the fair and the court.
    vanity: {
      bpm: 132,
      bass: [38, 38, 45, 38, 43, 43, 45, 45],
      lead: [74, 78, 81, 78, 74, 76, 78, 81, 74, 78, 81, 83, 81, 78, 76, 74],
      perc: 'k.hks.hkk.hks.hk',
      leadHold: 0.55, bassHold: 0.9,
      leadGain: 0.045, bassGain: 0.1
    },
    court: {
      bpm: 72,
      bass: [36, 36, 43, 36, 44, 44, 43, 43],
      lead: [72, 71, 68, 67, 68, 67, 63, 60, 72, 71, 68, 67, 63, 62, 60, 60],
      leadType: 'triangle', leadHold: 1.3, bassHold: 2.1,
      perc: 'k...s...k...s...',
      leadGain: 0.05, bassGain: 0.1
    },

    // Act IV -- the plain of ease, the by-path, the castle.
    road: {
      bpm: 88,
      bass: [45, 45, 52, 45, 50, 50, 52, 52],
      lead: [73, 76, 81, 76, 73, 71, 73, 69, 73, 76, 81, 83, 81, 76, 73, 76],
      leadType: 'triangle', leadHold: 1.1, bassHold: 1.8,
      perc: 'h...h...h...h...',
      leadGain: 0.05, bassGain: 0.08
    },
    bypath: {
      bpm: 84,
      bass: [43, 43, 50, 43, 41, 41, 43, 43],
      lead: [71, 74, 76, 74, 71, 69, 71, 74, 72, 71, 69, 67, 65, 67, 71, 71],
      leadType: 'triangle', leadHold: 1.1, bassHold: 1.8,
      leadGain: 0.045, bassGain: 0.08
    },
    castle: {
      bpm: 60,
      bass: [41, 41, 41, 44, 41, 41, 39, 38],
      lead: [65, 64, 63, 60, 63, 62, 61, 60],
      leadType: 'sawtooth', bassType: 'sine',
      leadHold: 1.5, bassHold: 2.2,
      perc: '..h...h.',
      leadGain: 0.035, bassGain: 0.11
    },

    // Act V -- the mountains, the enchanted ground, Beulah.
    mountains: {
      bpm: 72,
      bass: [43, 43, 50, 43, 48, 48, 50, 50],
      lead: [74, 76, 79, 76, 74, 71, 74, 71, 79, 81, 79, 76, 74, 71, 74, 74],
      leadType: 'triangle', leadHold: 1.3, bassHold: 2.1,
      leadGain: 0.055, bassGain: 0.085
    },
    ground: {
      bpm: 60,
      bass: [40, 40, 40, 40, 42, 42, 40, 40],
      lead: [76, 74, 71, 67, 76, 74, 71, 67, 78, 76, 74, 71, 74, 71, 67, 67],
      leadType: 'triangle', bassType: 'sine',
      leadHold: 1.6, bassHold: 2.3,
      perc: 'h.......h.......',
      leadGain: 0.045, bassGain: 0.1
    },
    beulah: {
      bpm: 76,
      bass: [38, 38, 45, 38, 43, 43, 45, 45],
      lead: [74, 78, 81, 84, 81, 78, 74, 78, 79, 81, 84, 81, 78, 76, 78, 78],
      leadType: 'triangle', leadHold: 1.2, bassHold: 1.9,
      leadGain: 0.055, bassGain: 0.09
    },

    // Act VI -- the river and the city.
    river: {
      bpm: 60,
      bass: [45, 45, 41, 45, 43, 43, 40, 40],
      lead: [72, 71, 69, 67, 65, 64, 62, 64],
      leadType: 'triangle', bassType: 'sine',
      leadHold: 1.5, bassHold: 2.2,
      leadGain: 0.05, bassGain: 0.1
    },
    city: {
      bpm: 96,
      bass: [48, 48, 43, 48, 41, 43, 48, 48],
      lead: [72, 76, 79, 84, 83, 79, 76, 72, 74, 76, 79, 83, 84, 83, 79, 79],
      perc: 'k.h.s.h.k.h.s.hk',
      leadHold: 0.85, bassHold: 1.4,
      leadGain: 0.05, bassGain: 0.09
    },

    // The turn: the burden falls at the cross, the fight is won, the key turns,
    // the bank beyond the river is in sight.
    relief: {
      bpm: 72,
      bass: [36, 36, 43, 36, 41, 41, 43, 43],
      lead: [67, 72, 76, 79, 76, 72, 67, 72],
      leadType: 'triangle', leadHold: 1.3, bassHold: 2.1,
      leadGain: 0.06, bassGain: 0.09
    },

    none: null
  };

  const audio = {
    ctx: null,
    master: null,
    musicGain: null,
    sfxGain: null,
    muted: false,
    cue: 'none',
    // The table itself, so a test can prove that every level's tune exists and
    // that no two levels were handed the same one.
    cues: CUES,
    hasCue(name) { return name === 'none' || !!CUES[name]; },
    _next: 0,
    _step: 0,
    _timer: null,

    unlock() {
      if (this.ctx) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.55;
        this.master.connect(this.ctx.destination);
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.9;
        this.musicGain.connect(this.master);
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1;
        this.sfxGain.connect(this.master);
        if (this.cue !== 'none') this.music(this.cue);
      } catch (e) {
        this.ctx = null;
      }
    },

    setMute(m) {
      this.muted = m;
      if (this.master) this.master.gain.value = m ? 0 : 0.55;
    },

    duck(on) {
      if (!this.musicGain || !this.ctx) return;
      const t = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(t);
      this.musicGain.gain.linearRampToValueAtTime(on ? 0.35 : 0.9, t + 0.12);
    },

    note(freq, when, dur, type, gain, dest) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(gain, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      o.connect(g);
      g.connect(dest || this.sfxGain);
      o.start(when);
      o.stop(when + dur + 0.02);
    },

    hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); },

    // A kick is a low sine with a short life; a snare is a square with a saw
    // under it; a hat is a tick. All three go through the music bus, so the
    // mute switch and the dialogue duck take the drums with the tune.
    drum(ch, when) {
      if (ch === 'k') {
        this.note(96, when, 0.12, 'sine', 0.16, this.musicGain);
      } else if (ch === 's') {
        this.note(190, when, 0.05, 'sawtooth', 0.05, this.musicGain);
        this.note(2600, when, 0.03, 'square', 0.014, this.musicGain);
      } else if (ch === 'h') {
        this.note(5200, when, 0.02, 'square', 0.008, this.musicGain);
      }
    },

    music(name) {
      this.cue = name;
      // A level sets its own cue when it loads and its opening scene asks for
      // the same one a third of a second later. Re-cutting the loop there is
      // audible as a stutter, so the same cue already playing is left alone.
      if (this.ctx && name === this._playing && this._timer) return;
      if (!this.ctx) return;
      if (this._timer) { clearInterval(this._timer); this._timer = null; }
      const cue = CUES[name];
      this._playing = cue ? name : null;
      if (!cue) return;
      this._step = 0;
      this._next = this.ctx.currentTime + 0.05;
      const spb = 60 / cue.bpm / 2;
      const steps = cue.lead ? cue.lead.length : cue.bass.length;
      const leadHold = (cue.leadHold || DEFAULT_LEAD) * spb;
      const bassHold = (cue.bassHold || DEFAULT_BASS) * spb;
      this._timer = setInterval(() => {
        if (!this.ctx) return;
        while (this._next < this.ctx.currentTime + 0.2) {
          const i = this._step % steps;
          const b = cue.bass[i % cue.bass.length];
          const l = cue.lead ? cue.lead[i % cue.lead.length] : null;
          if (b != null) {
            this.note(this.hz(b), this._next, bassHold, cue.bassType || 'triangle',
              cue.bassGain || 0.09, this.musicGain);
          }
          if (l != null) {
            this.note(this.hz(l), this._next + spb * 0.5, leadHold, cue.leadType || 'square',
              cue.leadGain || 0.05, this.musicGain);
          }
          if (cue.perc) this.drum(cue.perc[i % cue.perc.length], this._next);
          this._next += spb;
          this._step++;
        }
      }, 40);
    },

    sfx(name) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      switch (name) {
        case 'step':
          this.note(120, t, 0.06, 'sine', 0.08);
          break;
        case 'step_mud':
          this.note(70, t, 0.14, 'sawtooth', 0.06);
          break;
        case 'page':
          this.note(880, t, 0.03, 'square', 0.03);
          break;
        case 'knock':
          this.note(160, t, 0.09, 'square', 0.12);
          this.note(120, t + 0.02, 0.12, 'triangle', 0.1);
          break;
        case 'door':
          this.note(90, t, 0.35, 'sawtooth', 0.07);
          break;
        case 'splash':
          this.note(60, t, 0.22, 'sawtooth', 0.09);
          this.note(140, t + 0.03, 0.1, 'sine', 0.05);
          break;
        case 'lift':
          this.note(392, t, 0.5, 'triangle', 0.09);
          this.note(523, t + 0.12, 0.6, 'triangle', 0.08);
          this.note(659, t + 0.24, 0.8, 'triangle', 0.07);
          break;
        case 'choice':
          this.note(660, t, 0.05, 'square', 0.05);
          break;
        case 'bad':
          this.note(98, t, 0.3, 'square', 0.08);
          break;
        default:
          break;
      }
    }
  };

  PG.audio = audio;
})(window.PG);
