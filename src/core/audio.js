(function (PG) {
  'use strict';

  // A procedural band: lead, pad, bass and a noise kit, playing little songs
  // rather than one cell on repeat. Every cue is an intro, an A section and a
  // B section; a section is a whole phrase (four bars, written as eighth-note
  // steps in audio-score.js). Sections advance by themselves after a few
  // passes -- a reader may stand in one place a long time -- and a scene may
  // jump the tune to a part when the story turns, so the giant speaks over his
  // own B section instead of the road's opening.
  //
  // Nothing ships as an audio file: oscillators, one shared noise buffer, one
  // echo send. Mute and the dialogue duck ride the music bus, so the kit and
  // the pad go with the tune.

  const STEPS = 8; // eighth notes in a 4/4 bar
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function midiOf(name) {
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    if (!m) throw new Error('bad note name ' + name);
    const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
    return NOTE[m[1]] + acc + (Number(m[3]) + 1) * 12;
  }

  // One bar is eight steps. A token is `C5`, `C#5`, `Bb4`, a rest `-`, and a
  // token may carry its length in steps: `D5:4` sounds four eighths and fills
  // four steps, so a phrase stays countable against the bar lines.
  function barsOf(str) {
    return String(str).split('|').map((s) => s.trim()).filter((s) => s.length);
  }

  function parseLine(str) {
    const notes = [];
    const holds = [];
    barsOf(str).forEach((bar, bi) => {
      let used = 0;
      bar.split(/\s+/).forEach((tok) => {
        const cut = tok.lastIndexOf(':');
        const name = cut > 0 ? tok.slice(0, cut) : tok;
        const n = cut > 0 ? Number(tok.slice(cut + 1)) : 1;
        if (!(n >= 1) || n % 1) throw new Error('bad length in "' + tok + '"');
        if (name === '-' || name === '.') {
          for (let k = 0; k < n; k++) { notes.push(null); holds.push(0); }
        } else {
          notes.push(midiOf(name));
          holds.push(n);
          for (let k = 1; k < n; k++) { notes.push(null); holds.push(0); }
        }
        used += n;
      });
      if (used !== STEPS) throw new Error('bar ' + (bi + 1) + ' sums to ' + used);
    });
    return { notes, holds };
  }

  function parseChords(str) {
    return barsOf(str).map((bar) => bar.split(/\s+/).map(midiOf));
  }

  function parseBass(str) {
    const bars = barsOf(str);
    const roots = bars.map((bar) => {
      const tok = bar.split(/\s+/)[0];
      return midiOf(tok);
    });
    return roots;
  }

  function build(raw) {
    const cue = {
      bpm: raw.bpm,
      key: raw.key || '',
      leadType: raw.leadType || 'square',
      bassType: raw.bassType || 'triangle',
      padType: raw.padType || 'triangle',
      kit: raw.kit || 'none',
      leadHold: raw.leadHold || 0.92,
      bassHold: raw.bassHold || 0.95,
      padHold: raw.padHold || 1,
      leadGain: raw.leadGain || 0.05,
      bassGain: raw.bassGain || 0.09,
      padGain: raw.padGain || 0.028,
      drumGain: raw.drumGain || 1,
      echo: raw.echo == null ? 0.22 : raw.echo,
      home: raw.home == null ? 1 : raw.home,
      sections: raw.sections.map((s, i) => {
        const bars = s.bars;
        const lead = s.lead ? parseLine(s.lead) : { notes: new Array(bars * STEPS).fill(null), holds: [] };
        const chords = s.chords ? parseChords(s.chords) : [];
        const bass = s.bass ? parseBass(s.bass) : [];
        if (lead.notes.length !== bars * STEPS) {
          throw new Error('section ' + i + ' lead is ' + lead.notes.length + ' steps for ' + bars + ' bars');
        }
        if (chords.length && chords.length !== bars) {
          throw new Error('section ' + i + ' has ' + chords.length + ' chords for ' + bars + ' bars');
        }
        if (bass.length && bass.length !== bars) {
          throw new Error('section ' + i + ' has ' + bass.length + ' bass roots for ' + bars + ' bars');
        }
        return {
          name: s.name || (i ? 's' + i : 'intro'),
          bars,
          loops: s.loops || 1,
          lead: lead.notes,
          holds: lead.holds,
          chords,
          bass,
          perc: s.perc || '',
          bassStyle: s.bassStyle || raw.bassStyle || 'hold',
          padStyle: s.padStyle || raw.padStyle || 'hold'
        };
      })
    };
    return cue;
  }

  const CUES = {};
  Object.keys(PG.audioScore || {}).forEach((name) => {
    if (PG.audioScore[name]) CUES[name] = build(PG.audioScore[name]);
  });

  const audio = {
    ctx: null,
    master: null,
    musicGain: null,
    sfxGain: null,
    leadBus: null,
    padBus: null,
    echo: null,
    noise: null,
    muted: false,
    cue: 'none',
    // The table itself, so a test can prove that every level's tune exists and
    // that no two levels were handed the same one.
    cues: CUES,
    hasCue(name) { return name === 'none' || !!CUES[name]; },
    _playing: null,
    _next: 0,
    _step: 0,
    _section: 0,
    _pass: 0,
    _jump: null,
    _timer: null,

    unlock() {
      if (this.ctx) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ctx = (this.ctx = new AC());
        this.master = ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.55;
        this.master.connect(ctx.destination);

        this.musicGain = ctx.createGain();
        this.musicGain.gain.value = 0.9;
        this.musicGain.connect(this.master);

        this.sfxGain = ctx.createGain();
        this.sfxGain.gain.value = 1;
        this.sfxGain.connect(this.master);

        // The lead gets a dotted-eighth echo: the cheapest thing that makes a
        // bare line sound like it is in a place and not in a speaker. It sits
        // on the music bus, so mute and the duck take the tail as well.
        this.leadBus = ctx.createGain();
        this.leadBus.gain.value = 1;
        this.leadBus.connect(this.musicGain);
        this.echo = ctx.createDelay(1.5);
        this.echo.delayTime.value = 0.32;
        this._echoFb = ctx.createGain();
        this._echoFb.gain.value = 0.24;
        this._echoWet = ctx.createGain();
        this._echoWet.gain.value = 1;
        this.echo.connect(this._echoFb);
        this._echoFb.connect(this.echo);
        this.echo.connect(this._echoWet);
        this._echoWet.connect(this.musicGain);
        this.leadBus.connect(this.echo);

        // Two detuned saws under a low-pass for the pad, so it sits behind the
        // lead without fighting it.
        this.padBus = ctx.createGain();
        this.padBus.gain.value = 1;
        this._padFilter = ctx.createBiquadFilter();
        this._padFilter.type = 'lowpass';
        this._padFilter.frequency.value = 1500;
        this.padBus.connect(this._padFilter);
        this._padFilter.connect(this.musicGain);

        if (ctx.createBuffer) {
          const len = Math.floor(ctx.sampleRate || 22050);
          const buf = ctx.createBuffer(1, len, ctx.sampleRate || 22050);
          const d = buf.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          this.noise = buf;
        }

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

    hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); },

    // A tone with an attack, a body and a decay, so a repeated note reads as a
    // note and not as a click. `dur` is seconds.
    tone(midi, when, dur, type, gain, dest, opts) {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.value = this.hz(midi);
      if (opts && opts.detune && o.detune) o.detune.value = opts.detune;
      const a = opts && opts.attack != null ? opts.attack : 0.012;
      const r = opts && opts.release != null ? opts.release : 0.05;
      const peak = gain * (opts && opts.level != null ? opts.level : 1);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(peak, when + a);
      g.gain.exponentialRampToValueAtTime(peak * 0.62, when + Math.min(dur * 0.5, a + 0.09));
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur + r);
      o.connect(g);
      g.connect(dest || this.sfxGain);
      o.start(when);
      o.stop(when + dur + r + 0.02);
    },

    // The old one-shot entry point, still used by every effect below.
    note(freq, when, dur, type, gain, dest) {
      if (!this.ctx) return;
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

    noiseHit(when, dur, gain, type, freq, q) {
      if (!this.ctx || !this.noise) return;
      const s = this.ctx.createBufferSource();
      const f = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      s.buffer = this.noise;
      f.type = type;
      f.frequency.value = freq;
      if (f.Q) f.Q.value = q || 0.8;
      g.gain.setValueAtTime(gain, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      s.connect(f);
      f.connect(g);
      g.connect(this.musicGain);
      s.start(when);
      s.stop(when + dur + 0.02);
    },

    // k kick, s snare, h closed hat, o open hat. The kit is the only noise in
    // the score; it goes through the music bus so a mute takes it too.
    drum(ch, when, level) {
      if (!this.ctx || !ch) return;
      const v = level == null ? 1 : level;
      if (ch === 'k') {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(150, when);
        o.frequency.exponentialRampToValueAtTime(46, when + 0.11);
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(0.5 * v, when + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
        o.connect(g);
        g.connect(this.musicGain);
        o.start(when);
        o.stop(when + 0.24);
      } else if (ch === 's') {
        this.noiseHit(when, 0.12, 0.22 * v, 'bandpass', 1900, 0.7);
        this.tone(43, when, 0.06, 'triangle', 0.1 * v, this.musicGain);
      } else if (ch === 'h') {
        this.noiseHit(when, 0.035, 0.075 * v, 'highpass', 7200, 0.9);
      } else if (ch === 'o') {
        this.noiseHit(when, 0.18, 0.055 * v, 'highpass', 6200, 0.9);
      }
    },

    padChord(tones, when, dur, gain, octave) {
      if (!this.ctx) return;
      tones.forEach((t) => {
        this.tone(t + 12 * (octave || 0), when, dur, this._cue.padType, gain, this.padBus,
          { detune: -7, attack: 0.09, release: 0.4, level: 0.5 });
        this.tone(t + 12 * (octave || 0), when, dur, this._cue.padType, gain, this.padBus,
          { detune: 7, attack: 0.11, release: 0.45, level: 0.5 });
      });
    },

    nextSection(cue, i) {
      if (i + 1 < cue.sections.length) return i + 1;
      return Math.min(cue.home, cue.sections.length - 1);
    },

    // Called from a zone load with a cue name, and from a scene with a part
    // number when the story turns: `{ music: 'castle', part: 1 }` sends the
    // tune to the giant's section without cutting the loop.
    music(name, part) {
      this.cue = name;
      const cue = CUES[name];
      if (cue && this.ctx && this._playing === name && this._timer) {
        if (part != null) this._jump = part;
        return;
      }
      if (this._timer) { clearInterval(this._timer); this._timer = null; }
      this._playing = null;
      this._jump = null;
      if (!this.ctx || !cue) return;
      this._playing = name;
      this._cue = cue;
      this._section = Math.min(Math.max(0, part == null ? 0 : part | 0), cue.sections.length - 1);
      this._pass = 0;
      this._step = 0;
      const spb = 60 / cue.bpm / 2;
      this._next = this.ctx.currentTime + 0.06;
      if (this.echo) this.echo.delayTime.value = Math.min(spb * 1.5, 0.6);
      if (this._echoWet) this._echoWet.gain.value = cue.echo;
      if (this._padFilter) this._padFilter.frequency.value = cue.padCut || 1500;
      const self = this;
      this._timer = setInterval(() => {
        if (!self.ctx || !self._playing) return;
        const c = CUES[self._playing];
        let guard = 0;
        while (self._next < self.ctx.currentTime + 0.24 && guard++ < 96) {
          const sec = c.sections[self._section];
          const steps = sec.bars * STEPS;
          // A story turn waits for the bar line, so it lands on the beat.
          if (self._jump != null && self._step % STEPS === 0) {
            self._section = Math.min(Math.max(0, self._jump | 0), c.sections.length - 1);
            self._jump = null;
            self._pass = 0;
            self._step = 0;
            continue;
          }
          if (self._step >= steps) {
            self._pass++;
            if (self._pass >= sec.loops) {
              self._section = self.nextSection(c, self._section);
              self._pass = 0;
            }
            self._step = 0;
            continue;
          }
          self.playStep(c, sec, self._step, self._pass, self._next);
          self._next += 60 / c.bpm / 2;
          self._step++;
        }
      }, 40);
    },

    playStep(cue, sec, i, pass, when) {
      const spb = 60 / cue.bpm / 2;
      const bar = (i / STEPS) | 0;
      const at = i % STEPS;
      const lastBar = i >= (sec.bars - 1) * STEPS;
      const lift = pass % 2 === 1 ? 12 : 0;

      const l = sec.lead[i];
      if (l != null) {
        const hold = Math.max(1, sec.holds[i] || 1) * spb * cue.leadHold;
        this.tone(l, when, hold, cue.leadType, cue.leadGain, this.leadBus,
          { attack: 0.008, release: 0.06 });
      }

      const root = sec.bass[bar];
      if (root != null) {
        const b = sec.bassStyle;
        if (b === 'hold' && at === 0) {
          this.tone(root, when, spb * STEPS * 0.94, cue.bassType, cue.bassGain, this.musicGain,
            { attack: 0.02, release: 0.12 });
        } else if (b === 'eighths') {
          this.tone(root + (at === 4 ? 12 : 0), when, spb * 0.8, cue.bassType,
            cue.bassGain * (at === 0 || at === 4 ? 1 : 0.72), this.musicGain, { release: 0.03 });
        } else if (b === 'pulse' && at % 2 === 0) {
          this.tone(root + (at === 4 ? 12 : 0), when, spb * 1.7, cue.bassType,
            cue.bassGain * (at === 0 ? 1 : 0.8), this.musicGain, { release: 0.05 });
        } else if (b === 'offbeat' && (at === 2 || at === 6)) {
          this.tone(root, when, spb * 1.6, cue.bassType, cue.bassGain, this.musicGain, { release: 0.04 });
        } else if (b === 'march' && (at === 0 || at === 4)) {
          this.tone(root + (at === 4 ? 7 : 0), when, spb * 3.4, cue.bassType,
            cue.bassGain * (at === 0 ? 1 : 0.85), this.musicGain, { release: 0.06 });
        }
      }

      const chord = sec.chords[bar];
      if (chord && chord.length) {
        const p = sec.padStyle;
        if (p === 'hold' && at === 0) {
          this.padChord(chord, when, spb * STEPS * 0.96, cue.padGain, pass % 2 === 1 ? 1 : 0);
        } else if (p === 'offbeat' && (at === 2 || at === 6)) {
          this.padChord(chord, when, spb * 1.4, cue.padGain * 1.15, pass % 2 === 1 ? 1 : 0);
        } else if (p === 'arp') {
          const tones = chord.concat([chord[0] + 12]);
          const idx = [0, 1, 2, 1][at % 4];
          const oct = (at >= 4 ? 1 : 0) + (lift ? 1 : 0);
          this.tone(tones[idx] + 12 * oct, when, spb * 0.85, cue.padType,
            cue.padGain * 0.9, this.padBus, { detune: -5, attack: 0.01, release: 0.08 });
        }
      }

      let ch = sec.perc ? sec.perc[i % sec.perc.length] : '';
      // A fill on the last bar of a repeated pass, so a section boundary is
      // heard coming instead of arriving in the same clothes.
      if (lastBar && pass > 0 && cue.kit !== 'none' && i % STEPS >= 4) ch = 's';
      if (ch && ch !== '.') {
        const level = cue.kit === 'soft' ? 0.6 : 1;
        this.drum(ch, when, level);
      }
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
