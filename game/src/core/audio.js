(function (PG) {
  'use strict';

  // Small procedural audio: a two-voice loop plus one-shot effects.
  // Nothing ships as an audio file; all of it is oscillators.

  const CUES = {
    road: {
      bpm: 72,
      bass: [45, 45, 50, 45, 43, 43, 48, 43],
      lead: [69, 72, 76, 72, 67, 72, 74, 71],
      leadGain: 0.055, bassGain: 0.09
    },
    burden: {
      bpm: 46,
      bass: [38, 38, 36, 36],
      lead: [50, 49, 48, 47],
      leadGain: 0.02, bassGain: 0.11
    },
    gate: {
      bpm: 60,
      bass: [41, 48, 45, 48],
      lead: [65, 72, 69, 72],
      leadGain: 0.06, bassGain: 0.07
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

    music(name) {
      this.cue = name;
      if (!this.ctx) return;
      if (this._timer) { clearInterval(this._timer); this._timer = null; }
      const cue = CUES[name];
      if (!cue) return;
      this._step = 0;
      this._next = this.ctx.currentTime + 0.05;
      const spb = 60 / cue.bpm / 2;
      this._timer = setInterval(() => {
        if (!this.ctx) return;
        while (this._next < this.ctx.currentTime + 0.2) {
          const i = this._step % cue.bass.length;
          this.note(this.hz(cue.bass[i]), this._next, spb * 1.7, 'triangle', cue.bassGain, this.musicGain);
          this.note(this.hz(cue.lead[i]), this._next + spb * 0.5, spb * 0.9, 'square', cue.leadGain, this.musicGain);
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
