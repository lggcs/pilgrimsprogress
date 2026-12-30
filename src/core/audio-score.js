(function (PG) {
  'use strict';

  // The score. Each cue is a little song: a two-bar intro (bass and pad only,
  // so the lead always has somewhere to arrive from), a four-bar A phrase and a
  // four-bar B phrase that answers it. A bar is eight eighth-note steps.
  //
  //   lead    one token per step, `-` a rest, `D5:4` a note held four steps
  //   chords  one triad per bar; the pad plays these
  //   bass    one root per bar; the bassStyle decides the rhythm
  //   perc    one bar of kit: k kick, s snare, h hat, o open hat, . rest
  //
  // Tunes are keyed to the act they belong to (Act I D minor to the cross,
  // Vanity Fair in D major at 138, Doubting Castle in F minor), so a reader can
  // hear which stretch of the road they are on before reading the caption.
  PG.audioScore = {

    // Act I -- the City of Destruction to the cross.
    home: {
      bpm: 76, key: 'Dm', leadType: 'triangle', bassType: 'sine',
      padStyle: 'offbeat', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.065, bassGain: 0.075, padGain: 0.03, echo: 0.16,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'D3 F3 A3', bass: 'D2', perc: 'k.h.h.h.' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'D3 F3 A3 | Bb2 D3 F3 | F2 A2 C3 | C3 E3 G3',
          bass: 'D2 | Bb1 | F1 | C2', perc: 'k.h.h.h.',
          lead: 'A4:2 D5:2 F5:2 E5:2 | D5:2 F5:2 Bb5:2 A5:2 | G5:2 F5:2 E5:2 C5:2 | D5:4 C5:2 A4:2'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'Bb2 D3 F3 | C3 E3 G3 | D3 F3 A3 | A2 C#3 E3',
          bass: 'Bb1 | C2 | D2 | A1', perc: 'k.h.h.hs',
          lead: 'Bb4:2 D5:2 F5:2 D5:2 | E5:2 G5:2 C6:2 Bb5:2 | A5:2 F5:2 D5:2 F5:2 | E5:4 C#5:2 E5:2'
        }
      ]
    },

    street: {
      bpm: 100, key: 'Dm', leadType: 'square', bassType: 'triangle',
      padStyle: 'arp', bassStyle: 'eighths', kit: 'soft',
      leadGain: 0.045, bassGain: 0.08, padGain: 0.024,
      sections: [
        {
          name: 'intro', bars: 2, loops: 1,
          chords: 'D3 F3 A3 | D3 F3 A3', bass: 'D2 | D2',
          lead: '-:8 | D5 E5 F5:2 E5:2 D5:2', perc: 'k.h.h.h.'
        },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'D3 F3 A3 | D3 F3 A3 | Bb2 D3 F3 | C3 E3 G3',
          bass: 'D2 | D2 | Bb1 | C2', perc: 'k.h.s.h.',
          lead: 'D5:1 E5:1 F5:2 E5:1 D5:1 C#5:2 | D5:1 E5:1 F5:2 A5:4 | Bb5:2 A5:2 G5:2 F5:2 | E5:2 C#5:2 D5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'G2 Bb2 D3 | A2 C#3 E3 | D3 F3 A3 | Bb2 D3 F3',
          bass: 'G1 | A1 | D2 | Bb1', perc: 'k.h.s.hk',
          lead: 'G5:1 A5:1 Bb5:2 A5:2 G5:2 | A5:4 E5:2 C#5:2 | D5:2 F5:2 A5:4 | Bb5:2 A5:2 F5:4'
        }
      ]
    },

    pursuit: {
      bpm: 126, key: 'Dm', leadType: 'square', bassType: 'triangle',
      padStyle: 'offbeat', bassStyle: 'eighths', kit: 'full',
      leadGain: 0.042, bassGain: 0.085, padGain: 0.022,
      sections: [
        {
          name: 'intro', bars: 1, loops: 1,
          chords: 'D3 F3 A3', bass: 'D2', perc: 'k.k.k.k.', lead: '-:8'
        },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'D3 F3 A3 | Bb2 D3 F3 | G2 Bb2 D3 | A2 C#3 E3',
          bass: 'D2 | Bb1 | G1 | A1', perc: 'k.hsk.h.',
          lead: 'A4 A4 D5 D5 F5 F5 E5 D5 | E5 E5 F5 F5 G5 G5 F5 E5 | D5 D5 G5 G5 Bb5 Bb5 A5 G5 | A5:2 G5:2 E5:2 C#5:2'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'F2 A2 C3 | C3 E3 G3 | D3 F3 A3 | A2 C#3 E3',
          bass: 'F1 | C2 | D2 | A1', perc: 'k.hsk.hs',
          lead: 'F5 F5 A5 A5 C6 C6 A5 F5 | E5 E5 G5 G5 C6 C6 G5 E5 | D5 D5 F5 F5 A5 A5 F5 D5 | E5:2 G5:2 A5:4'
        }
      ]
    },

    talk: {
      bpm: 88, key: 'F', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'offbeat', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.062, bassGain: 0.078, padGain: 0.03, echo: 0.18,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'F2 A2 C3', bass: 'F2', perc: '..h...h.' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'F2 A2 C3 | C3 E3 G3 | Bb2 D3 F3 | C3 E3 G3',
          bass: 'F2 | C2 | Bb1 | C2', perc: '..h...h.',
          lead: 'C5:2 D5:2 F5:4 | E5:2 D5:2 C5:4 | D5:2 C5:2 Bb4:4 | C5:6 -:2'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'Bb2 D3 F3 | F2 A2 C3 | G2 Bb2 D3 | C3 E3 G3',
          bass: 'Bb1 | F2 | G1 | C2', perc: '..h...h.',
          lead: 'F5:4 E5:2 D5:2 | C5:4 A4:4 | Bb4:4 D5:4 | C5:6 -:2'
        }
      ]
    },

    slough: {
      bpm: 60, key: 'Dm', leadType: 'sawtooth', bassType: 'sine',
      padStyle: 'hold', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.045, bassGain: 0.082, padGain: 0.028, echo: 0.2,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'D3 F3 A3', bass: 'D2', perc: 'k...k...' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'D3 F3 A3 | Ab2 C3 Eb3 | G2 Bb2 D3 | Eb3 G3 Bb3',
          bass: 'D2 | Ab1 | G1 | Eb2', perc: 'k...k...',
          lead: 'D5:2 C#5:2 C5:2 B4:2 | Bb4:2 A4:2 Ab4:2 G4:2 | Gb4:2 F4:2 E4:2 Eb4:2 | D4:4 -:4'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'Eb3 G3 Bb3 | D3 F3 A3 | Db3 F3 Ab3 | D3 F3 A3',
          bass: 'Eb2 | D2 | Db2 | D2', perc: 'k...k..k',
          lead: 'Eb5:4 D5:4 | D5:6 -:2 | Db5:4 C5:4 | A4:4 -:4'
        }
      ]
    },

    wiseman: {
      bpm: 88, key: 'F', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'arp', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.048, bassGain: 0.082, padGain: 0.024,
      sections: [
        { name: 'intro', bars: 2, loops: 1, chords: 'F2 A2 C3 | C3 E3 G3', bass: 'F2 | C2', lead: '-:8 | -:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'F2 A2 C3 | C3 E3 G3 | Bb2 D3 F3 | C3 E3 G3',
          bass: 'F2 | C2 | Bb1 | C2', perc: 'k..h..h.',
          lead: 'A4:1 C5:1 F5:2 E5:2 D5:2 | C5:2 D5:2 E5:4 | D5:2 C5:2 Bb4:2 A4:2 | C5:4 G4:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'Bb2 D3 F3 | F2 A2 C3 | G2 Bb2 D3 | C3 E3 G3',
          bass: 'Bb1 | F2 | G1 | C2', perc: 'k..h..hs',
          lead: 'D5:2 F5:2 Bb5:4 | A5:2 F5:2 C5:4 | Bb4:2 D5:2 G5:4 | F5:2 D5:2 C5:4'
        }
      ]
    },

    evangelist: {
      bpm: 78, key: 'Dm', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'offbeat', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.062, bassGain: 0.078, padGain: 0.03, echo: 0.18,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'D3 F3 A3', bass: 'D2', perc: '..h...h.' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'D3 F3 A3 | C3 E3 G3 | Bb2 D3 F3 | A2 C#3 E3',
          bass: 'D2 | C2 | Bb1 | A1', perc: '..h...h.',
          lead: 'D5:4 F5:2 A5:2 | G5:4 F5:4 | D5:2 F5:2 Bb5:4 | A5:4 C#5:4'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'G2 Bb2 D3 | Bb2 D3 F3 | F2 A2 C3 | A2 C#3 E3',
          bass: 'G1 | Bb1 | F2 | A1', perc: '..h...hs',
          lead: 'Bb5:4 A5:2 G5:2 | F5:4 D5:4 | C5:2 D5:2 F5:4 | E5:4 -:4'
        }
      ]
    },

    gate: {
      bpm: 72, key: 'Am', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'hold', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.065, bassGain: 0.078, padGain: 0.028, echo: 0.2,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'A2 C3 E3', bass: 'A1', perc: 'k...s...' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'A2 C3 E3 | F2 A2 C3 | C3 E3 G3 | E2 G#2 B2',
          bass: 'A1 | F1 | C2 | E1', perc: 'k...s...',
          lead: 'E5:4 C5:4 | D5:2 C5:2 A4:4 | B4:4 C5:2 E5:2 | D5:8'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'D3 F3 A3 | A2 C3 E3 | F2 A2 C3 | E2 G#2 B2',
          bass: 'D2 | A1 | F1 | E1', perc: 'k...s..s',
          lead: 'F5:4 E5:4 | C5:4 A4:4 | D5:2 E5:2 F5:4 | E5:4 G#4:4'
        }
      ]
    },

    parlour: {
      bpm: 80, key: 'F', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'arp', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.048, bassGain: 0.08, padGain: 0.024,
      sections: [
        { name: 'intro', bars: 2, loops: 1, chords: 'F2 A2 C3 | Bb2 D3 F3', bass: 'F2 | Bb1', lead: '-:8 | -:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'F2 A2 C3 | Bb2 D3 F3 | C3 E3 G3 | F2 A2 C3',
          bass: 'F2 | Bb1 | C2 | F2', perc: 'h...h...',
          lead: 'F5:2 A5:2 C6:4 | Bb5:2 A5:2 G5:4 | A5:2 G5:2 F5:2 E5:2 | F5:6 -:2'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'D3 F3 A3 | G2 Bb2 D3 | Bb2 D3 F3 | C3 E3 G3',
          bass: 'D2 | G1 | Bb1 | C2', perc: 'h...h..s',
          lead: 'D5:2 F5:2 A5:4 | G5:4 Bb5:4 | A5:2 G5:2 F5:2 D5:2 | C5:4 E5:4'
        }
      ]
    },

    hill: {
      bpm: 76, key: 'C', leadType: 'triangle', bassType: 'sine',
      padStyle: 'arp', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.062, bassGain: 0.078, padGain: 0.03, echo: 0.2,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'C3 E3 G3', bass: 'C2', perc: 'h...h...' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'C3 E3 G3 | A2 C3 E3 | F2 A2 C3 | G2 B2 D3',
          bass: 'C2 | A1 | F1 | G1', perc: 'h...h...',
          lead: 'E5:4 F5:4 | G5:4 A5:4 | C6:4 B5:2 A5:2 | G5:4 E5:4'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'F2 A2 C3 | G2 B2 D3 | C3 E3 G3 | G2 B2 D3',
          bass: 'F1 | G1 | C2 | G1', perc: 'h...h..s',
          lead: 'D5:2 E5:2 F5:2 A5:2 | B5:4 D6:4 | C6:4 G5:4 | D5:4 -:4'
        }
      ]
    },

    stable: {
      bpm: 100, key: 'G', leadType: 'square', bassType: 'triangle',
      padStyle: 'arp', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.042, bassGain: 0.082, padGain: 0.024,
      sections: [
        { name: 'intro', bars: 2, loops: 1, chords: 'G2 B2 D3 | C3 E3 G3', bass: 'G2 | C2', lead: '-:8 | -:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'G2 B2 D3 | C3 E3 G3 | D3 F#3 A3 | G2 B2 D3',
          bass: 'G2 | C2 | D2 | G2', perc: 'k.hsk.hs',
          lead: 'B4:1 D5:1 G5:2 F#5:2 G5:2 | E5:2 D5:2 C5:4 | D5:1 E5:1 F#5:2 A5:2 G5:2 | F#5:2 D5:2 G5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'E3 G3 B3 | C3 E3 G3 | G2 B2 D3 | D3 F#3 A3',
          bass: 'E2 | C2 | G2 | D2', perc: 'k.hsk.hk',
          lead: 'B4:2 E5:2 G5:4 | A5:2 G5:2 E5:4 | D5:2 E5:2 G5:4 | F#5:2 A5:2 D5:4'
        }
      ]
    },

    washhouse: {
      bpm: 96, key: 'Bb', leadType: 'square', bassType: 'triangle',
      padStyle: 'arp', bassStyle: 'eighths', kit: 'full',
      leadGain: 0.042, bassGain: 0.085, padGain: 0.022,
      sections: [
        { name: 'intro', bars: 2, loops: 1, chords: 'Bb2 D3 F3 | Eb3 G3 Bb3', bass: 'Bb1 | Eb2', lead: '-:8 | -:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'Bb2 D3 F3 | Eb3 G3 Bb3 | F2 A2 C3 | Bb2 D3 F3',
          bass: 'Bb1 | Eb2 | F2 | Bb1', perc: 'k.hsk.hs',
          lead: 'D5:1 F5:1 Bb5:2 A5:2 Bb5:2 | G5:2 F5:2 Eb5:4 | F5:1 G5:1 A5:2 C6:2 Bb5:2 | A5:2 F5:2 Bb5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'G2 Bb2 D3 | Eb3 G3 Bb3 | F2 A2 C3 | Bb2 D3 F3',
          bass: 'G1 | Eb2 | F2 | Bb1', perc: 'k.hsk.hk',
          lead: 'D5:2 G5:2 Bb5:4 | C6:2 Bb5:2 G5:4 | A5:2 G5:2 F5:4 | D5:2 F5:2 Bb5:4'
        }
      ]
    },

    kitchen: {
      bpm: 104, key: 'F', leadType: 'square', bassType: 'triangle',
      padStyle: 'offbeat', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.04, bassGain: 0.08, padGain: 0.022,
      sections: [
        { name: 'intro', bars: 2, loops: 1, chords: 'F2 A2 C3 | Bb2 D3 F3', bass: 'F2 | Bb1', lead: '-:8 | -:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'F2 A2 C3 | Bb2 D3 F3 | F2 A2 C3 | C3 E3 G3',
          bass: 'F2 | Bb1 | F2 | C2', perc: 'h...h...',
          lead: 'C5:1 D5:1 F5:2 A5:2 F5:2 | Bb5:2 A5:2 G5:4 | A5:2 G5:2 F5:2 D5:2 | C5:4 E5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'D3 F3 A3 | Bb2 D3 F3 | F2 A2 C3 | C3 E3 G3',
          bass: 'D2 | Bb1 | F2 | C2', perc: 'h...h..k',
          lead: 'D5:2 F5:2 A5:4 | Bb5:4 A5:2 G5:2 | F5:2 A5:2 C6:4 | B5:2 G5:2 E5:4'
        }
      ]
    },

    armoury: {
      bpm: 112, key: 'Dm', leadType: 'square', bassType: 'triangle',
      padStyle: 'offbeat', bassStyle: 'march', kit: 'full',
      leadGain: 0.042, bassGain: 0.095, padGain: 0.024,
      sections: [
        { name: 'intro', bars: 2, loops: 1, chords: 'D3 F3 A3 | D3 F3 A3', bass: 'D2 | D2', perc: 'k.k.k.k.', lead: '-:8 | -:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'D3 F3 A3 | D3 F3 A3 | Bb2 D3 F3 | A2 C#3 E3',
          bass: 'D2 | D2 | Bb1 | A1', perc: 'k.hsk.hs',
          lead: 'D5 D5 F5 F5 A5 A5 F5 D5 | D5:2 E5:2 F5:4 | Bb5 Bb5 A5 A5 G5 G5 F5 F5 | E5:2 C#5:2 D5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'F2 A2 C3 | C3 E3 G3 | D3 F3 A3 | A2 C#3 E3',
          bass: 'F1 | C2 | D2 | A1', perc: 'k.hsk.hk',
          lead: 'A5 A5 C6 C6 A5 A5 F5 F5 | G5:2 E5:2 C5:4 | D5 D5 F5 F5 A5 A5 D6 D6 | C#6:2 A5:2 E5:4'
        }
      ]
    },

    // Act II -- the valleys.
    humiliation: {
      bpm: 66, key: 'Em', leadType: 'triangle', bassType: 'sine',
      padStyle: 'offbeat', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.058, bassGain: 0.08, padGain: 0.028, echo: 0.2,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'E2 G2 B2', bass: 'E2', perc: '..h...h.' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'E2 G2 B2 | C3 E3 G3 | A2 C3 E3 | B2 D#3 F#3',
          bass: 'E2 | C2 | A1 | B1', perc: '..h...h.',
          lead: 'B4:4 G4:4 | A4:4 E4:4 | C5:4 B4:4 | B4:6 -:2'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'G2 B2 D3 | D3 F#3 A3 | E2 G2 B2 | B2 D#3 F#3',
          bass: 'G1 | D2 | E2 | B1', perc: '..h...hs',
          lead: 'D5:4 B4:4 | A4:4 F#4:4 | G4:4 B4:4 | A4:4 D#4:4'
        }
      ]
    },

    shadow: {
      bpm: 60, key: 'Dm', leadType: 'pulse', bassType: 'sine',
      padStyle: 'hold', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.05, bassGain: 0.082, padGain: 0.03, echo: 0.24,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'D3 F3 A3', bass: 'D2', perc: 'k.......' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'D3 F3 A3 | Ab2 C3 Eb3 | D3 F3 A3 | Bb2 D3 F3',
          bass: 'D2 | Ab1 | D2 | Bb1', perc: 'k.......',
          lead: 'D5:6 C#5:2 | C5:6 B4:2 | Bb4:6 A4:2 | Ab4:6 G4:2'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'D3 F3 A3 | Eb3 G3 Bb3 | D3 F3 A3 | A2 C#3 E3',
          bass: 'D2 | Eb2 | D2 | A1', perc: 'k......k',
          lead: 'F4:8 | Eb4:8 | D4:8 | C#4:8'
        }
      ]
    },

    // The wilderness. It is the same tonic as the fair that follows -- D -- but in
    // dorian, with the natural sixth, so the tune wanders rather than settles. The
    // fair will take that same D and put a major third under it at 138, and the
    // change of mode is the town arriving: the road has been this key all along and
    // has only now decided what to do with it. Quiet cue, one pass a section.
    approach: {
      bpm: 78, key: 'Dm', leadType: 'triangle', bassType: 'sine',
      padStyle: 'offbeat', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.054, bassGain: 0.078, padGain: 0.028, echo: 0.18,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'D3 F3 A3', bass: 'D2', perc: 'h...h...' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'D3 F3 A3 | C3 E3 G3 | D3 F3 A3 | A2 C3 E3',
          bass: 'D2 | C2 | D2 | A1', perc: 'h...h...',
          lead: 'D5:4 A4:2 C5:2 | D5:2 E5:2 G5:4 | F5:2 E5:2 D5:2 C5:2 | A4:4 -:4'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'F2 A2 C3 | G2 B2 D3 | A2 C3 E3 | D3 F3 A3',
          bass: 'F1 | G1 | A1 | D2', perc: 'h...h..s',
          lead: 'F5:2 A5:2 C6:2 A5:2 | B5:4 D6:2 B5:2 | C6:2 B5:2 A5:2 G5:2 | D5:4 -:4'
        }
      ]
    },

    // Act III -- the fair and the court.
    vanity: {
      bpm: 138, key: 'D', leadType: 'square', bassType: 'triangle',
      padStyle: 'offbeat', bassStyle: 'eighths', kit: 'full',
      leadGain: 0.04, bassGain: 0.09, padGain: 0.022,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'D3 F#3 A3', bass: 'D2', perc: 'k.k.k.k.', lead: '-:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'D3 F#3 A3 | G2 B2 D3 | A2 C#3 E3 | D3 F#3 A3',
          bass: 'D2 | G2 | A2 | D2', perc: 'k.hks.hk',
          lead: 'D5 A5 D6 A5 F#5 A5 D6 A5 | B5 A5 G5 A5 B5 A5 G5 F#5 | A5:2 C#6:2 E6:4 | D6:2 A5:2 F#5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'B2 D3 F#3 | G2 B2 D3 | A2 C#3 E3 | D3 F#3 A3',
          bass: 'B1 | G2 | A2 | D2', perc: 'k.hks.hs',
          lead: 'F#5 A5 B5 A5 F#5 D5 B4 D5 | G5 B5 D6 B5 G5 D5 B4 D5 | A5 C#6 E6 C#6 A5 E5 C#5 E5 | D6:4 F#5:2 A5:2'
        }
      ]
    },

    court: {
      bpm: 72, key: 'Cm', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'hold', bassStyle: 'hold', kit: 'soft',
      leadGain: 0.05, bassGain: 0.1, padGain: 0.028, echo: 0.26,
      sections: [
        {
          name: 'intro', bars: 2, loops: 1,
          chords: 'C3 Eb3 G3 | C3 Eb3 G3', bass: 'C2 | C2', perc: 'k...s...', lead: '-:8 | -:8'
        },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'C3 Eb3 G3 | Ab2 C3 Eb3 | F2 Ab2 C3 | G2 B2 D3',
          bass: 'C2 | Ab1 | F1 | G1', perc: 'k...s...',
          lead: 'G4:4 Eb4:4 | F4:4 C4:4 | Ab4:4 F4:4 | G4:8'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'C3 Eb3 G3 | C3 Eb3 G3 | Ab2 C3 Eb3 | G2 B2 D3',
          bass: 'C2 | C2 | Ab1 | G1', perc: 'k...s..s',
          lead: 'Eb5:4 D5:4 | C5:4 G4:4 | Ab4:4 Eb4:4 | D4:4 B3:4'
        }
      ]
    },

    // Act IV -- the plain of ease, the by-path, the castle.
    road: {
      bpm: 92, key: 'A', leadType: 'square', bassType: 'triangle',
      padStyle: 'arp', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.048, bassGain: 0.082, padGain: 0.024,
      sections: [
        { name: 'intro', bars: 2, loops: 1, chords: 'A2 C#3 E3 | E2 G#2 B2', bass: 'A1 | E2', lead: '-:8 | -:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'A2 C#3 E3 | E2 G#2 B2 | F#2 A2 C#3 | D3 F#3 A3',
          bass: 'A1 | E2 | F#2 | D2', perc: 'h...h...',
          lead: 'C#5:2 E5:2 A5:4 | G#5:2 F#5:2 E5:4 | F#5:2 A5:2 C#6:4 | D6:2 C#6:2 A5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'D3 F#3 A3 | A2 C#3 E3 | E2 G#2 B2 | A2 C#3 E3',
          bass: 'D2 | A1 | E2 | A1', perc: 'h...h..s',
          lead: 'F#5:4 E5:2 D5:2 | C#5:4 E5:4 | B4:2 C#5:2 E5:4 | A4:4 -:4'
        }
      ]
    },

    bypath: {
      bpm: 84, key: 'G', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'arp', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.046, bassGain: 0.082, padGain: 0.024,
      sections: [
        { name: 'intro', bars: 2, loops: 1, chords: 'G2 B2 D3 | C3 E3 G3', bass: 'G2 | C2', lead: '-:8 | -:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'G2 B2 D3 | C3 E3 G3 | G2 B2 D3 | D3 F#3 A3',
          bass: 'G2 | C2 | G2 | D2', perc: 'h...h...',
          lead: 'D5:2 G5:2 B5:4 | C6:2 B5:2 A5:4 | G5:2 B5:2 D6:4 | A5:2 F#5:2 D5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'C3 E3 G3 | F2 A2 C3 | G2 B2 D3 | D3 F#3 A3',
          bass: 'C2 | F1 | G2 | D2', perc: 'h...h..s',
          lead: 'E5:2 G5:2 C6:4 | F5:2 A5:2 C6:4 | B5:2 D6:2 B5:4 | A5:2 G5:2 F#5:4'
        }
      ]
    },

    castle: {
      bpm: 60, key: 'Fm', leadType: 'sawtooth', bassType: 'sine',
      padStyle: 'hold', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.045, bassGain: 0.092, padGain: 0.03, echo: 0.24,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'F2 Ab2 C3', bass: 'F1', perc: '........' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'F2 Ab2 C3 | Db3 F3 Ab3 | F2 Ab2 C3 | C3 E3 G3',
          bass: 'F1 | Db2 | F1 | C2', perc: '..h...h.',
          lead: 'Ab4:4 F4:4 | Db4:4 Ab3:4 | F4:4 C4:4 | C4:6 -:2'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'Db3 F3 Ab3 | Ab2 C3 Eb3 | Eb3 G3 Bb3 | C3 E3 G3',
          bass: 'Db2 | Ab1 | Eb2 | C2', perc: '..h...hk',
          lead: 'C5:4 Ab4:4 | Eb5:4 C5:4 | Bb4:4 G4:4 | G4:4 C4:4'
        }
      ]
    },

    // Act V -- the mountains, the enchanted ground, Beulah.
    mountains: {
      bpm: 80, key: 'G', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'arp', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.062, bassGain: 0.078, padGain: 0.03, echo: 0.2,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'G2 B2 D3', bass: 'G1', perc: 'h...h...' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'G2 B2 D3 | C3 E3 G3 | G2 B2 D3 | D3 F#3 A3',
          bass: 'G1 | C2 | G1 | D2', perc: 'h...h...',
          lead: 'D5:4 G5:4 | A5:2 G5:2 E5:4 | G5:4 D5:4 | E5:4 D5:4'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'E3 G3 B3 | C3 E3 G3 | G2 B2 D3 | D3 F#3 A3',
          bass: 'E2 | C2 | G1 | D2', perc: 'h...h..s',
          lead: 'B4:4 E5:4 | G5:4 E5:4 | D5:4 B4:4 | A4:4 F#4:4'
        }
      ]
    },

    ground: {
      bpm: 66, key: 'D', leadType: 'triangle', bassType: 'sine',
      padStyle: 'offbeat', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.06, bassGain: 0.08, padGain: 0.03, echo: 0.2,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'D3 F#3 A3', bass: 'D2', perc: '..h...h.' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'D3 F#3 A3 | D3 F#3 A3 | G2 B2 D3 | D3 F#3 A3',
          bass: 'D2 | D2 | G1 | D2', perc: '..h...h.',
          lead: 'A4:2 D5:2 F#5:4 | E5:2 D5:2 A4:4 | G4:2 B4:2 D5:4 | A4:8'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'D3 F#3 A3 | G2 B2 D3 | D3 F#3 A3 | D3 F#3 A3',
          bass: 'D2 | G1 | D2 | D2', perc: '..h...hs',
          lead: 'D6:4 A5:4 | B5:4 G5:4 | A5:4 F#5:4 | D5:8'
        }
      ]
    },

    beulah: {
      bpm: 80, key: 'D', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'hold', bassStyle: 'hold', kit: 'soft',
      leadGain: 0.052, bassGain: 0.088, padGain: 0.028, echo: 0.26,
      sections: [
        { name: 'intro', bars: 2, loops: 1, chords: 'D3 F#3 A3 | G2 B2 D3', bass: 'D2 | G2', lead: '-:8 | -:8' },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'D3 F#3 A3 | G2 B2 D3 | B2 D3 F#3 | A2 C#3 E3',
          bass: 'D2 | G2 | B1 | A2', perc: 'h...h...',
          lead: 'A4:2 D5:2 F#5:4 | G5:2 F#5:2 D5:4 | F#5:2 A5:2 B5:4 | C#6:2 B5:2 A5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'G2 B2 D3 | D3 F#3 A3 | A2 C#3 E3 | D3 F#3 A3',
          bass: 'G2 | D2 | A2 | D2', perc: 'h...h..s',
          lead: 'B5:4 D6:4 | A5:4 F#5:4 | E5:2 G5:2 A5:4 | D5:4 -:4'
        }
      ]
    },

    // Act VI -- the river and the city.
    river: {
      bpm: 66, key: 'Am', leadType: 'triangle', bassType: 'sine',
      padStyle: 'arp', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.06, bassGain: 0.088, padGain: 0.03, echo: 0.2,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'A2 C3 E3', bass: 'A1', perc: 'k...h...' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'A2 C3 E3 | E2 G#2 B2 | F2 A2 C3 | G2 B2 D3',
          bass: 'A1 | E2 | F1 | G1', perc: 'k...h...',
          lead: 'E5:2 A5:2 C6:2 B5:2 | B5:2 G5:2 E5:4 | F5:2 A5:2 C6:2 A5:2 | G5:2 B5:2 D6:4'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'D3 F3 A3 | A2 C3 E3 | F2 A2 C3 | E2 G#2 B2',
          bass: 'D2 | A1 | F1 | E1', perc: 'k...h..s',
          lead: 'D6:2 C6:2 A5:4 | B5:2 A5:2 E5:4 | F5:2 G5:2 A5:4 | G#5:4 B5:4'
        }
      ]
    },

    city: {
      bpm: 100, key: 'C', leadType: 'square', bassType: 'triangle',
      padStyle: 'hold', bassStyle: 'pulse', kit: 'full',
      leadGain: 0.048, bassGain: 0.09, padGain: 0.026, echo: 0.24,
      sections: [
        {
          name: 'intro', bars: 2, loops: 1,
          chords: 'C3 E3 G3 | F2 A2 C3', bass: 'C2 | F1', perc: 'k...s...', lead: '-:8 | -:8'
        },
        {
          name: 'a', bars: 4, loops: 2,
          chords: 'C3 E3 G3 | A2 C3 E3 | F2 A2 C3 | G2 B2 D3',
          bass: 'C2 | A1 | F1 | G1', perc: 'k.h.s.h.',
          lead: 'C5:2 E5:2 G5:4 | A5:2 G5:2 E5:4 | F5:2 A5:2 C6:4 | B5:2 G5:2 D5:4'
        },
        {
          name: 'b', bars: 4, loops: 2,
          chords: 'F2 A2 C3 | G2 B2 D3 | C3 E3 G3 | C3 E3 G3',
          bass: 'F1 | G1 | C2 | C2', perc: 'k.h.s.hk',
          lead: 'A5 C6 F6 C6 A5 F5 A5 C6 | B5 D6 G6 D6 B5 G5 B5 D6 | E6 C6 G5 C6 E6 G6 C6 E6 | C6:4 -:2 -:2'
        }
      ]
    },

    // The turn: the burden falls at the cross, the fight is won, the key turns,
    // the bank beyond the river is in sight.
    relief: {
      bpm: 80, key: 'D', leadType: 'triangle', bassType: 'triangle',
      padStyle: 'offbeat', bassStyle: 'pulse', kit: 'soft',
      leadGain: 0.065, bassGain: 0.078, padGain: 0.03, echo: 0.18,
      sections: [
        { name: 'intro', bars: 1, loops: 1, chords: 'D3 F#3 A3', bass: 'D2', perc: 'h...h...' },
        {
          name: 'a', bars: 4, loops: 1,
          chords: 'D3 F#3 A3 | G2 B2 D3 | B2 D3 F#3 | A2 C#3 E3',
          bass: 'D2 | G2 | B1 | A2', perc: 'h...h...',
          lead: 'F#5:4 E5:4 | D5:4 G5:4 | A5:4 F#5:4 | E5:6 -:2'
        },
        {
          name: 'b', bars: 4, loops: 1,
          chords: 'G2 B2 D3 | A2 C#3 E3 | D3 F#3 A3 | A2 C#3 E3',
          bass: 'G2 | A2 | D2 | A2', perc: 'h...h..s',
          lead: 'B5:4 A5:4 | C#6:4 A5:4 | D6:4 A5:4 | E6:4 C#6:4'
        }
      ]
    }
  };
})(window.PG);
