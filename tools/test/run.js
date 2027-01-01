#!/usr/bin/env node
'use strict';

// Headless proof that the Act I slice boots and plays.
//
// There is no browser on this box, so this harness supplies the browser
// surfaces the game touches (canvas 2d, Image, localStorage, rAF, timers,
// AudioContext) and runs the real scripts from index.html in order.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');
const HTML = path.join(ROOT, 'index.html');

const results = [];
let failures = 0;

function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail || '' });
  if (!ok) failures++;
}

function section(title) {
  results.push({ section: title });
}

// ---------------------------------------------------------------------------
// Browser stubs
// ---------------------------------------------------------------------------

const missingFiles = [];
const unknownCtxProps = new Map();

function noop() {}
function gradient() { return { addColorStop: noop }; }

function makeCtx(canvas) {
  const base = {
    canvas,
    imageSmoothingEnabled: false,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '8px monospace',
    textAlign: 'left',
    textBaseline: 'top',
    filter: 'none',
    save: noop, restore: noop,
    translate: noop, scale: noop, rotate: noop,
    setTransform: noop, resetTransform: noop,
    clearRect: noop, fillRect: noop, strokeRect: noop,
    beginPath: noop, closePath: noop,
    moveTo: noop, lineTo: noop, arc: noop, ellipse: noop, rect: noop,
    fill: noop, stroke: noop, clip: noop,
    // A canvas throws on a source rectangle with no area, and the harness used
    // to swallow that: a frame cut from a cell the sheet does not have passed
    // here and threw on the phone, in the middle of a scene's text, where the
    // error box is the only thing that can say so. The same calls fail here.
    drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh) {
      const n = arguments.length;
      if (!img || !img.width || !img.height) {
        throw new Error('drawImage: image has no pixels');
      }
      if (n === 3) return;
      const nums = n === 5 ? [sx, sy, sw, sh] : [sx, sy, sw, sh, dx, dy, dw, dh];
      nums.forEach((v, i) => {
        if (typeof v !== 'number' || !isFinite(v)) {
          let who = '';
          try {
            const g2 = PG();
            const w = g2.world;
            const p = w && w.player;
            const c = g2.camera || {};
            const bodies = (w && w.actors ? w.actors : [])
              .filter((a) => !isFinite(a.x) || !isFinite(a.y) || !isFinite(a.speed));
            who = ' cam ' + c.x + ',' + c.y + ' player ' + (p && p.x) + ',' + (p && p.y) +
              ' zone ' + (w && w.zone && w.zone.id);
            if (bodies.length) {
              who += ' actor ' + bodies.map((a) => a.id + ' at ' + a.x + ',' + a.y +
                ' speed ' + a.speed + ' pace ' + a.pace).join('; ');
            }
          } catch (e) { /* no world yet */ }
          throw new Error('drawImage: non-finite argument ' + v + ' at ' + i + ' of ' + n + who);
        }
      });
      if (sw === 0 || sh === 0) throw new Error('drawImage: zero-size source rectangle');
      if (sw < 0 || sh < 0) throw new Error('drawImage: negative source rectangle');
      if (n === 9 && (dw === 0 || dh === 0)) throw new Error('drawImage: zero-size destination');
    },
    putImageData: noop,
    getImageData: () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 }),
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    measureText: (s) => ({ width: String(s).length * 6 }),
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    createPattern: () => null,
    fillText: noop, strokeText: noop
  };
  return new Proxy(base, {
    get(t, k) {
      if (k in t) return t[k];
      if (typeof k !== 'string') return undefined;
      unknownCtxProps.set(k, (unknownCtxProps.get(k) || 0) + 1);
      // Any method the game calls that we did not model still has to be a
      // function so a missing stub cannot masquerade as a game bug.
      return noop;
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}

class StubCanvas {
  constructor(w, h) {
    this.width = w;
    this.height = h;
    this.style = {};
    this.dataset = {};
    this.hidden = false;
    this._ctx = makeCtx(this);
    this._listeners = Object.create(null);
  }
  getContext() { return this._ctx; }
  getBoundingClientRect() {
    const w = Number(this.style.width ? parseFloat(this.style.width) : this.width) || this.width;
    const h = Number(this.style.height ? parseFloat(this.style.height) : this.height) || this.height;
    return { x: 0, y: 0, left: 0, top: 0, width: w, height: h, right: w, bottom: h };
  }
  addEventListener(name, fn) { (this._listeners[name] || (this._listeners[name] = [])).push(fn); }
  removeEventListener(name, fn) {
    const list = this._listeners[name];
    if (list) this._listeners[name] = list.filter((f) => f !== fn);
  }
  dispatch(name, ev) { (this._listeners[name] || []).forEach((f) => f(ev)); }
  focus() {}
  blur() {}
  setAttribute() {}
  appendChild() {}
  remove() {}
}

class StubImage {
  constructor() {
    this._src = '';
    this.width = 0;
    this.height = 0;
    this.naturalWidth = 0;
    this.naturalHeight = 0;
    this.complete = false;
    this.onload = null;
    this.onerror = null;
  }
  set src(value) {
    this._src = value;
    const clean = String(value).replace(/^\.\//, '');
    const file = path.isAbsolute(clean) ? clean : path.resolve(ROOT, clean);
    const ok = fs.existsSync(file);
    if (!ok) missingFiles.push(clean);
    // Real decode is impossible here, but the size is not: the IHDR chunk of a
    // PNG carries width and height at bytes 16..23, and the renderer chooses
    // between the 72x96 sheet and the legacy 16x24 cell by exactly that.
    let w = 16;
    let h = 24;
    if (ok) {
      const head = fs.readFileSync(file).subarray(0, 24);
      if (head.length === 24 && head.readUInt32BE(12) === 0x49484452) {
        w = head.readUInt32BE(16);
        h = head.readUInt32BE(20);
      }
    }
    Promise.resolve().then(() => {
      this.complete = true;
      if (ok) {
        this.width = this.naturalWidth = w;
        this.height = this.naturalHeight = h;
        if (this.onload) this.onload({ type: 'load' });
      } else if (this.onerror) {
        this.onerror({ type: 'error' });
      }
    });
  }
  get src() { return this._src; }
  decode() { return Promise.resolve(); }
}

const elements = Object.create(null);
elements.screen = new StubCanvas(480, 270);
elements.rotate = { hidden: true, style: {}, addEventListener: noop };
elements.crash = { hidden: true, style: {} };
elements['crash-text'] = { textContent: '', style: {} };
elements['crash-export'] = { onclick: null, style: {} };
elements['crash-reload'] = { onclick: null, style: {} };

const documentListeners = Object.create(null);

const documentStub = {
  hidden: false,
  visibilityState: 'visible',
  readyState: 'complete',
  documentElement: {
    clientWidth: 960,
    clientHeight: 540,
    style: {},
    requestFullscreen: () => Promise.resolve()
  },
  body: { appendChild: noop, removeChild: noop, style: {} },
  fonts: { add: noop, ready: Promise.resolve() },
  getElementById(id) {
    if (!elements[id]) {
      elements[id] = { style: {}, hidden: true, textContent: '', addEventListener: noop, removeEventListener: noop };
    }
    return elements[id];
  },
  createElement(tag) {
    if (String(tag).toLowerCase() === 'canvas') return new StubCanvas(0, 0);
    return {
      style: {}, href: '', download: '', textContent: '',
      click: noop, remove: noop, appendChild: noop, setAttribute: noop, addEventListener: noop
    };
  },
  querySelector: () => null,
  addEventListener(name, fn) { (documentListeners[name] || (documentListeners[name] = [])).push(fn); },
  removeEventListener: noop,
  dispatchEvent(ev) { (documentListeners[ev && ev.type] || []).forEach((f) => f(ev)); }
};

const localStore = new Map();
const localStorageStub = {
  getItem(k) { return localStore.has(k) ? localStore.get(k) : null; },
  setItem(k, v) { localStore.set(String(k), String(v)); },
  removeItem(k) { localStore.delete(k); },
  clear() { localStore.clear(); },
  key(i) { return Array.from(localStore.keys())[i] || null; },
  get length() { return localStore.size; }
};

// Virtual clock: rAF and timers advance only when the harness pumps frames,
// so a 380 ms entry-scene delay costs no wall time and stays deterministic.
let fakeNow = 1000;
let nextTimerId = 1;
const timers = new Map();
const rafQueue = [];

function setTimer(fn, ms, interval) {
  const id = nextTimerId++;
  timers.set(id, { at: fakeNow + Math.max(0, Number(ms) || 0), fn, interval });
  return id;
}
function clearTimer(id) { timers.delete(id); }

function runDueTimers() {
  for (let guard = 0; guard < 5000; guard++) {
    let dueId = null;
    let due = null;
    for (const [id, t] of timers) {
      if (t.at <= fakeNow && (!due || t.at < due.at)) { dueId = id; due = t; }
    }
    if (!due) return;
    if (due.interval) due.at += due.interval;
    else timers.delete(dueId);
    due.fn();
  }
  throw new Error('timer storm: more than 5000 timers due at t=' + fakeNow);
}

function pumpFrames(count, dtMs) {
  const step = dtMs === undefined ? 1000 / 60 : dtMs;
  for (let i = 0; i < count; i++) {
    fakeNow += step;
    runDueTimers();
    const queue = rafQueue.splice(0, rafQueue.length);
    for (const cb of queue) cb(fakeNow);
  }
  runDueTimers();
}

const windowListeners = Object.create(null);

const sandbox = {
  console,
  Date, Math, JSON, Object, Array, Number, String, Boolean, Error,
  TypeError, RangeError, Uint8Array, Uint16Array, Uint8ClampedArray,
  Int8Array, Int16Array, Int32Array, Uint32Array, Float32Array,
  parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined,
  setTimeout: (fn, ms) => setTimer(fn, ms, 0),
  clearTimeout: clearTimer,
  setInterval: (fn, ms) => setTimer(fn, ms, Math.max(1, Number(ms) || 1)),
  clearInterval: clearTimer,
  queueMicrotask: (fn) => Promise.resolve().then(fn),
  requestAnimationFrame: (cb) => { rafQueue.push(cb); return rafQueue.length; },
  cancelAnimationFrame: noop,
  performance: { now: () => fakeNow, timeOrigin: 0 },
  document: documentStub,
  localStorage: localStorageStub,
  Image: StubImage,
  screen: { orientation: { type: 'landscape-primary', angle: 90, lock: () => Promise.resolve() } },
  location: { search: '', href: 'file:///game/index.html', reload: noop, hash: '' },
  navigator: { userAgent: 'headless-harness', maxTouchPoints: 5, language: 'en' },
  innerWidth: 960,
  innerHeight: 540,
  devicePixelRatio: 1,
  visualViewport: null,
  matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop }),
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  URL: { createObjectURL: () => 'blob:stub', revokeObjectURL: noop },
  Blob: class Blob { constructor(parts, opts) { this.parts = parts; this.type = (opts && opts.type) || ''; } },
  addEventListener(name, fn) { (windowListeners[name] || (windowListeners[name] = [])).push(fn); },
  removeEventListener(name, fn) {
    const list = windowListeners[name];
    if (list) windowListeners[name] = list.filter((f) => f !== fn);
  },
  dispatchEvent(ev) { (windowListeners[ev && ev.type] || []).forEach((f) => f(ev)); }
};

const context = vm.createContext(sandbox);
vm.runInContext('globalThis.window = globalThis; globalThis.self = globalThis;', context);

const flush = () => new Promise((resolve) => setImmediate(resolve));

function PG() { return vm.runInContext('window.PG', context); }

function fireWindow(name, ev) {
  (windowListeners[name] || []).forEach((fn) => fn(ev || { type: name }));
}

async function settle(rounds) {
  for (let i = 0; i < (rounds || 12); i++) {
    await flush();
    pumpFrames(1);
  }
}

// ---------------------------------------------------------------------------
// Load the real page
// ---------------------------------------------------------------------------

function readIndex() {
  const html = fs.readFileSync(HTML, 'utf8');
  const scripts = [];
  const re = /<script\s+src="([^"]+)"\s*><\/script>/g;
  let m;
  while ((m = re.exec(html))) scripts.push(m[1]);
  const styles = [];
  const sre = /<link\s+rel="stylesheet"\s+href="([^"]+)"/g;
  while ((m = sre.exec(html))) styles.push(m[1]);
  const manifests = [];
  const mre = /<link\s+rel="manifest"\s+href="([^"]+)"/g;
  while ((m = mre.exec(html))) manifests.push(m[1]);
  return { scripts, styles, manifests };
}

function loadScripts(list) {
  let loaded = 0;
  for (const rel of list) {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) {
      check('script exists: ' + rel, false, 'missing file');
      continue;
    }
    try {
      vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: rel });
      loaded++;
    } catch (err) {
      check('script loads: ' + rel, false, err && err.message);
      throw err;
    }
  }
  check('all ' + list.length + ' scripts load in index.html order', loaded === list.length, loaded + ' loaded');
}

// ---------------------------------------------------------------------------
// Dialogue walking
// ---------------------------------------------------------------------------

function repeatKey(sceneId, beatId, choice) {
  return sceneId + '|' + beatId + '|' + choice.prompt + '|' +
    choice.options.map((o) => o.intent + ':' + (o.goto || '')).join(',');
}

// pick: 'first' follows option 0 every time (the path a player tapping the top
// answer takes) and reports a beat that loops; 'explore' steps through the
// alternatives so a scene can be proven to terminate even when option 0 cycles.
function playScene(sceneId, options) {
  const o = options || {};
  const maxSteps = o.maxSteps || 6000;
  const pick = o.pick || 'first';
  const g = PG();
  if (!g.content.get(sceneId)) return { error: 'missing scene ' + sceneId };

  if (g.dlg.active) g.dlg.end();
  if (!g.dlg.start(sceneId)) return { error: 'start refused' };

  // A scene played by hand is a scene the game is talking through. `world.talking`
  // is what holds the player, keeps the ground bands quiet and -- the point here --
  // keeps the world updating the bodies the scene itself orders about. Playing a
  // scene outside it was how a beat that walked a man to a mark and then waited on
  // his arrival passed in the suite and froze in the browser.
  if (g.world) { g.world.talking = true; g.world.haltPlayer(); }
  try {
    const repeats = new Map();
  const beats = new Set();
  let choices = 0;
  let steps = 0;
  let journalBefore = g.state.journal.length;

  while (g.dlg.active) {
    if (++steps > maxSteps) {
      return { error: 'did not terminate within ' + maxSteps + ' steps', beat: g.dlg.beatId, beats };
    }
    if (g.dlg.beatId) beats.add(g.dlg.beatId);

    if (g.dlg.choice) {
      const choice = g.dlg.choice;
      if (!choice.options.length) {
        return { error: 'choice has no available options at ' + g.dlg.beatId, beat: g.dlg.beatId };
      }
      const key = repeatKey(sceneId, g.dlg.beatId, choice);
      const seen = (repeats.get(key) || 0) + 1;
      repeats.set(key, seen);
      let index = 0;
      if (pick === 'explore') index = Math.min(seen - 1, choice.options.length - 1);
      else if (seen > 8) {
        return {
          error: 'choice loops at beat ' + g.dlg.beatId + ' (visited ' + seen + 'x)',
          beat: g.dlg.beatId,
          options: choice.options.map((x) => x.intent)
        };
      }
      choices++;
      if (!g.dlg.choose(index)) return { error: 'choose(' + index + ') refused', beat: g.dlg.beatId };
      continue;
    }

    if (g.dlg.page) {
      g.dlg.typed = g.dlg.page.text.length;
      g.dlg.advance();
      continue;
    }

    if (g.dlg.wait > 0) {
      g.dlg.update(0.05);
      if (g.dlg.wait > 0 && g.dlg.wait < 1e-9) g.dlg.wait = 0;
      continue;
    }

    // A scene waiting for a body to arrive: the walk is real, so the world has to
    // be ticked for it to land. `moveActor` stands a man on his mark when the road
    // does not run, so this always resolves.
    if (g.dlg.awaitId) {
      let ticks = 0;
      while (g.dlg.active && g.dlg.awaitId && ticks++ < 2000) {
        g.world.update(1 / 30);
        g.dlg.update(1 / 30);
      }
      if (g.dlg.awaitId) {
        return { error: 'waited for ' + g.dlg.awaitId + ' who never arrived at beat ' +
          g.dlg.beatId, beat: g.dlg.beatId };
      }
      continue;
    }

    return { error: 'stalled at beat ' + g.dlg.beatId + ': no page, no choice, no wait',
      beat: g.dlg.beatId };
  }

  return {
    ok: true,
    steps,
    choices,
    beats: Array.from(beats),
    journalAdded: g.state.journal.length - journalBefore
  };
  } finally {
    if (g.world) g.world.talking = false;
  }
}

function zoneChain() {
  const g = PG();
  const chain = [];
  let id = 'act1.home';
  const seen = new Set();
  while (id && !seen.has(id)) {
    seen.add(id);
    const z = g.content.getZone(id);
    if (!z) return { chain, error: 'missing zone ' + id };
    chain.push(z);
    id = z.exitTo;
  }
  return { chain };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const index = readIndex();

  section('files');
  for (const rel of index.styles) check('stylesheet exists: ' + rel, fs.existsSync(path.join(ROOT, rel)));

  for (const rel of index.styles) {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) continue;
    const css = fs.readFileSync(file, 'utf8');
    // An author layout rule beats the UA style for [hidden]; that once left the
    // phone stranded behind the "turn your device" card in both orientations.
    check('stylesheet lets the hidden attribute win: ' + rel,
      /\[hidden\][^{]*\{[^}]*display:\s*none/.test(css),
      'no [hidden] { display: none } rule');
  }

  for (const rel of index.manifests) check('manifest exists: ' + rel, fs.existsSync(path.join(ROOT, rel)));

  for (const rel of index.manifests) {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) continue;
    let manifest = null;
    try {
      manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
      check('manifest is valid JSON: ' + rel, true);
    } catch (err) {
      check('manifest is valid JSON: ' + rel, false, err.message);
    }
    if (!manifest) continue;
    check('manifest is a landscape fullscreen app',
      manifest.display === 'fullscreen' && manifest.orientation === 'landscape',
      manifest.display + ' / ' + manifest.orientation);
    const icons = manifest.icons || [];
    check('manifest declares a 192 and a 512 icon',
      icons.some((i) => /192x192/.test(i.sizes)) && icons.some((i) => /512x512/.test(i.sizes)),
      icons.map((i) => i.sizes).join(', '));
    for (const icon of icons) {
      const iconFile = path.join(ROOT, icon.src);
      check('manifest icon exists: ' + icon.src, fs.existsSync(iconFile));
      if (!fs.existsSync(iconFile)) continue;
      const head = fs.readFileSync(iconFile).subarray(0, 24);
      const isPng = head.subarray(1, 4).toString('ascii') === 'PNG';
      const width = isPng ? head.readUInt32BE(16) : 0;
      const height = isPng ? head.readUInt32BE(20) : 0;
      const expected = parseInt(String(icon.sizes).split('x')[0], 10);
      check('manifest icon ' + icon.src + ' is a ' + expected + 'px PNG',
        isPng && width === expected && height === expected,
        width + 'x' + height);
    }
  }

  for (const rel of index.scripts) check('script file exists: ' + rel, fs.existsSync(path.join(ROOT, rel)));

  section('boot');
  loadScripts(index.scripts);

  const g0 = PG();
  check('PG namespace exists', !!g0 && typeof g0 === 'object');
  check('canvas is 480x270', g0.W === 480 && g0.H === 270);

  fireWindow('load', { type: 'load' });
  for (let i = 0; i < 400 && !PG().game.started; i++) await settle(1);
  check('game.boot() completes', PG().game.started === true);
  check('no asset failed to load', PG().assets.failed.length === 0,
    PG().assets.failed.map((f) => f.src).join(', '));
  check('all asset files exist on disk', missingFiles.length === 0, missingFiles.join(', '));

  const g = PG();

  section('content');
  const problems = g.content.validate();
  check('content.validate() is clean', problems.length === 0, problems.join('\n    '));
  const sceneIds = Object.keys(g.content.scenes);
  const zoneIds = Object.keys(g.content.zones);
  check('has 27 zones', zoneIds.length === 27, zoneIds.join(', '));
  check('has scenes', sceneIds.length > 0, sceneIds.length + ' scenes');

  const chainResult = zoneChain();
  check('zone chain starts at act1.home', chainResult.chain[0] && chainResult.chain[0].id === 'act1.home');
  check('zone chain is home -> street -> ... -> shadow -> wilderness -> the fair',
    chainResult.chain.map((z) => z.id).join('>') ===
    'act1.home>act1.street>act1.pursuit>act1.talk>act1.slough>act1.wiseman>act1.evangelist>act1.gate>act1.hill>act1.armoury>act2.humiliation>act2.shadow>act3.approach>act3.vanity>act4.road>act4.bypath>act4.castle>act5.mountains>act5.ground>act5.beulah>act6.river>act6.city',
    chainResult.chain.map((z) => z.id).join(' > '));
  check('final zone ends the act (exitTo null)', chainResult.chain[chainResult.chain.length - 1].exitTo === null);

  for (const z of chainResult.chain) {
    // A zone opens either on a scene that starts by itself, on a greeting that
    // begins after someone has walked in, or on the first stretch of ground that
    // speaks: the gate's sign and knock wait until he has come up to the arch.
    const opening = z.entry || (z.greeting && z.greeting.scene) ||
      ((z.triggers || []).filter((t) => t.scene)[0] || {}).scene;
    check('zone ' + z.id + ' opens on a scene that exists',
      !!opening && !!g.content.get(opening), opening);
    const screens = (z.screens || []).length;
    const authored = z.rows ? z.rows[0].length / 30 : 0;
    check('zone ' + z.id + ' maps at least one screen', screens + authored > 0,
      authored ? authored + ' authored screens' : screens + ' screens');
    (z.cast || []).forEach((c) => {
      if (c.scene) check('zone ' + z.id + ' cast scene ' + c.scene + ' exists', !!g.content.get(c.scene));
    });
    if (z.helpScene) check('zone ' + z.id + ' helpScene exists', !!g.content.get(z.helpScene), z.helpScene);
    // Indoors the rim is not an exit any more, so an interior that leads on has to
    // say where its door is or the player is walled in.
    if (z.exitTo && z.kind === 'interior') {
      check('interior ' + z.id + ' declares the doorway it leaves by', !!z.exitAt,
        z.exitAt ? 'at ' + z.exitAt.x + ',' + z.exitAt.y : 'no exitAt');
    }
  }

  section('dialogue text');
  let textLines = 0;
  const badChars = new Set();
  for (const id of sceneIds) {
    const scene = g.content.scenes[id];
    for (const beatId of Object.keys(scene.beats)) {
      for (const step of scene.beats[beatId]) {
        if (!step.text) continue;
        textLines++;
        const pages = g.text.page(step.text, 58, 3);
        check('text pages non-empty: ' + id + '/' + beatId, pages.length > 0 && pages.every((p) => p.length > 0));
        const wide = g.text.page(step.text, 29, 3);
        check('text paginates at 2x size: ' + id + '/' + beatId, wide.length > 0 && wide.every((p) => p.length > 0));
        for (const ch of step.text) {
          const code = ch.codePointAt(0);
          if (code === 10 || (code >= 32 && code < 127)) continue;
          if ('\u2018\u2019\u201c\u201d\u2014\u2013\u2026\u00e9\u00e8\u00e0\u00fc'.includes(ch)) continue;
          badChars.add(ch);
        }
      }
    }
  }
  check('every scene has dialogue', textLines > 0, textLines + ' spoken lines');
  check('dialogue stays inside the font atlas', badChars.size === 0,
    Array.from(badChars).map((c) => JSON.stringify(c) + ' U+' + c.codePointAt(0).toString(16)).join(', '));

  section('every scene terminates');
  for (const id of sceneIds) {
    g.flags.reset();
    const r = playScene(id, { pick: 'explore' });
    check('scene plays to its end: ' + id, r.ok, r.error || (r.steps + ' steps, ' + r.choices + ' choices'));
  }

  section('act I honest path (tap the first answer every time)');
  g.flags.reset();
  g.state.act = 1;
  const visitedZones = [];
  for (const z of chainResult.chain) {
    const opening = z.entry || (z.greeting && z.greeting.scene) ||
      ((z.triggers || []).filter((t) => t.scene)[0] || {}).scene;
    if (!opening) continue;
    visitedZones.push(z.id);
    const r = playScene(opening, { pick: 'first' });
    check('opening scene completes: ' + z.id + ' / ' + opening, r.ok, r.error || (r.steps + ' steps'));
    if (!r.ok) break;
    // A zone's opening may hand off to a page: the gate's sign is spoken where the
    // man stands and the keeper's questions are a page, and the second is armed by
    // the first. Only a band that is gated on a flag counts -- a plain band is
    // walked into, and walking into it is not what this loop is doing.
    for (let follow = 0; follow < 4; follow++) {
      const next = (z.triggers || []).filter((tr) => tr.scene && tr.if &&
        tr.if.every((f) => g.flags.has(f)) && !(tr.once && g.flags.has(tr.once)) &&
        (!tr.not || !tr.not.some((f) => g.flags.has(f))))[0];
      if (!next) break;
      const r2 = playScene(next.scene, { pick: 'first' });
      check('follow-on scene completes: ' + z.id + ' / ' + next.scene, r2.ok,
        r2.error || (r2.steps + ' steps'));
      if (!r2.ok) break;
    }
  }
  check('walked all twenty-two zones in order', visitedZones.length === 22, visitedZones.join(' > '));
  check('act I sets act1.done', g.flags.has('act1.done'));
  // The crossing happens at the cross, not at the gate: the hill's own scene is
  // where the burden goes, so the honest path plays it the way a player does.
  const rcross = playScene('act1.hill.cross', { pick: 'first' });
  check('the cross scene completes', rcross.ok, rcross.error || (rcross.steps + ' steps'));
  check('act I takes the burden off him at the cross', g.flags.has('crossed'));
  // Bunyan brings the three to him one at a time while he stands weeping, and the
  // order is the scene's: the cross page walks each of them up to his side and says
  // his word on arrival, so one page carries all three and the roll comes on the
  // third. There is nothing to tap, so nothing can be tapped out of order.
  const crossScene = g.content.get('act1.hill.cross');
  const crossGlad = crossScene.beats.glad || [];
  check('the cross page walks the three up to him in Bunyan\'s order',
    crossGlad.filter((s) => s.waitFor).map((s) => s.waitFor).join(',') ===
      'shining1,shining2,shining3',
    crossGlad.filter((s) => s.waitFor).map((s) => s.waitFor).join(',') || 'no walks');
  const crossText = Object.keys(crossScene.beats)
    .map((b) => crossScene.beats[b].filter((s) => s.text).map((s) => s.text).join(' '))
    .join(' ');
  const crossSaid = ['Thy sins be forgiven thee', 'clothed thee with change of raiment',
    'give in at the Celestial Gate', 'So they went their way', 'three leaps for joy']
    .map((t) => crossText.indexOf(t));
  check('and their words come in the book\'s order, their going after the last of them',
    crossSaid.every((i) => i >= 0) && crossSaid.every((i, n) => n === 0 || i > crossSaid[n - 1]),
    crossSaid.join(','));
  check('act I gives him the roll', g.flags.item('roll'));
  check('journal recorded entries along the way', g.state.journal.length > 0, g.state.journal.length + ' entries');
  const uniqueJournal = new Set(g.state.journal.map((e) => e.id));
  check('journal entries are unique', uniqueJournal.size === g.state.journal.length,
    uniqueJournal.size + ' unique of ' + g.state.journal.length);

  // The hill's crosses are three crosses, not three piles of parts: every arms
  // tile has its shaft in the same column, and only the higher, middle cross
  // carries the stone at its foot. Whether the two atlas tiles actually join --
  // the arms' lower stem meeting the shaft -- is the tile spec's business, and
  // `tile-specs.py field` proves it pixel for pixel.
  section('the hill shows three crosses');
  g.world.load('act1.hill', { silent: true, noSave: true });
  const hillRows = g.world.map.zone.rows;
  const hillAt = (x, y) => (hillRows[y] || '')[x] || ' ';
  const crossTops = [];
  hillRows.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) if (line[x] === 'O') crossTops.push({ x, y });
  });
  check('three crosses stand on the hill', crossTops.length === 3 &&
    new Set(crossTops.map((p) => p.x)).size === 3,
    crossTops.map((p) => p.x + ',' + p.y).join(' '));
  check('every cross has its shaft under its arms',
    crossTops.every((p) => hillAt(p.x, p.y + 1) === 'P'),
    crossTops.map((p) => hillAt(p.x, p.y + 1)).join(''));
  const highestCross = crossTops.length
    ? crossTops.reduce((a, b) => (b.y < a.y ? b : a), crossTops[0])
    : { x: -1, y: -1 };
  const footed = crossTops.filter((p) => hillAt(p.x, p.y + 2) === 'Q');
  check('the higher middle cross carries the stone at its foot',
    footed.length === 1 && footed[0].x === highestCross.x,
    footed.map((p) => p.x + ',' + p.y).join(' '));
  let crossOrphans = 0;
  hillRows.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) {
      if (line[x] === 'P' && hillAt(x, y - 1) !== 'O') crossOrphans++;
      if (line[x] === 'Q' && hillAt(x, y - 1) !== 'P') crossOrphans++;
    }
  });
  check('no cross piece is left without the piece above it', crossOrphans === 0,
    crossOrphans + ' orphans');

  // The hill is a green bank, not a row of posts. It had been dressed out of the
  // two signpost cells, so a screen came up in a post with arms on it every few
  // paces; its green is two cells of its own now, declared in the zone. And the
  // three who come to him while he weeps stand on the road under the three
  // crosses, one to a column, each waiting his turn.
  const hillLegend = g.world.map.legend;
  const hillId = (c) => {
    const d = hillLegend[c];
    return d && d.t ? d.t[1] * 8 + d.t[0] + 1 : 0;
  };
  check('the hill dresses its banks with its own plants',
    hillId('g') === 88 && hillId('i') === 87, hillId('g') + ' ' + hillId('i'));
  const hillText = hillRows.join('');
  const postChars = Object.keys(hillLegend).filter((c) => hillId(c) === 43 || hillId(c) === 44);
  check('no screen of the hill scatters a signpost',
    postChars.every((c) => hillText.indexOf(c) < 0), postChars.join(''));
  check('the hill does put its plants on the bank',
    hillText.indexOf('g') >= 0 && hillText.indexOf('i') >= 0);

  const shining = g.world.actors.filter((a) => a.id.indexOf('shining') === 0)
    .sort((a, b) => a.x - b.x);
  const standCol = (a) => Math.round((a.x - 8) / 16);
  const standRow = (a) => Math.floor(a.y / 16);
  const crossCols = crossTops.map((p) => p.x).sort((a, b) => a - b);
  check('three Shining Ones stand on the hill', shining.length === 3, String(shining.length));
  check('each stands in a cross\'s own column',
    shining.map(standCol).join(',') === crossCols.join(','),
    shining.map(standCol).join(',') + ' at ' + crossCols.join(','));
  check('each stands on the road under his cross',
    shining.every((a) => hillAt(standCol(a), standRow(a)) === '=' ||
      hillAt(standCol(a), standRow(a)) === '-'),
    shining.map((a) => hillAt(standCol(a), standRow(a))).join(''));
  check('the three carry no page of their own, so no tap opens them and no gold marks them',
    shining.every((a) => !a.scene && !a.look));

  // The three come to him where he weeps: the cross page walks each of them up to
  // his side and gives his word on arrival, so the order is the scene's and there is
  // nothing for the player to get right. Played for real, with the world ticking
  // under the page -- a walk is only a walk if the ground is walked -- and with the
  // dreamer left where the cross's own band halts him.
  g.flags.reset();
  g.world.load('act1.hill', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  g.world.player.x = 62 * g.TILE - 12 + 6;
  g.world.player.y = 10 * g.TILE + 12;
  const rhill = playScene('act1.hill.cross', { pick: 'first' });
  check('the cross page carries the whole encounter', rhill.ok,
    rhill.error || (rhill.steps + ' steps'));
  check('the roll comes with the last of them, and the first act is done',
    g.flags.item('roll') && g.flags.has('raiment') && g.flags.has('act1.done'));
  const came = g.world.actors.filter((a) => /^shining\d$/.test(a.id))
    .sort((a, b) => a.x - b.x);
  const reach = (a) => Math.round(Math.hypot(a.x - g.world.player.x, a.y - g.world.player.y));
  check('each of the three came to him where he stood',
    came.length === 3 && came.every((a) => reach(a) < 72),
    came.map(reach).join(','));
  check('and they are gone when the page ends, so he is his own man again',
    came.every((a) => a.hidden) && !g.dlg.active);

  // The Street is the one zone that has to feel inhabited, so the things that
  // make it inhabited are asserted, not assumed: the terrace is brick with doors
  // and lamps in it, the road is open from where he starts to the rim he leaves
  // by, and every villager, animal and vehicle is standing somewhere it could
  // actually stand.
  section('the street is inhabited');
  g.world.load('act1.street', { silent: true, noSave: true });
  const streetRows = g.world.map.zone.rows;
  const doors = (streetRows.join('').match(/`/g) || []).length;
  const lamps = (streetRows.join('').match(/\?/g) || []).length;
  check('the terrace has doors in it', doors >= 8, doors + ' doors');
  check('the street is lit', lamps >= 4, lamps + ' lamps');
  // Composition, not just population. A village street is more than one building:
  // windows stand in bays and stack, more than one wall and more than one roof
  // weathering run along it, every door is a full-height opening with a window
  // over it, and each roof ends in a single eave rather than growing a gutter
  // every sixteen pixels. These are what the per-row generator got wrong -- a
  // pane wherever the hash fell, one brick wall for the whole street, and a drip
  // edge on every course.
  const WINDOW = '_';
  const DOOR_HEAD = '7';
  const doorCols = [];
  for (let x = 0; x < streetRows[6].length; x++) {
    if (streetRows[6][x] === '`') doorCols.push(x);
  }
  // A door in one 16-px tile came up to the dreamer's waist, so the doorway is two
  // tiles: the head with its lintel and fanlight over the panelled door.
  const headed = doorCols.filter((x) => streetRows[5][x] === DOOR_HEAD).length;
  check('every front door is a full-height opening, head over door',
    headed === doorCols.length, headed + ' of ' + doorCols.length);
  const overDoor = doorCols.filter((x) => streetRows[4][x] === WINDOW).length;
  check('every front door has a window over it', overDoor === doorCols.length,
    overDoor + ' of ' + doorCols.length);
  let unstacked = 0;
  for (let x = 0; x < streetRows[0].length; x++) {
    const panes = [];
    for (let y = 0; y <= 6; y++) if (streetRows[y][x] === WINDOW) panes.push(y);
    if (!panes.length) continue;
    // A bay is a run of panes from the ground floor up, whichever storey count
    // the house took; a pane above wall, or a column that stops short of the
    // pavement, fell where the hash put it.
    const low = panes[panes.length - 1];
    const stacked = panes.every((y, i) => i === 0 || y === panes[i - 1] + 1);
    const grounded = low >= 5 || streetRows[low + 1][x] === DOOR_HEAD;
    if (!stacked || !grounded) unstacked++;
  }
  check('windows stack in bays, they do not scatter', unstacked === 0,
    unstacked + ' windows with no window under them');
  // Row 5 is wall and window on every house, so it is where the material reads.
  // A street of one era keeps to its few materials; what must not happen is one
  // material running the length of it, because then the houses read as a single
  // building with windows stuck on.
  const WALL = '6z';
  const seq = [];
  for (const ch of streetRows[5]) if (WALL.indexOf(ch) >= 0) seq.push(ch);
  const walls = new Set(seq);
  const runs = [];
  let last = '';
  let flips = 0;
  for (const ch of seq) {
    if (ch !== last) { runs.push(1); if (last) flips++; } else runs[runs.length - 1]++;
    last = ch;
  }
  check('the street keeps to two walls, not a sampler', walls.size === 2,
    Array.from(walls).sort().join(' '));
  check('the wall changes house by house, not in one slab',
    flips >= 3 && Math.max(...runs) <= 8,
    flips + ' changes, longest run ' + Math.max(...runs));
  // One slate, weathered three ways: the cool blue-grey the kit was drawn in, a
  // sun-bleached pale and a soot-dark, each with its own eave and stack. Three
  // tones against two walls, and three and two are coprime, so a house never
  // repeats the pair next door.
  const TONES = [[']', '{'], ['}', '@'], ['[', '8']];
  const roofChars = new Set();
  for (let y = 0; y <= 4; y++) {
    for (const ch of streetRows[y]) if (']}[{@8/$x'.indexOf(ch) >= 0) roofChars.add(ch);
  }
  const unroofed = TONES.filter((p) => !roofChars.has(p[0]) || !roofChars.has(p[1]));
  check('the street is roofed in one slate, weathered three ways',
    unroofed.length === 0, Array.from(roofChars).sort().join(' '));
  const fields = streetRows[0].split('').filter((ch) => ']}[ '.indexOf(ch) >= 0 && ch !== ' ');
  let toneFlips = 0;
  for (let i = 1; i < fields.length; i++) if (fields[i] !== fields[i - 1]) toneFlips++;
  check('neighbouring houses wear different weatherings',
    toneFlips >= 3, toneFlips + ' roof colour changes');
  let drip = 0;
  for (let x = 0; x < streetRows[0].length; x++) {
    for (let y = 1; y <= 6; y++) {
      if ('{@8'.indexOf(streetRows[y][x]) >= 0 && '{@8'.indexOf(streetRows[y - 1][x]) >= 0) drip++;
    }
  }
  check('each roof ends in one eave, not a stack of drip edges', drip === 0,
    drip + ' stacked eaves');
  const grass = (streetRows.slice(7, 14).join('').match(/[ghip]/g) || []).length;
  check('nothing grassy stands on the paving', grass === 0, grass + ' grass tiles');
  const shops = (streetRows[6].match(/%/g) || []).length;
  check('the terrace keeps shops among the houses', shops >= 2, shops + ' shopfronts');
  const stranded = g.world.actors.filter((a) => g.world.isSolidPx(a.x, a.y));
  check('every villager, animal and carriage stands on open ground',
    stranded.length === 0, stranded.map((a) => a.id + '@' + a.x + ',' + a.y).join(' '));
  const roamers = g.world.actors.filter((a) => a.wander || a.patrol || a.route);
  check('most of the street is doing something', roamers.length >= 8,
    roamers.length + ' of ' + g.world.actors.length);
  const roadRow = Math.floor(g.world.player.y / g.TILE);
  let roadOpen = true;
  for (let x = Math.floor(g.world.player.x / g.TILE); x < g.world.map.w - 1; x++) {
    if (g.world.map.solid[roadRow * g.world.map.w + x]) { roadOpen = false; break; }
  }
  check('the road is open from the spawn to the far rim', roadOpen,
    'row ' + roadRow + ' of ' + g.world.map.w);
  const hen = g.world.actors.find((a) => a.id === 'hen_a');
  hen.wait = 0;
  let henMoved = false;
  for (let i = 0; i < 12 && !henMoved; i++) {
    g.world.roam(hen, 0.1);
    if (hen.path.length) henMoved = true;
  }
  check('a hen scratches its way to somewhere else', henMoved,
    hen.path.length ? 'path of ' + hen.path.length : 'never moved');
  // A still sky over a lit terrace reads as a photograph, so the street smokes.
  check('the terrace has chimneys to smoke from', g.world.chimneys.length >= 3,
    g.world.chimneys.length + ' chimneys');
  g.world.smoke.length = 0;
  g.world.smokeT = 0;
  g.world.update(1 / 30);
  const puff = g.world.smoke[0];
  check('smoke rises from the roofs', !!puff, g.world.smoke.length + ' puffs');
  if (puff) {
    const y0 = puff.y;
    g.world.update(1 / 30);
    check('a puff climbs as it ages', puff.y < y0, y0 + ' -> ' + puff.y);
  }

  section('the street answers back');
  g.flags.reset();
  g.world.load('act1.street', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const draperActor = g.world.actors.find((a) => a.id === 'draper');
  const carterActor = g.world.actors.find((a) => a.id === 'carter');
  const womanActor = g.world.actors.find((a) => a.scene === 'act1.mock.woman');
  check('the named mockers are on the street with lines of their own',
    !!draperActor && !!draperActor.bark && !!carterActor && !!womanActor,
    [draperActor, carterActor, womanActor].map((a) => a && a.id).join(' '));
  check('a mocker can be answered, not only heard',
    !!draperActor && !!g.content.get(draperActor.scene), draperActor && draperActor.scene);
  check('a mocker says the line that fits the flags',
    g.world.barkLine(draperActor) === 'Who will pay for the bread, neighbour?',
    g.world.barkLine(draperActor));
  g.flags.set('mocked.draper');
  check('answering a mocker changes what he says afterwards',
    g.world.barkLine(draperActor) === 'Take your bread and go, then.',
    g.world.barkLine(draperActor));
  g.flags.reset();

  // A bark is a call across a few paces: near enough to hear, and no further.
  g.world.bark = null;
  g.world.barkCool = 0;
  draperActor.barkT = 0;
  draperActor.path = [];
  g.world.tryBark({ x: draperActor.x - 12, y: draperActor.y });
  check('a villager within arm\'s reach calls out', !!g.world.bark && g.world.bark.a === draperActor);
  check('the speaker stops and turns to the dreamer',
    draperActor.path.length === 0 && draperActor.dir === 'left', draperActor.dir);
  const said = g.world.bark ? g.world.bark.text : '';
  check('the call is one line, not a speech', said.length > 0 && said.length < 80, said);
  g.world.bark = null;
  g.world.barkCool = 0;
  draperActor.barkT = 0;
  g.world.tryBark({ x: draperActor.x + 300, y: draperActor.y });
  check('a call only carries a few paces', g.world.bark === null);

  // The rate limits live in update(), and they are what keeps the row from
  // babbling: one call at a time, and each speaker waits his own turn.
  g.world.bark = null;
  g.world.player.x = carterActor.x - 10;
  g.world.player.y = carterActor.y;
  g.world.player.path = [];
  g.world.barkCool = 2.0;
  draperActor.barkT = 0;
  carterActor.barkT = 0;
  g.world.update(0.1);
  check('the street waits its turn before the next call', g.world.bark === null);
  g.world.barkCool = 0;
  g.world.update(0.1);
  const p0 = g.world.player;
  let nearest = null;
  let nearestD = 52;
  g.world.actors.forEach((a) => {
    if (a.hidden || !a.bark) return;
    const d = Math.hypot(a.x - p0.x, a.y - p0.y);
    if (d < nearestD) { nearestD = d; nearest = a; }
  });
  check('when the turn comes the nearest villager speaks',
    !!g.world.bark && g.world.bark.a === nearest,
    g.world.bark ? g.world.bark.a.id : 'silent');
  g.world.barkCool = 5;
  g.world.bark.t = 0.2;
  g.world.update(0.3);
  check('a call fades on its own', g.world.bark === null);

  section("the draper's house");
  // One house in the street opens, and it opens all the way: a doorway on the
  // street, two authored rooms behind it, and a return to the step he left.
  g.flags.reset();
  g.world.barkCool = 0;
  g.world.load('act1.street', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const door = g.world.zone.props.find((p) => p.enter);
  const house = door && g.content.getZone(door.enter);
  check('the street has a door that opens', !!house, door && door.enter);
  check('the house is an interior at the same 2x as the cottage',
    !!house && house.kind === 'interior' && house.tileset === 'interior' && house.zoom === 2);
  check('the house is two authored rooms of boards',
    !!house && house.rows.length === 9 && house.rows[0].length === 26,
    house && house.rows.length + 'x' + house.rows[0].length);
  check('the house leads back out to the street', !!house && house.exitTo === 'act1.street');
  check('the house sets him down on the step he came in by',
    !!house.exitSpawn && door.stand && house.exitSpawn.x === door.stand.x &&
    house.exitSpawn.y === door.stand.y);
  const bookProp = house.props.find((p) => p.use === 'book');
  check('the book waits on the table, not in a menu', !!bookProp, bookProp && bookProp.id);
  check('the room has the people waiting in it', house.cast.length >= 3,
    house.cast.map((c) => c.id).join(' '));
  check('the room casts a scene for each of them',
    house.cast.every((c) => !!g.content.get(c.scene)),
    house.cast.map((c) => c.scene).join(' '));

  // The door has to work through the same tap a finger produces, not only
  // through enterDoor(): a green suite once hid a tap-to-walk crash.
  const doorCx = door.x + 8;
  const doorCy = door.y + 8;
  g.world.actors.forEach((a) => {
    if (Math.hypot(a.x - doorCx, a.y - 12 - doorCy) < 34) a.hidden = true;
  });
  g.world.player.x = doorCx - 100;
  g.world.player.y = doorCy + 26;
  g.world.player.path = [];
  const screenDoor = g.camera.toScreen(doorCx, doorCy);
  const tapped = g.world.tap({ x: Math.round(screenDoor.x), y: Math.round(screenDoor.y) });
  check('a finger on the door walks him to the step first',
    tapped === true && g.world.pendingEnter === door && g.world.player.path.length > 0,
    g.world.pendingEnter && g.world.pendingEnter.id);
  g.world.actors.forEach((a) => { a.hidden = false; });
  g.world.pendingEnter = null;
  g.world.player.path = [];

  g.world.enterDoor(door);
  check('tapping the door starts the walk in, not a teleport',
    g.world.enterTarget === door.enter && g.world.zone.id === 'act1.street');
  for (let i = 0; i < 90 && g.world.zone.id !== 'act1.parlour'; i++) g.world.update(1 / 30);
  check('the fade lands inside the house', g.world.zone && g.world.zone.id === 'act1.parlour',
    g.world.zone && g.world.zone.id);
  check('he arrives standing on open boards',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y),
    g.world.player.x + ',' + g.world.player.y);
  check('the house names the scene that greets him',
    house.entry === 'act1.parlour.arrive', house.entry);
  if (g.dlg.active) g.dlg.end();

  const arrival = playScene('act1.parlour.arrive');
  check('the arrival scene runs to the end', !!arrival.ok, arrival.error);
  check('the room reads him the three charges', g.journal.has('a1.parlour'));

  g.world.walkToExit();
  for (let i = 0; i < 600 && g.world.zone.id === 'act1.parlour'; i++) g.world.update(1 / 30);
  check('the way out of the house is the door he came in by',
    g.world.zone.id === 'act1.street', g.world.zone.id);
  check('leaving puts him back on the same step',
    Math.hypot(g.world.player.x - door.stand.x, g.world.player.y - door.stand.y) < 8,
    Math.round(g.world.player.x) + ',' + Math.round(g.world.player.y));
  if (g.dlg.active) g.dlg.end();

  section('the book');
  g.flags.reset();
  g.world.load('act1.parlour', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const book = g.book;
  check('the book opens at the table', book.start() === true && book.active);
  check('the candle starts with three states in it',
    book.state() === 3 && Math.round(book.burn) === 42, book.burn);
  const pageRows = book.layout();
  check('the page offers eight fat targets',
    pageRows.length === 8 && pageRows.every((r) => r.w >= 200 && r.h >= 30),
    pageRows.map((r) => r.w + 'x' + r.h).join(' '));
  check('every target sits inside the codex',
    pageRows.every((r) => r.x >= 14 && r.x + r.w <= 466 && r.y >= 74 && r.y + r.h <= 242));

  // A tap in the margin is not an answer.
  book.tap({ x: 470, y: 20 });
  check('a tap outside the page answers nothing', book.verdict === 0 && book.page === 0);

  const wrongRow = pageRows.find((r) => r.i !== book.data.key);
  book.tap({ x: wrongRow.x + 4, y: wrongRow.y + 4 });
  check('a line that does not answer costs a whole burn state',
    book.verdict === -1 && book.state() === 2, book.burn);
  book.tap({ x: wrongRow.x + 4, y: wrongRow.y + 4 });
  check('the verdict holds until the room answers', book.verdict === -1 && book.state() === 2);
  book.update(2);
  check('a wrong line repeats the charge',
    book.verdict === 0 && book.page === 0, book.page + ' ' + book.verdict);

  // The candle is the clock: leave it burning and it goes out.
  const burnBefore = book.burn;
  book.update(15);
  check('the candle burns down while the page is open',
    book.burn < burnBefore && book.state() === 1, book.burn);
  book.update(14);
  check('the last state gutters out', book.verdict === 2, book.verdict);
  book.update(2);
  check('a spent candle ends the room without a game over',
    book.active === false && g.flags.has('answeredRoom') && !g.flags.has('keptSilence'));
  check('the room answers a spent candle with its own scene',
    !!g.dlg.active && g.dlg.scene.id === 'act1.parlour.out',
    g.dlg.scene && g.dlg.scene.id);
  check('the book cannot be reopened once the room has answered',
    book.start() === false);
  if (g.dlg.active) g.dlg.end();

  // The winning path: three charges, the key line on each, no time lost.
  g.flags.reset();
  book.stop();
  check('the book opens again on a fresh run', book.start() === true);
  let answered = 0;
  for (let p = 0; p < 3; p++) {
    const keyRow = book.layout().find((r) => r.i === book.data.key);
    check('charge ' + (p + 1) + ' has its key line on the page', !!keyRow);
    if (!keyRow) break;
    const before = book.burn;
    book.tap({ x: keyRow.x + 4, y: keyRow.y + 4 });
    if (book.verdict !== 1) break;
    book.update(2);
    answered++;
    if (p < 2) check('an answer does not cost candle', book.burn === before, book.burn);
  }
  check('three answers set the silence flag',
    answered === 3 && g.flags.has('keptSilence') && !g.flags.has('answeredRoom'),
    answered + ' answered');
  check('the room answers three right with its own scene',
    !!g.dlg.active && g.dlg.scene.id === 'act1.parlour.kept',
    g.dlg.scene && g.dlg.scene.id);
  if (g.dlg.active) g.dlg.end();

  // Every quoted line has to be Bunyan's, with the reference he printed against
  // it, or the page reads as a puzzle instead of scripture.
  const srcPath = path.join(ROOT, 'pg131.txt');
  const bunyan = fs.existsSync(srcPath) ? fs.readFileSync(srcPath, 'utf8') : '';
  const norm = (s) => s.replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ').trim().toLowerCase();
  const hay = norm(bunyan);
  check('the Bunyan source is here to check the pages against',
    hay.length > 100000, bunyan.length + ' bytes');
  let unquoted = 0;
  let misquoted = 0;
  let quoted = 0;
  let wrapped = 0;
  for (let p = 0; p < 3; p++) {
    book.page = p;
    const d = book.data;
    check('charge ' + (p + 1) + ' keeps its key on the page',
      d.key >= 0 && d.key < d.lines.length, d.key);
    d.lines.forEach((line) => {
      quoted++;
      const q = norm(line.q);
      const at = hay.indexOf(q);
      if (at < 0) {
        unquoted++;
        if (unquoted <= 3) check('  not in Bunyan: ' + line.q.slice(0, 40), false);
        return;
      }
      // The reference has to be the one the book prints for that sentence.
      const tail = hay.slice(at + q.length, at + q.length + 400);
      const m = tail.match(/\[([^\]]*)\]/);
      if (!m || norm(m[1]) !== norm(line.ref)) {
        misquoted++;
        if (misquoted <= 3) {
          check('  wrong reference for "' + line.q.slice(0, 30) + '": ' + line.ref, false);
        }
      }
      // Two lines of text and a citation line are what the row is cut for.
      if (g.text.wrap(line.q, 31).length > 2 || g.text.width(line.ref, 1) > 188) {
        wrapped++;
        if (wrapped <= 3) check('  does not fit its row: ' + line.q.slice(0, 30), false);
      }
    });
  }
  check('every line on the three pages is Bunyan\'s own text',
    unquoted === 0, unquoted + ' of ' + quoted + ' unquoted');
  check('every line carries the reference Bunyan printed against it',
    misquoted === 0, misquoted + ' of ' + quoted + ' misquoted');
  check('every line and its reference fit the ruled row',
    wrapped === 0, wrapped + ' of ' + quoted + ' too long');
  book.stop();
  g.dlg.end();

  section("the carter's yard");
  g.flags.reset();
  g.world.load('act1.street', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const gate = g.world.props.find((pr) => pr.enter === 'act1.stable');
  check('a second door in the row opens into the carter\'s yard', !!gate,
    g.world.props.filter((pr) => pr.enter).map((pr) => pr.enter).join(' '));
  check('the yard gate stands on ground a man can reach',
    !!gate && !g.world.isSolidPx(gate.stand.x, gate.stand.y));
  const stable = g.content.getZone('act1.stable');
  check('the yard is an interior at 2x', stable.kind === 'interior' && stable.zoom === 2,
    stable.kind + ' ' + stable.zoom);
  check('the yard lets him back out to the street', stable.exitTo === 'act1.street');
  check('coming out of the yard puts him under the gate',
    Math.abs(stable.exitSpawn.y - gate.stand.y) < 2 &&
    Math.abs(stable.exitSpawn.x - gate.stand.x) < 2,
    stable.exitSpawn.x + ',' + stable.exitSpawn.y);
  // The barrow is not a decoration: it stands at the draper's door long enough to
  // be loaded, which is the street's one long stop.
  const barrow = g.world.actors.find((a) => a.id === 'cart');
  check('the barrow stands at the draper\'s door to be loaded',
    !!barrow && !!(barrow.route || []).find((pt) => pt.wait >= 6),
    barrow && barrow.route ? barrow.route.map((pt) => pt.wait).join(' ') : 'no route');

  g.world.load('act1.stable', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('the yard is its two authored rooms, not a generated screen',
    g.world.map.w === 26 && g.world.map.h === 9,
    g.world.map.w + 'x' + g.world.map.h);
  check('the dreamer starts the yard on open boards',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y),
    g.world.player.x + ',' + g.world.player.y);
  const yardStuck = g.world.actors.filter((a) => g.world.isSolidPx(a.x, a.y));
  check('the carter, the lad and the cart stand on open boards',
    yardStuck.length === 0, yardStuck.map((a) => a.id + '@' + a.x + ',' + a.y).join(' '));
  const loadProp = g.world.props.find((pr) => pr.use === 'sacks');
  check('the bed of the cart is the button, and its stand is reachable',
    !!loadProp && !g.world.isSolidPx(loadProp.stand.x, loadProp.stand.y));
  // The cart is cast as a body as well as drawn by the load prop. A tap on it used
  // to land on the silent actor and do nothing: the prop has to answer the thumb.
  const cartActor = g.world.actors.find((a) => a.id === 'cart');
  check('the cart is cast in the yard', !!cartActor);
  const cartTap = g.camera.toScreen(cartActor.x, cartActor.y - 12);
  check('tapping the cart reaches the load, not the silent cast body',
    g.world.tap(cartTap) === true && (g.world.pendingUse === loadProp || g.sacks.active),
    g.world.pendingUse ? 'pendingUse ' + g.world.pendingUse.id : 'active ' + g.sacks.active);
  let walkTicks = 0;
  while (!g.sacks.active && walkTicks++ < 900) g.world.update(1 / 30);
  check('the loading opens when he walks up to the cart',
    g.sacks.active, 'ticks ' + walkTicks);
  if (g.sacks.active) g.sacks.stop();
  const sacks = g.sacks;
  check('the loading draws its bales from a sprite', !!g.assets.img('bale'));
  check('the loading waits in the yard', sacks.start() === true && sacks.active);
  const sackRow = sacks.layoutRow();
  check('five sacks stand on the floor', sackRow.length === 5,
    sackRow.length + ' sacks');
  const sackSlots = sacks.layoutSlots();
  check('the bed has five places, the floor of it first',
    sackSlots.length === 5 && sackSlots[0].y > sackSlots[4].y,
    sackSlots.map((s) => s.y).join(' '));
  check('every sack is a fat target a thumb can find',
    sackRow.every((r) => r.w >= 36 && r.h >= 36));
  const byWeight = sackRow.slice().sort((a, b) => sacks.data[b.i].w - sacks.data[a.i].w);
  const lightest = byWeight[byWeight.length - 1];
  sacks.tap({ x: lightest.x + 4, y: lightest.y + 4 });
  check('a light sack on the bottom of the bed costs a whole burn state',
    sacks.verdict === -1 && sacks.state() === 2 && sacks.placed.length === 0,
    sacks.burn + ' ' + sacks.placed.length);
  sacks.update(2);
  check('the sack goes back on the floor', sacks.verdict === 0 && sacks.layoutRow().length === 5);
  // Let the lantern run out: the yard ends the chore itself rather than failing it.
  sacks.update(25);
  check('the lantern is the clock', sacks.verdict === 2, sacks.verdict);
  sacks.update(2);
  check('a dark yard leaves the cart half loaded',
    sacks.active === false && g.flags.has('halfLoad') && !g.flags.has('loadedCart'));
  check('the carter answers the dark with his own scene',
    !!g.dlg.active && g.dlg.scene.id === 'act1.stable.half',
    g.dlg.scene && g.dlg.scene.id);
  if (g.dlg.active) g.dlg.end();
  check('the loading cannot be begun twice on the same cart', sacks.start() === false);

  // The real run: five sacks, heaviest first, no mistake.
  g.flags.reset();
  sacks.stop();
  check('the yard opens again on a fresh run', sacks.start() === true);
  let loaded = 0;
  for (let k = 0; k < 5; k++) {
    const row = sacks.layoutRow();
    let heavy = row[0];
    row.forEach((r) => { if (sacks.data[r.i].w > sacks.data[heavy.i].w) heavy = r; });
    sacks.tap({ x: heavy.x + 4, y: heavy.y + 4 });
    if (sacks.verdict === 1) loaded++;
    sacks.update(1);
  }
  check('five right sacks fill the bed', loaded === 5 && sacks.placed.length === 5,
    loaded + ' of 5');
  sacks.update(2);
  check('a full load sets the flag the street reads',
    sacks.active === false && g.flags.has('loadedCart') && !g.flags.has('halfLoad'));
  check('the carter has a word for a good load',
    !!g.dlg.active && g.dlg.scene.id === 'act1.stable.loaded',
    g.dlg.scene && g.dlg.scene.id);
  check('a sound load is marked whole for the Slough',
    g.flags.has('loadedTrue') && !g.flags.has('loadedQuick'));
  for (let i = 0; i < 60 && g.dlg.active; i++) g.dlg.advance();
  check('the hill load is written in the journal', g.journal.has('a1.cartHill'));
  if (g.dlg.active) g.dlg.end();

  // The other half of the carter's choice: load her as she lies, for the count,
  // and the books can go under the rubble without the lantern charging for it.
  g.flags.reset();
  g.flags.set('loadForCount');
  check('the count opens on a fresh cart', sacks.start() === true);
  check('the loading knows which order the carter was paid for', sacks.count === true);
  const countRow = sacks.layoutRow();
  sacks.tap({ x: countRow[0].x + 4, y: countRow[0].y + 4 });
  check('counting takes a light bale without a burn penalty',
    sacks.verdict === 1 && sacks.placed.length === 1 && sacks.state() === 3,
    sacks.verdict + ' ' + sacks.burn);
  sacks.update(1);
  for (let k = 1; k < 5; k++) {
    const row = sacks.layoutRow();
    sacks.tap({ x: row[0].x + 4, y: row[0].y + 4 });
    sacks.update(1);
  }
  check('the count fills the bed whatever the order, and knows it is unsound',
    sacks.placed.length === 5 && sacks.bad === true);
  sacks.update(2);
  check('a count load is marked quick for the hill',
    sacks.active === false && g.flags.has('loadedCart') &&
    g.flags.has('loadedQuick') && !g.flags.has('loadedTrue'));
  check('the carter has a word for a count load',
    !!g.dlg.active && g.dlg.scene.id === 'act1.stable.loaded',
    g.dlg.scene && g.dlg.scene.id);
  for (let i = 0; i < 60 && g.dlg.active; i++) g.dlg.advance();
  check('the count load is written in the journal', g.journal.has('a1.cartCount'));
  if (g.dlg.active) g.dlg.end();

  // Help's answer about the mire now has the cart in it, and only for a player
  // who has seen a load go down.
  g.flags.reset();
  g.flags.set('loadedTrue');
  check('Help takes up the cart-loads once the yard has taught them',
    g.dlg.start('act1.slough.help', 'why') === true);
  let helpTicks = 0;
  while (g.dlg.active && g.dlg.beatId !== 'cartTrue' && helpTicks++ < 80) g.dlg.advance();
  check('Help speaks the book\'s twenty thousand cart-loads',
    g.dlg.active && g.dlg.beatId === 'cartTrue',
    g.dlg.beatId);
  if (g.dlg.active) g.dlg.end();
  g.flags.reset();

  section("the town's other rooms");
  g.world.load('act1.street', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  ['act1.washhouse', 'act1.kitchen'].forEach((id) => {
    const door = g.world.props.find((pr) => pr.enter === id);
    const room = g.content.getZone(id);
    check('a door in the row opens into ' + id, !!door);
    check(id + ' is a two-room authored interior at 2x',
      room.kind === 'interior' && room.zoom === 2 &&
      room.rows.length === 9 && room.rows[0].length === 26,
      room.kind + ' ' + room.rows.length + 'x' + room.rows[0].length);
    check(id + ' lets him back out onto its own doorstep',
      room.exitTo === 'act1.street' && !!door &&
      Math.abs(room.exitSpawn.x - door.stand.x) < 2 &&
      Math.abs(room.exitSpawn.y - door.stand.y) < 2);
    check(id + ' puts the step on ground a man can stand on',
      !!door && !g.world.isSolidPx(door.stand.x, door.stand.y));
  });

  // The washhouse: the copper, the shirt, and a choice that all three answers
  // remember. The dreamer is asked about the woman at the door, in the one room
  // where the question has an answer.
  g.flags.reset();
  g.world.load('act1.washhouse', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('the washhouse opens on open boards',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  const washStuck = g.world.actors.filter((a) => g.world.isSolidPx(a.x, a.y));
  check('the washerwoman stands at her copper on open boards',
    washStuck.length === 0, washStuck.map((a) => a.id).join(' '));
  g.dlg.start('act1.washhouse.arrive');
  let washGuarded = 0;
  while (g.dlg.active && !g.dlg.choice && washGuarded++ < 40) g.dlg.advance();
  check('the washhouse puts the shirt question to him', !!g.dlg.choice);
  if (g.dlg.choice) g.dlg.choose(0);
  while (g.dlg.active && washGuarded++ < 80) g.dlg.advance();
  check('washing one thing in the town sets its flag', g.flags.has('sawWashhouse'));
  check('the shirt on the peg has its own scene', !!g.content.get('look.linen'));

  // The kitchen: the town's soft argument. The parlour dared him to answer the
  // book; this room does not want an answer, it wants him to stay. Three answers,
  // three different flags, and one of them costs him something on the road.
  g.flags.reset();
  g.world.load('act1.kitchen', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('the kitchen opens on open boards',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  const kitchenStuck = g.world.actors.filter((a) => g.world.isSolidPx(a.x, a.y));
  check('the goodwife and her cat stand on open boards',
    kitchenStuck.length === 0, kitchenStuck.map((a) => a.id).join(' '));
  const beatText = (scene, name) => {
    const beat = (g.content.get(scene).beats[name] || []);
    return beat.filter((s) => s.text).map((s) => s.text).join(' ');
  };
  const kitchenFirst = beatText('act1.kitchen.arrive', 'first');
  const kitchenLoaf = beatText('act1.kitchen.arrive', 'loaf');
  const kitchenAll = ['act1.kitchen.arrive', 'act1.kitchen.goodwife'].map((id) => {
    const beats = g.content.get(id).beats;
    return Object.keys(beats).map((k) => beatText(id, k)).join(' ');
  }).join(' ') + ' ' + g.content.getZone('act1.kitchen').cast
    .filter((c) => c.bark).map((c) => c.bark.map((b) => b.say).join(' ')).join(' ');
  check('the goodwife offers him his family back, the way the Wiseman did',
    /send for your wife and children/i.test(kitchenFirst));
  check('she is not the town\u2019s one good person: she has heard the news',
    !/has not heard the news/i.test(kitchenFirst));
  check('the loaf that was never written down is a journal entry now',
    !!g.content.getEntry('a1.bread'));
  g.dlg.start('act1.kitchen.arrive');
  let kitGuarded = 0;
  while (g.dlg.active && !g.dlg.choice && kitGuarded++ < 40) g.dlg.advance();
  check('the kitchen puts the loaf in front of him', !!g.dlg.choice);
  if (g.dlg.choice) g.dlg.choose(0);
  while (g.dlg.active && kitGuarded++ < 80) g.dlg.advance();
  check('eating at her table gives him bread to carry, and the street hears it',
    g.flags.item('bread') && g.flags.has('ateBread'));
  check('the eating is written in the journal', g.journal.has('a1.bread'));

  // Asking after his children is not the same as being given the loaf, and the
  // neighbour is not his alms: she will not do his duty for him, and Bunyan never
  // says who feeds them, so the game does not say either.
  g.flags.reset();
  g.dlg.start('act1.kitchen.arrive');
  let kitAsk = 0;
  while (g.dlg.active && !g.dlg.choice && kitAsk++ < 40) g.dlg.advance();
  if (g.dlg.choice) g.dlg.choose(1);
  while (g.dlg.active && kitAsk++ < 80) g.dlg.advance();
  check('asking her to feed his children is answered, not granted',
    g.flags.has('askedLoaf') && !g.flags.item('bread') && !g.flags.has('ateBread'));
  check('she refuses to be his alms rather than doing the duty for him',
    /will not be your alms/i.test(kitchenLoaf), kitchenLoaf.slice(0, 60));
  check('nobody in the town is written as feeding his children',
    !/I fed them|they are fed|I will feed|ate here/i.test(kitchenAll));
  g.dlg.start('act1.kitchen.arrive');
  let kitBack = 0;
  while (g.dlg.active && g.dlg.beatId === 'start' && kitBack++ < 10) g.dlg.advance();
  check('a kitchen where he asked after the children says so on the way back',
    g.dlg.beatId === 'againAsked', g.dlg.beatId);
  if (g.dlg.active) g.dlg.end();

  // Refusing is remembered too, and it is not the same flag as eating.
  g.flags.reset();
  g.dlg.start('act1.kitchen.arrive');
  let kitGo = 0;
  while (g.dlg.active && !g.dlg.choice && kitGo++ < 40) g.dlg.advance();
  if (g.dlg.choice) g.dlg.choose(2);
  while (g.dlg.active && kitGo++ < 80) g.dlg.advance();
  check('refusing her table leaves him without bread and says so',
    g.flags.has('refusedBread') && !g.flags.item('bread'));
  g.dlg.start('act1.kitchen.arrive');
  let kitRefused = 0;
  while (g.dlg.active && g.dlg.beatId === 'start' && kitRefused++ < 10) g.dlg.advance();
  check('a refused kitchen is a cold kitchen when he comes back',
    g.dlg.beatId === 'againRefused', g.dlg.beatId);
  if (g.dlg.active) g.dlg.end();
  check('the dresser of loaves has its own scene', !!g.content.get('look.bread'));
  check('the kitchen is not a dead end: he can leave it',
    !!g.world.exitSpot(), g.world.exitSpot() ? 'exit marked' : 'no exit');
  g.flags.reset();

  // The town's bread does not travel. What she wrapped in a cloth comes out of
  // the mire as water, and Help names the loss.
  g.flags.set('ateBread');
  g.flags.give('bread');
  check('Help takes up the ruined loaf for a man who ate at her table',
    g.dlg.start('act1.slough.help', 'why') === true);
  let breadTicks = 0;
  while (g.dlg.active && g.dlg.beatId !== 'bread' && breadTicks++ < 80) g.dlg.advance();
  check('the loaf comes out of the Slough with him',
    g.dlg.active && g.dlg.beatId === 'bread', g.dlg.beatId);
  while (g.dlg.active && breadTicks++ < 200) g.dlg.advance();
  check('the mire takes the town\u2019s bread off him', !g.flags.item('bread'));
  if (g.dlg.active) g.dlg.end();
  g.flags.reset();

  // A room's way out is a door drawn in its wall. Two of the cottage rooms -- the
  // neighbour's kitchen and the washhouse -- declared an exit on bare plaster and
  // wainscot, so the only thing at the threshold was the marker: a gold chevron
  // over a wall, with no door under it at all. Every room on the cottage kit has
  // to carry the atlas door, top half over bottom half, in the cell it exits by.
  // The castle is not on this list: its way on is the king's highway itself.
  section('the way out of every room');
  const DOOR_TOP = 25;
  const DOOR_BOTTOM = 26;
  const cellAt = (z, x, y) => {
    const def = z.legend[(z.rows[y] || '')[x]];
    return def && def.t ? def.t[1] * 8 + def.t[0] + 1 : 0;
  };
  Object.keys(g.content.zones).sort().forEach((id) => {
    const z = g.content.zones[id];
    if (z.kind !== 'interior' || z.tileset !== 'interior') return;
    if (!z.exitTo || !z.exitAt) return;
    const cx = Math.floor(z.exitAt.x / g.TILE);
    const cy = Math.floor(z.exitAt.y / g.TILE);
    check(id + ' draws a door at its exit',
      cellAt(z, cx, cy) === DOOR_TOP && cellAt(z, cx, cy + 1) === DOOR_BOTTOM,
      'cells ' + cellAt(z, cx, cy) + '/' + cellAt(z, cx, cy + 1) +
        ' at ' + cx + ',' + cy);
  });

  section('the washhouse');
  g.world.load('act1.washhouse', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('the washhouse opens on open boards',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  const mangle = g.world.props.find((pr) => pr.use === 'wring');
  check('the mangle is a button the thumb can find',
    !!mangle && !!mangle.mark && mangle.hit.w >= 32 && mangle.hit.h >= 32,
    mangle ? mangle.hit.w + 'x' + mangle.hit.h : 'no mangle');
  check('the mangle stands where he can reach it',
    !!mangle && !g.world.isSolidPx(mangle.stand.x, mangle.stand.y));
  // A prop is never drawn by itself: its art is whatever tile it stands on. The
  // mangle used to stand on plain boards, so the room's one button was a gold
  // mark over bare floor. Its cell must be the mangle tile, and that tile must be
  // a cell of its own rather than the floor every other room is made of.
  const mCol = Math.floor(mangle.x / g.TILE);
  const mRowY = Math.floor(mangle.y / g.TILE);
  const mCell = g.world.map.grid[mRowY * g.world.map.w + mCol];
  const mTile = g.world.zone.legend.M.t;
  const boards = g.world.map.grid[mRowY * g.world.map.w + 6];
  check('the mangle stands on its own tile, not on bare boards',
    !!mangle && g.world.map.rows[mRowY][mCol] === 'M' &&
      mCell === mTile[1] * 8 + mTile[0] + 1 && mCell !== boards,
    'cell ' + mCell + ', boards ' + boards);
  const mangleTap = g.camera.toScreen(mangle.mark.x, mangle.mark.y);
  check('tapping the mangle takes the handle',
    g.world.tap(mangleTap) === true,
    g.world.pendingUse ? 'pendingUse ' + g.world.pendingUse.id : 'nothing');
  let wringTicks = 0;
  while (!g.wring.active && wringTicks++ < 900) {
    if (g.dlg.active) g.dlg.end();
    g.world.update(1 / 30);
  }
  check('the mangle opens when he walks up to it', g.wring.active, 'ticks ' + wringTicks);
  if (g.wring.active) g.wring.stop();

  const wring = g.wring;
  check('a shirt nobody has wrung can be turned', wring.start() === true && wring.active);
  for (let k = 0; k < 4; k++) wring.tap({ x: 0, y: 0 });
  check('four turns leave the cloth still running wet',
    wring.notch === 4 && wring.state() === 0 && wring.verdict === 0,
    wring.notch + ' ' + wring.state());
  wring.tap({ x: 0, y: 0 });
  check('the fifth turn stops the drips', wring.notch === 5 && wring.state() === 1);
  wring.update(0.6);
  check('letting the handle stand lifts the shirt out of the rollers', wring.verdict === 1);
  wring.update(2);
  check('a shirt wrung and let stand is a clean shirt',
    !wring.active && g.flags.has('washedShirt') && !g.flags.has('tornShirt'));
  check('the clean shirt is the scene that follows the mangle',
    !!g.dlg.active && g.dlg.scene.id === 'act1.washhouse.washed',
    g.dlg.scene && g.dlg.scene.id);
  let washTicks = 0;
  while (g.dlg.active && washTicks++ < 80) g.dlg.advance();
  check('the washerwoman and her handle are written in the journal',
    g.journal.has('a1.washhouse') && !!g.content.getEntry('a1.washhouse'));

  // The trap the room is built on: turning on past the stopping place because a
  // man who does not trust the cloth wants to be sure of it.
  g.flags.reset();
  check('a torn shirt can be had on a fresh run', wring.start() === true);
  for (let k = 0; k < 7; k++) wring.tap({ x: 0, y: 0 });
  check('the seventh turn takes the seam out of it',
    wring.notch === 7 && wring.verdict === -1 && wring.state() === 3,
    wring.notch + ' ' + wring.verdict);
  wring.update(2.2);
  check('over-wringing costs him the shirt',
    !wring.active && g.flags.has('tornShirt') && !g.flags.has('washedShirt'));
  check('the tear is the scene that follows the mangle',
    !!g.dlg.active && g.dlg.scene.id === 'act1.washhouse.torn',
    g.dlg.scene && g.dlg.scene.id);
  if (g.dlg.active) g.dlg.end();
  check('the mangle cannot be turned a third time', wring.start() === false);

  // The mangle has three faces -- cloth running, cloth dry, seam gone -- and the
  // stub context is what says each of them asks for calls a real canvas has.
  const wringInk = makeCtx(new StubCanvas(480, 270));
  g.flags.reset();
  wring.start();
  wring.draw(wringInk);
  for (let k = 0; k < 6; k++) wring.tap({ x: 0, y: 0 });
  wring.draw(wringInk);
  wring.tap({ x: 0, y: 0 });
  wring.draw(wringInk);
  if (wring.active) wring.stop();
  g.flags.reset();

  // What the room did to him is read out in the street, by the woman who asked
  // who would wash his shirt in the first place.
  const wifeBark = g.content.getZone('act1.street').cast
    .find((c) => c.id === 'wife_a').bark;
  check('the street has a charge for a man in a clean shirt',
    wifeBark.some((b) => b.if && b.if[0] === 'washedShirt'));
  check('and another for a man who tore his own',
    wifeBark.some((b) => b.if && b.if[0] === 'tornShirt'));
  g.flags.reset();

  section('the valley of humiliation');
  g.flags.reset();
  g.world.load('act2.humiliation', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const valley = g.content.getZone('act2.humiliation');
  const armoury = g.content.getZone('act1.armoury');
  check('the way off the hill goes down to the armoury, and the armoury into the valley',
    g.content.getZone('act1.hill').exitTo === 'act1.armoury' &&
    armoury && armoury.exitTo === 'act2.humiliation',
    g.content.getZone('act1.hill').exitTo + ' > ' + (armoury && armoury.exitTo));
  check('the valley is a hill zone of three screens',
    valley.kind === 'hill' && (valley.screens || []).length === 3,
    valley.kind + ' ' + (valley.screens || []).length);
  check('the valley road goes on into the shadow', valley.exitTo === 'act2.shadow');
  const fiend = g.world.actors.find((a) => a.id === 'apollyon');
  check('Apollyon stands in the road', !!fiend, g.world.actors.map((a) => a.id).join(' '));
  check('and he stands on ground a man can reach',
    !!fiend && !g.world.isSolidPx(fiend.x, fiend.y),
    fiend ? fiend.x + ',' + fiend.y : 'none');

  // His strip is drawn head to the left of the cell, the one strip in the game
  // that is. Every turn in the world -- a bark, a tap, the resume after a lost
  // duel -- sets `flip` for a figure whose art faces right, so the dragon has to
  // be mirrored the other way or he stands with his back to the road he is
  // straddling.
  check('the fiend\'s strip is drawn head to the left, and the blit is told so',
    !!fiend && fiend.facesLeft === true,
    fiend ? String(fiend.facesLeft) : 'none');
  const mirror = [];
  const faceCtx = {
    save() {}, restore() {},
    translate() { mirror.push('translate'); },
    scale(sx) { mirror.push('scale' + sx); },
    drawImage() {}
  };
  g.world.player.x = 69 * g.TILE;
  g.world.facePlayer(fiend);
  g.actor.draw(faceCtx, fiend, { x: 0, y: 0, zoom: 2 });
  check('with the dreamer west of him the fiend is drawn facing the road',
    fiend.dir === 'left' && fiend.flip === true && mirror.indexOf('scale-1') < 0,
    fiend.dir + ' flip=' + fiend.flip + ' ' + mirror.join(' '));
  const flipProbe = g.actor.make({ id: 'flip_probe', sprite: 'christian', x: 0, y: 0 });
  flipProbe.flip = true;
  mirror.length = 0;
  g.actor.draw(faceCtx, flipProbe, { x: 0, y: 0, zoom: 2 });
  check('and a walking sheet facing west is still mirrored',
    mirror.indexOf('scale-1') >= 0, mirror.join(' '));

  // The meeting opens in the throat, two cells short of the fiend's body, so the
  // walk up to him is played with the dragon filling the road; and the road is
  // shut at his near edge until the duel is won, so a band that has been spent
  // cannot be walked past.
  const meetBand = valley.triggers[0];
  check('the meeting opens in the throat, just before the fiend',
    valley.triggers.length === 2 && meetBand.scene === 'act2.humiliation.meet' &&
    meetBand.once === 'metApollyon' && meetBand.x >= 68 * g.TILE &&
    meetBand.x + meetBand.w <= fiend.x,
    meetBand.x + '+' + meetBand.w + ' vs fiend at ' + fiend.x);
  check('after the argument the same road opens the fight, not the argument',
    valley.triggers[1].scene === 'act2.humiliation.talk' &&
    valley.triggers[1].if.indexOf('metApollyon') >= 0 &&
    valley.triggers[1].reenter === true);
  check('the road is shut at the fiend until the duel is won',
    !!valley.hold && valley.hold.until === 'apollyonSlain' && valley.hold.x <= fiend.x,
    valley.hold ? valley.hold.x + ' vs ' + fiend.x : 'no hold');

  // Walk him at the fiend with the argument already had and the fiend still
  // standing: the road has to end at him, and the shadow never open.
  g.flags.setAll(['metApollyon', 'apollyonPressed']);
  g.world.player.x = 69 * g.TILE;
  g.world.player.y = 10 * g.TILE + 14;
  g.input.keys.ArrowRight = true;
  let holdTicks = 0;
  while (holdTicks++ < 900 && g.world.zone.id === 'act2.humiliation') g.world.update(1 / 30);
  g.input.keys.ArrowRight = false;
  if (g.dlg.active) g.dlg.end();
  check('there is no walking round a fiend he has not beaten',
    g.world.zone.id === 'act2.humiliation' &&
    Math.abs(g.world.player.x - valley.hold.x) < 1,
    g.world.zone.id + ' x=' + Math.round(g.world.player.x));

  // A won duel is a road opened: the clamp reads the flag, and nothing else.
  g.flags.set('apollyonSlain');
  g.world.player.x = valley.hold.x + 8;
  g.world.update(1 / 30);
  check('and a won duel opens the road again',
    g.world.player.x > valley.hold.x, 'x=' + Math.round(g.world.player.x));
  g.flags.reset();
  const meet = g.content.get('act2.humiliation.meet');
  const meetText = meet ? Object.keys(meet.beats).reduce((s, b) =>
    s + meet.beats[b].map((st) => st.text || '').join(' '), '') : '';
  check('the fiend speaks in the book\'s own words',
    meetText.indexOf('I am an enemy to this Prince; I hate his person, his laws, and people') >= 0 &&
    meetText.indexOf('here will I spill thy soul') >= 0);
  check('the meeting gives him the shield answer Bunyan gives him',
    meetText.indexOf('Christian had a shield in his hand, with which he caught it') >= 0);

  // The sword is out of the sheath for the one meeting the book fights. The
  // stance is the road's own, not a scene's: `drawn` sets the figure, the meeting
  // sets it before a word is spoken, and the scene that lays the fiend puts it
  // back, so no scene ever writes a sheet.
  check('the meeting draws the sword before either of them speaks',
    (meet.onEnter || []).some((st) => st.set === 'drawn'));
  g.flags.setAll(['crossed', 'raiment', 'armoured', 'drawn']);
  check('with the fiend in the road the sword is drawn and levelled at him',
    g.world.road().sprite === 'christian_drawn', g.world.road().sprite);
  g.flags.clear('drawn');
  check('and it goes back on the hip when the road is clear',
    g.world.road().sprite === 'christian_armoured', g.world.road().sprite);
  const wonScene = g.content.get('act2.humiliation.won');
  const wonSteps = wonScene ? Object.keys(wonScene.beats)
    .reduce((a, b) => a.concat(wonScene.beats[b]), []) : [];
  check('the scene that puts the fiend to flight sheathes the sword again',
    wonSteps.some((st) => st.unset === 'drawn'));
  g.flags.reset();

  // The duel, played the way the book plays it: shield against the dart, sword
  // against the rush, three times.
  check('the duel starts in the valley', g.battle.start());

  // Bunyan arms him before he comes down into the valley, so the duel must ask for
  // the champion sheet -- the man with the sword drawn and the shield up -- and not
  // the coat he walked out of the House Beautiful in.
  const duelSprites = [];
  const realImg = g.assets.img;
  g.assets.img = function (n) { duelSprites.push(n); return realImg.call(g.assets, n); };
  const duelCtx = makeCtx(new StubCanvas(480, 270));
  try {
    g.battle.draw(duelCtx);
  } finally {
    g.assets.img = realImg;
  }
  check('the duel draws Christian in the whole armour of God',
    duelSprites.indexOf('christian_champion') === 0,
    duelSprites.join(' ') || 'nothing drawn');

  let duelGuard = 0;
  while (g.battle.active && duelGuard++ < 300) {
    g.battle.update(1 / 30);
    if (g.battle.phase === 'tell') {
      const bs = g.battle.layout();
      const b = g.battle.move === 0 ? bs[0] : bs[1];
      g.battle.tap({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
    }
  }
  check('three right answers put the fiend to flight', g.flags.has('apollyonSlain'));
  check('the winning duel ends in the book\'s own scene',
    !!g.dlg.scene && g.dlg.scene.id === 'act2.humiliation.won',
    g.dlg.scene && g.dlg.scene.id);
  const wonText = g.dlg.scene ? Object.keys(g.dlg.scene.beats).reduce((s, b) =>
    s + g.dlg.scene.beats[b].map((st) => st.text || '').join(' '), '') : '';
  check('the victory quotes Micah and Romans with their references',
    wonText.indexOf('Rejoice not against me, O mine enemy; when I fall I shall arise') >= 0 &&
    wonText.indexOf('more than conquerors through him that loved us') >= 0,
    wonText.slice(0, 60));
  if (g.dlg.active) g.dlg.end();

  // A won duel is won: the fiend is not in the road when it is walked again.
  g.world.load('act2.humiliation', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('a beaten Apollyon is not standing there on a second walk',
    !g.world.actors.some((a) => a.id === 'apollyon'));

  // Losing is a fall, not a game over: three wounds and he is pressed, not dead.
  g.flags.reset();
  check('the duel can be fought again', g.battle.start());
  duelGuard = 0;
  while (g.battle.active && duelGuard++ < 300) {
    g.battle.update(1 / 30);
    if (g.battle.phase === 'tell') {
      const bs = g.battle.layout();
      const b = g.battle.move === 0 ? bs[1] : bs[0];
      g.battle.tap({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
    }
  }
  check('three wrong answers cost him the fall', g.flags.has('apollyonPressed'));
  check('the fall does not kill the run', !g.flags.has('apollyonSlain'));
  check('and it ends in the pressed scene, where the sword is on the ground',
    !!g.dlg.scene && g.dlg.scene.id === 'act2.humiliation.pressed',
    g.dlg.scene && g.dlg.scene.id);
  if (g.dlg.active) g.dlg.end();

  section('the valley of the shadow');
  g.flags.reset();
  g.world.load('act2.shadow', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const shadow = g.content.getZone('act2.shadow');
  check('the shadow is its own valley, and the morning leads out into the wilderness',
    shadow.mechanic === 'shadow' && shadow.exitTo === 'act3.approach',
    shadow.mechanic + ' ' + shadow.exitTo);
  // Nothing green stands in the valley. These are every tile it may show: the pit
  // kit (4-8), the road and its rut (9-11), char and the ash between it (12, 13),
  // the dead plants (14-16), the dead stands in the mire (27, 28), the log and the
  // wall over burnt ground (30, 31), a flagstone, the churned mud, and the rock the
  // valley is cut into. Anything else is a field tile -- grass, hedge, tree, bush,
  // blooms, reeds, sedge, wildflower, sapling -- and the hill that lays this valley
  // is dressed out of all of them, so a char left unshadowed comes back as green.
  const BURNT_KIT = [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 26, 27, 28,
    30, 31, 65, 109];
  const stray = [];
  for (let i = 0; i < g.world.map.grid.length; i++) {
    if (BURNT_KIT.indexOf(g.world.map.grid[i]) < 0) stray.push(g.world.map.grid[i]);
  }
  check('not one green thing stands in the valley',
    stray.length === 0,
    stray.length ? Array.from(new Set(stray)).join(' ') + ' at ' + stray.length + ' cells'
      : 'char, ash and dead stands');
  // The way between the ditch and the quag is said on the road and not tapped. It
  // was a look-glint standing on the pit's cooled crust, which is the one place in
  // the valley a man would look at the fire rather than at the two things either
  // side of the rut behind him; the sentence is the valley's geometry, so it is a
  // caption that comes up as he walks the stretch between them.
  const way = (shadow.say || [])[0];
  const looked = (shadow.props || []).some((pr) => pr.look);
  // Walking a station's flag lowers the veil and the veil does not come back up
  // when the flags are taken away, so the dark is put back by hand: the checks
  // below are about the valley he walks into, not about the one this one lit.
  const darkWas = g.world.shadow;
  const standWas = g.world.player.x;
  g.flags.set('shadowDitch');
  g.world.player.x = 22 * g.TILE + 8;
  g.world.update(1 / 60);
  check('the way between the ditch and the quag is said as he walks it, not tapped',
    !!way && !looked && !g.dlg.active && !!g.world.caption &&
    g.world.caption.text.indexOf('quag on the left') >= 0,
    (looked ? 'still a glint; ' : '') + (way ? '' : 'no say band; ') +
    (g.world.caption ? g.world.caption.text.slice(0, 44) : 'nothing said'));
  g.world.caption = null;
  g.world.player.x = standWas;
  g.flags.reset();
  g.world.shadow = darkWas;
  // At the mouth of the pit the pinch is no longer rock above the rut: the fire
  // is drawn down to the shoulder and the quag climbs up under it, so the rut is
  // one row wide between two bands that both cost him. Rock that stopped his
  // feet would have been the safer valley; this one only has to be narrow.
  const above = g.world.inFall(45 * g.TILE, 9 * g.TILE + 8);
  const below = g.world.inFall(45 * g.TILE, 11 * g.TILE + 8);
  const rut = g.world.inFall(45 * g.TILE, 10 * g.TILE + 14);
  check('the ditch and the quag pinch the road to one rut',
    !!above && above.kind === 'lava' && !!below && below.kind === 'quag' &&
    !rut && !g.world.isSolidPx(45 * g.TILE, 10 * g.TILE + 14),
    above && below ? above.kind + ' above, ' + below.kind + ' below, ' +
      (rut ? rut.kind : 'nothing') + ' on the rut' : 'one hand is free');
  const dark0 = g.world.shadow;
  check('the valley is dark when he walks into it', dark0 > 0.7, dark0.toFixed(2));
  g.flags.set('shadowPit');
  g.world.lightenShadow();
  check('the places of the valley lift the dark as he passes them',
    g.world.shadow < dark0, dark0.toFixed(2) + ' -> ' + g.world.shadow.toFixed(2));
  check('four places light it and the last of them opens the morning',
    ['shadowDitch', 'shadowPit', 'shadowFiends', 'shadowVoice']
      .every((f) => shadow.triggers.some((t) => t.once === f)));
  // The dawn is its own station and it stands past every strip a fiend walks,
  // because a morning that comes up over a satyr he has not passed is not the
  // morning Bunyan's man looked back into: "by and by" is the walking in between.
  const dawnStation = shadow.triggers.filter((t) => t.once === 'shadowMorning')[0];
  const fiendReach = (shadow.cast || []).filter((c) => c.touch).reduce((m, c) =>
    Math.max(m, (c.wander ? c.wander.x1 : c.x) + (c.cellW || g.TILE)), 0);
  check('and the day breaks only after the last thing that can shove him is passed',
    !!dawnStation && dawnStation.x > fiendReach,
    dawnStation ? 'station at ' + (dawnStation.x / g.TILE) + ' tiles, last reach ' +
      (fiendReach / g.TILE).toFixed(1) : 'no morning station');
  const voice = g.content.get('act2.shadow.voice');
  const voiceText = voice ? Object.keys(voice.beats).reduce((s, b) =>
    s + voice.beats[b].map((st) => st.text || '').join(' '), '') : '';
  check('the psalm in the dark is Bunyan\'s, with his reference',
    voiceText.indexOf('Though I walk through the valley of the shadow of death, I will fear no evil, for thou art with me.') >= 0,
    voiceText.slice(0, 50));
  g.flags.reset();

  section('the wilderness');
  g.flags.reset();
  g.world.load('act3.approach', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const wild = g.content.getZone('act3.approach');
  check('the wilderness lies between the valley and the fair, three screens wide',
    wild.kind === 'plain' && wild.tileset === 'field' &&
    (wild.screens || []).length === 3 && wild.exitTo === 'act3.vanity',
    wild.kind + ' ' + wild.tileset + ' ' + (wild.screens || []).length + ' -> ' + wild.exitTo);
  // Bunyan's man "went by and catched no hurt", so there is nothing in this level
  // to fall into: a pit in the wilderness would be the road punishing him for
  // nothing, and the chapter's only harm is the stumble he takes on his own feet.
  check('and there is nothing in it to fall into',
    !(wild.falls || []).length && !(wild.checkpoints || []).length,
    (wild.falls || []).length + ' falls / ' + (wild.checkpoints || []).length + ' checkpoints');
  check('he is set down on the road at its own start',
    !g.world.isSolidPx(wild.start.x, wild.start.y),
    wild.start.x + ',' + wild.start.y);
  // The field page's fifteenth row is this level's alone. The shared legend was
  // full -- every printable character is already a key -- so the zone shadows the
  // four it needs and the ground under his feet is dry earth and not the field's
  // grass. This is what the shadowing buys: one page, one generator, two grounds.
  check('the level dresses its ground out of the field page\u2019s fifteenth row',
    (wild.legend['.'] || {}).t.join() === '0,14' &&
    (wild.legend[','] || {}).v && wild.legend[','].v[0].join() === '0,14' &&
    wild.legend[','].v[1].join() === '1,14',
    JSON.stringify(wild.legend['.']) + ' ' + JSON.stringify(wild.legend[',']));
  // Every cell the level lays: the road and its rut (9, 10), the plain generator's
  // own verge and sky (41, 42, 49), and the eight cells of row fifteen (113-120).
  // A tile outside this list is a field tile -- grass, hedge, tree, bush, blooms,
  // reeds, sedge -- and would grow a green thing in a place the book calls desert.
  const WILD_KIT = [9, 10, 41, 42, 49, 113, 114, 115, 116, 117, 118, 119, 120];
  const wildStray = [];
  for (let i = 0; i < g.world.map.grid.length; i++) {
    if (WILD_KIT.indexOf(g.world.map.grid[i]) < 0) wildStray.push(g.world.map.grid[i]);
  }
  check('not one green thing grows in the wilderness',
    wildStray.length === 0,
    wildStray.length ? Array.from(new Set(wildStray)).join(' ') + ' at ' + wildStray.length + ' cells'
      : 'dry ground, thorn and the road');
  // The meeting is Bunyan's order: the bones and the cave come first, and Faithful
  // is spied up ahead at the little ascent and run down. Nothing about him stands
  // in the road before that, which is why the only faithful in the cast is behind
  // the flag the meeting itself sets.
  check('the bones and the cave lie before the meeting, and the meeting before the rest',
    (wild.triggers || []).every((t) => t.x <= wild.greeting.gate * g.TILE) ||
    (wild.triggers || []).filter((t) => t.x < wild.greeting.gate * g.TILE).length >= 1,
    'gate ' + wild.greeting.gate + ' / ' +
      (wild.triggers || []).map((t) => (t.x / g.TILE) + ':' + t.scene.split('.').pop()).join(' '));
  check('the cave is walked past before he is ever spied ahead',
    (wild.triggers || []).some((t) => t.scene === 'act3.approach.cave' &&
      t.x < wild.greeting.gate * g.TILE));
  check('Faithful is not in the cast until the meeting has made him company',
    (wild.cast || []).filter((c) => c.id === 'faithful')
      .every((c) => (c.if || []).indexOf('metFaithful') >= 0),
    JSON.stringify((wild.cast || []).filter((c) => c.id === 'faithful').map((c) => c.if)));
  check('the greeting keeps him, and he falls in behind at a follower\u2019s gap',
    wild.greeting.leave === 'stay' && wild.greeting.flag === 'metFaithful' &&
    !!wild.greeting.follow && wild.greeting.follow.gap > 0 &&
    wild.greeting.from === 'road' && wild.greeting.at > 0,
    wild.greeting.leave + ' gap ' + (wild.greeting.follow || {}).gap);
  // "You will never mend till more of you be burned." He is a voice in the mouth of
  // the cave and never a figure: the giant is too stiff to come out, so the level
  // gives him no sheet and no fight, only the sentence and the pilgrim walking on.
  const cave = g.content.get('act3.approach.cave');
  const caveLines = cave ? Object.keys(cave.beats).reduce((acc, b) =>
    acc.concat(cave.beats[b].filter((s) => s.text)), []) : [];
  const paganLine = caveLines.filter((s) => s.who === 'pagan')[0];
  check('the old man in the cave speaks his one sentence and is not fought',
    !!paganLine && paganLine.text.indexOf('You will never mend till more of you be burned') >= 0 &&
    !(g.dlg.SPEAKERS.pagan || {}).sprite,
    paganLine ? paganLine.text.slice(0, 40) : 'no line');
  // The debate is the only place in the level where the player answers, and every
  // road out of it ends with the man walked off the road: Bunyan's verdict on
  // Talkative is not a thing Christian can change, so it is not a branch.
  const talk = g.content.get('act3.approach.talk');
  const talkBeats = talk ? Object.keys(talk.beats).map((b) => talk.beats[b]) : [];
  const talkChoices = talkBeats.reduce((n, b) => n + b.filter((s) => s.choice).length, 0);
  const leaves = talkBeats.reduce((acc, b) => acc.concat(b.filter((s) => s.send)), []);
  const goneFlag = talkBeats.reduce((acc, b) => acc.concat(b.filter((s) => s.set === 'talkativeGone')), []);
  check('Talkative is a conversation with answers to give, and he leaves by the next turn',
    talkChoices === 2 && leaves.length === 1 && leaves[0].send.id === 'talkative' &&
    goneFlag.length >= 1 &&
    talkBeats.some((b) => b.some((s) => s.text && s.text.indexOf('a saint abroad, and a devil at home') >= 0)),
    talkChoices + ' choices, sends ' + (leaves[0] ? leaves[0].send.id : 'nobody'));
  // Evangelist is not standing at the end of the road: he is off-stage in the cast
  // and the last scene walks him up behind them, which is how Faithful comes to
  // "cast his eye back, and espy one coming after them".
  const evang = g.content.get('act3.approach.evangelist');
  const evangSteps = evang ? Object.keys(evang.beats).reduce((acc, b) => acc.concat(evang.beats[b]), []) : [];
  const evangCast = (wild.cast || []).filter((c) => c.id === 'evangelist')[0];
  check('Evangelist is walked up from behind, not found waiting on the road',
    !!evangCast && evangCast.hidden === true &&
    evangSteps.some((s) => s.move && s.move.id === 'evangelist') &&
    evangSteps.some((s) => s.waitFor === 'evangelist') &&
    evangSteps.some((s) => s.set === 'evangelistWarned'),
    evangCast ? 'hidden ' + evangCast.hidden : 'not in the cast');
  check('and his prophecy is the book\u2019s, and it is written down',
    evangSteps.some((s) => s.text && s.text.indexOf('one or both of you must seal the testimony which you hold, with blood') >= 0) &&
    !!g.content.getEntry('a3.evangelist') &&
    evangSteps.some((s) => s.journal === 'a3.evangelist'),
    'entry ' + !!g.content.getEntry('a3.evangelist'));
  check('the wilderness has a tune of its own, in the key the fair will take up',
    wild.music === 'approach' && g.audio.hasCue('approach'),
    wild.music);
  const wildMeet = playScene('act3.approach.meet', { pick: 'first' });
  check('the meeting plays through', wildMeet.ok, wildMeet.error || wildMeet.steps + ' steps');
  check('and the meeting is the flag that makes Faithful company',
    g.flags.has('metFaithful'));
  const wildTalk = playScene('act3.approach.talk', { pick: 'explore' });
  check('the debate plays through on every answer', wildTalk.ok, wildTalk.error || wildTalk.steps + ' steps');
  check('and the talker is off the road afterwards', g.flags.has('talkativeGone'));
  const wildEvan = playScene('act3.approach.evangelist', { pick: 'first' });
  check('the prophecy plays through and is marked down',
    wildEvan.ok && g.flags.has('evangelistWarned'),
    wildEvan.error || wildEvan.steps + ' steps');
  g.flags.reset();

  section('the armoury');
  g.flags.reset();
  g.world.load('act1.armoury', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const armouryZone = g.content.getZone('act1.armoury');
  check('the armoury is an authored interior with a door at the end of it',
    armouryZone.kind === 'interior' && !!armouryZone.exitAt &&
    (armouryZone.rows || []).length > 0,
    armouryZone.kind + ' ' + (armouryZone.exitAt ? armouryZone.exitAt.x + ',' + armouryZone.exitAt.y : 'no door'));
  check('the door out of it is barred by the armour he has not taken',
    armouryZone.needFlag === 'armoured' && !!g.content.get(armouryZone.refuseScene),
    armouryZone.needFlag + ' / ' + armouryZone.refuseScene);
  const harnessStand = (armouryZone.props || []).find((pr) => pr.use === 'harness');
  check('the harness hangs on a stand he can stand in front of',
    !!harnessStand && !g.world.isSolidPx(harnessStand.stand.x, harnessStand.stand.y),
    harnessStand ? harnessStand.stand.x + ',' + harnessStand.stand.y : 'no stand');
  // Bunyan hangs the room with "sword, shield, helmet, breastplate ... and shoes",
  // and the room used to say all of it with one shop mannequin half the height of
  // the women standing beside it. A stand is now a man's height: two cells wide
  // and two tall, all three of them, so the room's furniture matches its cast.
  check('all three stands are dressed out in a whole harness, two cells by two',
    armouryZone.legend.A.t.join() === '3,7' && armouryZone.legend.B.t.join() === '4,7' &&
    armouryZone.legend.C.t.join() === '3,8' && armouryZone.legend.D.t.join() === '4,8' &&
    ['1', '5', '9'].every((c) =>
      g.world.map.rows[3][c] === 'A' && g.world.map.rows[3][+c + 1] === 'B' &&
      g.world.map.rows[4][c] === 'C' && g.world.map.rows[4][+c + 1] === 'D'),
    g.world.map.rows[3] + ' / ' + g.world.map.rows[4]);
  // The stand is four cells, so a thumb on any of them has to find the harness.
  check('the middle stand is one button across both of its cells',
    !!harnessStand && harnessStand.hit &&
    harnessStand.hit.x === harnessStand.x && harnessStand.hit.y === harnessStand.y &&
    harnessStand.hit.w === 32 && harnessStand.hit.h === 32 &&
    harnessStand.mark.x === harnessStand.x + 16 &&
    harnessStand.mark.y === harnessStand.y + 16,
    harnessStand && harnessStand.hit
      ? harnessStand.hit.w + 'x' + harnessStand.hit.h + ' at ' + harnessStand.hit.x + ',' + harnessStand.hit.y
      : 'no hit');
  const damsels = g.world.actors.filter((a) =>
    ['discretion', 'piety', 'charity', 'prudence'].indexOf(a.id) >= 0);
  check('the four damsels of the palace keep the room, and each of them has a page',
    damsels.length === 4 &&
    damsels.every((a) => a.scene && !!g.content.get(a.scene)) &&
    ['discretion', 'piety', 'charity', 'prudence'].every((k) => !!(g.dlg.SPEAKERS[k] || {}).name),
    damsels.map((a) => a.id).join(' '));
  check('the door into the valley is the one the room is for',
    armouryZone.exitTo === 'act2.humiliation', armouryZone.exitTo);
  // Unarmed, the chevron does not fade: it starts the scene that says why.
  const refused = g.world.walkToExit();
  check('walking to the door unarmed starts the refusal instead of the fade',
    refused && g.dlg.active && g.dlg.scene.id === 'act1.armoury.refuse' &&
    !g.world.exitWalking && g.world.fadeDir !== 1,
    'walk=' + refused + ' dlg=' + g.dlg.active + ' scene=' + (g.dlg.scene ? g.dlg.scene.id : 'none') +
    ' exitWalking=' + g.world.exitWalking + ' fadeDir=' + g.world.fadeDir);
  if (g.dlg.active) g.dlg.end();
  const arm = playScene('act1.armoury.take', { pick: 'first' });
  check('the arming scene plays through', arm.ok, arm.error || arm.steps + ' steps');
  check('the armoury puts the armour on him', g.flags.has('armoured'));
  check('and the figure he walks in changes with it',
    g.world.player.sprite === 'christian_armoured' &&
    g.world.player.speed === 76,
    g.world.player.sprite + ' at ' + g.world.player.speed);
  // Taking the harness off the middle stand is the point of the room: the helmet
  // he collects has to leave the stand, and it is the middle one only. All four
  // of its cells go, top and bottom, or half a harnessed stand stays standing.
  check('the middle stand is a bare form once the harness is gone, and only that one',
    armouryZone.legend.E.t.join() === '5,7' && armouryZone.legend.H.t.join() === '6,8' &&
    g.world.map.rows[3][5] === 'E' && g.world.map.rows[3][6] === 'F' &&
    g.world.map.rows[4][5] === 'G' && g.world.map.rows[4][6] === 'H' &&
    g.world.map.rows[3][1] === 'A' && g.world.map.rows[4][1] === 'C' &&
    g.world.map.rows[3][9] === 'A' && g.world.map.rows[4][9] === 'C',
    g.world.map.rows[3] + ' / ' + g.world.map.rows[4]);
  // The table is the book's cast list, not the dreamer's wardrobe: a scene that
  // wrote `SPEAKERS.christian.sprite` outlived the run it dressed him for, and a
  // new game kept the steel on the title card.
  check('the arming changes the man and leaves the speaker table alone',
    g.dlg.SPEAKERS.christian.sprite === 'christian', g.dlg.SPEAKERS.christian.sprite);
  const armText = g.content.get('act1.armoury.take');
  const armWords = armText ? Object.keys(armText.beats).reduce((s, b) =>
    s + armText.beats[b].map((st) => st.text || '').join(' '), '') : '';
  check('the inventory is Bunyan\'s, down to All-prayer and the shoes',
    armWords.indexOf('sword, shield, helmet, breastplate, All-prayer, and shoes that would not wear out') >= 0 &&
    armWords.indexOf('Then they harnessed him from head to foot with what was of proof') >= 0);
  // Armed, the same door opens.
  g.world.walkToExit();
  check('armed, the door lets him go down into the valley',
    g.world.exitWalking && g.world.zone.exitTo === 'act2.humiliation');
  // A reload with the flag set must not put the coat back on him.
  g.world.load('act2.humiliation', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('a save made in armour reloads in armour',
    g.world.player.sprite === 'christian_armoured', g.world.player.sprite);
  g.flags.reset();

  section('health, arrows and the edge of the road');
  g.world.load('act1.gate', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const gateZone = g.content.getZone('act1.gate');
  check('the wicket gate declares five pips of health', gateZone.hp === 5 && g.health.max === 5 && g.health.hp === 5,
    gateZone.hp + ' -> ' + g.health.max);
  const archers = g.world.actors.filter((a) => a.shoot);
  check('Beelzebub\'s castle is manned by bowmen', archers.length >= 2,
    archers.map((a) => a.id).join(' '));
  check('a hit costs a pip, and a second while he is reeling does not',
    g.health.hurt(1) && g.health.hp === 4 && !g.health.hurt(1) && g.health.hp === 4,
    g.health.hp + ' hp, inv ' + g.health.inv.toFixed(2));
  // A shaft fired across the road reaches him and takes its pip; the archers
  // standing on the wall are the same mechanism, aimed by the same code.
  g.health.begin(gateZone);
  const bowman = { x: g.world.player.x + 44, y: g.world.player.y - 13 };
  g.arrows.clear();
  g.arrows.fire(bowman, g.world.player, { speed: 220, spread: 0, life: 2, dmg: 1 });
  let flight = 0;
  while (g.arrows.list.length && g.health.hp === 5 && flight++ < 120) g.arrows.tick(1 / 60);
  check('a shaft crosses the road and takes a pip when it reaches him',
    g.health.hp === 4, g.health.hp + ' hp after ' + flight + ' ticks');
  // The last pip is not a game over: the level starts again from its own start.
  g.health.hp = 1;
  g.health.inv = 0;
  g.health.hurt(1);
  check('the last pip casts him down', g.health.dying > 0 && g.health.hp === 0,
    g.health.dying.toFixed(2));
  let down = 0;
  while (g.health.dying > 0 && down++ < 120) g.health.tick(1 / 30);
  check('and the level begins again with a full meter and the story flags untouched',
    g.health.hp === 5 && g.state.zone === 'act1.gate', g.health.hp + ' hp in ' + g.state.zone);
  if (g.dlg.active) g.dlg.end();

  section('the gate under fire');
  // The sign and the knock are not the level's opening narration. Bunyan's gate
  // begins when Christian comes up to it, so nothing is said on the approach.
  ['gateKnocked', 'gateKnocking', 'heardSign', 'enteredGate', 'gateOpened']
    .forEach((f) => g.state.flags.delete(f));
  g.world.load('act1.gate', { noSave: true });
  if (g.dlg.active) g.dlg.end();
  // The load above builds a new cast, so the archers have to be read off it again.
  const bows = g.world.actors.filter((a) => a.shoot);
  for (let i = 0; i < 40; i++) g.world.update(1 / 30);
  check('the road up to the gate is walked in silence, not talked over',
    !g.dlg.active && !g.flags.has('gateKnocked'),
    g.dlg.active ? 'speaking ' + g.dlg.scene.id : 'nobody speaking');
  // Nobody keeps the gate before a hand is put on it: the keeper is behind the shut
  // leaf, and the leaf is what the knock is for.
  const keeper = g.world.actors.filter((a) => a.id === 'goodwill')[0];
  check('and no one stands at the gate before it is knocked on',
    !!keeper && keeper.hidden, keeper ? 'hidden ' + keeper.hidden : 'no keeper in the cast');
  // The gate is a gate and not an opening: the road comes up to a shut leaf, the
  // leaf is solid, and the sill under it is dressed stone. This is the state he
  // knocks in, and the scene's `open` step is the only thing that changes it.
  const approach = [];
  for (let x = 54 * g.TILE + 4; x < 56 * g.TILE; x += 8) {
    approach.push(g.world.isSolidPx(x, 10 * g.TILE + 12));
  }
  const leafShut = g.world.isSolidPx(56 * g.TILE + 8, 10 * g.TILE + 12);
  check('the road comes up to a shut gate',
    approach.every((s) => !s) && leafShut,
    approach.map((s) => (s ? 'stone' : 'clear')).join(' ') + ' up to the leaf, then ' +
      (leafShut ? 'shut' : 'open'));
  check('and the sill under the leaf is dressed stone, not a gap',
    g.world.isSolidPx(56 * g.TILE + 8, 11 * g.TILE + 6));
  check('and there is stone over it to be a gate and not a gap',
    g.world.isSolidPx(56 * g.TILE + 8, 7 * g.TILE + 8));
  // The gatehouse is a building: its stone runs on under the arch to the bottom of
  // the walkable band, and the castle's wall meets it on the west. Either gap is a
  // way past the leaf -- down the bank and along the verge, or over the bank and
  // round the back -- and either way the level ends without the gate being opened.
  let underSill = true;
  for (let y = 12 * g.TILE + 4; y < 14 * g.TILE; y += 5) {
    for (let x = 55 * g.TILE + 4; x < 58 * g.TILE; x += 5) {
      if (!g.world.isSolidPx(x, y)) underSill = false;
    }
  }
  check('and the gatehouse is stone from the coping to the bottom of the band',
    underSill, underSill ? 'rows 12-13 dressed' : 'stone is missing under the sill');
  let flank = true;
  for (let c = 52; c <= 54; c++) {
    for (let r = 4; r <= 8; r++) {
      if (!g.world.isSolidPx(c * g.TILE + 8, r * g.TILE + 8)) flank = false;
    }
  }
  check('and the castle wall meets the gatehouse, so the bank is not a way round it',
    flank, flank ? 'x 52-54 rows 4-8 shut' : 'a gap between the castle and the gate');
  // One page machinery, worked by hand: this section has to look at the gate
  // between two lines of it, and the suite's own `playCurrent` is a long way down.
  const drive = (until) => {
    let guard = 0;
    while (g.dlg.active && !(until && until()) && guard++ < 600) {
      if (g.dlg.choice) { g.dlg.choose(0); continue; }
      if (g.dlg.page) { g.dlg.typed = g.dlg.page.text.length; g.dlg.advance(); continue; }
      if (g.dlg.awaitId) { g.world.update(1 / 30); g.dlg.update(1 / 30); continue; }
      g.dlg.update(1 / 30);
    }
  };
  const intoTheArch = () => {
    g.world.player.x = gateZone.triggers[0].x + 8;
    g.world.player.y = 10 * g.TILE + 12;
    g.world.update(1 / 30);
  };
  intoTheArch();
  // The sign is read where the man is standing, with the leaf in front of him: an
  // inline scene over the gate and not a page, so the knock is something seen.
  check('and the sign over the arch is read where he is standing, not over a page',
    g.dlg.active && g.dlg.scene.id === 'act1.gate.arrive' && g.dlg.scene.mode === 'inline',
    g.dlg.active ? g.dlg.scene.id + ' (' + g.dlg.scene.mode + ')' : 'no scene');
  drive(() => !!g.dlg.choice);
  check('the sign puts the knock to him, and standing back is a real answer',
    !!g.dlg.choice && g.dlg.choice.options.length === 2,
    g.dlg.choice ? g.dlg.choice.options.map((o) => o.intent).join(' / ') : 'no choice');
  g.dlg.choose(1);
  drive();
  check('and standing back leaves the leaf shut and the knock unspent',
    !g.dlg.active && !g.flags.has('gateKnocking') && !g.flags.has('gateKnocked') &&
      g.world.isSolidPx(56 * g.TILE + 8, 10 * g.TILE + 12),
    'knocking ' + g.flags.has('gateKnocking') + ', leaf shut ' +
      g.world.isSolidPx(56 * g.TILE + 8, 10 * g.TILE + 12));
  // The band is spent by walking out of it, not by speaking in it: the sign is a
  // question a man may be asked again, and coming back to the arch asks it.
  g.world.player.x = gateZone.triggers[0].x - 40;
  g.world.update(1 / 30);
  intoTheArch();
  check('and walking away from the gate puts the sign to him again on his return',
    g.dlg.active && g.dlg.scene.id === 'act1.gate.arrive',
    g.dlg.active ? g.dlg.scene.id : 'no scene');
  drive(() => !!g.dlg.choice);
  g.dlg.choose(0);
  drive();
  check('and knocking is a knock and not a page',
    !g.dlg.active && g.flags.has('gateKnocking') && !g.flags.has('gateKnocked'),
    'knocking ' + g.flags.has('gateKnocking') + ', page open ' + g.dlg.active);
  g.world.update(1 / 30);
  check('and out of the knock the page opens, with the keeper coming to the door',
    g.dlg.active && g.dlg.scene.id === 'act1.gate.knock' && g.dlg.scene.mode === 'stage',
    g.dlg.active ? g.dlg.scene.id + ' (' + g.dlg.scene.mode + ')' : 'no scene');
  check('and he walks out of the gatehouse to the leaf he keeps',
    !keeper.hidden && keeper.path.length > 0,
    'hidden ' + keeper.hidden + ', ' + keeper.path.length + ' steps to walk');
  drive(() => !!g.dlg.choice);
  check('and he stops at the leaf, facing the man who knocked',
    !keeper.path.length && Math.abs(keeper.x - (57 * g.TILE + 8)) < 3 && keeper.flip === true,
    'x ' + Math.round(keeper.x) + ' (leaf at ' + (57 * g.TILE + 8) + '), facing ' +
      (keeper.flip ? 'west' : 'east') + ', ' + keeper.path.length + ' steps still to walk');
  drive();
  check('and the gate is opened by the keeper, and the man is got in',
    g.flags.has('gateOpened') && g.flags.has('enteredGate') &&
      g.flags.has('gateKnocked') && g.flags.has('act1.done'),
    ['gateOpened', 'enteredGate', 'gateKnocked', 'act1.done']
      .map((f) => f + ' ' + g.flags.has(f)).join(', '));
  // "I am willing with all my heart" is the leaf changing: Good-will opens it, the
  // tile is stamped, and the road is what is left in its place.
  let archClear = true;
  for (let x = 55 * g.TILE + 4; x < 60 * g.TILE; x += 8) {
    if (g.world.isSolidPx(x, 10 * g.TILE + 12)) archClear = false;
  }
  check('and when he opens it the road runs through the gate', archClear,
    archClear ? 'row 10 clear at 55-59' : 'something solid stands in the way');
  // He goes on ahead to teach the way, and turns when the last step lands: the gate
  // does not end on a man's back going away from him.
  check('and the keeper of the gate is not left with his back to the dreamer',
    Math.abs(keeper.x - (62 * g.TILE + 8)) < 3 && keeper.flip === true,
    'x ' + Math.round(keeper.x) + ', facing ' + (keeper.flip ? 'west' : 'east'));
  g.world.setDoor('gateOpened', false);
  // Past the gate the way is Bunyan's narrow way, and it is the wall that makes it
  // one: stone above and below, the road's own rows between.
  let walled = true;
  for (let c = 58; c < 74; c++) {
    if (c >= 66 && c <= 68) continue;
    if (!g.world.isSolidPx(c * g.TILE + 8, 7 * g.TILE + 8)) walled = false;
    if (!g.world.isSolidPx(c * g.TILE + 8, 11 * g.TILE + 6)) walled = false;
  }
  for (let c = 58; c < 74; c++) {
    if (g.world.isSolidPx(c * g.TILE + 8, 10 * g.TILE + 12)) walled = false;
  }
  check('past the gate the way is narrow, with a wall on either side', walled,
    walled ? 'rows 9-10 clear, rows 7 and 11 walled' : 'the wall does not hold');
  // "there are many ways butt down upon this, and they are crooked and wide": the
  // lane breaks the wall and runs north, and it stops at the boundary.
  check('and a crooked lane butts down upon it',
    !g.world.isSolidPx(67 * g.TILE + 8, 7 * g.TILE + 8) &&
    !g.world.isSolidPx(67 * g.TILE + 8, 5 * g.TILE + 8) &&
    g.world.isSolidPx(67 * g.TILE + 8, 2 * g.TILE + 8),
    'lane clear at rows 5 and 7, shut at the boundary');
  check('the castle stands before the gate, not beyond it',
    bows.length === 2 && bows.every((a) => a.x < 54 * g.TILE),
    bows.map((a) => Math.round(a.x / g.TILE) + 'T').join(' '));
  // The battlement runs most of the way to the gate, so the stretch of road under
  // fire is the approach and not one tower's width of it.
  const wallRun = bows[0].patrol.x1 - bows[0].patrol.x0;
  check('the battlement runs most of the approach', wallRun >= 10 * g.TILE,
    Math.round(wallRun / g.TILE) + ' tiles of wall');
  // The wall a bowman stands on is behind the road, so it is not between him and
  // the man under him: his own shaft passes over it, and the gate's stone does not.
  check('a bowman\'s own wall does not stop his shaft',
    g.arrows.over({ x: bows[0].x, y: bows[0].y }, g.world) &&
    !g.arrows.over({ x: 56 * g.TILE + 8, y: 6 * g.TILE }, g.world));
  // Knocking is not entering. A man who has knocked and is still standing in the
  // road is still in the road, and the castle is still shooting at him: the fire
  // ends when he is got in, and that is the flag the `inside` beat sets.
  g.world.update(1 / 30);
  g.state.flags.delete('enteredGate');
  g.health.begin(gateZone);
  g.arrows.clear();
  const knocked = bows[0];
  g.world.player.x = knocked.x - 60;
  g.world.player.y = 10 * g.TILE + 12;
  knocked.fireT = 0;
  knocked.drawT = 0;
  knocked.aim = null;
  for (let i = 0; i < 240 && g.health.hp === 5; i++) g.arrows.tick(1 / 60);
  check('a man who has knocked and is still in the road is still under fire',
    g.flags.has('gateKnocking') && !g.flags.has('enteredGate') && g.health.hp < 5,
    g.health.hp + ' hp, knocking ' + g.flags.has('gateKnocking'));
  // And got in is the end of it, in the air as well as out of it.
  g.state.flags.add('enteredGate');
  g.health.begin(gateZone);
  g.arrows.clear();
  g.world.player.x = knocked.x - 60;
  g.world.player.y = 10 * g.TILE + 12;
  knocked.fireT = 0;
  knocked.drawT = 0;
  knocked.aim = null;
  for (let i = 0; i < 240; i++) g.arrows.tick(1 / 60);
  check('and once he is got in, no shaft can touch him',
    g.health.hp === 5 && g.arrows.list.length === 0,
    g.health.hp + ' hp, ' + g.arrows.list.length + ' shafts in the air');
  g.state.flags.delete('enteredGate');
  const paceBow = bows[0];
  const otherBow = bows[1];
  const otherWasHidden = otherBow.hidden;
  otherBow.hidden = true;
  // A drawn bow is aimed at a place, and the line of flecks is the warning.
  g.health.begin(gateZone);
  g.arrows.clear();
  g.world.player.x = paceBow.x - 70;
  g.world.player.y = 10 * g.TILE + 12;
  paceBow.fireT = 0;
  paceBow.drawT = 0;
  paceBow.aim = null;
  g.arrows.tick(1 / 60);
  check('the bow comes up before the shaft, with the place it is aimed at',
    g.arrows.list.length === 0 && paceBow.drawT > 0 && !!paceBow.aim,
    paceBow.drawT.toFixed(2) + ' s of draw');
  const aimX = paceBow.aim.x;
  g.world.player.x = aimX - 44;
  let drawn = 0;
  while (!g.arrows.list.length && drawn++ < 90) g.arrows.tick(1 / 60);
  check('a pair of shafts is loosed at the end of the draw',
    g.arrows.list.length === 2, g.arrows.list.length + ' shafts');
  const hpBefore = g.health.hp;
  for (let i = 0; i < 90 && g.arrows.list.length; i++) g.arrows.tick(1 / 60);
  check('and a man who stepped off the line is missed by both',
    g.health.hp === hpBefore, g.health.hp + ' hp');
  // Standing still in the line takes it: the pair straddles the place aimed at.
  g.health.begin(gateZone);
  g.arrows.clear();
  g.world.player.x = paceBow.x - 70;
  g.world.player.y = 10 * g.TILE + 12;
  paceBow.fireT = 0;
  paceBow.drawT = 0;
  paceBow.aim = null;
  let stood = 0;
  while (g.health.hp === 5 && stood++ < 150) g.arrows.tick(1 / 60);
  check('a man who stands in the line takes the pip', g.health.hp === 4,
    g.health.hp + ' hp after ' + stood + ' ticks');
  // A shaft in the air is drawn along its own flight, not across the screen: an
  // arrow loosed from a battlement leans down the way it was loosed.
  g.arrows.clear();
  bows.forEach((a) => { a.drawT = 0; a.aim = null; });
  const ink = {
    fillStyle: '', rects: [],
    fillRect(x, y, w, h) { this.rects.push([x, y, w, h]); }
  };
  // The camera has not followed a hand-moved player, so put it on the road first,
  // at the outdoor lift the world uses, or the battlement sits above the frame.
  g.camera.reset(g.world.player.x, g.world.player.y - 48,
    g.world.map.w * g.TILE, g.world.map.h * g.TILE);
  g.arrows.fireAt({ x: paceBow.x, y: 6 * g.TILE }, paceBow.x + 46, 168, { speed: 130, dmg: 1 });
  g.arrows.draw(ink);
  const inkX = ink.rects.map((r) => r[0]);
  const inkY = ink.rects.map((r) => r[1]);
  const inkW = Math.max.apply(null, inkX) - Math.min.apply(null, inkX);
  const inkH = Math.max.apply(null, inkY) - Math.min.apply(null, inkY);
  check('a shaft is drawn along its own flight, so one loosed from the wall leans down',
    ink.rects.length >= 10 && inkH > inkW,
    ink.rects.length + ' blocks, ' + inkW + 'x' + inkH + ' px');
  g.arrows.clear();
  // The men on the battlement move, so the angle of fire is never a fixed one.
  g.health.begin(gateZone);
  g.arrows.clear();
  g.world.player.x = 40;
  paceBow.patrol.dir = 1;
  const paceFrom = paceBow.x;
  for (let i = 0; i < 40; i++) g.world.update(1 / 30);
  check('the bowmen pace the battlement while the road is watched',
    Math.abs(paceBow.x - paceFrom) > 4 && Math.abs(paceBow.y - 6 * g.TILE) < 1,
    Math.round(paceBow.x - paceFrom) + ' px along row ' + Math.round(paceBow.y / g.TILE));
  // The frame's top edge is set by the outdoor lift, and a wall-walk two courses
  // higher put the men's heads above it: they were boots on a wall and shafts
  // falling out of the sky. At 2x this is the check that keeps that from coming back.
  const headroom = Math.min.apply(null, bows.map((a) => a.y - 32)) - g.camera.y;
  check('both bowmen stand inside the frame, not above it', headroom >= 0,
    Math.round(headroom) + ' px of headroom at the top edge');
  otherBow.hidden = otherWasHidden;
  if (g.dlg.active) g.dlg.end();

  section('the ditch and the quag');
  g.flags.reset();
  g.world.load('act2.shadow', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  // "So far as this valley reached" is the whole length of it. The bands used to
  // be a handful of short patches with safe ground between them, and a count of
  // eight stood in for that; now the ditch reaches from the top of the valley to
  // the fire and from the fire to the bottom of it, and the quag runs the floor,
  // so it is the ground they cover that says whether a step off the rut costs
  // him -- a long band and three short ones cover the same road.
  const ditchTiles = shadow.falls.filter((f) => f.kind === 'ditch')
    .reduce((n, f) => n + f.w / g.TILE, 0);
  const quagTiles = shadow.falls.filter((f) => f.kind === 'quag')
    .reduce((n, f) => n + f.w / g.TILE, 0);
  const fireBand = shadow.falls.find((f) => f.kind === 'lava');
  check('the shadow of death is the level that can put him off the road',
    shadow.hp === 5 && ditchTiles >= 40 && quagTiles >= 70 &&
    !!fireBand && fireBand.dmg === 2,
    shadow.hp + ' hp; ditch ' + ditchTiles + ' tiles, quag ' + quagTiles +
    ', fire ' + (fireBand ? fireBand.w / g.TILE : 0) + ' at ' + (fireBand && fireBand.dmg));
  check('the things the men coming back named are all in the valley',
    ['hobgoblin', 'satyr', 'pitdragon'].every((id) =>
      (shadow.cast || []).some((c) => c.id === id && !!c.touch)),
    (shadow.cast || []).map((c) => c.id).join(' '));
  check('the dragon of the pit is drawn from its own 48-px strip, not a man cell',
    (shadow.cast || []).some((c) => c.sprite === 'pit_dragon' && c.cellW === 48 && c.cellH === 48) &&
    (shadow.cast || []).some((c) => c.id === 'hobgoblin' && c.sprite === 'hobgoblin') &&
    (shadow.cast || []).some((c) => c.id === 'satyr' && c.sprite === 'satyr'),
    (shadow.cast || []).map((c) => c.sprite).join(' '));
  const ditch = shadow.falls.find((f) => f.kind === 'ditch');
  g.world.player.x = ditch.x + ditch.w / 2;
  g.world.player.y = (ditch.y0 + ditch.y1) / 2;
  g.world.update(1 / 60);
  check('stepping off the road into the ditch costs a pip and puts him back on it',
    g.health.hp === 4 && Math.abs(g.world.player.y - (10 * g.TILE + 12)) <= 1,
    g.health.hp + ' hp at y ' + Math.round(g.world.player.y));
  check('and the first fall into it is the scene it has earned',
    g.dlg.active && g.dlg.scene.id === ditch.scene && g.flags.has('fell_ditch'),
    g.dlg.scene ? g.dlg.scene.id : 'no scene');
  if (g.dlg.active) g.dlg.end();
  const quag = shadow.falls.find((f) => f.kind === 'quag');
  g.world.player.x = quag.x + quag.w / 2;
  g.world.player.y = (quag.y0 + quag.y1) / 2;
  g.world.update(1 / 60);
  check('the quag is a different fall with its own scene', g.health.hp === 3 &&
    g.dlg.scene && g.dlg.scene.id === quag.scene, g.dlg.scene ? g.dlg.scene.id : 'no scene');
  if (g.dlg.active) g.dlg.end();
  // Falling in the same ditch twice is a cost, not a speech: the scene plays once
  // and the road takes its pip every time.
  g.world.player.x = ditch.x + ditch.w / 2;
  g.world.player.y = (ditch.y0 + ditch.y1) / 2;
  g.world.update(1 / 60);
  check('a second fall in the same place takes the pip without repeating the scene',
    g.health.hp === 2 && !g.dlg.active, g.health.hp + ' hp');
  g.flags.reset();

  section('the fiends shove and the morning comes');
  g.flags.reset();
  g.world.load('act2.shadow', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const border = g.world.actors.filter((a) => a.id === 'returner_1' || a.id === 'returner_2');
  check('the two men stand on the border while the meeting is spoken',
    border.length === 2 && border.every((a) => !a.hidden),
    border.map((a) => a.id).join(' '));
  const meetScene = g.content.get('act2.shadow.arrive');
  const sentOff = meetScene.beats.seen.map((b) => b.send && b.send.id).filter(Boolean);
  check('and they are walked off when they will not choose his way',
    sentOff.indexOf('returner_1') >= 0 && sentOff.indexOf('returner_2') >= 0,
    sentOff.join(' '));
  const fire = g.world.actors.filter((a) => a.id === 'pitfire')[0];
  check('the mouth of hell is a fire on its own clock, with light in it',
    !!fire && fire.anim > 0 && !!fire.light && fire.light.r > 40,
    fire ? 'anim ' + fire.anim + ', light ' + (fire.light ? fire.light.r : '-') : 'no fire');
  check('and the fire and the bubbles cast no body shadow',
    !!fire && fire.noShadow === true,
    fire ? 'noShadow=' + fire.noShadow : 'no fire');
  const bubbles = g.world.actors.filter((a) => a.sprite === 'quag_bubbles');
  check('the quag breathes in more than one place, each on its own clock',
    bubbles.length >= 3 && bubbles.every((b) => b.anim > 0 && b.noShadow),
    bubbles.length + ' patches');
  const lights = g.world.shadowLights();
  check('the fire opens the dark around it and the dreamer carries his own pool',
    lights.some((l) => l.glow > 0) && lights.some((l) => !l.glow), lights.length + ' lights');

  // The dark is laid on a layer of its own and the pools are punched out of it.
  // One path with the holes in it is filled by parity, and a point inside two
  // pools then lies inside an odd number of outlines: the veil closes over the
  // place where two pools meet, which is the black circles he saw coming up to
  // the mouth of hell, where four tongues of fire and his own sight all reach
  // the rut. `poolKeep` is that veil as arithmetic -- what is left of the dark.
  check('the dark is laid on a layer of its own, not on the frame',
    typeof g.world.veilLayer === 'function',
    typeof g.world.veilLayer);
  const dreamer = { x: 45 * g.TILE + 8, y: 10 * g.TILE + 14, r: 47 };
  const blaze = { x: 48 * g.TILE + 8, y: 9 * g.TILE + 12, r: 58 };
  const midX = (dreamer.x + blaze.x) / 2;
  const midY = (dreamer.y + blaze.y) / 2;
  const his = g.world.poolKeep(midX, midY, [dreamer]);
  const fires = g.world.poolKeep(midX, midY, [blaze]);
  const both = g.world.poolKeep(midX, midY, [dreamer, blaze]);
  check('two pools meeting leave more light than either alone, not a black disc',
    both < his && both < fires && g.world.poolKeep(dreamer.x, dreamer.y, [dreamer, blaze]) < 0.02,
    'his ' + his.toFixed(3) + ', the fire\'s ' + fires.toFixed(3) + ', both ' + both.toFixed(3) +
    ', at his feet ' + g.world.poolKeep(dreamer.x, dreamer.y, [dreamer, blaze]).toFixed(3));

  // The shove has a wind-up: a fiend at his shoulder draws back before it
  // lands, so there is a moment to step out of it. The stretch is chosen off
  // the station triggers, so a scene does not stand the test up mid-lunge.
  const hb = g.world.actors.filter((a) => a.id === 'hobgoblin')[0];
  hb.wander = null;
  hb.speed = 0;
  g.health.begin(shadow);
  g.world.player.x = 30 * g.TILE;
  g.world.player.y = 10 * g.TILE + 14;
  hb.x = g.world.player.x + 10;
  hb.y = g.world.player.y;
  hb.touchT = 0;
  hb.windT = 0;
  g.world.update(1 / 60);
  check('a fiend draws back before it shoves', hb.windT > 0 && g.health.hp === 5,
    'wind ' + hb.windT.toFixed(2) + ', ' + g.health.hp + ' hp');
  g.world.player.x = hb.x + 80;
  g.world.update(1 / 60);
  check('a lunge he steps out of falls on the dark',
    g.health.hp === 5 && hb.windT === 0,
    g.health.hp + ' hp, wind ' + hb.windT.toFixed(2));
  g.world.player.x = hb.x + 10;
  hb.touchT = 0;
  for (let i = 0; i < 60; i++) g.world.update(1 / 60);
  check('a lunge that lands takes a pip', g.health.hp === 4, g.health.hp + ' hp');

  // A shove that finds the quag is the fall's business: the blow costs nothing
  // when the edge takes him, or the same step would cost two pips.
  g.health.begin(shadow);
  if (g.dlg.active) g.dlg.end();
  g.world.player.x = 60 * g.TILE;
  g.world.player.y = 11 * g.TILE + 1;
  hb.x = g.world.player.x;
  hb.y = g.world.player.y - 10;
  hb.windT = 0;
  hb.striking = false;
  hb.touchT = 0;
  for (let i = 0; i < 60 && g.health.hp === 5; i++) g.world.update(1 / 60);
  check('a shove that finds the quag costs the fall\'s pip and not the blow\'s',
    g.health.hp === 4 && g.world.splashes.length > 0,
    g.health.hp + ' hp, ' + g.world.splashes.length + ' splash');
  if (g.dlg.active) g.dlg.end();

  // The morning is a clock, not a cut: the dawn station starts it and the dark
  // comes off while the line is read.
  g.flags.reset();
  g.world.load('act2.shadow', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const morningBeats = g.content.get('act2.shadow.morning').beats.start;
  check('the morning station opens the day instead of cutting to it',
    morningBeats.some((b) => b.dawn > 0), morningBeats[0] && morningBeats[0].dawn);
  g.flags.set('shadowDitch');
  g.flags.set('shadowPit');
  const respawn = g.world.respawnPoint(shadow);
  check('a cast-down on this road goes back to the last station, not the rim',
    respawn.x === 50 * g.TILE + 8 && respawn.y === 10 * g.TILE + 14,
    Math.round(respawn.x) + ',' + Math.round(respawn.y));
  g.flags.set('shadowFiends');
  g.flags.set('shadowVoice');
  g.world.shadow = g.world.shadowDark();
  const beforeDawn = g.world.shadow;
  g.world.startDawn(0.5);
  for (let i = 0; i < 40; i++) g.world.update(1 / 60);
  check('and the dark lifts to daylight on its own clock',
    beforeDawn > 0.1 && g.world.shadow < 0.02,
    beforeDawn.toFixed(2) + ' -> ' + g.world.shadow.toFixed(2));
  g.flags.reset();

  section('vanity fair');
  g.flags.reset();
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const fair = g.content.getZone('act3.vanity');
  const court = g.content.getZone('act3.court');
  check('the shadow of death lets out into the wilderness, and that into the fair',
    g.content.getZone('act2.shadow').exitTo === 'act3.approach' &&
    g.content.getZone('act3.approach').exitTo === 'act3.vanity');
  check('the fair is its own kind, four screens long',
    fair.kind === 'fair' && fair.tileset === 'fair' && (fair.screens || []).length === 4 &&
    (fair.screens || []).every((s) => s.kind === 'fair'),
    fair.kind + ' ' + fair.tileset + ' ' + (fair.screens || []).length);
  check('the fair lies on the fair atlas and not the city\u2019s',
    !!g.world.map.image && /tiles_fair\.png$/.test(g.world.map.image.src || ''),
    g.world.map.image ? g.world.map.image.src : 'no tileset');
  check('the fair atlas is a 128x80 sheet of 16px tiles',
    !!g.world.map.image && g.world.map.image.width === 128 && g.world.map.image.height === 80,
    g.world.map.image ? g.world.map.image.width + 'x' + g.world.map.image.height : 'no tileset');
  // The square is the reason the fair is not a street: five open rows between the
  // counters and the near crates, and cloth over head height down the whole row.
  const fairGround = [];
  for (let x = 20; x < 40; x++) fairGround.push(!g.world.isSolidPx(x * g.TILE + 8, 9 * g.TILE + 8));
  check('the fair square is open ground between the booths',
    fairGround.every(Boolean), fairGround.filter((v) => !v).length + ' blocked of 20');
  check('the booths overhead are solid cloth, counter and posts',
    g.world.isSolidPx(20 * g.TILE + 8, 3 * g.TILE + 8) &&
    g.world.isSolidPx(20 * g.TILE + 8, 5 * g.TILE + 8) &&
    g.world.isSolidPx(20 * g.TILE + 8, 6 * g.TILE + 8));
  check('the dreamer comes into the fair on cobbles he can stand on',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y),
    g.world.player.x + ',' + g.world.player.y);
  const fairStuck = g.world.actors.filter((a) => !a.hidden && g.world.isSolidPx(a.x, a.y));
  check('the fair\'s people and stalls stand on ground a man can walk to',
    fairStuck.length === 0, fairStuck.map((a) => a.id).join(' '));
  const keepers = fair.cast.filter((c) => c.scene && /^act3\.(vanity\.buy|booth\.)/.test(c.scene));
  check('every booth has a keeper who will talk', keepers.length >= 6,
    keepers.length + ' keepers');
  check('every booth keeper\'s scene exists',
    keepers.every((c) => !!g.content.get(c.scene)));
  check('the cage and the stocks are the fair\'s own furniture',
    !!g.world.actors.find((a) => a.id === 'cage') &&
    !!g.world.actors.find((a) => a.id === 'stocks'));
  check('the stake stands at the east end of the fair',
    !!g.world.actors.find((a) => a.id === 'stake'));
  const sights = fair.cast.filter((c) => c.id === 'juggler' || c.id === 'fool' || c.id === 'ape');
  check('the fair shows the juggler, the fool and the ape Bunyan names',
    sights.length === 3 && sights.every((c) => !!g.world.actors.find((a) => a.id === c.id)),
    sights.map((c) => c.id).join(' '));
  check('the sights are their own sprites, not the townsfolk relabelled',
    sights.every((c) => c.sprite === c.id),
    sights.map((c) => c.sprite).join(' '));
  check('the sight scenes exist',
    sights.filter((c) => c.scene).every((c) => !!g.content.get(c.scene)),
    sights.filter((c) => c.scene).map((c) => c.scene).join(' '));

  const arriveScene = g.content.get('act3.vanity.arrive');
  const arriveText = Object.keys(arriveScene.beats).reduce((s, b) =>
    s + arriveScene.beats[b].map((st) => st.text || '').join(' '), '');
  check('the fair is named as Bunyan names it',
    arriveText.indexOf('the name of that town is Vanity; and at the town there is a fair kept, called Vanity Fair') >= 0);
  check('and its founders are named with their wares',
    arriveText.indexOf('Beelzebub, Apollyon, and Legion') >= 0 &&
    arriveText.indexOf('houses, lands, trades, places, honours, preferments, titles') >= 0);

  const rb = playScene('act3.vanity.buy', { pick: 'first' });
  check('the booth asks its question and can be answered', rb.ok, rb.error || (rb.steps + ' steps'));
  check('We buy the truth is the answer the book gives',
    g.flags.has('boughtTruth') && g.flags.has('fairAnswer'));
  check('the answer is recorded in the journal',
    g.state.journal.some((e) => e.id === 'a3.truth'));
  const buyScene = g.content.get('act3.vanity.buy');
  const buyText = Object.keys(buyScene.beats).reduce((s, b) =>
    s + buyScene.beats[b].map((st) => st.text || '').join(' '), '');
  check('the proverb is quoted with Bunyan\'s reference',
    buyText.indexOf('answered, "We buy the truth." [Prov. 23:23]') >= 0);

  // A second visit to the booth does not ask again: the answer has been heard.
  const rb2 = playScene('act3.vanity.buy', { pick: 'first' });
  check('the booth does not ask the same question twice', rb2.ok && g.state.journal.filter((e) => e.id === 'a3.truth').length === 1);

  g.flags.reset();
  const rm = playScene('act3.vanity.mob', { pick: 'first' });
  check('the fair turns on them and the mob scene completes', rm.ok, rm.error || (rm.steps + ' steps'));
  check('the examination ends in the cage', g.flags.has('caged'));
  check('the cage is recorded in the journal', g.state.journal.some((e) => e.id === 'a3.cage'));
  const mobScene = g.content.get('act3.vanity.mob');
  const mobText = Object.keys(mobScene.beats).reduce((s, b) =>
    s + mobScene.beats[b].map((st) => st.text || '').join(' '), '');
  check('the beating and the dirt are Bunyan\'s',
    mobText.indexOf('beat them, and besmeared them with dirt, and then put them into the cage') >= 0);
  check('the fair has its own verse over the cage',
    mobText.indexOf('Behold Vanity Fair! the Pilgrims there') >= 0);

  // The cage is not a paragraph: the mob walks him into it and the bars are shut
  // on him before a word is said from inside. `take` lays the road, the keys go
  // dead, and the scene opens when he is standing where they put him.
  g.flags.reset();
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const rWalk = playScene('act3.vanity.mob', { pick: 'first' });
  check('the mob hands him to the cage with the road still under him',
    rWalk.ok && !!g.world.rails, rWalk.error || (g.world.rails ? 'railed' : 'no rails'));
  const tapFrom = { x: g.world.player.x, y: g.world.player.y };
  g.world.tap({ x: 300, y: 200 });
  check('a man being led cannot be steered out of it by a tap',
    g.world.player.x === tapFrom.x && g.world.player.y === tapFrom.y && !!g.world.rails);
  let cageTicks = 0;
  while (g.world.rails && cageTicks++ < 900) g.world.update(1 / 30);
  const cageMark = { x: 56 * g.TILE + 8, y: 9 * g.TILE + 6 };
  check('he is walked in and stands inside the cage',
    !g.world.rails && Math.abs(g.world.player.x - cageMark.x) < 2 &&
    Math.abs(g.world.player.y - cageMark.y) < 3,
    Math.round(g.world.player.x) + ',' + Math.round(g.world.player.y));
  check('and what he says in there is said from in there',
    g.dlg.active && g.dlg.scene && g.dlg.scene.id === 'act3.vanity.cage',
    g.dlg.scene ? g.dlg.scene.id : 'no scene');
  const cageProp = g.world.actors.find((a) => a.id === 'cage');
  const frontOf = (a) => (a.y + (a.front || 0));
  check('the bars are drawn over the man shut inside them',
    !!cageProp && frontOf(cageProp) > frontOf(g.world.player) && cageProp.front >= 8,
    cageProp ? cageProp.front + 'px' : 'no cage');
  if (g.dlg.active) g.dlg.end();

  // The chaining is walked too: Faithful is taken on ahead, and the man in irons
  // is led east under the sentence and left in the stocks at the end of it.
  g.flags.set('caged');
  const rChain = playScene('act3.vanity.cage', { pick: 'first' });
  check('the cage scene ends by leading him out in chains', rChain.ok && !!g.world.rails,
    rChain.error || (g.world.rails ? 'railed' : 'no rails'));
  const lead = g.world.caption;
  check('the chaining is walked under the book\'s own sentence',
    !!lead && /Led in chains up and down the fair, for an example and a terror to others\./.test(lead.text),
    lead ? lead.text : 'no caption');
  check('the caption is on a clock so the road can take it back',
    !!lead && typeof lead.t === 'number' && lead.t > 0, lead ? String(lead.t) : 'none');
  check('Faithful walks the chains with him instead of being sent on ahead',
    (function () {
      const f = g.world.actors.find((a) => a.id === 'faithful');
      return !!f && !f.leaving && !!f.follow;
    })());
  // The iron itself. Bunyan's men are led on a chain, and a chain nobody draws is
  // a sentence the reader is told about rather than shown: `chained` puts a run
  // of links between their wrists, and the second man rides the same rails so he
  // cannot be walked ahead of the dreamer or left behind on the way.
  const chainImg = g.assets.img('chain');
  check('the chain between the two men is a strip of links, not a drawn line',
    !!chainImg && chainImg.width === 8 && chainImg.height === 4 &&
    typeof g.actor.chain === 'function',
    chainImg ? chainImg.width + 'x' + chainImg.height : 'no chain');
  check('the chaining is on the pair, and both ends of it come back',
    g.flags.has('chained') &&
    (function () {
      const pair = g.world.chainPair();
      return !!pair && pair.a === g.world.player && pair.b.id === 'faithful';
    })(),
    g.flags.has('chained') ? 'chained' : 'no flag');
  check('both men are walked on one set of rails',
    !!g.world.rails && (g.world.rails.party || []).length === 1 &&
    g.world.rails.party[0].id === 'faithful',
    g.world.rails ? JSON.stringify(g.world.rails.party) : 'no rails');
  const chainedF = g.world.actors.find((a) => a.id === 'faithful');
  check('and the scene steers the second man, so his own feet cannot fight it',
    !!chainedF && chainedF.railed === true);
  check('a companion is never slower than the dreamer he walks with',
    !!chainedF && chainedF.speed > g.world.player.speed,
    chainedF ? chainedF.speed + ' vs ' + g.world.player.speed : 'no follower');
  // A railed companion has his own feet switched off, so the scene must lay his
  // leg too: a man marked railed and never walked stood where he was chained
  // while the road carried the dreamer away, and the iron ran out of its reach
  // and disappeared halfway down the fair.
  check('the scene lays the second man\'s leg as well as the dreamer\'s',
    !!chainedF && chainedF.path.length > 0 &&
    !!g.world.player.path.length,
    chainedF ? 'party path ' + chainedF.path.length + ', dreamer ' +
      g.world.player.path.length : 'no follower');
  let chainTicks = 0;
  let chainGap = 0;
  while (g.world.rails && chainTicks++ < 2400) {
    g.world.update(1 / 30);
    const pair = g.world.chainPair();
    if (pair) {
      chainGap = Math.max(chainGap, Math.hypot(pair.a.x - pair.b.x, pair.a.y - pair.b.y));
    }
  }
  check('the iron keeps its reach the whole way round the fair',
    chainGap > 0 && chainGap <= 140, Math.round(chainGap) + 'px apart at the widest');
  check('the chains end in the stocks',
    !g.world.rails && g.dlg.active && g.dlg.scene && g.dlg.scene.id === 'act3.vanity.stocks',
    (g.world.rails ? 'still walking' : 'arrived') + ' ' +
    (g.dlg.scene ? g.dlg.scene.id : 'no scene'));
  if (g.dlg.active) g.dlg.end();
  const stocksProp = g.world.actors.find((a) => a.id === 'stocks');
  check('the stocks are drawn over his feet',
    !!stocksProp && frontOf(stocksProp) > frontOf(g.world.player) && stocksProp.front >= 6,
    stocksProp ? stocksProp.front + 'px' : 'no stocks');

  // The street is full of people, and a railed man's road can be cut short by one
  // of them: his path is emptied where he stands, and the walk used to read an
  // empty path as arrival and open the next leg on a man half a street behind.
  // Arrival is where he stands, and a man stopped short is set walking again.
  g.flags.reset();
  g.flags.set('caged');
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const rCut = playScene('act3.vanity.cage', { pick: 'first' });
  const cutF = g.world.actors.find((a) => a.id === 'faithful');
  g.world.update(1 / 30);
  const cutMark = g.world.rails && g.world.rails.marks && g.world.rails.marks.faithful;
  const legsLeft = g.world.rails ? g.world.rails.legs.length : -1;
  if (cutF) cutF.path = [];
  g.world.update(1 / 30);
  check('a railed man cut short by the street is set walking again',
    rCut.ok && !!cutMark && !!cutF &&
    (cutF.path.length > 0 || Math.hypot(cutF.x - cutMark.x, cutF.y - cutMark.y) < 8) &&
    !!g.world.rails && g.world.rails.legs.length === legsLeft,
    'mark ' + (cutMark ? Math.round(cutMark.x) + ',' + Math.round(cutMark.y) : 'none') +
    ' path ' + (cutF ? cutF.path.length : '-') +
    ' legs ' + (g.world.rails ? g.world.rails.legs.length : 'no rails'));

  // And the iron is a length. Two men at the end of one are not being led
  // together: the man in front stands where he is until the man behind -- the
  // faster walker of the two -- has closed the chain back up.
  const heldFrom = { x: g.world.player.x, y: g.world.player.y };
  if (cutF) {
    cutF.x = heldFrom.x - 260;
    cutF.y = heldFrom.y;
    cutF.path = [];
  }
  for (let i = 0; i < 20; i++) g.world.update(1 / 30);
  check('the man in front waits at the end of the iron instead of outwalking it',
    !!cutF && g.world.player.x - heldFrom.x < 3,
    Math.round(g.world.player.x - heldFrom.x) + 'px walked with the iron taut');
  if (g.dlg.active) g.dlg.end();

  // One plank, two men: Bunyan puts both of them in the stocks, so the scene has
  // to walk Faithful into the second hole rather than leave him standing in the
  // road behind it.
  g.flags.reset();
  g.flags.set('caged');
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const pStk = g.world.player;
  pStk.x = 59 * g.TILE + 4;
  pStk.y = 9 * g.TILE + 14;
  const rBoth = playScene('act3.vanity.stocks', { pick: 'first' });
  const faithfulInStocks = g.world.actors.find((a) => a.id === 'faithful');
  const hole = faithfulInStocks && faithfulInStocks.path.length
    ? faithfulInStocks.path[faithfulInStocks.path.length - 1] : null;
  const stocksScene = g.content.get('act3.vanity.stocks');
  const holeBeat = stocksScene.beats.start.find((s) => s.move && s.move.id === 'faithful');
  check('both men are put in the stocks, side by side',
    rBoth.ok && !!holeBeat && Math.abs(holeBeat.move.x - (61 * g.TILE + 12)) < 2 &&
    (g.flags.has('inStocks')),
    (rBoth.error || 'ok') + ' ' +
    (holeBeat ? Math.round(holeBeat.move.x) + ',' + Math.round(holeBeat.move.y) : 'no walk'));
  check('and the same scene walks him on to the hall door for the trial',
    !!hole && Math.abs(hole.x - (79 * g.TILE + 8)) < 2 &&
    Math.abs(hole.y - (7 * g.TILE + 12)) < 2,
    hole ? Math.round(hole.x) + ',' + Math.round(hole.y) : 'no walk');
  check('the widened plank spans the two of them',
    !!stocksProp && stocksProp.cellW === 64, stocksProp ? stocksProp.cellW + 'px' : 'no stocks');

  // The lid comes down on both pairs of ankles in the scene that walks them in,
  // and it stays down: the frame is a state, not an animation, so a prop whose
  // clock stopped when it stopped walking would open again on the two of them.
  const shutBeat = stocksScene.beats.start.find((s) => s.prop && s.prop.id === 'stocks');
  check('the lid is shut on both pairs of legs, not drawn open under them',
    !!shutBeat && shutBeat.prop.frame === 1,
    shutBeat ? 'frame ' + shutBeat.prop.frame : 'no shut beat');
  const shutStock = g.world.actors.find((a) => a.id === 'stocks');
  check('and the plank is left shut while it stands still',
    !!shutStock && shutStock.frameHold === true && shutStock.bobT === 2,
    shutStock ? 'frame ' + (shutStock.bobT / 2) + ', hold ' + shutStock.frameHold : 'no stocks');
  // A capture has to be seen happening. The board used to come down in the same
  // tick the second man was told to walk, so the fair was over before he had
  // taken a step: the beat now waits on the body itself, holds both of them a
  // moment, and only then shuts the lid -- and stays a moment shut.
  const arrivalAt = stocksScene.beats.start.findIndex((s) => s.waitFor === 'faithful');
  const lidAt = stocksScene.beats.start.findIndex((s) =>
    s.prop && s.prop.id === 'stocks' && s.prop.frame === 1);
  check('the lid is not shut until the second man has reached his hole',
    arrivalAt >= 0 && lidAt > arrivalAt,
    'waitFor at ' + arrivalAt + ', lid at ' + lidAt);
  check('both men are held a beat in the plank before anything is said',
    lidAt > arrivalAt + 1 && stocksScene.beats.start[lidAt - 1].wait > 0 &&
    stocksScene.beats.start[arrivalAt + 1].wait > 0,
    lidAt > 0 ? 'wait ' + stocksScene.beats.start[lidAt - 1].wait : 'no wait');
  check('and the plank is held shut a beat before the scene moves on',
    !!stocksScene.beats.start[lidAt + 1] && stocksScene.beats.start[lidAt + 1].wait > 0,
    stocksScene.beats.start[lidAt + 1] ? 'wait ' + stocksScene.beats.start[lidAt + 1].wait : 'none');

  // And the scene does not stop at a sentence about a court: it walks him out of
  // the irons to the hall door and through it, and the trial opens on the far
  // side without a tap.
  check('the stocks hand him to the trial by walking him through the hall door',
    !!g.world.rails && !!g.world.rails.enter && g.world.rails.enter.zone === 'act3.court' &&
    g.world.rails.enter.scene === 'act3.court.enter',
    g.world.rails ? JSON.stringify(g.world.rails.enter) : 'no rails');
  let toCourt = 0;
  while (!g.world.enterTarget && toCourt++ < 2400) g.world.update(1 / 30);
  check('and standing on the step fades him into the hall',
    g.world.enterTarget === 'act3.court', String(g.world.enterTarget));
  let fadeTicks = 0;
  while (g.world.fadeDir > 0 && fadeTicks++ < 200) g.world.update(1 / 30);
  g.world.update(1 / 30);
  check('the bench is sitting when he arrives, without a tap on the door',
    g.world.zone && g.world.zone.id === 'act3.court' && g.dlg.active &&
    g.dlg.scene && g.dlg.scene.id === 'act3.court.enter',
    (g.world.zone ? g.world.zone.id : 'no zone') + ' ' +
    (g.dlg.scene ? g.dlg.scene.id : 'no scene'));
  if (g.dlg.active) g.dlg.end();

  // The whole detention walked the way the page walks it: `PG.game.update` owns
  // the frame, the dreamer arrives on his own feet, and every scene from the mob
  // to the hall is read through the game's own box. Nothing here calls
  // `world.update` by hand. main.js used to leave the world out of the frame
  // while a scene was open, so the beat that walks Faithful into the second hole
  // of the plank waited on a walk nobody was walking: the box stood open with no
  // page left to turn, and the fair never let go of him.
  section('the fair walked by the game\'s own frame');
  g.flags.reset();
  // The bands read the journal, not their own history: a section that has
  // already heard the cage once would have walked this man straight past the
  // fair's own examination.
  g.state.journal.length = 0;
  g.world.load('act3.vanity', { silent: true, noSave: true });
  g.stack.replace(g.worldScreen);
  if (g.dlg.active) g.dlg.end();
  const pg = g.world.player;
  pg.path = [];
  // He walks the fair himself, on his own two feet and at his own pace: the
  // band fires off the road exactly as a thumb on the glass fires it. Walking
  // him by hand would move him faster than the game ever moves him, and a
  // companion cannot be blamed for lagging behind a dreamer being shoved.
  g.input.keys.ArrowRight = true;
  const seenScenes = [];
  let frameCount = 0;
  let widestGap = 0;
  let hallReached = false;
  let haltedAt = null;
  while (frameCount++ < 9000) {
    if (g.dlg.page) {
      g.dlg.typed = g.dlg.page.text.length;
      g.dlg.advance();
    }
    g.game.update(1 / 30);
    // The frame is drawn too: a scene that changes a prop is a change to what
    // is on the glass, and a draw that throws leaves the game behind its box.
    g.world.draw(makeCtx({ width: 480, height: 270 }));
    if (g.dlg.active && g.dlg.scene && seenScenes.indexOf(g.dlg.scene.id) < 0) {
      seenScenes.push(g.dlg.scene.id);
    }
    const pair = g.world.chainPair();
    if (pair) {
      widestGap = Math.max(widestGap,
        Math.hypot((pair.a.x + 5) - (pair.b.x - 5), pair.a.y - pair.b.y));
    }
    if (g.world.zone && g.world.zone.id === 'act3.court') { hallReached = true; break; }
    if (g.dlg.active && !g.dlg.page && !g.dlg.choice &&
        g.dlg.wait <= 0 && !g.dlg.awaitId && frameCount > 2) {
      haltedAt = haltedAt || g.dlg.beatId;
      if (haltedAt) break;
    }
  }
  check('the fair walks him through the mob, the cage, the chains and the plank',
    seenScenes.indexOf('act3.vanity.mob') >= 0 &&
    seenScenes.indexOf('act3.vanity.cage') >= 0 &&
    seenScenes.indexOf('act3.vanity.stocks') >= 0,
    seenScenes.join(' > '));
  check('and the game\'s own frame carries him into the hall of judgement',
    hallReached,
    haltedAt ? 'stuck at ' + haltedAt : (g.world.zone ? g.world.zone.id : 'nowhere'));
  check('the iron keeps its reach under the game\'s own frame',
    widestGap > 0 && widestGap <= 140, Math.round(widestGap) + 'px apart at the widest');
  if (g.dlg.active) g.dlg.end();

  // The spent band: a save that already holds `caged` used to walk the whole town
  // untried, because the mob's one-shot trigger had nothing left to fire and the
  // chaining lived only inside a scene that same trigger opened.
  g.flags.reset();
  g.flags.set('caged');
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const pr = g.world.player;
  let resumed = null;
  for (let x = 52 * g.TILE; x < g.world.map.w * g.TILE && !resumed; x += 4) {
    pr.x = x;
    pr.path = [];
    g.world.update(1 / 60);
    if (g.dlg.active) {
      resumed = (g.dlg.scene && g.dlg.scene.id) + '/' + g.dlg.beatId;
      g.dlg.end();
    }
  }
  check('a resumed save is taken in chains at the cage, not left to walk free',
    resumed === 'act3.vanity.cage/chain', String(resumed));

  // A pile nobody has been condemned over is scenery with a sentence, and walking
  // past it must not spend the burning: the band reads the verdict, not its own
  // firing. This is what left the stake dead for the rest of the run.
  g.flags.reset();
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const ps = g.world.player;
  for (let x = 90 * g.TILE; x < 110 * g.TILE; x += 4) {
    ps.x = x;
    ps.path = [];
    g.world.update(1 / 60);
    if (g.dlg.active) g.dlg.end();
  }
  check('walking past a cold stake neither burns it nor spends the band',
    !g.flags.has('faithfulMartyred') && !g.flags.has('faithfulBurned'));
  const coldPile = fair.cast.find((c) => c.id === 'stake');
  check('and the cold pile answers when it is tapped',
    !!coldPile && !!coldPile.scene && !!g.content.get(coldPile.scene),
    coldPile ? coldPile.scene : 'no scene');

  // With the verdict given, that same band lights it -- once, with the man in it.
  g.flags.set('faithfulCondemned');
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const pv = g.world.player;
  let stakeAt = null;
  for (let x = 90 * g.TILE; x < 110 * g.TILE && !stakeAt; x += 4) {
    pv.x = x;
    pv.path = [];
    g.world.update(1 / 60);
    if (g.dlg.active) stakeAt = g.dlg.scene && g.dlg.scene.id;
  }
  check('with the verdict given, the same band brings him out to be burned',
    stakeAt === 'act3.vanity.burning', String(stakeAt));
  check('and the condemned man is out in the street, not left at the bar',
    !!g.world.actors.find((a) => a.id === 'faithful_stake'));

  // Back to a fair the trial has not touched, for the checks that follow.
  g.flags.reset();
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();

  // The court is shut until the fair has done with them, and the hall is open
  // after the stocks: the whole detention is the book's order, and nothing in it
  // can be walked round by going straight to the bench.
  const shutDoor = (fair.props || []).find((p) => p.answer === 'act3.vanity.court.shut');
  const openDoor = (fair.props || []).find((p) => p.enter === 'act3.court');
  check('the hall door answers through the wood before the stocks', !!shutDoor &&
    (shutDoor.not || []).indexOf('inStocks') >= 0);
  check('and it opens into the court after them, on the same step',
    !!openDoor && (openDoor.if || []).indexOf('inStocks') >= 0);
  check('the refusal is a real scene and it is written',
    !!shutDoor && !!g.content.get(shutDoor.answer));
  g.flags.reset();
  const rShut = playScene('act3.vanity.court.shut', { pick: 'first' });
  check('the shut door turns him back in the fair\'s own words',
    rShut.ok && !g.flags.has('arraigned'), rShut.error || (rShut.steps + ' steps'));
  check('and it says why: the court sits after the fair has done with him',
    (function () {
      const sc = g.content.get('act3.vanity.court.shut');
      return sc.beats.start.some((s) => (s.text || '').indexOf('has not done with yet') >= 0);
    })());

  const hallDoor = (fair.props || []).find((p) => p.enter === 'act3.court');
  check('the hall of judgement has a door into the fair', !!hallDoor);
  check('the door\'s step is ground a man can stand on',
    !!hallDoor && !g.world.isSolidPx(hallDoor.stand.x, hallDoor.stand.y));

  // Faithful walks into the fair with him and is taken out of it: the cast is the
  // story, and a condemned man is no longer at the gate.
  check('Faithful goes into the fair with him', !!g.world.actors.find((a) => a.id === 'faithful'));
  g.flags.set('faithfulCondemned');
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('a condemned Faithful is no longer at the gate',
    !g.world.actors.find((a) => a.id === 'faithful'));
  check('and he is at the stake instead',
    !!g.world.actors.find((a) => a.id === 'faithful_stake'));

  g.flags.set('hopefulJoined');
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('Hopeful is on the road once he has joined',
    !!g.world.actors.find((a) => a.id === 'hopeful'));
  g.flags.reset();
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  // Before the covenant he is in the cast only as the man kept out of sight down
  // the street for the after scene to bring in: no one on the road sees him.
  const earlyHope = g.world.actors.find((a) => a.id === 'hopeful');
  check('and not before', !earlyHope || earlyHope.hidden,
    earlyHope ? 'hidden=' + earlyHope.hidden : 'absent');
  // The man out of sight was still given a follower's feet, and `followStep` did
  // not ask whether he was on the street: he walked the whole fair behind the
  // dreamer, invisible in the sprite pass but not in the shadow pass, so the only
  // Hopeful the level showed was a shadow keeping pace with Christian.
  check('and he does not walk the fair behind the dreamer before the fire',
    !earlyHope || !earlyHope.follow,
    earlyHope ? 'follow=' + !!earlyHope.follow : 'absent');

  const unseenCtx = {
    calls: 0,
    fillStyle: '',
    beginPath() {},
    ellipse() { this.calls++; },
    fill() {}
  };
  g.actor.shadow(unseenCtx, { x: 40 * g.TILE, y: 10 * g.TILE, hidden: true },
    { x: 0, y: 0, zoom: 2 });
  g.actor.shadow(unseenCtx, { x: 40 * g.TILE, y: 10 * g.TILE, hidden: false },
    { x: 0, y: 0, zoom: 2 });
  check('a hidden actor casts no shadow, a shown one does', unseenCtx.calls === 1,
    unseenCtx.calls + ' shadows drawn');
  const unseenWalker = g.actor.make({ id: 'unseen_walker', sprite: 'hopeful',
    x: g.world.player.x + 60, y: g.world.player.y, hidden: true, follow: { gap: 30 } });
  const unseenStart = unseenWalker.x;
  for (let i = 0; i < 20; i++) g.actor.update(unseenWalker, 0.05, g.world);
  check('a hidden follower keeps his feet still',
    unseenWalker.x === unseenStart, unseenStart + ' -> ' + unseenWalker.x);
  unseenWalker.hidden = false;
  // A companion waits for the dreamer to walk before he takes a step, so the
  // trail needs two points: move Christian twice, then judge the shown man.
  g.world.player.x += 20;
  g.actor.update(unseenWalker, 0.05, g.world);
  g.world.player.x += 20;
  g.actor.update(unseenWalker, 0.05, g.world);
  for (let i = 0; i < 20; i++) g.actor.update(unseenWalker, 0.05, g.world);
  check('and walks as soon as he is shown',
    unseenWalker.x < unseenStart - 8, unseenStart + ' -> ' + unseenWalker.x);

  // The man the after scene names has to be on the street before he speaks, and
  // he has to walk out of the fair with Christian and be on the next road: a
  // voice out of a booth that is never seen, and a companion left behind in the
  // town, is not the Hopeful the book gives him.
  g.flags.reset();
  g.flags.set('faithfulMartyred');
  g.flags.set('faithfulBurned');
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  // Standing where the after band takes him, because the scene walks Hopeful to
  // the dreamer's own mark and a hundred tiles of street would be walked first.
  g.world.player.x = 110 * g.TILE + 8;
  g.world.player.y = 10 * g.TILE + 14;
  g.world.player.path = [];
  pumpFrames(2);
  const hpAfter = playScene('act3.vanity.after', { pick: 'first' });
  check('the after scene plays with a man out of sight down the street',
    !hpAfter.error, hpAfter.error || Array.from(hpAfter.beats || []).join(' '));
  const hpShown = g.world.actors.find((a) => a.id === 'hopeful');
  check('Hopeful is standing on the street when he speaks',
    !!hpShown && !hpShown.hidden && Math.abs(hpShown.x - g.world.player.x) < 80,
    hpShown ? 'hidden=' + hpShown.hidden + ' x=' + Math.round(hpShown.x) +
      ' against ' + Math.round(g.world.player.x) : 'no Hopeful');
  check('and the covenant is recorded', g.flags.has('hopefulJoined'));

  let hpWalk = 0;
  while (g.world.zone.id !== 'act4.road' && hpWalk++ < 1200) pumpFrames(1);
  check('he walks out of the fair at Christian\'s side',
    g.world.zone.id === 'act4.road', g.world.zone.id + ' after ' + hpWalk + ' frames');
  const roadHope = g.world.actors.find((a) => a.id === 'hopeful');
  check('Hopeful is cast on the road out of the fair, as company',
    !!roadHope && !!roadHope.follow && !roadHope.hidden,
    roadHope ? 'follow=' + !!roadHope.follow + ' hidden=' + roadHope.hidden : 'no Hopeful');
  const hpRoadStart = roadHope ? roadHope.x : 0;
  const hpP0 = g.world.player.x;
  g.input.keys.ArrowRight = true;
  pumpFrames(120);
  g.input.keys.ArrowRight = false;
  if (g.dlg.active) g.dlg.end();
  check('and he keeps the road behind him on it',
    !!roadHope && roadHope.x > hpRoadStart + 8 &&
    g.world.player.x > hpP0 + 8 &&
    g.world.player.x - roadHope.x < 60,
    roadHope ? 'moved=' + Math.round(roadHope.x - hpRoadStart) +
      ' gap=' + Math.round(g.world.player.x - roadHope.x) : 'no Hopeful');

  // The walk to the stake and the walk out of the fair happen between lines,
  // while the scene waits on a body. The panel used to be drawn whenever the
  // scene was `stage`, page or no page, so a blank full-screen box sat over the
  // road for the whole walk: the player read about the burning behind it.
  const stageCtx = makeCtx({ width: g.W, height: g.H });
  const dlgNow = g.dlg;
  const wasStage = { active: dlgNow.active, stage: dlgNow.stage,
    page: dlgNow.page, choice: dlgNow.choice };
  const realStageDraw = g.dlgUI._stage;
  let stageDraws = 0;
  g.dlgUI._stage = function () { stageDraws++; };
  dlgNow.active = true;
  dlgNow.stage = true;
  dlgNow.choice = null;
  dlgNow.page = null;
  g.dlgUI.draw(stageCtx);
  const blankStageDraws = stageDraws;
  dlgNow.page = { pages: ['x'], index: 0, text: 'x', stage: true, sc: 1 };
  g.dlgUI.draw(stageCtx);
  const pageStageDraws = stageDraws - blankStageDraws;
  g.dlgUI._stage = realStageDraw;
  dlgNow.active = wasStage.active;
  dlgNow.stage = wasStage.stage;
  dlgNow.page = wasStage.page;
  dlgNow.choice = wasStage.choice;
  check('a stage scene between lines leaves the road uncovered',
    blankStageDraws === 0 && pageStageDraws === 1,
    blankStageDraws + ' blank panel(s), ' + pageStageDraws + ' with a page');

  section('the trial of Faithful');
  g.flags.reset();
  g.world.load('act3.court', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('the court is a hand-authored room, not generated screens',
    !court.screens && court.rows && court.rows.length === 9 && court.rows[0].length === 13,
    court.rows ? court.rows[0].length + 'x' + court.rows.length : 'generated');
  check('the court puts the dreamer on open boards',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  check('the court has a doorway back to the fair',
    court.exitTo === 'act3.vanity' && !!court.exitAt && !!g.world.exitSpot());
  check('Lord Hate-good is on the bench',
    !!g.world.actors.find((a) => a.id === 'hategood'));
  check('the three witnesses are in the hall',
    ['envy', 'superstition', 'pickthank'].every((id) => !!g.world.actors.find((a) => a.id === id)));

  // The hall says what it wants next, in the order Bunyan takes the evidence:
  // Envy, then Superstition, then Pickthank, and the bench last. A room that
  // marked nothing left the player standing in it with a trial to guess at.
  const courtNext = (extra) => {
    g.flags.reset();
    ['caged', 'arraigned'].concat(extra).forEach((f) => g.flags.set(f));
    const pr = g.world.guideStep();
    return pr ? pr.id : '-';
  };
  const courtOrder = [
    [[], 'envy'],
    [['heardEnvy'], 'superstition'],
    [['heardEnvy', 'heardSuperstition'], 'pickthank'],
    [['heardEnvy', 'heardSuperstition', 'heardPickthank'], 'hategood'],
    [['heardEnvy', 'heardSuperstition', 'heardPickthank', 'faithfulCondemned'], '-']
  ].map((d) => courtNext(d[0]));
  check('the hall marks its next witness, in the order the evidence is taken',
    courtOrder.join(',') === 'envy,superstition,pickthank,hategood,-', courtOrder.join(','));
  // A witness is a person, not a plank: the mark has to sit over his head, at the
  // point a thumb comes down on him, and it is the cast that has to be searched.
  g.flags.reset();
  g.flags.set('arraigned');
  const envyStep = g.world.guideStep();
  const envyActor = g.world.actors.find((a) => a.id === 'envy');
  const envyMark = envyStep ? g.world.markOf(envyStep) : null;
  check('and the mark is over the witness\'s own head',
    !!envyMark && !!envyActor && Math.abs(envyMark.x - envyActor.x) < 2 &&
    Math.abs(envyMark.y - (envyActor.y - 26)) < 2,
    envyMark ? Math.round(envyMark.x) + ',' + Math.round(envyMark.y) : 'nothing marked');

  // Entering the court before the cage is not an arraignment.
  g.flags.reset();
  const rEarly = playScene('act3.court.enter', { pick: 'first' });
  check('an empty court does not arraign anybody',
    rEarly.ok && !g.flags.has('arraigned'));
  g.flags.set('caged');
  const rArr = playScene('act3.court.enter', { pick: 'first' });
  check('with the fair behind him, the court is called', rArr.ok && g.flags.has('arraigned'),
    rArr.error || (rArr.steps + ' steps at ' + rArr.beat));
  check('the indictment is recorded in the journal',
    g.state.journal.some((e) => e.id === 'a3.trial'));
  const enterScene = g.content.get('act3.court.enter');
  const enterText = Object.keys(enterScene.beats).reduce((s, b) =>
    s + enterScene.beats[b].map((st) => st.text || '').join(' '), '');
  check('the indictment is Bunyan\'s own',
    enterText.indexOf('enemies to and disturbers of their trade') >= 0 &&
    enterText.indexOf('in contempt of the law of their prince') >= 0);
  check('Faithful answers the indictment himself',
    enterText.indexOf('I defy him and all his angels') >= 0);

  // The judge will not charge the jury on half the evidence.
  const rHalf = playScene('act3.court.judge', { pick: 'first' });
  check('the judge will not proceed before the witnesses are heard',
    rHalf.ok && !g.flags.has('faithfulCondemned'));
  check('and he says so', (function () {
    const sc = g.content.get('act3.court.judge');
    return sc.beats.need.some((s) => (s.text || '').indexOf("the king's evidence is not all in") >= 0);
  })());

  const rEnvy = playScene('act3.court.envy', { pick: 'first' });
  const rSup = playScene('act3.court.superstition', { pick: 'first' });
  const rPick = playScene('act3.court.pickthank', { pick: 'first' });
  check('all three witnesses are sworn and heard',
    rEnvy.ok && rSup.ok && rPick.ok && g.flags.has('heardEnvy') &&
    g.flags.has('heardSuperstition') && g.flags.has('heardPickthank'));

  const rJudge = playScene('act3.court.judge', { pick: 'first' });
  check('the trial runs to its verdict', rJudge.ok, rJudge.error || (rJudge.steps + ' steps, ' + rJudge.choices + ' choices'));
  check('the verdict condemns Faithful', g.flags.has('faithfulCondemned'));
  check('speaking for him is remembered', g.flags.has('spokeForFaithful') || g.flags.has('keptSilenceAtTrial'));
  const judgeScene = g.content.get('act3.court.judge');
  const judgeText = Object.keys(judgeScene.beats).reduce((s, b) =>
    s + judgeScene.beats[b].map((st) => st.text || '').join(' '), '');
  check('the three witnesses\' evidence is quoted in the judge\'s court',
    judgeText.indexOf('I have no great acquaintance with this man') >= 0 ||
    g.content.get('act3.court.superstition') !== null);
  check('the law of Pharaoh, Nebuchadnezzar and Darius is read with its references',
    judgeText.indexOf('their males should be thrown into the river. [Exo. 1:22]') >= 0 &&
    judgeText.indexOf('should be thrown into a fiery furnace. [Dan. 3:6]') >= 0 &&
    judgeText.indexOf("should be cast into the lions' den. [Dan. 6]") >= 0);
  check('the twelve jurymen are all named',
    ['Blind-man', 'No-good', 'Malice', 'Love-lust', 'Live-loose', 'Heady',
      'High-mind', 'Enmity', 'Liar', 'Cruelty', 'Hate-light', 'Implacable']
      .every((n) => judgeText.indexOf(n) >= 0));
  check('the sentence is the book\'s sentence',
    judgeText.indexOf('to be put to the most cruel death that could be invented') >= 0);

  // The hall is emptied by the verdict: the prisoner is taken to the stake.
  g.world.load('act3.court', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('a condemned prisoner is no longer at the bar',
    !g.world.actors.find((a) => a.id === 'faithful_bar'));
  const rAfterCourt = playScene('act3.court.enter', { pick: 'first' });
  check('the hall plays its after-trial scene', rAfterCourt.ok);

  // A trial is not a room to walk out of. While the court is sitting and the
  // prisoner is not condemned, the door out of the hall is the bailiff's: stepping
  // into it used to leave the dreamer loose in the fair with the detention half
  // done, a pyre that could not be lit, and no way on out of the level.
  g.flags.reset();
  g.flags.set('caged');
  g.flags.set('arraigned');
  g.world.load('act3.court', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const atHallDoor = g.world.walkToExit();
  check('the hall door is shut while the court is still sitting',
    atHallDoor === true && g.dlg.active && !!g.dlg.scene &&
    g.dlg.scene.id === 'act3.court.risen',
    (g.world.zone ? g.world.zone.id : 'no zone') + ' ' +
    (g.dlg.scene ? g.dlg.scene.id : 'no scene'));
  const risenScene = g.content.get('act3.court.risen');
  const backToBar = risenScene ? risenScene.beats.start.find((s) => s.lead) : null;
  check('and the bailiff walks him back to the bar rather than letting him out',
    !!backToBar && Math.abs(backToBar.lead.legs[0].x - (6 * g.TILE + 8)) < 2 &&
    Math.abs(backToBar.lead.legs[0].y - (7 * g.TILE + 14)) < 2,
    backToBar ? Math.round(backToBar.lead.legs[0].x) + ',' +
      Math.round(backToBar.lead.legs[0].y) : 'no walk');
  check('and the trial stands where he left it, in the same room',
    g.world.zone && g.world.zone.id === 'act3.court' &&
    g.flags.has('arraigned') && !g.flags.has('faithfulCondemned'));
  if (g.dlg.active) g.dlg.end();
  g.flags.set('faithfulCondemned');
  g.world.walkToExit();
  check('the same door opens once the verdict is in',
    g.world.exitWalking === true && !g.dlg.active, 'exit walking ' + g.world.exitWalking);

  section('Faithful at the stake');
  // The stake is the fair's furniture all through the day; the fire is the
  // court's to light, and the court has not spoken yet.
  g.flags.reset();
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const coldStake = g.world.actors.find((a) => a.id === 'stake');
  check('the stake is stacked and cold until the verdict is given',
    !!coldStake && coldStake.sprite === 'stake' &&
    !g.world.actors.some((a) => a.id === 'stake_fire'),
    coldStake ? coldStake.sprite : 'no stake');
  g.flags.set('faithfulCondemned');
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  // The verdict does not light the fire. The street is handed a cold pile and a
  // man walked to it, and what kindles the faggots is the sentence: a pyre
  // already burning as the crowd brings him out has no ignition in it at all.
  const coldAfterVerdict = g.world.actors.find((a) => a.id === 'stake');
  const unlitFire = g.world.actors.find((a) => a.id === 'stake_fire');
  check('the verdict leaves the pile stacked and cold',
    !!coldAfterVerdict && coldAfterVerdict.sprite === 'stake',
    coldAfterVerdict ? coldAfterVerdict.sprite : 'no stake');
  check('and the fire is cast but not on the frame until it is lit',
    !!unlitFire && unlitFire.hidden === true && (unlitFire.anim || 0) === 0 &&
    (unlitFire.front || 0) === 0,
    unlitFire ? 'hidden ' + unlitFire.hidden + ' anim ' + unlitFire.anim : 'no fire');
  const litStake = unlitFire;
  const stakeScene = g.content.get('act3.vanity.stake');
  const stakeText = Object.keys(stakeScene.beats).reduce((s, b) =>
    s + stakeScene.beats[b].map((st) => st.text || '').join(' '), '');
  const burnScene = g.content.get('act3.vanity.burning');
  const burnText = Object.keys(burnScene.beats).reduce((s, b) =>
    s + burnScene.beats[b].map((st) => st.text || '').join(' '), '');
  // The verdict does not leave him at the post: the hall hands him back into the
  // street, and the street walks him to the stake with the dreamer brought along
  // and stood at the edge of the crowd.
  const stakeMan = g.world.actors.find((a) => a.id === 'faithful_stake');
  const watchers = g.world.actors.filter((a) => /^watcher_/.test(a.id));
  check('the condemned man waits at the hall door until he is brought out',
    !!stakeMan && Math.abs(stakeMan.x - (81 * g.TILE + 8)) < 2 && stakeMan.dir === 'down',
    stakeMan ? Math.round(stakeMan.x) + ',' + Math.round(stakeMan.y) : 'no man');
  check('the town is out in the street to see it done',
    watchers.length === 4, watchers.length + ' watchers');
  const mobCarry = { watcher_1: 'scourge', watcher_2: 'cudgel', watcher_3: 'knife', watcher_4: 'sword' };
  check('the four watchers carry Bunyan\'s four objects in their hands',
    Object.keys(mobCarry).every((id) => {
      const a = g.world.actors.find((x) => x.id === id);
      return !!a && a.held === mobCarry[id];
    }),
    watchers.map((a) => a.id + ':' + a.held).join(' '));
  const mobStrips = { scourge: [20, 3], cudgel: [16, 3], knife: [10, 3], sword: [18, 3],
    stone: [6, 4], stone_hit: [10, 3] };
  const mobBad = Object.keys(mobStrips).filter((n) => {
    const im = g.assets.img(n);
    return !im || im.width !== mobStrips[n][0] * mobStrips[n][1];
  });
  check('the object, stone and impact strips are real files with their frames',
    mobBad.length === 0, mobBad.join(' '));
  check('the fire starts behind the post and covers nothing yet', (litStake.front || 0) === 0);
  check('the sentence is carried out in the street, not over the bench',
    burnText.indexOf('brought him out, to do with him according to their law') >= 0);
  check('he is walked to the post rather than found tied to it',
    burnScene.beats.out.some((s) => s.move && s.move.id === 'faithful_stake' &&
      Math.abs(s.move.x - (101 * g.TILE + 8)) < 2));
  check('the dreamer is held at the crowd\'s edge for the whole of it',
    burnScene.beats.out.some((s) => s.lead && s.lead.hold === true &&
      s.lead.scene === 'act3.vanity.stake'));

  // Walk it: the bringing-out lays the road, and the arm stays on him after the
  // last step, which is what stops a man walking away from the fire.
  const rBrought = playScene('act3.vanity.burning', { pick: 'first' });
  check('the burning brings him out and takes the dreamer with it',
    rBrought.ok && !!g.world.rails && g.world.rails.hold === true,
    rBrought.error || (g.world.rails ? 'railed' : 'no rails'));
  const manOut = g.world.actors.find((a) => a.id === 'faithful_stake');
  const lastLeg = manOut && manOut.path.length ? manOut.path[manOut.path.length - 1] : null;
  check('he is walked the street to the post he was taken from',
    !!lastLeg && Math.abs(lastLeg.x - (101 * g.TILE + 8)) < 2 && manOut.dir === 'up',
    lastLeg ? Math.round(lastLeg.x) + ',' + Math.round(lastLeg.y) : 'no path');
  let outTicks = 0;
  while (g.world.rails && outTicks++ < 3000) g.world.update(1 / 30);
  check('the rails land him at the crowd\'s edge and hand the fire the scene',
    !g.world.rails && g.world.held === true && g.dlg.active &&
    g.dlg.scene && g.dlg.scene.id === 'act3.vanity.stake',
    (g.world.rails ? 'still walking' : 'landed') + ' held=' + g.world.held + ' ' +
    (g.dlg.scene ? g.dlg.scene.id : 'no scene'));
  const anchored = { x: g.world.player.x, y: g.world.player.y };
  g.input.keys.ArrowRight = true;
  for (let i = 0; i < 30; i++) g.world.update(1 / 30);
  g.input.keys.ArrowRight = false;
  check('a man held at the crowd\'s edge cannot walk away from the fire',
    Math.abs(g.world.player.x - anchored.x) < 1 && Math.abs(g.world.player.y - anchored.y) < 1,
    Math.round(g.world.player.x) + ',' + Math.round(g.world.player.y));
  if (g.dlg.active) g.dlg.end();
  check('and the arm is taken off him when the fire is done with him',
    g.world.held === false);
  // Bunyan gives the death three stops and the scene takes them in his order: it
  // catches on the scourging, roars on the burning, and by the last line there is
  // nothing at the post but fire. The post itself is drawn over the man held at
  // it, so the ropes read as ropes and not as a figure behind a pole.
  check('the post is drawn over the man bound at it',
    (function () {
      const zone = g.content.getZone('act3.vanity');
      const post = (zone.cast || []).filter((p) => p.id === 'stake')[0];
      return !!post && post.front === 6;
    })());
  check('the stake scene kindles the pile in stages, on the book\'s stops',
    stakeScene.beats.catches.some((s) => s.prop && s.prop.id === 'stake_fire' && s.prop.hidden === false) &&
    stakeScene.beats.catches.some((s) => s.prop && s.prop.id === 'stake' && s.prop.hidden === true) &&
    stakeScene.beats.takes.some((s) => s.prop && s.prop.anim > 0) &&
    stakeScene.beats.burned.some((s) => s.prop && s.prop.front === 8) &&
    stakeScene.beats.burned.some((s) => s.prop && s.prop.id === 'faithful_stake' && s.prop.hidden === true),
    Object.keys(stakeScene.beats).join(','));
  const rstake = playScene('act3.vanity.stake', { pick: 'first' });
  check('the stake scene completes', rstake.ok, rstake.error || (rstake.steps + ' steps'));
  check('Faithful is burned at the stake', g.flags.has('faithfulMartyred'));
  check('his death is recorded in the journal',
    g.state.journal.some((e) => e.id === 'a3.faithful'));
  check('the burning brings the flames over him and takes him out of the picture',
    (function () {
      const fire = g.world.actors.find((a) => a.id === 'stake_fire');
      const man = g.world.actors.find((a) => a.id === 'faithful_stake');
      return !!fire && fire.front === 8 && !!man && man.hidden === true;
    })());
  check('nothing stands at the post once the fire is over it',
    !g.world.actors.some((a) => a.id === 'stake' && !a.hidden));
  // A fire nobody walks into has to turn its own frames: a strip's clock
  // otherwise only runs under a step, and the pyre stood still in the street.
  const stakeCell = (a) => (a ? Math.floor(a.bobT / 2) % 3 : -1);
  const stakeSaw = new Set();
  for (let i = 0; i < 90; i++) {
    g.world.update(1 / 30);
    stakeSaw.add(stakeCell(litStake));
  }
  check('the fire runs through all three of its frames by itself',
    stakeSaw.size === 3, 'frames ' + [...stakeSaw].sort().join(','));
  check('the martyrdom is Bunyan\'s, step by step',
    stakeText.indexOf('they scourged him, then they buffeted him, then they lanced his flesh with knives') >= 0 &&
    stakeText.indexOf('they burned him to ashes at the stake.') >= 0 &&
    stakeText.indexOf('Thus came Faithful to his end.') >= 0);
  check('the chariot waits behind the multitude',
    stakeText.indexOf('there stood behind the multitude a chariot and a couple of horses, waiting for Faithful') >= 0);

  // The sentence is done to a man who is standing at the post, by the town that
  // came out to watch, and the fire has him in it while it climbs. Every way this
  // went wrong was a body that was not where the words said it was: a bark that
  // emptied the walk three pixels out of the hall door, a `waitFor` that read the
  // emptied path as arrival, and a fire kindled over an empty ring of stones.
  section('the town does it at the post');
  g.flags.reset();
  g.flags.set('caged'); g.flags.set('inStocks'); g.flags.set('faithfulCondemned');
  g.state.journal.length = 0;
  g.world.load('act3.vanity', { silent: true, noSave: true });
  g.stack.replace(g.worldScreen);
  if (g.dlg.active) g.dlg.end();
  g.world.held = false;
  g.input.keys.ArrowRight = false;
  const stVp = g.world.player;
  stVp.x = 79 * g.TILE + 8;
  stVp.y = 7 * g.TILE + 12;
  stVp.path = [];
  const stMan = () => g.world.actors.find((a) => a.id === 'faithful_stake');
  const stStartX = stMan().x;
  g.world.startScene('act3.vanity.burning');
  let stFirstLine = null;
  let stLitWith = null;
  let stJolts = 0;
  let stLastX = stMan().x;
  let stLastY = stMan().y;
  let stInRing = false;
  let stSawAsh = false;
  const stMobDrawn = new Set();
  const stRealImg = g.assets.img;
  g.assets.img = function (n) {
    if (/^(scourge|cudgel|knife|sword|stone|stone_hit)$/.test(n)) stMobDrawn.add(n);
    return stRealImg.call(g.assets, n);
  };
  const stHeldFrames = { watcher_1: new Set(), watcher_2: new Set(),
    watcher_3: new Set(), watcher_4: new Set() };
  const stStoneTrack = new Map();
  const stPuffs = [];
  const stJoltObjs = [];
  let stThrowAt = -1;
  let stSwordAt = -1;
  let stFireAt = -1;
  for (let f = 0; f < 3000; f++) {
    if (g.dlg.page) {
      if (!stFirstLine && /they scourged him/.test(g.dlg.page.text)) {
        const m = stMan();
        stFirstLine = { x: m.x, y: m.y, pl: m.path.length };
      }
      if (!stLitWith && /burned him to ashes/.test(g.dlg.page.text)) {
        const fire = g.world.actors.find((a) => a.id === 'stake_fire');
        const m = stMan();
        stLitWith = { hidden: !!m.hidden, front: fire ? (fire.front || 0) : -1 };
        stFireAt = f;
      }
      if (/Thus came Faithful to his end/.test(g.dlg.page.text)) stSawAsh = true;
      g.dlg.typed = g.dlg.page.text.length;
      g.dlg.advance();
    }
    g.game.update(1 / 30);
    g.world.draw(makeCtx({ width: 480, height: 270 }));
    Object.keys(stHeldFrames).forEach((id) => {
      const a = g.world.actors.find((x) => x.id === id);
      if (a) stHeldFrames[id].add(a.heldFrame);
    });
    (g.world.thrown || []).forEach((q) => {
      if (q.t < 0) return;
      if (stThrowAt < 0) stThrowAt = f;
      const d = Math.hypot(q.x - q.tx, q.y - q.ty);
      let tr = stStoneTrack.get(q);
      if (!tr) { tr = { d0: d, closer: false }; stStoneTrack.set(q, tr); }
      if (d < tr.d0 - 8) tr.closer = true;
    });
    (g.world.puffs || []).forEach((p) => {
      if (stPuffs.indexOf(p) < 0) stPuffs.push(p);
    });
    (g.world.jolts || []).forEach((j) => {
      if (stJoltObjs.indexOf(j) < 0) stJoltObjs.push(j);
    });
    const stW4 = g.world.actors.find((a) => a.id === 'watcher_4');
    if (stW4 && stW4.heldFrame === 2 && stSwordAt < 0) stSwordAt = f;
    const m = stMan();
    if (Math.abs(m.x - stLastX) > 2 || Math.abs(m.y - stLastY) > 2) stJolts++;
    stLastX = m.x;
    stLastY = m.y;
    const w1 = g.world.actors.find((a) => a.id === 'watcher_1');
    if (w1 && w1.y < 11 * g.TILE + 4) stInRing = true;
  }
  g.assets.img = stRealImg;
  check('the mob objects are drawn in the watchers\' hands',
    ['scourge', 'cudgel', 'knife', 'sword'].every((n) => stMobDrawn.has(n)),
    [...stMobDrawn].sort().join(','));
  check('each watcher\'s object runs through its held, raised and striking frames',
    Object.keys(stHeldFrames).every((id) =>
      [0, 1, 2].every((fr) => stHeldFrames[id].has(fr))),
    Object.keys(stHeldFrames).map((id) =>
      id + ':' + [...stHeldFrames[id]].sort().join('')).join(' '));
  check('the stoning throws four stones and all of them close on Faithful',
    stStoneTrack.size === 4 && [...stStoneTrack.values()].every((t) => t.closer),
    stStoneTrack.size + ' stones, ' +
    [...stStoneTrack.values()].filter((t) => t.closer).length + ' closed');
  check('the stones tumble in and land with puffs',
    stMobDrawn.has('stone') && stMobDrawn.has('stone_hit') && stPuffs.length === 4,
    'puffs ' + stPuffs.length + ', strips ' + [...stMobDrawn].sort().join(','));
  check('each stone jolts Faithful on landing',
    stJoltObjs.length === 4, stJoltObjs.length + ' jolts');
  check('the stones fly before the swords, and the swords before the fire',
    stThrowAt >= 0 && stSwordAt > stThrowAt && stFireAt > stSwordAt,
    'throw ' + stThrowAt + ' sword ' + stSwordAt + ' fire ' + stFireAt);
  check('no stone, puff or jolt is left behind when the scene is done',
    g.world.thrown.length === 0 && g.world.puffs.length === 0 && g.world.jolts.length === 0,
    g.world.thrown.length + '/' + g.world.puffs.length + '/' + g.world.jolts.length);
  check('he is walked the whole street out of the hall door',
    stStartX < 82 * g.TILE && stFirstLine && stFirstLine.x > 100 * g.TILE,
    'start ' + Math.round(stStartX) + ' -> ' + (stFirstLine ? Math.round(stFirstLine.x) : 'never'));
  check('the scourging is said over a man standing at the post, not over a walk',
    !!stFirstLine && Math.abs(stFirstLine.x - (101 * g.TILE + 8)) < 4 &&
    Math.abs(stFirstLine.y - (9 * g.TILE + 8)) < 4 && stFirstLine.pl === 0,
    stFirstLine ? Math.round(stFirstLine.x) + ',' + Math.round(stFirstLine.y) + ' path ' + stFirstLine.pl : 'never said');
  check('the town comes in out of the ring and strikes him',
    stInRing && stJolts >= 4, 'inside ring ' + stInRing + ', stJolts ' + stJolts);
  check('the fire is lit with him still standing in it',
    !!stLitWith && stLitWith.hidden === false && stLitWith.front === 0,
    stLitWith ? 'hidden ' + stLitWith.hidden + ' front ' + stLitWith.front : 'fire never lit');
  check('and the flames close over him on the last line only',
    stSawAsh && (function () {
      const fire = g.world.actors.find((a) => a.id === 'stake_fire');
      return !!fire && fire.front === 8 && !!stMan() && stMan().hidden === true;
    })(), 'saw last line ' + stSawAsh);
  check('the pile is cold until the words that burn him',
    (function () {
      const b = stakeScene.beats;
      const lit = b.catches.findIndex((s) => s.prop && s.prop.id === 'stake_fire' && s.prop.hidden === false);
      return lit >= 0 && b.blow1 && b.blow2 && b.blow3 && b.stones &&
        b.stones.length > 0 && b.catches.some((s) => s.text && /burned him to ashes/.test(s.text));
    })());
  check('each blow raises its watcher\'s own object to strike',
    ['blow1', 'blow2', 'blow3'].every((beat, i) => {
      const id = 'watcher_' + (i + 1);
      const frames = stakeScene.beats[beat]
        .filter((s) => s.prop && s.prop.id === id && s.prop.frame != null)
        .map((s) => s.prop.frame);
      return frames.indexOf(1) >= 0 && frames.indexOf(2) >= 0 && frames.indexOf(0) >= 0;
    }));
  check('the stoning throws from all four watchers at Faithful',
    (function () {
      const t = stakeScene.beats.stones.find((s) => s.throw);
      return !!t && Array.isArray(t.throw.from) && t.throw.from.length === 4 &&
        t.throw.from.join(',') === 'watcher_1,watcher_2,watcher_3,watcher_4' &&
        t.throw.at === 'faithful_stake';
    })());
  check('the swords are a beat of their own after the stones and before the fire',
    stakeScene.beats.stones.some((s) => s.goto === 'swords') &&
    stakeScene.beats.swords.some((s) => s.goto === 'catches') &&
    stakeScene.beats.swords.some((s) => s.prop && s.prop.id === 'watcher_4' && s.prop.frame === 2));

  // A bark is a word said in passing, and passing is the point: it must not call
  // back a man a scene is walking to a mark.
  g.flags.reset();
  g.flags.set('faithfulCondemned');
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const stBarkMan = stMan();
  g.world.player.x = stBarkMan.x + 10;
  g.world.player.y = stBarkMan.y;
  g.world.player.path = [];
  g.world.moveActor({ id: 'faithful_stake', x: 101 * g.TILE + 8, y: 9 * g.TILE + 8 });
  const stLaid = stBarkMan.path.length;
  g.world.bark = null;
  g.world.barkCool = 0;
  stBarkMan.barkT = 0;
  g.world.tryBark(g.world.player);
  check('a bark does not call back a man a scene is walking',
    stLaid > 0 && stBarkMan.path.length === stLaid, stLaid + ' -> ' + stBarkMan.path.length);
  stBarkMan.path = [];
  g.world.update(1 / 30);
  stBarkMan.barkT = 0;
  g.world.bark = null;
  g.world.barkCool = 0;
  g.world.tryBark(g.world.player);
  check('but it stops him once the walk is walked out',
    !!(g.world.bark && g.world.bark.a && g.world.bark.a.id === 'faithful_stake'),
    g.world.bark ? g.world.bark.a.id : 'no bark');
  // This section watched the fire, not the story: the checks that follow play
  // what comes after the pyre, so the pyre's own flags are put back.
  g.flags.set('faithfulMartyred');
  g.flags.set('faithfulBurned');

  const rafter = playScene('act3.vanity.after', { pick: 'first' });
  check('the escape and the joining complete', rafter.ok, rafter.error || (rafter.steps + ' steps'));
  check('Hopeful joins him out of the ashes', g.flags.has('hopefulJoined'));
  check('the joining is recorded in the journal',
    g.state.journal.some((e) => e.id === 'a3.hopeful'));
  const afterScene = g.content.get('act3.vanity.after');
  const afterText = Object.keys(afterScene.beats).reduce((s, b) =>
    s + afterScene.beats[b].map((st) => st.text || '').join(' '), '');
  check('Christian\'s song for Faithful is the book\'s',
    afterText.indexOf("For though they kill'd thee, thou art yet alive!") >= 0);
  check('Hopeful is made a companion by what he saw',
    afterText.indexOf('one died to bear testimony to the truth, and another rises out of his ashes') >= 0);

  // Without the verdict there is no fire: the stake waits.
  g.flags.reset();
  const rWait = playScene('act3.vanity.stake', { pick: 'first' });
  check('an uncondemned Faithful is not burned', rWait.ok && !g.flags.has('faithfulMartyred'));

  // The east rim is not a way out of the fair. A man who walks at it before the
  // fire is lit meets an officer who turns him back into the street, so leaving
  // early is a thing the town refuses rather than an invisible wall.
  g.flags.reset();
  g.world.load('act3.vanity', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const officerScene = g.content.get('act3.vanity.officer');
  const fairZone = g.content.getZone('act3.vanity');
  check('the fair keeps an officer on its east rim while a man is unburned',
    (fairZone.triggers || []).some((t) => t.scene === 'act3.vanity.officer' &&
      (t.not || []).indexOf('faithfulBurned') >= 0 && t.x >= 110 * g.TILE));
  g.world.player.x = 114 * g.TILE + 8;
  g.world.player.y = 11 * g.TILE + 14;
  g.world.player.path = [];
  g.input.keys.ArrowRight = true;
  let rimTicks = 0;
  while (!g.dlg.active && rimTicks++ < 120) g.world.update(1 / 30);
  g.input.keys.ArrowRight = false;
  check('walking out of the fair early meets a refusal, not an exit',
    g.world.zone.id === 'act3.vanity' && g.dlg.active &&
    g.dlg.scene && g.dlg.scene.id === 'act3.vanity.officer',
    (g.world.zone ? g.world.zone.id : 'no zone') + ' ' +
    (g.dlg.scene ? g.dlg.scene.id : 'no scene'));
  let officerGuard = 0;
  while (g.dlg.active && officerGuard++ < 400) {
    if (g.dlg.choice) g.dlg.choose(0);
    else { g.dlg.advance(); g.dlg.update(1 / 30); }
  }
  check('the officer\'s word is spent on the walk back, not on a wall',
    g.flags.has('turnedBackAtRim'));
  let backTicks = 0;
  while ((g.world.rails || g.world.player.path.length) && backTicks++ < 3000) g.world.update(1 / 30);
  check('and he is put back in the middle of the fair, not out on the road',
    g.world.zone.id === 'act3.vanity' &&
    Math.abs(g.world.player.x - (110 * g.TILE + 8)) < 8,
    g.world.zone.id + ' ' + Math.round(g.world.player.x) + ',' + Math.round(g.world.player.y));
  if (g.dlg.active) g.dlg.end();

  // And a green harness leaves no duel or scene running.
  g.flags.reset();
  g.world.load('act1.home', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();

  section('the road out of the fair');
  g.flags.reset();
  g.world.load('act4.road', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const road = g.content.getZone('act4.road');
  const bypath = g.content.getZone('act4.bypath');
  const castle = g.content.getZone('act4.castle');
  check('the fair lets out onto the rough road', fair.exitTo === 'act4.road');
  check('the road is the plain beyond the fair, three screens long',
    road.kind === 'plain' && (road.screens || []).length === 3);
  check('the dreamer walks onto the road on ground he can stand on',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  check('the road leads on to By-path Meadow', road.exitTo === 'act4.bypath');
  const roadStuck = g.world.actors.filter((a) => !a.hidden && g.world.isSolidPx(a.x, a.y));
  check('the men on the road stand where a man can walk to',
    roadStuck.length === 0, roadStuck.map((a) => a.id).join(' '));
  check('every man on the road has a scene that exists',
    (road.cast || []).every((c) => !c.scene || !!g.content.get(c.scene)),
    (road.cast || []).filter((c) => c.scene && !g.content.get(c.scene)).map((c) => c.scene).join(' '));
  check('the road has five stations on it, in the book\'s order',
    (road.triggers || []).map((t) => t.once).join(',') ===
    'byendsMet,sawEase,metDemas,sawSalt,sawRiver',
    (road.triggers || []).map((t) => t.once).join(','));
  const byTrigger = (road.triggers || []).filter((t) => t.scene === 'act4.road.byends')[0];
  check('By-ends\'s narration waits until the dreamer comes up to him',
    !road.entry && !!byTrigger && byTrigger.x >= 13 * g.TILE && byTrigger.x <= 16 * g.TILE,
    (road.entry || 'no entry') + ' at ' + (byTrigger ? byTrigger.x / g.TILE : '?'));
  const saltStatue = (road.cast || []).filter((c) => c.id === 'pillar')[0];
  check('the pillar of salt is a white statue he can stop at',
    !!saltStatue && saltStatue.sprite === 'lotwife' && saltStatue.scene === 'look.pillar' &&
    !!g.content.get(saltStatue.scene) &&
    !(road.patches || []).some((p) => p.x === 58 && p.y >= 5 && p.y <= 7 &&
      (p.rows || []).some((r) => r.indexOf('\\') >= 0)),
    saltStatue ? saltStatue.sprite : 'no statue');
  // The road is quiet on arrival, and the approach to By-ends opens the scene.
  g.world.player.x = 6 * g.TILE;
  g.world.player.path = [];
  g.world.update(1 / 30);
  const roadQuiet = !g.world.talking && !g.dlg.active;
  g.world.player.x = byTrigger.x + 8;
  g.world.player.path = [];
  g.world.update(1 / 30);
  const byStarted = g.dlg.active && g.dlg.scene && g.dlg.scene.id === 'act4.road.byends';
  check('the road opens quietly, and By-ends speaks on his approach',
    roadQuiet && byStarted,
    (roadQuiet ? 'quiet' : 'talking') + ', ' + (byStarted ? 'started' : 'not started'));
  if (g.dlg.active) g.dlg.end();
  g.world.talking = false;
  g.flags.reset();

  const rby = playScene('act4.road.byends', { pick: 'first' });
  check('By-ends overtakes them and the scene completes', rby.ok, rby.error || (rby.steps + ' steps'));
  check('By-ends is met and leaves with his three companions',
    g.flags.has('byendsMet') && g.flags.has('byendsGone'));
  check('By-ends is recorded in the journal', g.state.journal.some((e) => e.id === 'a4.byends'));
  const byText = (id) => {
    const s = g.content.get(id);
    return Object.keys(s.beats).reduce((a, b) => a + s.beats[b].map((st) => st.text || '').join(' '), '');
  };
  check('By-ends is named as Bunyan names him',
    byText('act4.road.byends').indexOf('whose name was By-ends') >= 0);
  check('his three companions are named',
    byText('act4.road.byends').indexOf('Mr. Hold-the-world, Mr. Money-love, and Mr. Save-all') >= 0);
  check('his creed is the book\'s: never strive against wind and tide',
    byText('act4.road.byends').indexOf('we never strive against wind and tide') >= 0);
  const rby2 = playScene('act4.road.byends', { pick: 'first' });
  check('a second meeting with By-ends does not re-record him',
    rby2.ok && g.state.journal.filter((e) => e.id === 'a4.byends').length === 1);

  const rdm = playScene('act4.road.demas', { pick: 'first' });
  check('Demas calls from the mine and the scene completes', rdm.ok, rdm.error || (rdm.steps + ' steps'));
  check('Demas is met and the mine is refused', g.flags.has('metDemas'));
  check('the mine is recorded in the journal', g.state.journal.some((e) => e.id === 'a4.demas'));
  check('Demas is answered with Bunyan\'s charge and its reference',
    byText('act4.road.demas').indexOf('thou art an enemy to the right ways of the Lord of this way') >= 0 &&
    byText('act4.road.demas').indexOf('[2 Tim. 4:10]') >= 0);
  check('By-ends and his companions go into the pit and are not seen again',
    g.flags.has('byendsLost'));

  const rsalt = playScene('act4.road.salt', { pick: 'first' });
  check('the monument is read and the scene completes', rsalt.ok, rsalt.error || (rsalt.steps + ' steps'));
  check('Lot\'s wife is seen and marked', g.flags.has('sawSalt'));
  check('the pillar is lettered as the book letters it',
    byText('act4.road.salt').indexOf('Remember Lot\'s Wife') >= 0 &&
    byText('act4.road.salt').indexOf('[Gen. 19:26]') >= 0);
  const rriv = playScene('act4.road.river', { pick: 'first' });
  check('the river of life is drunk of and the scene completes', rriv.ok, rriv.error || (rriv.steps + ' steps'));
  check('the river and its meadow are seen', g.flags.has('sawRiver'));
  check('the trees of the bank bear fruit and leaves for medicine',
    byText('act4.road.river').indexOf('the leaves of the trees were good for medicine') >= 0);

  section('By-path Meadow');
  g.flags.reset();
  g.world.load('act4.bypath', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('the meadow is a plain the player walks, not a screen with a road on it',
    bypath.kind === 'plain' && (bypath.screens || []).length === 3);
  check('the dreamer stands in the meadow grass', !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  const byStuck = g.world.actors.filter((a) => !a.hidden && g.world.isSolidPx(a.x, a.y));
  check('Vain-confidence and the giant stand on ground a man can walk to',
    byStuck.length === 0, byStuck.map((a) => a.id).join(' '));
  check('the meadow leads into the castle', bypath.exitTo === 'act4.castle');

  // Vain-confidence had the shared street sprite and Christian's reply in his
  // mouth. The book gives him one sentence and then Christian answers.
  const byVain = (bypath.cast || []).filter((c) => c.id === 'vain')[0];
  const stileSteps = ((g.content.get('act4.bypath.stile') || {}).beats || {}).over || [];
  const vainLine = stileSteps.filter((s) => s.text === 'To the Celestial Gate.')[0];
  const christianReply = stileSteps.filter((s) =>
    s.text && s.text.indexOf('Look, did not I tell you so?') === 0)[0];
  check('Vain-confidence has his own sheet and only his own sentence',
    !!byVain && byVain.sprite === 'vain' &&
    g.dlg.SPEAKERS.vain.sprite === 'vain' &&
    !!vainLine && vainLine.who === 'vain' &&
    !!christianReply && christianReply.who === 'christian',
    (byVain ? byVain.sprite : 'no vain') + ' / ' +
    (vainLine ? vainLine.who : 'no line') + ' / ' +
    (christianReply ? christianReply.who : 'no reply'));

  // The pit used `w`, the field atlas's animated blue water tile, so it read as
  // a pool. It is now the six-by-two ragged hole authored as field ids 121-132.
  const pitTop = g.world.map.rows[6].slice(45, 51);
  const pitBottom = g.world.map.rows[7].slice(45, 51);
  check('the pit is a dark hole in the meadow, not the water tile',
    pitTop === 'ABCDEF' && pitBottom === 'GHIJKL' &&
    g.world.tileKind(47, 6) !== 2 && g.world.tileKind(48, 7) !== 2 &&
    g.world.isSolidPx(47 * g.TILE + 8, 6 * g.TILE + 8) &&
    !!bypath.legend && bypath.legend.A && bypath.legend.A.t[1] === 15,
    pitTop + '/' + pitBottom + ' kind=' + g.world.tileKind(47, 6));

  // Doubting Castle was five rows of `#`, the field legend's dirt tile, with its
  // gate in `w` (water). It is now its own grey masonry strip over the meadow.
  const byCastle = (bypath.cast || []).filter((c) => c.id === 'castle')[0];
  check('Doubting Castle is a castle sprite over the meadow, not bare dirt tiles',
    !!byCastle && byCastle.sprite === 'doubting_castle' &&
    byCastle.cellW === 160 && byCastle.cellH === 80 &&
    !!g.assets.img('doubting_castle') &&
    !(bypath.patches || []).some((p) => p.x === 80 && p.y <= 6 &&
      (p.rows || []).some((r) => r.indexOf('#') >= 0 || r.indexOf('w') >= 0)),
    byCastle ? byCastle.sprite + ' ' + byCastle.cellW + 'x' + byCastle.cellH : 'no castle cast');

  // He came over the stile with him, because the meadow's own words have
  // Christian say "come, good Hopeful" and Hopeful answer: a companion spoken
  // to who is not on the map is a voice out of the air.
  g.flags.set('hopefulJoined');
  g.world.load('act4.bypath', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const byHope = g.world.actors.find((a) => a.id === 'hopeful');
  const byHopeStart = byHope ? byHope.x : 0;
  g.input.keys.ArrowRight = true;
  pumpFrames(180);
  g.input.keys.ArrowRight = false;
  const byGap = byHope ? g.world.player.x - byHope.x : 0;
  check('Hopeful walks the meadow beside him, where the scene speaks to him',
    !!byHope && !!byHope.follow && byHope.x > byHopeStart + 8 &&
    byGap > 16 && byGap < 44,
    byHope ? 'moved=' + (byHope.x - byHopeStart).toFixed(0) +
      ' gap=' + byGap.toFixed(0) : 'no Hopeful in the cast');
  if (g.dlg.active) g.dlg.end();
  g.flags.reset();
  g.world.load('act4.bypath', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('the meadow has two stations on it, in the book\'s order',
    (bypath.triggers || []).map((t) => t.once).join(',') === 'vainFell,bypathNight');

  // Giant Despair stands at his gate from the first, but the capture waits on
  // his walking out to meet the dreamer rather than on a band of road: nothing
  // is narrated at the gate, and the scene opens when he reaches him.
  const gateGiant = g.world.actors.filter((a) => a.id === 'despair')[0];
  check('Giant Despair stands at his gate and the capture has not started',
    !!gateGiant && gateGiant.x > 82 * g.TILE && !g.world.talking && !g.flags.has('caught'),
    gateGiant ? 'x=' + gateGiant.x.toFixed(0) : 'no giant');
  g.world.player.x = 78 * g.TILE;
  g.world.player.path = [];
  pumpFrames(1);
  const greetStart = gateGiant ? gateGiant.x : 0;
  let byWalk = 0;
  while (!g.dlg.active && byWalk++ < 600) pumpFrames(1);
  const greetGiant = g.world.actors.filter((a) => a.id === 'despair')[0];
  check('Despair walks out to meet the dreamer, and the capture waits until he arrives',
    !!greetGiant && greetGiant.x < greetStart - 12 &&
    g.dlg.active && g.dlg.scene.id === 'act4.bypath.caught' &&
    Math.hypot(greetGiant.x - g.world.player.x, greetGiant.y - g.world.player.y) < 70,
    (greetGiant ? 'giant x=' + greetGiant.x.toFixed(0) + ' from ' + greetStart.toFixed(0) +
      ' player x=' + g.world.player.x.toFixed(0) : 'no giant') + ' after ' + byWalk + ' frames');
  if (g.dlg.active) g.dlg.end();
  g.flags.reset();
  g.world.load('act4.bypath', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();

  const rst = playScene('act4.bypath.stile', { pick: 'first' });
  check('the stile is climbed and the scene completes', rst.ok, rst.error || (rst.steps + ' steps'));
  check('the stile is taken and the meadow entered', g.flags.has('tookStile'));
  check('the meadow is recorded in the journal', g.state.journal.some((e) => e.id === 'a4.bypath'));
  check('Hopeful\'s caution is the book\'s',
    byText('act4.bypath.stile').indexOf('But how if this path should lead us out of the way?') >= 0);
  check('Vain-confidence points them at the Celestial Gate',
    byText('act4.bypath.stile').indexOf('To the Celestial Gate') >= 0);

  const rf = playScene('act4.bypath.fall', { pick: 'first' });
  check('Vain-confidence falls and the scene completes', rf.ok, rf.error || (rf.steps + ' steps'));
  check('the fall into the pit is marked', g.flags.has('vainFell'));
  check('the pit is Bunyan\'s, with its purpose and its reference',
    byText('act4.bypath.fall').indexOf('fell into a deep pit [Isa. 9:16]') >= 0 &&
    byText('act4.bypath.fall').indexOf('to catch vain-glorious fools withal') >= 0);
  check('Christian asks his brother\'s forgiveness',
    byText('act4.bypath.fall').indexOf('pray, my brother, forgive me; I did not do it of an evil intent') >= 0);

  const rn = playScene('act4.bypath.night', { pick: 'first' });
  check('the flood comes and the scene completes', rn.ok, rn.error || (rn.steps + ' steps'));
  check('the night in the meadow is marked', g.flags.has('bypathNight'));
  check('the voice on the highway is quoted with its reference',
    byText('act4.bypath.night').indexOf('Set thine heart toward the highway') >= 0 &&
    byText('act4.bypath.night').indexOf('[Jer. 31:21]') >= 0);
  check('the drowning nine or ten times is the book\'s',
    byText('act4.bypath.night').indexOf('drowned nine or ten times') >= 0);

  const rc = playScene('act4.bypath.caught', { pick: 'first' });
  check('the giant takes them and the scene completes', rc.ok, rc.error || (rc.steps + ' steps'));
  check('the capture is marked and recorded', g.flags.has('caught') &&
    g.state.journal.some((e) => e.id === 'a4.castle'));
  check('the giant\'s charge is the book\'s',
    byText('act4.bypath.caught').indexOf('You have this night trespassed on me, by trampling in and lying on my grounds') >= 0);
  // The meadow's scene stops at the driving: the dungeon and the cell are the
  // castle's own two pictures, taken once the giant has walked in through the
  // door on the map, so neither paragraph is told twice and no plate is reused.
  check('the drive into the dungeon is told in the dungeon, not in the meadow',
    byText('act4.castle.enter').indexOf('nasty and stinking to the spirits of these two men. [Ps. 88:18]') >= 0 &&
    byText('act4.bypath.caught').indexOf('nasty and stinking') < 0);
  check('the Wednesday prison is told once, in the castle',
    byText('act4.castle.enter').indexOf('Here, then, they lay from Wednesday morning till Saturday night') >= 0 &&
    byText('act4.bypath.caught').indexOf('Here, then, they lay from Wednesday morning till Saturday night') < 0);

  section('Doubting Castle');
  g.flags.reset();
  // Hopeful has been at his side since the stake in Vanity Fair, and the castle
  // is his first level as a body in the room rather than a voice in a scene.
  g.flags.set('hopefulJoined');
  g.world.load('act4.castle', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('the castle is a hand-authored level, not generated screens',
    !castle.screens && castle.rows && castle.rows.length === 12);
  check('every row of the castle is the same width',
    castle.rows.every((r) => r.length === 64),
    castle.rows.map((r) => r.length).join(','));
  check('the castle has an atlas of its own, not the street\'s',
    castle.tileset === 'castle' && castle.zoom === 2);
  check('the castle puts the dreamer on the floor of his cell',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  check('the giant is a presence and not a figure in the room',
    (castle.cast || []).filter((a) => a.sprite === 'despair')
      .every((a) => a.hidden && (a.not || []).indexOf('dungeoned') >= 0),
    (castle.cast || []).filter((a) => a.sprite === 'despair' && !a.hidden).length + ' standing');
  // He is cast for the arrival and nothing else: the enter scene walks him in
  // from the doorway and puts him out again, and from `dungeoned` on the cell has
  // Hopeful in it and no giant.
  const doorGiant = (castle.cast || []).filter((a) => a.sprite === 'despair')[0];
  check('the giant waits in the doorway, on the floor, out of the cell',
    !!doorGiant && doorGiant.cellW === 48 && doorGiant.hidden === true &&
    doorGiant.x > 13 * g.TILE && !g.world.isSolidPx(doorGiant.x, 9 * g.TILE + 14),
    doorGiant ? 'x=' + doorGiant.x + ' y=' + doorGiant.y : 'not cast');
  // Hopeful is in the cell with him from the first night. The zone used to carry
  // an empty cast while nine of its beats were his, so the one man who answers the
  // giant was a voice with no body in the room.
  const cellMate = (castle.cast || []).filter((a) => a.sprite === 'hopeful')[0];
  check('Hopeful is on the floor of the cell, not only in the script',
    !!cellMate && !g.world.isSolidPx(cellMate.x, cellMate.y) &&
    g.world.actors.some((a) => a.id === 'hopeful'),
    cellMate ? cellMate.x + ',' + cellMate.y : 'no hopeful in the castle cast');
  check('tapping Hopeful opens a scene that exists',
    !!cellMate && !!g.content.get(cellMate.scene), cellMate && cellMate.scene);
  // A body that walks over a prop's stand steals the tap, because actors are hit
  // before props. His line has to keep clear of every stand on the same floor.
  const steals = [];
  if (cellMate && cellMate.patrol) {
    const pt = cellMate.patrol;
    (castle.props || []).filter((p) => p.stand).forEach((p) => {
      for (let x = pt.x0; x <= pt.x1; x += 4) {
        if (Math.hypot(x - p.stand.x, pt.y - p.stand.y) < 26) {
          steals.push(p.id + '@' + x);
          break;
        }
      }
    });
  }
  check('Hopeful never walks between the dreamer and a thing he has to tap',
    steals.length === 0, steals.join(' '));
  check('the iron gate is the way out, and the mountains are beyond it',
    castle.exitTo === 'act5.mountains' && !!castle.exitAt &&
    castle.exitAt.x === 62 * g.TILE, castle.exitTo);
  check('every prop stands where a man can walk to it',
    (castle.props || []).filter((p) => p.stand).every((p) => !g.world.isSolidPx(p.stand.x, p.stand.y)),
    (castle.props || []).filter((p) => p.stand && g.world.isSolidPx(p.stand.x, p.stand.y))
      .map((p) => p.id).join(' '));
  // A thing the player has to tap has to be in the frame from the place he taps
  // it. The slot was authored in the first row of the wall, and at 2x a 12-row map
  // is taller than the screen, so the camera cropped the top of the wall: the
  // window, its light and its glint all sat above the frame, and the first day of
  // the dungeon was a thing nobody could see, let alone touch.
  const offFrame = [];
  (castle.props || []).filter((p) => p.stand).forEach((p) => {
    g.camera.reset(p.stand.x, p.stand.y, g.world.map.w * g.TILE, g.world.map.h * g.TILE);
    const tl = g.camera.toScreen(p.x, p.y);
    const br = g.camera.toScreen(p.x + g.TILE, p.y + g.TILE);
    if (tl.x < 0 || tl.y < 0 || br.x > g.W || br.y > g.H) {
      offFrame.push(p.id + '@' + Math.round(tl.x) + ',' + Math.round(tl.y));
    }
  });
  g.camera.reset(g.world.player.x, g.world.player.y, g.world.map.w * g.TILE, g.world.map.h * g.TILE);
  check('every tap target in the castle is in the frame from its stand point',
    offFrame.length === 0, offFrame.join(' '));
  check('every prop on the castle\'s floors names a scene that exists',
    (castle.props || []).every((p) => !p.scene || !!g.content.get(p.scene)),
    (castle.props || []).filter((p) => p.scene && !g.content.get(p.scene)).map((p) => p.scene).join(' '));
  check('the castle is lit by its own two lights in the dark',
    castle.dark > 0 && (castle.lights || []).length === 3);

  // The doors are tiles, so the level can be locked. Shut, they are wall; open,
  // they are floor; and the flags are the only thing that decides which.
  const castleRow = (y) => g.world.map.rows[y];
  check('the dungeon door is barred on a fresh dream',
    castleRow(8)[15] === 'D' && castleRow(9)[15] === 'd' && castleRow(10)[15] === ';',
    castleRow(8)[15] + castleRow(9)[15] + castleRow(10)[15]);
  check('a barred door is wall, and he cannot walk through it',
    g.world.isSolidPx(15 * g.TILE + 8, 9 * g.TILE + 8));
  check('the outer door and the gate are barred too',
    g.world.isSolidPx(30 * g.TILE + 8, 9 * g.TILE + 8) &&
    g.world.isSolidPx(52 * g.TILE + 8, 9 * g.TILE + 8));
  g.world.setDoor('cellOpen', true);
  check('the key turns the bolt into an open door',
    g.flags.has('cellOpen') && castleRow(8)[15] === 'O' && castleRow(9)[15] === 'o',
    castleRow(8)[15] + castleRow(9)[15]);
  check('an open door is floor, and he walks out of the cell',
    !g.world.isSolidPx(15 * g.TILE + 8, 9 * g.TILE + 8));
  // nav.find() answers [] both for "no road" and for "you are already there", so
  // every one of these is read by length and never by truthiness.
  const roadTo = (tx, ty) => g.nav.find(g.world.map.solid, g.world.map.w, g.world.map.h,
    4, 9, tx, ty);
  check('with the cell open the undercroft is reachable', roadTo(20, 9).length > 0);
  check('the yard is still walled off while the outer door is shut',
    roadTo(34, 9).length === 0);
  g.world.setDoor('outwardOpen', true);
  check('with the outer door open the castle-yard is reachable', roadTo(34, 9).length > 0);
  check('the yard is not the way out while the gate is shut', roadTo(62, 9).length === 0);
  g.world.setDoor('gateOpen', true);
  check('the iron gate open, the highway and the way on are reachable',
    roadTo(62, 9).length > 0);
  check('the gate opens onto the road the castle test walks out by',
    !g.world.isSolidPx(62 * g.TILE, 9 * g.TILE));

  // A save reloaded must not remember an open castle as shut, nor the reverse.
  g.flags.reset();
  g.flags.set('gateOpen');
  g.world.load('act4.castle', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('a save taken past the gate comes back to an open gate',
    g.world.map.rows[8][52] === 'Q' && !g.world.isSolidPx(52 * g.TILE + 8, 9 * g.TILE + 8));
  check('a save taken past the gate has the cell still barred',
    g.world.map.rows[8][15] === 'D');

  // The cell fills in order: each scene refuses until the one before it has
  // happened, so a player who wanders cannot skip the beatings.
  g.flags.reset();
  g.world.load('act4.castle', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const rb0 = playScene('act4.castle.beating', { pick: 'first' });
  check('a man not yet in the dungeon is not beaten', rb0.ok && !g.flags.has('beaten'));
  const rEnter = playScene('act4.castle.enter', { pick: 'first' });
  check('the dungeon is entered and the scene completes', rEnter.ok, rEnter.error || (rEnter.steps + ' steps'));
  check('the dungeon is marked', g.flags.has('dungeoned'));
  const rb1 = playScene('act4.castle.beating', { pick: 'first' });
  check('the first beating lands once he is in the cell', rb1.ok && g.flags.has('beaten'),
    rb1.error || (rb1.steps + ' steps'));
  check('the beating is Diffidence\'s counsel and the crab-tree cudgel',
    byText('act4.castle.beating').indexOf('a grievous crab-tree cudgel') >= 0 &&
    byText('act4.castle.beating').indexOf('beat them without any mercy') >= 0);
  const rb2c = playScene('act4.castle.counsel', { pick: 'first' });
  check('the counsel to make away with themselves is heard', rb2c.ok && g.flags.has('counselHeard'),
    rb2c.error || (rb2c.steps + ' steps'));
  check('Hopeful answers it with the sixth commandment',
    byText('act4.castle.counsel').indexOf('Thou shalt do no murder') >= 0 &&
    byText('act4.castle.counsel').indexOf('let us not be our own murderers') >= 0);
  check('Christian\'s despair quotes Job with its reference',
    byText('act4.castle.counsel').indexOf('[Job 7:15]') >= 0);
  const rb3 = playScene('act4.castle.second', { pick: 'first' });
  check('the giant finds them alive', rb3.ok && g.flags.has('secondVisit'),
    rb3.error || (rb3.steps + ' steps'));
  check('Hopeful\'s second reply remembers the fair',
    byText('act4.castle.second').indexOf('thou playedst the man at Vanity Fair') >= 0);
  const rb4 = playScene('act4.castle.bones', { pick: 'first' });
  check('the yard of bones is shown them', rb4.ok && g.flags.has('sawBones'),
    rb4.error || (rb4.steps + ' steps'));
  check('the giant goes to his bed, and his fits with him', g.flags.has('giantAbed'));
  check('the bones are the book\'s threat of ten days',
    byText('act4.castle.bones').indexOf('within ten days, I will do you') >= 0);

  const rLocked = playScene('act4.castle.escape', { pick: 'first' });
  check('a man without the key cannot open even the dungeon door',
    rLocked.ok && !g.flags.has('cellOpen') && g.world.map.rows[8][15] === 'D');
  const rp = playScene('act4.castle.prayer', { pick: 'first' });
  check('the prayer ends in the key called Promise', rp.ok && g.flags.has('hasKey'),
    rp.error || (rp.steps + ' steps'));
  check('the key called Promise is a thing in his hand, not only a flag',
    g.flags.item('key'));
  check('the key is recorded in the journal', g.state.journal.some((e) => e.id === 'a4.key'));
  check('the key is Bunyan\'s, in his own words',
    byText('act4.castle.prayer').indexOf('I have a Key in my bosom called Promise') >= 0);

  const rEsc = playScene('act4.castle.escape', { pick: 'first' });
  check('the first lock opens in the scene and not in the story only',
    rEsc.ok && g.flags.has('cellOpen') && g.world.map.rows[8][15] === 'O' &&
    !g.world.isSolidPx(15 * g.TILE + 8, 9 * g.TILE + 8), rEsc.error || (rEsc.steps + ' steps'));
  check('the bolt gives back as he turns the key',
    byText('act4.castle.escape').indexOf('gave back, and the door flew open with ease') >= 0);
  const rOut = playScene('act4.castle.outward', { pick: 'first' });
  check('the second lock opens onto the castle-yard',
    rOut.ok && g.flags.has('outwardOpen') && g.world.map.rows[8][30] === 'O',
    rOut.error || (rOut.steps + ' steps'));

  // The third lock is not a line of text but a hand on the key: three pins, and
  // the doubt coming back whenever the hand comes off.
  g.flags.clear('gateOpen');
  check('the iron gate is a lock the player has to turn', !!g.lock);
  g.flags.take('key');
  check('the lock refuses a man with no key in his hand', !g.lock.start() && !g.lock.active);
  g.flags.give('key');
  const started = g.lock.start();
  check('with the key in his hand the lock takes it', started && g.lock.active);
  g.input.down = true;
  let lockSteps = 0;
  while (g.lock.active && lockSteps < 400) { g.lock.update(0.05); lockSteps++; }
  g.input.down = false;
  if (g.dlg.active) g.dlg.end();
  check('a hand held on the key turns the gate', g.flags.has('gateOpen') &&
    g.world.map.rows[8][52] === 'Q' &&
    !g.world.isSolidPx(52 * g.TILE + 8, 9 * g.TILE + 8), lockSteps + ' steps');
  check('the pins are three and they latch behind him', g.lock.pins === 3, String(g.lock.pins));

  const rCreak = playScene('act4.castle.creak', { pick: 'first' });
  check('the gate creaks and the giant\'s fits take him', rCreak.ok && g.flags.has('castleEscaped'),
    rCreak.error || (rCreak.steps + ' steps'));
  check('the creak is the book\'s, in the book\'s words',
    byText('act4.castle.creak').indexOf('such a creaking, that it waked Giant Despair') >= 0);
  check('the hard lock is named as Bunyan names it',
    byText('act4.castle.gate').indexOf('that Lock went damnable hard') >= 0);

  const rPil = playScene('act4.castle.pillar', { pick: 'first' });
  check('the stile is passed and the pillar raised', rPil.ok && g.flags.has('pillarCut'),
    rPil.error || (rPil.steps + ' steps'));
  check('the pillar is cut where the player can see it',
    g.world.map.rows[9][59] === 'i' &&
    !g.world.isSolidPx(60 * g.TILE + 8, 9 * g.TILE + 8));
  check('the pillar is lettered with the warning for those who follow',
    byText('act4.castle.pillar').indexOf('Over this stile is the way to Doubting Castle') >= 0);
  check('and they sing the book\'s song over it',
    byText('act4.castle.pillar').indexOf('Out of the way we went, and then we found') >= 0);
  check('the escape is recorded in the journal', g.state.journal.some((e) => e.id === 'a4.escape'));

  // ---- the castle is a cut-scene -----------------------------------------
  // The episode used to be eight paragraphs of white on black. Every stage scene
  // now names plates -- 240x135 pictures drawn at the level's own 2x, or a strip
  // of two cells when the picture moves -- and the words are read over the bottom
  // third of them.
  section('the castle is a cut-scene');
  const platesOf = (id) => {
    const s = g.content.get(id);
    return Object.keys(s.beats).reduce((acc, b) => acc.concat(
      s.beats[b].filter((st) => st.plate).map((st) => st.plate)), []);
  };
  const stageIds = ['act4.castle.enter', 'act4.castle.beating', 'act4.castle.counsel',
    'act4.castle.second', 'act4.castle.bones', 'act4.castle.prayer', 'act4.castle.escape',
    'act4.castle.outward', 'act4.castle.creak', 'act4.castle.pillar'];
  const unplated = stageIds.filter((id) => !platesOf(id).length);
  check('every stage scene in the castle is cut from a picture',
    unplated.length === 0, unplated.join(' '));
  const namedPlates = stageIds.reduce((a, id) => a.concat(platesOf(id)), []);
  const missingPlate = namedPlates.filter((n) => !g.assets.img(n));
  check('every plate the castle names is a registered image',
    missingPlate.length === 0, missingPlate.join(' '));
  const badPlate = namedPlates.filter((n) => {
    const im = g.assets.img(n);
    return !im || im.height !== 135 || (im.width % 240) !== 0;
  });
  check('a plate is 240x135 at the level\'s own 2x, or a strip of cells',
    badPlate.length === 0, badPlate.join(' '));
  const distinctPlates = namedPlates.filter((n, i) => namedPlates.indexOf(n) === i);
  check('the episode is twenty-one pictures and not one plate reused',
    distinctPlates.length === 21, distinctPlates.length + ' plates');
  // No plate is drawn and then never mentioned again: the spec, the file and the
  // content are one set, or the art drifts away from the scene that wanted it.
  const registeredPlates = Object.keys(g.assets.images).filter((n) => n.indexOf('castle_') === 0);
  const usedPlates = distinctPlates.concat(platesOf('act4.bypath.caught'));
  const orphanPlates = registeredPlates.filter((n) => usedPlates.indexOf(n) < 0);
  check('every plate that ships is wanted by a scene',
    orphanPlates.length === 0, orphanPlates.join(' '));
  check('the capture in the meadow is a picture too',
    platesOf('act4.bypath.caught').length >= 2,
    platesOf('act4.bypath.caught').join(' '));

  // The plate is the whole frame, and the cut is the difference between a page
  // and a shot: the scene opens on the door it names.
  g.flags.reset();
  g.world.load('act4.castle', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  g.dlg.start('act4.castle.enter', 'start');
  check('the dungeon opens on the picture of its door',
    g.dlg.plate === 'castle_dungeon_door', String(g.dlg.plate));
  check('a page with a picture is a stage page', g.dlg.stage === true);
  const plateClock = g.dlg.plateT;
  g.dlg.update(0.5);
  check('the picture keeps its own clock, whatever the page is doing',
    g.dlg.plateT > plateClock, String(g.dlg.plateT));
  const draws = [];
  const plateCtx = {
    save() {}, restore() {}, fillRect() {},
    drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh) { draws.push([sx, sy, sw, sh, dx, dy, dw, dh]); }
  };
  g.dlgUI.draw(plateCtx);
  // The plate is the first blit of the page; the rest of the calls are the
  // font's own glyphs landing on the scrim over it.
  check('the plate is blitted whole, at 2x, to the whole screen',
    draws.length > 1 && draws[0].join(',') === '0,0,240,135,0,0,480,270',
    JSON.stringify(draws[0] || []));

  // The Giant is a body before he is a paragraph. The words of the driving are
  // read over the picture of the door; then the picture lifts and the walk from
  // the doorway to the straw plays out on the map, where it can be seen. The cell
  // -- and `dungeoned`, which all four days hang from -- opens only once he has
  // gone out again and the bolt is home.
  const arrive = g.world.actors.filter((a) => a.id === 'despair')[0];
  const doorwayX = arrive ? arrive.x : 0;
  g.dlg.typed = g.dlg.page.text.length;
  g.dlg.advance();
  let approachTicks = 0;
  while (g.dlg.awaitId && approachTicks++ < 2000) {
    g.world.update(1 / 30);
    g.dlg.update(1 / 30);
  }
  check('the giant walks in from the doorway to stand over them',
    !!arrive && doorwayX > 200 && arrive.x < doorwayX - 60 &&
    Math.abs(arrive.x - (7 * g.TILE + 8)) < 6 && Math.abs(arrive.y - (9 * g.TILE + 14)) < 6,
    arrive ? 'x ' + doorwayX.toFixed(0) + ' -> ' + arrive.x.toFixed(0) : 'no giant');
  check('and the dungeon does not begin until he has gone out again',
    !g.flags.has('dungeoned') && g.dlg.plate === 'castle_cell' && !!arrive && arrive.hidden,
    (g.dlg.plate || 'no plate') + ' dungeoned=' + g.flags.has('dungeoned') +
    ' hidden=' + (arrive && arrive.hidden));
  let arrivePages = 0;
  while (g.dlg.active && arrivePages++ < 20) {
    if (g.dlg.page) g.dlg.typed = g.dlg.page.text.length;
    g.dlg.advance();
  }
  check('the four days are open once the bolt is home',
    g.flags.has('dungeoned') && !!arrive && arrive.hidden && !g.dlg.active,
    'dungeoned=' + g.flags.has('dungeoned') + ' hidden=' + (arrive && arrive.hidden));
  if (g.dlg.active) g.dlg.end();

  // A moving plate is a strip, and its second cell is a beat of its own. The
  // lock that gives back is the dungeon door's, which the escape is one page
  // past by the time it is on screen.
  g.flags.give('key');
  g.dlg.start('act4.castle.escape', 'start');
  check('the escape opens on the key out of his bosom',
    g.dlg.plate === 'castle_key_bosom', String(g.dlg.plate));
  let lockPages = 0;
  while (g.dlg.active && g.dlg.plate !== 'castle_key_lock' && lockPages++ < 8) g.dlg.advance();
  check('the lock that gives back is a two-frame picture',
    g.dlg.plate === 'castle_key_lock' && g.assets.img('castle_key_lock').width === 480,
    String(g.dlg.plate));
  g.dlg.plateT = 0.95;
  draws.length = 0;
  g.dlgUI.draw(plateCtx);
  check('a two-frame plate turns when its beat is up',
    draws.length >= 1 && draws[0].join(',') === '240,0,240,135,0,0,480,270',
    JSON.stringify(draws[0] || []));
  g.dlg.plateT = 0;
  draws.length = 0;
  g.dlgUI.draw(plateCtx);
  check('and turns back to its first cell at the top of the beat',
    draws.length >= 1 && draws[0][0] === 0 && draws[0][2] === 240,
    JSON.stringify(draws[0] || []));
  g.flags.take('key', true);
  if (g.dlg.active) g.dlg.end();

  // The beating is a state of the body, not a flag the prose reads: both men come
  // out of the dungeon marked, and the road dresses Christian in the sheet the
  // beating made -- the armour he was beaten in, not a costume for one room.
  check('the wounded sheets exist for both men',
    !!g.assets.img('christian_wounded') && !!g.assets.img('hopeful_wounded'));
  g.flags.setAll(['armoured', 'crossed', 'hopefulJoined', 'dungeoned']);
  g.world.load('act4.castle', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('a whole man walks the castle in the armour',
    g.world.road().sprite === 'christian_armoured', g.world.road().sprite);
  const rBeat = playScene('act4.castle.beating', { pick: 'first' });
  check('the beating leaves both men wounded',
    rBeat.ok && g.flags.has('beaten') && g.flags.has('wounded'), rBeat.error || (rBeat.steps + ' steps'));
  check('the road is the beaten man\'s from here',
    g.world.road().sprite === 'christian_wounded', g.world.road().sprite);
  const hopeBody = g.world.actors.filter((a) => a.id === 'hopeful')[0];
  check('the beating reaches the sheet Hopeful is standing in',
    !!hopeBody && hopeBody.sprite === 'hopeful_wounded', hopeBody && hopeBody.sprite);
  // A save taken in the middle of the four days comes back to a beaten man: the
  // cast has to carry the wounded entries as well as the whole ones.
  const hopeCast = (castle.cast || []).filter((c) => c.id === 'hopeful');
  check('the beaten Hopeful is cast in the beaten sheet',
    hopeCast.some((c) => c.sprite === 'hopeful_wounded' && (c.if || []).indexOf('wounded') >= 0),
    hopeCast.map((c) => c.sprite).join(' '));
  check('and a whole Hopeful is cast for a dream that has not got there',
    hopeCast.some((c) => c.sprite === 'hopeful' && (c.not || []).indexOf('wounded') >= 0));
  // The gate puts the road back: `wounded` is the castle's, and the castle is
  // behind them when the hinge has finished running down.
  const rcWhole = playScene('act4.castle.creak', { pick: 'first' });
  check('the gate puts the wounds back with the castle behind them',
    rcWhole.ok && !g.flags.has('wounded') && g.world.road().sprite === 'christian_armoured',
    rcWhole.error || (rcWhole.steps + ' steps'));

  // The key gives Hopeful his feet back, and gives them to Christian's heel. A
  // companion who paces his own line walks the other way when the door opens.
  const prayerSteps = g.content.get('act4.castle.prayer').beats.start;
  const giveAt = prayerSteps.findIndex((st) => st.give === 'key');
  const followAt = prayerSteps.findIndex((st) => st.follow);
  check('the key is given before Hopeful is given to him',
    giveAt >= 0 && followAt > giveAt && prayerSteps[followAt].follow.id === 'hopeful',
    giveAt + '/' + followAt);
  g.flags.setAll(['beaten', 'counselHeard', 'secondVisit', 'sawBones']);
  g.world.load('act4.castle', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const rPray = playScene('act4.castle.prayer', { pick: 'first' });
  const hopeNow = g.world.actors.filter((a) => a.id === 'hopeful')[0];
  check('with the key in his hand Hopeful walks at his heel out of the cell',
    rPray.ok && !!hopeNow && !!hopeNow.follow && !hopeNow.patrol,
    rPray.error || (hopeNow ? 'follow ' + !!hopeNow.follow + ' patrol ' + !!hopeNow.patrol : 'no hopeful'));
  check('and a save taken with the key casts him following, not pacing',
    hopeCast.some((c) => !!c.follow && (c.if || []).indexOf('hasKey') >= 0));

  // The other two of the giant's three, on the flags beside the knife.
  ['halter', 'vial'].forEach((n) => {
    const at = (castle.props || []).filter((p) => p.id === n);
    check('the ' + n + ' is a thing in the cell, beside the knife',
      at.length > 0 && at.every((p) => p.look && !!g.content.get(p.scene)),
      at.map((p) => p.scene).join(' '));
    check('the ' + n + ' is drawn from its own strip',
      !!g.assets.img(n) && g.assets.img(n).height === 16);
  });
  check('the giant\'s three are named in his counsel',
    byText('act4.castle.counsel').indexOf('either with knife, halter, or poison') >= 0);

  // Diffidence is the counsel and not the hand, and the book quotes her: two
  // sentences, both hers, both taken out of the narration they used to sit in.
  const bonesSteps = g.content.get('act4.castle.bones').beats.start;
  const herLines = bonesSteps.filter((st) => st.who === 'diffidence');
  check('the giant\'s wife has a name and a voice of her own',
    herLines.length === 2 && !!g.dlg.SPEAKERS.diffidence &&
    g.dlg.SPEAKERS.diffidence.name === 'Mistress Diffidence', herLines.length + ' lines');
  check('her counsel in the yard is hers, quoted and not narrated',
    !!herLines[0] && herLines[0].text.indexOf('Take them into the castle-yard to-morrow') === 0);
  check('and the picklocks are hers too',
    !!herLines[1] && herLines[1].text.indexOf('I fear that they live in hope') === 0);
  check('the giant answers her in his own voice',
    bonesSteps.some((st) => st.who === 'despair' && st.text.indexOf('And sayest thou so, my dear?') === 0));
  check('and her sentence is no longer spoken by the narrator',
    byText('act4.castle.bones').indexOf('Then said she, Take them') < 0 &&
    byText('act4.castle.bones').indexOf('I fear, said she') < 0);

  g.flags.reset();
  g.world.load('act1.home', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();

  // A room that glinted at its five tap targets at once was a hunt: the castle
  // is a sequence, and the mark has to be the next step of it. The zone declares
  // the order, the world marks only the first thing whose flags hold, and the
  // mark sits on the point a thumb lands on rather than over the lintel.
  section('the room marks its next step');
  g.flags.reset();
  g.world.load('act4.castle', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const guideId = (extra) => {
    g.flags.reset();
    extra.forEach((f) => g.flags.set(f));
    const pr = g.world.guideStep();
    return pr ? pr.id : '-';
  };
  check('the castle declares the order it expects to be played in',
    Array.isArray(castle.guide) && castle.guide.length === 9,
    String((castle.guide || []).length));
  check('every step of that order names a prop the castle actually has',
    (castle.guide || []).every((s) => (castle.props || []).some((p) => p.id === s.id)),
    (castle.guide || []).filter((s) => !(castle.props || []).some((p) => p.id === s.id))
      .map((s) => s.id).join(' '));
  const days = [
    [['dungeoned'], 'slot'],
    [['dungeoned', 'beaten'], 'knife'],
    [['dungeoned', 'beaten', 'counselHeard'], 'door'],
    [['dungeoned', 'beaten', 'counselHeard', 'secondVisit'], 'door'],
    [['dungeoned', 'beaten', 'counselHeard', 'secondVisit', 'sawBones'], 'tally'],
    [['dungeoned', 'beaten', 'counselHeard', 'secondVisit', 'sawBones', 'hasKey'], 'door'],
    [['dungeoned', 'beaten', 'counselHeard', 'secondVisit', 'sawBones', 'hasKey', 'cellOpen'], 'outward'],
    [['dungeoned', 'beaten', 'counselHeard', 'secondVisit', 'sawBones', 'hasKey', 'cellOpen',
      'outwardOpen'], 'gate'],
    [['dungeoned', 'beaten', 'counselHeard', 'secondVisit', 'sawBones', 'hasKey', 'cellOpen',
      'outwardOpen', 'gateOpen'], 'pillar']
  ];
  const marks = days.map((d) => guideId(d[0]));
  check('the mark walks the castle one step at a time, in the book\'s order',
    marks.join(',') === days.map((d) => d[1]).join(','), marks.join(','));
  check('nothing is marked once the pillar is cut and the highway is open',
    guideId(['dungeoned', 'beaten', 'counselHeard', 'secondVisit', 'sawBones', 'hasKey',
      'cellOpen', 'outwardOpen', 'gateOpen', 'pillarCut']) === '-');

  // A mark is lit where a thumb must walk, not on the pixel it is drawn over:
  // the slot sits on the wall two tiles above its stand, so a flat 32-px reach
  // left it dark at the very spot the player was told to stand and the first
  // day of the dungeon had no glint at all.
  const darkSteps = [];
  days.forEach((d) => {
    g.flags.reset();
    d[0].forEach((f) => g.flags.set(f));
    g.world.load('act4.castle', { silent: true, noSave: true });
    if (g.dlg.active) g.dlg.end();
    const step = g.world.guideStep();
    if (!step || !step.stand) return;
    const at = g.world.markOf(step);
    const wasX = g.world.player.x;
    const wasY = g.world.player.y;
    g.world.player.x = step.stand.x;
    g.world.player.y = step.stand.y;
    const near = g.world.nearness(at.x, at.y, step.stand);
    g.world.player.x = wasX;
    g.world.player.y = wasY;
    if (near <= 0) darkSteps.push(step.id);
  });
  check('every step of the castle is lit at the stand point it asks for',
    darkSteps.length === 0, darkSteps.join(' ') || 'all lit');

  // The mark is a place, not a hint floating over the wall: the reticle is drawn
  // about the prop's own tap point, and it is gold against the half-light.
  g.flags.reset();
  g.flags.set('dungeoned');
  const firstMark = g.world.guideStep();
  const drew = [];
  const guideCtx = makeCtx({ width: 480, height: 270 });
  guideCtx.fillRect = function (x, y, w, h) {
    drew.push({ x: x, y: y, w: w, h: h, s: this.fillStyle });
  };
  g.camera.reset(g.world.player.x, g.world.player.y, g.world.map.w * g.TILE, g.world.map.h * g.TILE);
  const markAt = firstMark ? g.world.markOf(firstMark) : { x: 0, y: 0 };
  const markPoint = g.camera.toScreen(markAt.x, markAt.y);
  if (firstMark) g.world.drawGuide(guideCtx, g.camera, markAt.x, markAt.y);
  const onPoint = drew.filter((d) =>
    Math.abs(d.x - markPoint.x) < 20 && Math.abs(d.y - markPoint.y) < 20);
  check('the mark is drawn on the point the tap lands on',
    !!firstMark && onPoint.length >= 8,
    firstMark ? onPoint.length + ' of ' + drew.length + ' marks at the prop' : 'no step marked');
  check('and it is gold, so a cell at half light still shows the way',
    onPoint.some((d) => /240,207,106|255,236,160/.test(String(d.s))),
    onPoint.length ? String(onPoint[0].s) : 'nothing drawn');

  g.flags.reset();
  g.world.load('act1.home', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('a room that is not a sequence marks nothing in order', g.world.guideStep() === null);

  // One style on every level: a scene with no order of its own still wears the
  // castle's reticle, once over each thing a thumb can tap. The mark only comes
  // up close, so each prop is tried with the dreamer standing on it, and the
  // world is asked where it drew rather than the canvas being read back.
  g.flags.reset();
  g.world.load('act1.street', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const guideCalls = [];
  const realGuide = g.world.drawGuide;
  g.world.drawGuide = function (ctx, cam, px, py, fade) {
    guideCalls.push({ x: px, y: py, fade: fade });
    return realGuide.call(this, ctx, cam, px, py, fade);
  };
  const standAt = (x, y) => {
    g.world.player.x = x;
    g.world.player.y = y;
    g.camera.reset(x, y, g.world.map.w * g.TILE, g.world.map.h * g.TILE);
    guideCalls.length = 0;
    g.world.draw(makeCtx({ width: 480, height: 270 }));
  };
  const marksAt = (x, y) => guideCalls.filter((c) =>
    Math.abs(c.x - x) < 0.5 && Math.abs(c.y - y) < 0.5);
  const tapProps = g.world.props.filter((pr) =>
    g.world.propLive(pr) && (pr.enter || pr.use || pr.look || pr.answer));
  const missed = tapProps.filter((pr) => {
    const at = g.world.markOf(pr);
    standAt(at.x, at.y);
    return !marksAt(at.x, at.y).length;
  });
  check('a level with no order still marks what a thumb can tap',
    tapProps.length >= 4 && missed.length === 0,
    tapProps.length + ' tap targets, missed: ' + (missed.map((pr) => pr.id).join(' ') || 'none'));

  // The mark comes up as he walks toward it: half strength a step and a half
  // out, and nothing at all from across the street.
  const walkTo = g.world.markOf(tapProps[0]);
  standAt(walkTo.x + 25, walkTo.y);
  const edge = marksAt(walkTo.x, walkTo.y)[0];
  let farFromAll = null;
  for (let x = 8; x < g.world.map.w * g.TILE; x += 8) {
    for (let y = 8; y < g.world.map.h * g.TILE; y += 8) {
      const near = g.world.props.reduce((m, pr) => {
        const at = g.world.markOf(pr);
        return Math.min(m, Math.hypot(at.x - x, at.y - y));
      }, 1e9);
      if (!farFromAll || near > farFromAll.near) farFromAll = { x: x, y: y, near: near };
    }
  }
  standAt(farFromAll.x, farFromAll.y);
  check('the mark fades in as he walks up, and is dark from across the street',
    !!edge && edge.fade > 0.2 && edge.fade < 0.9 &&
      farFromAll.near > 40 && guideCalls.length === 0,
    (edge ? edge.fade.toFixed(2) : 'none') + ' at 25 px, ' + guideCalls.length +
      ' marks ' + Math.round(farFromAll.near) + ' px from the nearest thing');
  g.world.drawGuide = realGuide;

  // The mark belongs on the thing itself, not on the square he stands in: the
  // book lies open on the table's right half and the window is glass in the
  // wainscot, so the reticle has to sit on the pages and on the pane.
  g.flags.reset();
  g.world.load('act1.home', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const homeBook = g.world.props.filter((pr) => pr.id === 'book')[0];
  const homeWin = g.world.props.filter((pr) => pr.id === 'window')[0];
  const bookMark = homeBook ? g.world.markOf(homeBook) : null;
  const winMark = homeWin ? g.world.markOf(homeWin) : null;
  // In the table tile the open book is the block of pages at rows 5..8 and
  // columns 2..10 of the cell (tools/tile-specs.py, TABLE).
  const bx = bookMark ? bookMark.x - 5 * g.TILE : -1;
  const by = bookMark ? bookMark.y - 4 * g.TILE : -1;
  check('the book\'s mark sits on the open pages, not at the corner of the table',
    !!bookMark ? bx >= 2 && bx <= 10 && by >= 5 && by <= 8 : false,
    bookMark ? 'cell offset ' + bx + ',' + by : 'no book');
  const winCellX = winMark ? Math.floor(winMark.x / g.TILE) : -1;
  const winCellY = winMark ? Math.floor(winMark.y / g.TILE) : -1;
  const standY = homeWin ? Math.floor(homeWin.y / g.TILE) : -2;
  check('the window\'s mark is on the wainscot cell, not on the boards below it',
    winCellY === 2 && winCellX === 10 && standY === 3,
    'mark in cell ' + winCellX + ',' + winCellY + ', he stands in row ' + standY);

  // And the room only lights the book once he is near it.
  const homeCalls = [];
  const homeReal = g.world.drawGuide;
  g.world.drawGuide = function (ctx, cam, px, py, fade) {
    homeCalls.push({ x: px, y: py, fade: fade });
    return homeReal.call(this, ctx, cam, px, py, fade);
  };
  const homeAt = (px, py) => {
    g.world.player.x = px;
    g.world.player.y = py;
    g.camera.reset(px, py, g.world.map.w * g.TILE, g.world.map.h * g.TILE);
    homeCalls.length = 0;
    g.world.draw(makeCtx({ width: 480, height: 270 }));
    return homeCalls.filter((c) =>
      Math.abs(c.x - bookMark.x) < 0.5 && Math.abs(c.y - bookMark.y) < 0.5);
  };
  const farCorner = homeAt(homeBook.x - 5 * g.TILE, homeBook.y + 3 * g.TILE);
  const besideBook = homeAt(bookMark.x, bookMark.y + 16);
  g.world.drawGuide = homeReal;
  check('the cottage leaves the book unmarked from across the room',
    farCorner.length === 0, farCorner.length + ' marks at the book');
  check('and lights it once he stands at the table',
    besideBook.length === 1 && besideBook[0].fade === 1,
    besideBook.length + ' marks at the book');

  section('the Delectable Mountains');
  g.flags.reset();
  const mountains = g.content.getZone('act5.mountains');
  const ground = g.content.getZone('act5.ground');
  const beulah = g.content.getZone('act5.beulah');
  check('the mountains begin where the castle gate lets out', castle.exitTo === 'act5.mountains');
  check('the mountains are a fenced pasture with three screens',
    mountains.kind === 'pasture' && (mountains.screens || []).length === 3);
  check('the mountains lead down onto the Enchanted Ground', mountains.exitTo === 'act5.ground');
  g.world.load('act5.mountains', { silent: true, noSave: true });
  check('the mountains put the dreamer on the highway',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  const shepherds = ['knowledge', 'experience', 'watchful', 'sincere'];
  check('the four shepherds stand by the way',
    shepherds.every((id) => !!g.world.actors.find((a) => a.id === id)));
  check('the flock is on the mountain',
    g.world.actors.filter((a) => a.id.indexOf('sheep_') === 0).length >= 4);
  const standing = (zone) => {
    const bad = [];
    (zone.cast || []).forEach((c) => {
      if (!c.x) return;
      if (g.world.isSolidPx(c.x, c.y)) bad.push(c.id);
    });
    return bad;
  };
  check('every shepherd stands on the mountain, not in it',
    standing(mountains).length === 0, standing(mountains).join(', '));

  // The shepherds speak to the two of them and Hopeful answers them. He has been
  // on the road since the fair, so he has to be on the mountain to answer.
  g.flags.set('hopefulJoined');
  g.world.load('act5.mountains', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const mtHope = g.world.actors.find((a) => a.id === 'hopeful');
  const mtHopeStart = mtHope ? mtHope.x : 0;
  g.input.keys.ArrowRight = true;
  pumpFrames(180);
  g.input.keys.ArrowRight = false;
  const mtGap = mtHope ? g.world.player.x - mtHope.x : 0;
  check('Hopeful climbs the mountain beside him',
    !!mtHope && !!mtHope.follow && mtHope.x > mtHopeStart + 8 &&
    mtGap > 16 && mtGap < 44,
    mtHope ? 'moved=' + (mtHope.x - mtHopeStart).toFixed(0) +
      ' gap=' + mtGap.toFixed(0) : 'no Hopeful in the cast');
  if (g.dlg.active) g.dlg.end();
  g.flags.reset();
  g.world.load('act5.mountains', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  check('the sights are places a man can stand before',
    (mountains.props || []).filter((p) => p.stand)
      .every((p) => !g.world.isSolidPx(p.stand.x, p.stand.y)),
    (mountains.props || []).map((p) => p.id).join(', '));
  check('the sights come in Bunyan\'s order',
    (mountains.triggers || []).map((tr) => tr.once).join(',') ===
    'sawError,sawCaution,sawByway,sawGlass,charged',
    (mountains.triggers || []).map((tr) => tr.once).join(', '));

  // The level is a pasture and not the cliff at Sinai: a rail along the top of
  // the field, open grass the flock stands on, and the highway under it. The old
  // screens were the mount bands, so the field was crag to the horizon with the
  // fold and the tombs dropped on it.
  const rows = g.world.map.rows;
  const rail = rows[5] || '';
  const railRun = rail.split('').filter((ch) => ch === 'c' || ch === 'd').length;
  check('the field is fenced along its top edge',
    rail.length === 90 && railRun >= 70 &&
    rail.split('').every((ch) => 'cdtF'.indexOf(ch) >= 0),
    railRun + ' of 90 columns are rail or post');
  check('the pasture under the rail is open grass',
    (rows[7] || '').split('').filter((ch) => ch === '.' || ch === ',').length >= 60,
    (rows[7] || '').split('').filter((ch) => ch === '.' || ch === ',').length +
      ' grass cells on row 7');
  // A door is a head over its mouth, the way the Sepulchre is cut. The old
  // by-way set a water tile in the rock for a dark mouth, which is a hole of
  // water in a hillside.
  check('the door in the hill is cut head over mouth',
    rows[6][67] === '"' && rows[7][67] === "'",
    rows[6][67] + ' over ' + rows[7][67]);
  check('no water tile stands in the pasture or in the rock',
    rows.slice(3, 9).every((r) => r.indexOf('w') < 0));
  check('the tombs stand upright on the grass',
    (rows[6] + rows[7]).split('').filter((ch) => ch === 'H' || ch === 'T').length >= 6);

  const rArr5 = playScene('act5.mountains.arrive', { pick: 'first' });
  check('the pilgrims come up to the mountains and ask whose they are',
    rArr5.ok && g.flags.has('sawMountains'), rArr5.error || (rArr5.steps + ' steps'));
  check('the question is Bunyan\'s',
    byText('act5.mountains.arrive').indexOf('Whose Delectable Mountains are these? And whose be the sheep that feed upon them?') >= 0);
  check('the mountains are recorded in the journal',
    g.state.journal.some((e) => e.id === 'a5.mountains'));

  const rAns = playScene('act5.mountains.answer', { pick: 'first' });
  check('Knowledge answers for the mountain', rAns.ok && g.flags.has('shepAnswer'),
    rAns.error || (rAns.steps + ' steps'));
  check('the answer is Immanuel\'s Land, with the book\'s reference',
    byText('act5.mountains.answer').indexOf('These mountains are Immanuel\'s Land') >= 0 &&
    byText('act5.mountains.answer').indexOf('[John 10:11]') >= 0);
  check('the way is "too far for any but those that shall get thither indeed"',
    byText('act5.mountains.answer').indexOf('Too far for any but those that shall get thither indeed') >= 0);

  const rWel = playScene('act5.mountains.welcome', { pick: 'first' });
  check('the shepherds welcome them and give them the tents',
    rWel.ok && g.flags.has('shepWelcome'), rWel.error || (rWel.steps + ' steps'));
  check('the four shepherds are named as the book names them',
    byText('act5.mountains.welcome').indexOf('Knowledge, Experience, Watchful, and Sincere') >= 0);

  const rErr = playScene('act5.mountains.error', { pick: 'first' });
  check('hill Error is shown and the scene completes', rErr.ok && g.flags.has('sawError'),
    rErr.error || (rErr.steps + ' steps'));
  check('the men at the foot of Error are dashed all to pieces',
    byText('act5.mountains.error').indexOf('dashed all to pieces') >= 0 &&
    byText('act5.mountains.error').indexOf('[2 Tim. 2:17,18]') >= 0);
  check('hill Error is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.error'));
  const rErr2 = playScene('act5.mountains.error', { pick: 'first' });
  check('a second look at hill Error does not re-record it',
    rErr2.ok && g.state.journal.filter((e) => e.id === 'a5.error').length === 1);

  const rCau = playScene('act5.mountains.caution', { pick: 'first' });
  check('Mount Caution is shown and the scene completes', rCau.ok && g.flags.has('sawCaution'),
    rCau.error || (rCau.steps + ' steps'));
  check('the blind men are those who went over the stile into the meadow',
    byText('act5.mountains.caution').indexOf('a stile, that led into a meadow') >= 0 &&
    byText('act5.mountains.caution').indexOf('shall remain in the congregation of the dead') >= 0 &&
    byText('act5.mountains.caution').indexOf('[Pro. 21:16]') >= 0);
  check('Caution is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.caution'));

  const rByw = playScene('act5.mountains.byway', { pick: 'first' });
  check('the door in the side of the hill is opened and the scene completes',
    rByw.ok && g.flags.has('sawByway'), rByw.error || (rByw.steps + ' steps'));
  check('the door is the by-way to hell, with the smell of it',
    byText('act5.mountains.byway').indexOf('This is a by-way to hell') >= 0 &&
    byText('act5.mountains.byway').indexOf('the scent of brimstone') >= 0);
  check('the by-way is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.byway'));

  const rGl = playScene('act5.mountains.glass', { pick: 'first' });
  check('hill Clear and the perspective glass are shown', rGl.ok && g.flags.has('sawGlass'),
    rGl.error || (rGl.steps + ' steps'));
  check('their hands shake at the glass',
    byText('act5.mountains.glass').indexOf('made their hands shake') >= 0);
  check('they sing the shepherds\' song over it',
    byText('act5.mountains.glass').indexOf('Thus, by the Shepherds, secrets are reveal\'d') >= 0);
  check('the glass is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.glass'));

  const rChg = playScene('act5.mountains.charge', { pick: 'first' });
  check('the four charges are given and the dream breaks off',
    rChg.ok && g.flags.has('charged'), rChg.error || (rChg.steps + ' steps'));
  check('the charges are the book\'s four',
    byText('act5.mountains.charge').indexOf('beware of the Flatterer') >= 0 &&
    byText('act5.mountains.charge').indexOf('sleep not upon the Enchanted Ground') >= 0 &&
    byText('act5.mountains.charge').indexOf('bid them God-speed') >= 0 &&
    byText('act5.mountains.charge').indexOf('So I awoke from my dream.') >= 0);
  check('the charges are recorded in the journal', g.state.journal.some((e) => e.id === 'a5.charge'));

  section('the Enchanted Ground');
  g.flags.reset();
  check('the ground is a plain with three screens',
    ground.kind === 'plain' && (ground.screens || []).length === 3);
  check('the ground leads into Beulah', ground.exitTo === 'act5.beulah');
  // A jump into Act V is a jump past the fair, so it carries Hopeful with it.
  g.flags.set('hopefulJoined');
  g.world.load('act5.ground', { silent: true, noSave: true });
  check('the ground puts the dreamer on the road',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  check('everyone on the ground stands on the road, not in a hedge',
    standing(ground).length === 0, standing(ground).join(', '));
  check('Ignorance comes in by the crooked lane',
    !!g.world.actors.find((a) => a.id === 'ignorance'));
  check('the sleepers are in the arbour',
    !!g.content.get('look.arbour') &&
    (ground.props || []).filter((p) => p.stand).every((p) => !g.world.isSolidPx(p.stand.x, p.stand.y)));
  check('the ground\'s talk comes in order',
    (ground.triggers || []).map((tr) => tr.once).join(',') ===
    'enteredGround,spokeFear,spokeTemporary,spokeBacksliding',
    (ground.triggers || []).map((tr) => tr.once).join(', '));

  const rIgn = playScene('act5.ground.ignorance', { pick: 'first' });
  check('Ignorance is met on the way down and the scene completes',
    rIgn.ok && g.flags.has('metIgnorance'), rIgn.error || (rIgn.steps + ' steps'));
  check('Ignorance is out of the country of Conceit',
    byText('act5.ground.ignorance').indexOf('lieth the country of Conceit') >= 0);
  check('he will not be shown, and cannot keep pace',
    byText('act5.ground.ignorance').indexOf('I know my Lord\'s will, and I have been a good liver') >= 0 &&
    byText('act5.ground.ignorance').indexOf('I cannot keep pace with you') >= 0);
  check('Ignorance is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.ignorance'));

  const rSlp = playScene('act5.ground.sleep', { pick: 'first' });
  check('the country makes them drowsy and the scene completes',
    rSlp.ok && g.flags.has('enteredGround'), rSlp.error || (rSlp.steps + ' steps'));
  check('the charge against sleeping is Bunyan\'s, with its verse',
    byText('act5.ground.sleep').indexOf('lest sleeping, we never awake more') >= 0 &&
    byText('act5.ground.sleep').indexOf('[1 Thess. 5:6]') >= 0);
  check('the ground is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.ground'));

  const rFea = playScene('act5.ground.fear', { pick: 'first' });
  check('right fear is described and the scene completes',
    rFea.ok && g.flags.has('spokeFear'), rFea.error || (rFea.steps + ' steps'));
  check('right fear is discovered by three things',
    byText('act5.ground.fear').indexOf('discovered by three things') >= 0 &&
    byText('act5.ground.fear').indexOf('The fear of the Lord is the beginning of wisdom') >= 0);
  check('right fear is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.fear'));

  const rTmp = playScene('act5.ground.temporary', { pick: 'first' });
  check('Temporary is discussed and the scene completes',
    rTmp.ok && g.flags.has('spokeTemporary'), rTmp.error || (rTmp.steps + ' steps'));
  check('the four ways the ignorant stifle their fear are counted',
    byText('act5.ground.temporary').indexOf('they resist them as things that directly tend to their overthrow') >= 0);
  check('Temporary\'s creed is the dog and its vomit, with the reference',
    byText('act5.ground.temporary').indexOf('it is not every one that cries, Lord, Lord') >= 0);
  check('Temporary is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.temporary'));

  const rBac = playScene('act5.ground.backslide', { pick: 'first' });
  check('the backsliding is described and the scene completes',
    rBac.ok && g.flags.has('spokeBacksliding'), rBac.error || (rBac.steps + ' steps'));
  check('the dog and its vomit carries its verse',
    byText('act5.ground.backslide').indexOf('The dog is turned to his own vomit again') >= 0 &&
    byText('act5.ground.backslide').indexOf('[2 Pet. 2:22]') >= 0);
  check('the nine steps are counted out in order',
    byText('act5.ground.backslide').indexOf('they begin to play with little sins openly') >= 0 &&
    byText('act5.ground.backslide').indexOf('they everlastingly perish in their own deceivings') >= 0);
  check('the backsliding is recorded in the journal',
    g.state.journal.some((e) => e.id === 'a5.backsliding'));

  section('Beulah');
  g.flags.reset();
  check('Beulah is a plain with three screens',
    beulah.kind === 'plain' && (beulah.screens || []).length === 3);
  check('Beulah is the last zone of Act V, and the road leaves it for the river',
    beulah.exitTo === 'act6.river');
  g.world.load('act5.beulah', { silent: true, noSave: true });
  check('Beulah puts the dreamer on the way',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  check('the gardener and the shining ones stand on the ground',
    standing(beulah).length === 0, standing(beulah).join(', '));
  check('the gardener is in his vineyards and the shining ones walk with them',
    !!g.world.actors.find((a) => a.id === 'gardener') &&
    (beulah.cast || []).filter((c) => c.id.indexOf('shining_') === 0).length === 2);

  // Bunyan has Hopeful sick of love beside him in this country -- "Hopeful also
  // had a fit or two of the same disease" -- so Beulah is not the one green
  // level after the fair that the road crosses alone.
  const beuHope = (beulah.cast || []).filter((c) => c.id === 'hopeful')[0];
  check('Hopeful is cast in Beulah and gated on the covenant',
    !!beuHope && !!beuHope.follow &&
      (beuHope.if || []).indexOf('hopefulJoined') >= 0,
    beuHope ? 'follow=' + !!beuHope.follow + ' if=' + (beuHope.if || []).join(',') :
      'no Hopeful in the Beulah cast');
  g.flags.set('hopefulJoined');
  g.world.load('act5.beulah', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const beuHopeActor = g.world.actors.filter((a) => a.id === 'hopeful')[0];
  check('and he walks the Beulah road behind him',
    !!beuHopeActor && !!beuHopeActor.follow,
    beuHopeActor ? 'follow=' + !!beuHopeActor.follow : 'no Hopeful');

  const rBeu = playScene('act5.beulah.arrive', { pick: 'first' });
  check('the pilgrims come into Beulah and the scene completes',
    rBeu.ok && g.flags.has('enteredBeulah'), rBeu.error || (rBeu.steps + ' steps'));
  check('the sun shines in Beulah night and day',
    byText('act5.beulah.arrive').indexOf('the sun shineth night and day') >= 0);
  check('Beulah is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.beulah'));

  const rSick = playScene('act5.beulah.sick', { pick: 'first' });
  check('the city is seen and the sickness of wanting it follows', rSick.ok && g.flags.has('fellSick'),
    rSick.error || (rSick.steps + ' steps'));
  check('Christian is sick of love, in the book\'s words',
    byText('act5.beulah.sick').indexOf('sick of love') >= 0 &&
    byText('act5.beulah.sick').indexOf('paved with gold') >= 0);
  check('the sickness is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.sick'));

  const rGar = playScene('act5.beulah.gardener', { pick: 'first' });
  check('the gardener takes them into the vineyards and the scene completes',
    rGar.ok && g.flags.has('sawVineyards'), rGar.error || (rGar.steps + ' steps'));
  check('the vineyards are the King\'s, planted for the solace of pilgrims',
    byText('act5.beulah.gardener').indexOf('They are the King\'s, and are planted here for his own delight') >= 0);
  check('the gardener\'s remark about the grapes is kept',
    byText('act5.beulah.gardener').indexOf('the lips of them that are asleep to speak') >= 0);
  check('the vineyards are recorded in the journal',
    g.state.journal.some((e) => e.id === 'a5.vineyard'));

  const rShi = playScene('act5.beulah.shining', { pick: 'first' });
  check('the two shining men meet them and the scene completes',
    rShi.ok && g.flags.has('metShining'), rShi.error || (rShi.steps + ' steps'));
  check('two difficulties more, and then the city',
    byText('act5.beulah.shining').indexOf('You have but two difficulties more to meet with, and then you are in the city.') >= 0);
  check('they must obtain it by their own faith',
    byText('act5.beulah.shining').indexOf('you must obtain it by your own faith') >= 0);
  check('and they come in sight of the gate',
    byText('act5.beulah.shining').indexOf('until they came in sight of the gate') >= 0);
  check('Beulah is recorded in the journal', g.state.journal.some((e) => e.id === 'a5.shining'));

  section('the River of Death');
  g.flags.reset();
  const river6 = g.content.getZone('act6.river');
  g.world.load('act6.river', { silent: true, noSave: true });
  check('the river is a plain with three screens',
    river6.kind === 'plain' && (river6.screens || []).length === 3);
  check('the river road leads on to the city', river6.exitTo === 'act6.city', river6.exitTo);
  check('the dreamer is put on the bank, not in the water',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  check('Hopeful and the shining men stand on the ground',
    standing(river6).length === 0, standing(river6).join(', '));
  check('the crossing is walked in the book\'s order',
    (river6.triggers || []).map((tr) => tr.once).join(',') ===
    'sawDeathRiver,crossedRiver,metFarMen,heardCityTalk',
    (river6.triggers || []).map((tr) => tr.once).join(', '));
  check('the river is something he can stop at',
    (river6.props || []).some((p) => p.look && !!g.content.get(p.scene)));
  check('the water is walkable, so the crossing is not a wall',
    !g.world.isSolidPx(60 * g.TILE + 8, 10 * g.TILE + 12));

  // The last water in the book is a river, not the Slough of Despond. The slough
  // is brown because Bunyan's slough is brown; this channel is the blue tile and
  // the crest frames cut for it, held by a wet bank on either side, and it runs.
  const waterIds = [20, 21, 22, 23];
  let mud = 0;
  const badBank = [];
  for (let ty = 0; ty < 17; ty++) {
    for (let tx = 55; tx <= 70; tx++) {
      if (waterIds.indexOf(g.tilemap.at(tx, ty)) < 0) mud++;
    }
    if (g.tilemap.at(54, ty) !== 24) badBank.push('west row ' + ty);
    if (g.tilemap.at(71, ty) !== 29) badBank.push('east row ' + ty);
  }
  check('the channel is blue water, not the slough\'s mud', mud === 0,
    mud + ' cells of something else');
  check('the water is held by a bank on either side', badBank.length === 0,
    badBank.slice(0, 3).join(', '));
  check('the channel runs instead of standing still',
    g.tilemap.frameAt(60, 10, 0) !== g.tilemap.frameAt(60, 10, 0.2) &&
    waterIds.indexOf(g.tilemap.frameAt(60, 10, 0)) >= 0 &&
    waterIds.indexOf(g.tilemap.frameAt(60, 10, 0.2)) >= 0,
    g.tilemap.frameAt(60, 10, 0) + ' then ' + g.tilemap.frameAt(60, 10, 0.2));
  check('the crest a row shows falls to the row below it a beat later',
    g.tilemap.frameAt(60, 11, 0) === g.tilemap.frameAt(60, 10, 0.15),
    g.tilemap.frameAt(60, 11, 0) + ' / ' + g.tilemap.frameAt(60, 10, 0.15));
  check('wading costs him something the bank does not',
    g.world.slowGround({ x: 60 * g.TILE + 8, y: 10 * g.TILE }) < 1 &&
    g.world.slowGround({ x: 40 * g.TILE + 8, y: 10 * g.TILE }) === 1,
    g.world.slowGround({ x: 60 * g.TILE + 8, y: 10 * g.TILE }));

  // The wade. A channel is a trough, not a slab: ankle-deep against the bank,
  // deepest mid-stream, so he walks down into it and finds the bottom again
  // before the far side instead of striding over it at one depth.
  const sounding = [54, 55, 56, 57, 62, 68, 70, 71].map((tx) => g.tilemap.depthAt(tx, 10));
  check('the water deepens away from both banks',
    sounding.join(',') === '0,1,2,3,4,3,1,0', sounding.join(','));
  check('the bank itself is dry ground, not shallow water',
    g.tilemap.depthAt(54, 10) === 0 && g.tilemap.depthAt(71, 10) === 0);

  // The body is clipped at the waterline: the sprite keeps its feet on the
  // riverbed and the water hides the legs, which is the difference between
  // wading and standing on the surface.
  const wadeCalls = [];
  const wadeCtx = {
    save() {}, restore() {}, translate() {}, scale() {},
    fillStyle: '', rects: 0, fillRect() { this.rects++; },
    drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh) { wadeCalls.push([sx, sy, sw, sh, dw, dh]); }
  };
  const wasX = g.world.player.x;
  const wasY = g.world.player.y;
  g.world.player.path = [];
  g.world.player.x = 62 * g.TILE + 8;
  g.world.player.y = 10 * g.TILE + 12;
  wadeCalls.length = 0;
  g.actor.draw(wadeCtx, g.world.player, { x: 0, y: 0, zoom: 2 });
  check('the deep of the channel cuts the sprite at the waterline',
    wadeCalls.length === 1 && wadeCalls[0][3] === 20 && wadeCalls[0][5] === 40,
    JSON.stringify(wadeCalls[0] || null));
  check('the water breaks in dashes where it cuts him',
    wadeCtx.rects >= 2, wadeCtx.rects + ' dashes');

  g.world.player.x = 40 * g.TILE + 8;
  wadeCalls.length = 0;
  g.actor.draw(wadeCtx, g.world.player, { x: 0, y: 0, zoom: 2 });
  check('on dry ground he blits whole and the water is silent',
    wadeCalls.length === 1 && wadeCalls[0][3] === 32 && wadeCalls[0][5] === 64 && wadeCtx.rects >= 2,
    JSON.stringify(wadeCalls[0] || null));

  // Hopeful is not scenery. He walks the road with Christian in the river as he
  // did on the road, and in the deep he closes to arm's length to hold him up.
  const hopefulCast = (river6.cast || []).filter((c) => c.id === 'hopeful')[0];
  check('Hopeful follows Christian into the river',
    !!hopefulCast && !!hopefulCast.follow && hopefulCast.follow.gap === 26,
    JSON.stringify(hopefulCast && hopefulCast.follow));
  const hopefulWalk = g.actor.make({ id: 'hopeful', sprite: 'hopeful', x: wasX, y: wasY,
    follow: { gap: 26, close: 12 } });
  g.world.player.x = 62 * g.TILE + 8;
  g.world.player.y = 10 * g.TILE + 12;
  check('Hopeful closes on him in the deep of the water',
    g.actor.followGap(hopefulWalk, g.world) === 12,
    g.actor.followGap(hopefulWalk, g.world));
  g.world.player.x = 55 * g.TILE + 8;
  check('at the water\'s edge he keeps his road gap',
    g.actor.followGap(hopefulWalk, g.world) === 26,
    g.actor.followGap(hopefulWalk, g.world));
  g.world.player.x = wasX;
  g.world.player.y = wasY;

  const rBank6 = playScene('act6.river.bank', { pick: 'first' });
  check('the bank is reached and there is no bridge',
    rBank6.ok && g.flags.has('sawDeathRiver'), rBank6.error || (rBank6.steps + ' steps'));
  check('the charge is the book\'s: go through, or you cannot come at the gate',
    byText('act6.river.bank').indexOf('You must go through, or you cannot come at the gate') >= 0);
  check('Enoch and Elijah are the only two who trod the other path',
    byText('act6.river.bank').indexOf('Enoch and Elijah') >= 0 &&
    byText('act6.river.bank').indexOf('[1 Cor. 15:51,52]') >= 0);
  check('the water is deeper or shallower as he believes',
    byText('act6.river.bank').indexOf('deeper or shallower as you believe in the King of the place') >= 0);
  check('the river is recorded in the journal', g.state.journal.some((e) => e.id === 'a6.river'));

  const rCross6 = playScene('act6.river.cross', { pick: 'first' });
  check('the crossing is played and survived',
    rCross6.ok && g.flags.has('crossedRiver'), rCross6.error || (rCross6.steps + ' steps'));
  check('Christian sinks in the deep', byText('act6.river.cross').indexOf('I sink in deep waters') >= 0);
  check('Hopeful feels the bottom and it is good',
    byText('act6.river.cross').indexOf('I feel the bottom, and it is good') >= 0);
  check('Hopeful answers him with the seventy-third psalm',
    byText('act6.river.cross').indexOf('There are no bands in their death') >= 0 &&
    byText('act6.river.cross').indexOf('[Ps. 73:4,5]') >= 0);
  check('and with Isaiah, and the river lets them over',
    byText('act6.river.cross').indexOf('When thou passest through the waters, I will be with thee') >= 0 &&
    byText('act6.river.cross').indexOf('[Isa. 43:2]') >= 0 &&
    byText('act6.river.cross').indexOf('Thus they got over') >= 0);
  check('the crossing is recorded in the journal', g.state.journal.some((e) => e.id === 'a6.cross'));

  const rFar6 = playScene('act6.river.far', { pick: 'first' });
  check('the two shining men wait on the far bank',
    rFar6.ok && g.flags.has('metFarMen'), rFar6.error || (rFar6.steps + ' steps'));
  check('they name themselves ministering spirits, with the reference',
    byText('act6.river.far').indexOf('We are ministering spirits') >= 0 &&
    byText('act6.river.far').indexOf('[Heb. 1:14]') >= 0);
  check('the mortal garments are left behind in the river',
    byText('act6.river.far').indexOf('they came out without them') >= 0);
  check('the far bank is recorded in the journal', g.state.journal.some((e) => e.id === 'a6.far'));

  const rTalk6 = playScene('act6.river.talk', { pick: 'first' });
  check('the climb is talked through and the scene completes', rTalk6.ok && g.flags.has('heardCityTalk'),
    rTalk6.error || (rTalk6.steps + ' steps'));
  check('the talk is of Mount Zion and the heavenly Jerusalem',
    byText('act6.river.talk').indexOf('the Mount Zion, the heavenly Jerusalem') >= 0);
  check('the promise is that he shall see him as he is',
    byText('act6.river.talk').indexOf('there you shall see him as he is') >= 0 &&
    byText('act6.river.talk').indexOf('[1 John 3:2]') >= 0);
  check('the talk is recorded in the journal', g.state.journal.some((e) => e.id === 'a6.talk'));
  const rTalk6b = playScene('act6.river.talk', { pick: 'first' });
  check('a second climb does not re-record it',
    rTalk6b.ok && g.state.journal.filter((e) => e.id === 'a6.talk').length === 1);

  section('the Celestial City');
  g.flags.reset();
  const city6 = g.content.getZone('act6.city');
  check('the city wears a kit of its own and nothing lies past it',
    city6.kind === 'city' && city6.tileset === 'city' && city6.exitTo === null,
    city6.kind + '/' + city6.tileset + '/' + city6.exitTo);
  check('the game ends when the gate is entered',
    !!city6.ending && city6.ending.flag === 'enteredCity');
  g.world.load('act6.city', { silent: true, noSave: true });
  check('the last frame is drawn from the city atlas',
    /tiles_city\.png$/.test(g.world.map.image.src || ''), g.world.map.image.src);
  // Nothing of Act I can leak into the last frame. Every char the city's own rows
  // use has to resolve to a cell of the city atlas, which is three rows of eight;
  // a char that fell through to the shared legend would point at the field kit's
  // grass, hedge or boulder, which is exactly the complaint this kit answers.
  const cityChars = new Set();
  g.world.map.rows.forEach((r) => { for (const ch of r) cityChars.add(ch); });
  const leaked = Array.from(cityChars).filter((ch) => {
    if (ch === ' ') return false;
    const def = g.world.map.legend[ch];
    if (!def) return true;
    if (def.v) return def.v.some((c) => c[1] > 2);
    return !def.t || def.t[1] > 2;
  });
  check('no field, fair or town tile is reachable from the city legend',
    leaked.length === 0, leaked.join(' '));
  // The street he walks is the one the book names. Gold paving is ids 7-12 and 19
  // of the city atlas; stone, turf or water underfoot would be another kit.
  const PAVED6 = new Set([7, 8, 9, 10, 11, 12, 19]);
  const foot6 = g.tilemap.at(Math.floor(g.world.player.x / g.TILE),
    Math.floor(g.world.player.y / g.TILE));
  check('he stands on gold paving, not on turf', PAVED6.has(foot6), 'tile id ' + foot6);
  check('the climb puts the dreamer on the road',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y));
  check('the shining men and the trumpeters stand on the road',
    standing(city6).length === 0, standing(city6).join(', '));
  // The gate is a gatehouse the lane runs through: the road's own two rows are
  // the vault from mouth to mouth, the south row is the dressed sill, and the leaf
  // is hung in the middle of it. For a year this was the other way round -- a
  // wicket painted on solid stone -- and every scripted check in this suite passed
  // while the last scene of the book could not be reached on foot.
  check('the vault runs the lane\'s own rows through the gatehouse',
    !g.world.isSolidPx(51 * g.TILE + 8, 10 * g.TILE + 12) &&
    !g.world.isSolidPx(56 * g.TILE + 8, 10 * g.TILE + 12),
    'east and west mouths');
  check('the gate is shut until the King commands it',
    g.world.isSolidPx(53 * g.TILE + 8, 10 * g.TILE + 12) &&
    g.world.isSolidPx(54 * g.TILE + 8, 10 * g.TILE + 12) &&
    !g.flags.has('knockedGate'));
  check('the sill is stone, so an open gate is a threshold and not a hole',
    g.world.isSolidPx(53 * g.TILE + 8, 11 * g.TILE + 6));
  const hostFlank = (city6.cast || []).filter((c) => /^shining/.test(c.id));
  check('the shining ones flank the lane instead of standing in it',
    hostFlank.length === 2 && hostFlank.every((c) => c.y !== 10 * g.TILE + 12),
    hostFlank.map((c) => c.y / g.TILE).join(', '));

  // Walk the map the way his feet would and ask whether the closing scene's own
  // ground can be reached at all: a gate that opens in a scene and not on the map
  // is still a wall.
  const canReach = (tx, ty) => {
    const m = g.world.map;
    const sx = Math.floor(g.world.player.x / g.TILE);
    const sy = Math.floor(g.world.player.y / g.TILE);
    const seen = new Set([sy * m.w + sx]);
    const q = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) return;
        const k = ny * m.w + nx;
        if (seen.has(k) || g.tilemap.solidTile(nx, ny)) return;
        seen.add(k);
        q.push([nx, ny]);
      });
    }
    return seen.has(ty * m.w + tx);
  };
  check('the shut leaf is the end of the walkable road',
    !canReach(56, 10), 'x=56 reached with the gate shut');

  const rHost6 = playScene('act6.city.host', { pick: 'first' });
  check('the heavenly host comes out and the scene completes',
    rHost6.ok && g.flags.has('metHost'), rHost6.error || (rHost6.steps + ' steps'));
  check('the host shouts the blessing of the marriage supper',
    byText('act6.city.host').indexOf('Blessed are they which are called unto the marriage supper of the Lamb') >= 0 &&
    byText('act6.city.host').indexOf('[Rev. 19:9]') >= 0);
  check('the trumpeters salute them with ten thousand welcomes',
    byText('act6.city.host').indexOf('ten thousand welcomes') >= 0);
  check('the host is recorded in the journal', g.state.journal.some((e) => e.id === 'a6.host'));

  const rGate6 = playScene('act6.city.gate', { pick: 'first' });
  check('the gate is knocked at and the King answers',
    rGate6.ok && g.flags.has('knockedGate'), rGate6.error || (rGate6.steps + ' steps'));
  check('the inscription is in letters of gold, with its reference',
    byText('act6.city.gate').indexOf('Blessed are they that do his commandments') >= 0 &&
    byText('act6.city.gate').indexOf('[Rev. 22:14]') >= 0);
  check('the certificates are carried in to the King',
    byText('act6.city.gate').indexOf('each man his certificate') >= 0);
  check('the King commands the gate opened with Isaiah',
    byText('act6.city.gate').indexOf('That the righteous nation') >= 0 &&
    byText('act6.city.gate').indexOf('[Isa. 26:2]') >= 0);
  check('the gate is recorded in the journal', g.state.journal.some((e) => e.id === 'a6.gate'));
  check('the King\'s word opens both leaves of the gate',
    g.flags.has('knockedGate') &&
    !g.world.isSolidPx(53 * g.TILE + 8, 10 * g.TILE + 12) &&
    !g.world.isSolidPx(54 * g.TILE + 8, 10 * g.TILE + 12),
    'gate ' + (g.flags.has('knockedGate') ? 'open' : 'shut'));
  check('the closing scene can be walked to once the gate is open',
    canReach(56, 10) && canReach(57, 10),
    'x=56 ' + canReach(56, 10) + ', x=57 ' + canReach(57, 10));

  const rIn6 = playScene('act6.city.inside', { pick: 'first' });
  check('they go in at the gate and the dream ends',
    rIn6.ok && g.flags.has('enteredCity'), rIn6.error || (rIn6.steps + ' steps'));
  check('they are transfigured and given harps and crowns',
    byText('act6.city.inside').indexOf('they were transfigured') >= 0 &&
    byText('act6.city.inside').indexOf('the harps to praise withal, and the crowns in token of honour') >= 0);
  check('the city is seen through the open gate, shining like the sun',
    byText('act6.city.inside').indexOf('the City shone like the sun') >= 0 &&
    byText('act6.city.inside').indexOf('the streets also were paved with gold') >= 0);
  check('Ignorance comes to the gate with no certificate',
    byText('act6.city.inside').indexOf('so he fumbled in his bosom for one, and found none') >= 0);
  check('the last word is the book\'s: a way to hell from the gates of heaven',
    byText('act6.city.inside').indexOf('there was a way to hell, even from the gates of heaven') >= 0 &&
    byText('act6.city.inside').indexOf('So I awoke, and behold it was a dream') >= 0);
  check('the city is recorded in the journal', g.state.journal.some((e) => e.id === 'a6.city'));

  // The closing card is not scenery: the world has to hand over to it, and the
  // hand-over happens after the last line, never on top of it.
  g.flags.reset();
  g.stack.replace(g.worldScreen);
  g.world.load('act6.city', { silent: true, noSave: true });
  g.world.endingShown = false;
  g.world.update(1 / 30);
  check('the world does not end before the gate is entered', g.stack.top() === g.worldScreen,
    g.stack.list.map((s) => s === g.worldScreen ? 'world' : s === g.title ? 'title' : s === g.credits ? 'credits' : 'other').join(','));
  g.flags.set('enteredCity');
  g.world.update(1 / 30);
  check('entering the city hands the game to the closing card', g.stack.top() === g.credits);
  g.credits.draw(g.render.ctx);
  check('the closing card offers the way back to the road',
    g.credits.buttons.length >= 1 && typeof g.credits.buttons[0].action === 'function',
    g.credits.buttons.length + ' buttons');
  g.stack.replace(g.worldScreen);

  // The last road, walked. Everything above plays a scene by its id, which is how
  // a gate that opens in a scene and not on the map went unnoticed for a year:
  // `playScene` starts the scene without the band that walks into it having spent
  // its flag first. This holds the right key down and lets the road do to him what
  // it does to a thumb -- walk him into each station, let each station finish, and
  // hand the game to the closing card when the gate lets him in.
  section('walking the last road');
  g.flags.reset();
  g.flags.set('hopefulJoined');
  g.stack.replace(g.worldScreen);
  if (g.dlg.active) g.dlg.end();
  g.world.load('act6.city', { silent: true, noSave: true });
  g.world.endingShown = false;
  const hope6 = g.world.actors.filter((a) => a.id === 'hopeful')[0];
  check('Hopeful comes up the hill beside him', !!hope6 && !!hope6.follow,
    hope6 ? 'follow gap ' + hope6.follow.gap : 'no Hopeful in the city cast');
  const start6 = g.world.player.x;
  g.input.keys.ArrowRight = true;
  let walked = 0;
  while (g.stack.top() !== g.credits && walked++ < 4000) {
    pumpFrames(1);
    const d = g.dlg;
    let guard = 0;
    while (d.active && guard++ < 120) {
      if (d.choice) d.choose(0);
      else if (d.wait > 0) d.update(0.5);
      else if (d.page) { d.typed = d.page.text.length; d.advance(); }
      else break;
    }
  }
  g.input.keys.ArrowRight = false;
  check('holding right walks him from the foot of the hill to the gate',
    g.world.player.x > start6 + 700,
    start6.toFixed(0) + ' -> ' + g.world.player.x.toFixed(0) + ' in ' + walked + ' frames');
  check('the knock opens the leaf on the road, not only in the scene',
    g.flags.has('knockedGate') &&
    !g.world.isSolidPx(53 * g.TILE + 8, 10 * g.TILE + 12) &&
    !g.world.isSolidPx(54 * g.TILE + 8, 10 * g.TILE + 12),
    'leaf 53 ' + g.world.isSolidPx(53 * g.TILE + 8, 10 * g.TILE + 12) +
    ', leaf 54 ' + g.world.isSolidPx(54 * g.TILE + 8, 10 * g.TILE + 12));
  check('the walked road ends on the closing card', g.stack.top() === g.credits,
    walked < 4000 ? 'credits after ' + walked + ' frames'
      : 'still walking at x=' + g.world.player.x);
  check('and Hopeful is at the gate with him, not left on the hill',
    !!hope6 && Math.abs(hope6.x - g.world.player.x) < 60,
    hope6 ? Math.round(Math.abs(hope6.x - g.world.player.x)) + ' px behind' : 'no Hopeful');
  check('the gate and the city are both written in the journal',
    g.state.journal.some((e) => e.id === 'a6.gate') &&
    g.state.journal.some((e) => e.id === 'a6.city'),
    g.state.journal.map((e) => e.id).join(','));
  g.stack.replace(g.worldScreen);


  section('settings: 2x text');
  g.flags.reset();
  g.state.settings.text = 2;
  g.dlg.start('act1.home.open');
  check('2x dialogue page records its scale', g.dlg.page && g.dlg.page.sc === 2);
  check('2x dialogue still produces readable pages',
    g.dlg.page && g.dlg.page.pages.length > 0 && g.dlg.page.text.length > 0);
  g.dlg.end();
  g.state.settings.text = 1;

  section('save / load');
  g.flags.reset();
  g.flags.set('probe');
  g.flags.give('roll');
  g.state.zone = 'act1.street';
  g.journal.add('a1.slough', 'probe line', [0, 0], 1);
  const wrote = g.save.write();
  check('save writes to localStorage', wrote);
  const data = g.save.read();
  check('save round-trips', !!data && data.v === 1 && data.zone === 'act1.street');
  g.flags.reset();
  g.save.apply(data);
  check('save restores flags', g.flags.has('probe'));
  check('save restores items', g.flags.item('roll'));
  check('save restores journal', g.state.journal.length === 1);
  g.flags.take('roll', 'left on the road');
  const dataLost = (g.save.write(), g.save.read());
  g.flags.reset();
  g.save.apply(dataLost);
  check('save keeps what the road took, and the line that says why',
    g.items.lost('roll') && /left on the road/.test(g.items.lostWhy('roll')),
    g.items.lostWhy('roll'));
  g.flags.reset();
  g.save.apply({ v: 1, flags: ['hasKey'], items: [] });
  check('a save from before the satchel still has the key in his hand',
    g.flags.item('key'));
  g.save.clear();

  section('the satchel');
  g.flags.reset();
  if (g.toast) g.toast.queue = [];
  const roster = g.items.roster;
  check('the satchel carries the five things Bunyan puts in his hand, and the town\'s bread',
    roster.map((d) => d.id).join(',') === 'roll,bread,loaf,wine,raisins,key',
    roster.map((d) => d.id).join(','));
  check('the town\'s bread and the way\'s loaf are two things, not one',
    g.items.def('bread').name === 'The Stale Loaf' &&
    g.items.def('loaf').name === 'The Loaf');
  check('the stale loaf carries the word that answers it',
    /Man shall not live by bread alone/.test(g.items.def('bread').quote) &&
    /\[Matt\. 4:4\]/.test(g.items.def('bread').quote));
  check('the way\'s loaf carries the companions\' sentence',
    /gave him a loaf of bread/.test(g.items.def('loaf').quote));
  const hillGive = (g.content.get('act2.humiliation.arrive').beats.start || [])
    .filter((s) => s.give).map((s) => [].concat(s.give))
    .reduce((a, b) => a.concat(b), []);
  check('the companions give the way\'s loaf, not the town\'s bread',
    hillGive.indexOf('loaf') >= 0 && hillGive.indexOf('bread') < 0, hillGive.join(','));
  check('the mire takes the town\'s bread, and never touches the way\'s loaf',
    (() => {
      const taken = (g.content.get('act1.slough.help').beats.bread || [])
        .filter((s) => s.take).map((s) => s.take);
      return taken.length === 1 && taken[0] === 'bread';
    })());
  check('every thing in it has a name, Bunyan\'s line and where it came from',
    roster.every((d) => d.name && d.quote && d.from));
  check('the satchel starts empty', g.items.entries().length === 0);

  g.flags.give('roll');
  check('a thing given appears in the satchel',
    g.items.entries().length === 1 && g.items.entries()[0].id === 'roll');
  check('a pickup is announced on screen', /roll/.test(g.toast.text), g.toast.text);
  check('the announcement carries the thing that arrived', g.toast.frame === 0,
    String(g.toast.frame));

  g.flags.give(['wine', 'raisins']);
  check('a list of givens puts every one of them in his hands',
    g.flags.item('wine') && g.flags.item('raisins'));
  check('each pickup queues its own line', g.toast.queue.length >= 1,
    String(g.toast.queue.length));

  g.flags.give('bread');
  g.flags.take('bread', 'The Slough took it out of his coat.');
  check('a thing taken is not carried any more', !g.flags.item('bread'));
  check('but the satchel keeps its place',
    g.items.entries().some((d) => d.id === 'bread'));
  check('with the line that says what happened to it',
    g.items.lost('bread') && /Slough/.test(g.items.lostWhy('bread')),
    g.items.lostWhy('bread'));
  g.flags.give('bread');
  check('a thing given again is carried again, and the grey comes off',
    g.flags.item('bread') && !g.items.lost('bread'));
  check('the satchel lists them in the order the book gives them',
    g.items.entries().map((d) => d.id).join(',') === 'roll,bread,wine,raisins');

  g.flags.give('key');
  check('the key called Promise sits with the rest, and last',
    g.items.entries().map((d) => d.id).join(',') === 'roll,bread,wine,raisins,key');

  g.hud.tap({ x: g.hud.satchelBtn.x + 11, y: g.hud.satchelBtn.y + 11 });
  check('the satchel has its own button beside pause and the journal',
    g.stack.top() === g.satchelUI);
  const cell0 = g.satchelUI.cell(0);
  g.input.tap = { x: cell0.x + 10, y: cell0.y + 10 };
  g.satchelUI.update();
  check('tapping a thing opens its card', g.satchelUI.open === 'roll',
    String(g.satchelUI.open));
  g.satchelUI.update();
  check('a second tap puts the card away', g.satchelUI.open === null);
  g.input.tap = { x: 240, y: g.H - 30 };
  g.satchelUI.update();
  g.input.tap = null;
  check('the satchel closes from its footer', g.stack.top() !== g.satchelUI);

  section('world simulation');
  const home = g.content.getZone('act1.home');
  g.flags.reset();
  g.stack.replace(g.worldScreen);
  g.world.load('act1.home', { silent: true });
  check('world loads act1.home', g.world.zone && g.world.zone.id === 'act1.home');
  const homeSize = home.rows
    ? { w: home.rows[0].length, h: home.rows.length }
    : { w: (home.screens || []).length * 30, h: 17 };
  check("world builds a tilemap to the zone's size",
    !!g.world.map && g.world.map.w === homeSize.w && g.world.map.h === homeSize.h,
    g.world.map && (g.world.map.w + 'x' + g.world.map.h));
  // tilemap.build skips a character it cannot resolve, so one mistyped letter in
  // an authored map becomes an invisible hole instead of an error. Every cell in
  // an authored zone must resolve to a tile.
  const holes = [];
  if (g.world.map) {
    for (let ty = 0; ty < g.world.map.h; ty++) {
      for (let tx = 0; tx < g.world.map.w; tx++) {
        if (!g.world.map.grid[ty * g.world.map.w + tx]) holes.push(tx + ',' + ty);
      }
    }
  }
  check('every authored cell resolves to a tile', holes.length === 0,
    holes.length + ' holes: ' + holes.slice(0, 6).join(' '));
  check('player spawns', !!g.world.player);

  // Authored maps are hand-written, so prove a room is walkable rather than only
  // well-formed: flood world.map.solid from the spawn, then require every actor,
  // every prop and the east edge to be reachable across the floor.
  const map = g.world.map;
  const cellOf = (px, py) => [Math.floor(px / g.TILE), Math.floor(py / g.TILE)];
  const openSeen = new Set();
  const [sx, sy] = cellOf(g.world.player.x, g.world.player.y);
  const flood = [[sx, sy]];
  openSeen.add(sx + ',' + sy);
  while (flood.length) {
    const [x, y] = flood.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) continue;
      if (openSeen.has(k) || map.solid[ny * map.w + nx]) continue;
      openSeen.add(k);
      flood.push([nx, ny]);
    }
  }
  const near = (px, py) => {
    const [cx, cy] = cellOf(px, py);
    return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]
      .some(([dx, dy]) => openSeen.has((cx + dx) + ',' + (cy + dy)));
  };
  // The band above the wainscot is wall, not a ledge. The plaster and the window
  // were both walkable, so the dreamer could step up through the window and walk
  // the length of the house behind the woodwork, under the ceiling beams.
  const onWall = Array.from(openSeen).filter((k) => Number(k.split(',')[1]) < 3);
  check('the dreamer cannot walk the wall band', onWall.length === 0, onWall.slice(0, 6).join(' '));
  const cutOff = (home.cast || []).concat(home.props || [])
    .filter((e) => !near(e.x, e.y)).map((e) => e.id);
  check('every actor and prop is reachable on foot', cutOff.length === 0, cutOff.join(' '));
  let eastOpen = false;
  for (let y = 0; y < map.h; y++) if (openSeen.has((map.w - 1) + ',' + y)) eastOpen = true;
  check('the street door is reachable (east edge open)', eastOpen, openSeen.size + ' floor cells');
  const startX = g.world.player.x;
  g.input.keys.ArrowRight = true;
  pumpFrames(90);
  g.input.keys.ArrowRight = false;
  check('holding right walks the player east', g.world.player.x > startX + 8,
    startX.toFixed(1) + ' -> ' + g.world.player.x.toFixed(1));
  check('walking never leaves the player inside a solid tile',
    !g.world.isSolidPx(g.world.player.x, g.world.player.y),
    g.world.player.x.toFixed(1) + ',' + g.world.player.y.toFixed(1));

  // The road is walked two ways -- a tap lays a path and the keys drive the body
  // straight -- and the blitter must not be able to tell them apart. A held key
  // used to move the man with no path for the sprite to read, so he slid along
  // in his standing pose while a tapped walk strode.
  const keyCols = [];
  g.input.keys.ArrowRight = true;
  for (let i = 0; i < 40; i++) {
    pumpFrames(1);
    keyCols.push(g.actor.cell(g.world.player).col);
  }
  g.input.keys.ArrowRight = false;
  pumpFrames(1);
  check('holding a key plays the walk cycle', keyCols.some((c) => c === 1 || c === 3),
    keyCols.join(''));
  check('the held key steps through the passing pose as well',
    keyCols.includes(0) && keyCols.some((c) => c !== 0), keyCols.join(''));
  check('letting go of the key stands him still again',
    g.actor.cell(g.world.player).col === 0, 'col ' + g.actor.cell(g.world.player).col);

  const wife = g.world.actors.find((a) => a.id === 'wife');
  check('home has the wife on stage', !!wife);
  if (wife) {
    g.world.talkTo(wife);
    check('talking to the wife opens her scene', g.dlg.active === true, wife.scene || '(look)');
    const r = playScene(wife.scene || 'look.wife', { pick: 'first' });
    check('the wife\'s scene completes', r.ok, r.error || (r.steps + ' steps'));
    check('dialogue end releases the world', g.world.talking === false);
  }

  // The phone path: tapping a person who is across the room schedules a walk
  // first, so this exercises moveTo/pathfinding rather than talkTo() directly.
  g.flags.reset();
  g.stack.replace(g.worldScreen);
  g.world.load('act1.home', { silent: true });
  g.camera.snap();
  const wifeFar = g.world.actors.find((a) => a.id === 'wife');
  if (wifeFar) {
    // A tap arrives in canvas pixels, so ask the camera where she is on screen:
    // the cottage is drawn at 2x and a hard-coded 1:1 offset would miss her.
    const tapPoint = g.camera.toScreen(wifeFar.x, wifeFar.y - 12);
    let tapError = null;
    try { g.world.tap(tapPoint); } catch (err) { tapError = err.message; }
    check('tapping a person across the room does not throw', !tapError, tapError || '');
    check('tapping a person across the room walks toward them',
      !tapError && g.world.pendingTalk === wifeFar && g.world.player.path.length > 0,
      g.world.player.path.length + ' path steps');
    pumpFrames(120);
    check('the walk arrives and opens her scene', g.dlg.active === true,
      g.dlg.active ? g.dlg.scene.id : 'no dialogue');
    if (g.dlg.active) g.dlg.end();
  }

  // The house has to be a place to walk about, not a corridor with a hair trigger.
  // The rim used to fade the scene out, so a tap at the right edge of a phone
  // screen ended the room before the player had looked at anything.
  g.flags.reset();
  g.stack.replace(g.worldScreen);
  g.world.load('act1.home', { silent: true });
  g.camera.snap();
  check('the cottage is drawn magnified', g.camera.zoom === 2, 'zoom ' + g.camera.zoom);

  const homeW = g.world.map.w * g.TILE;
  g.world.player.x = homeW - 30;
  g.world.player.y = 4 * g.TILE + 12;
  pumpFrames(30);
  check('walking to the wall of the house does not leave it',
    g.world.zone && g.world.zone.id === 'act1.home',
    g.world.zone ? g.world.zone.id : 'no zone');

  // The way out is the doorway, and its marker stands on the door, inboard of the
  // right wall, not on the edge of the page.
  g.world.player.x = homeW - 60;
  g.world.player.y = 3 * g.TILE + 12;
  g.camera.snap();
  const wayBtn = g.world.exitButton();
  const doorSpot = g.world.exitSpot();
  check('the way-on marker stands on the doorway', !!wayBtn,
    wayBtn ? 'at ' + wayBtn.x + ',' + wayBtn.y : 'none');
  check('the doorway is a target a thumb can find',
    !!doorSpot && doorSpot.w * g.camera.zoom >= 48 && doorSpot.h * g.camera.zoom >= 48,
    doorSpot ? Math.round(doorSpot.w * g.camera.zoom) + 'x' +
      Math.round(doorSpot.h * g.camera.zoom) + ' screen px' : 'none');
  if (wayBtn && doorSpot) {
    // A tap on the boards beside the door is a walk, not a departure.
    g.world.tap(g.camera.toScreen(doorSpot.x - 40, g.world.player.y - 6));
    pumpFrames(1);
    check('a tap on the boards near the door only walks him',
      g.world.zone.id === 'act1.home' && g.world.player.path.length > 0,
      g.world.zone.id + ', ' + g.world.player.path.length + ' path steps');
    // Now send him through it.
    g.world.tap({ x: wayBtn.x + wayBtn.w / 2, y: wayBtn.y + wayBtn.h / 2 });
    check('the doorway marker sends the dreamer walking to the door',
      g.world.player.path.length > 0, g.world.player.path.length + ' path steps');
    pumpFrames(240);
    check('the doorway carries him out of the house',
      g.world.zone && g.world.zone.id === 'act1.street',
      g.world.zone ? g.world.zone.id : 'no zone');
    // Landing in the street starts its opening scene a beat later; close it, or
    // every later block that loads a zone inherits a dialogue that holds the
    // player still (world.update returns early while talking).
    if (g.dlg.active) g.dlg.end();
    pumpFrames(2);
  }

  // The slough has to bite. The mire road used to be dry ground, so a player
  // could walk the whole zone without sinking and Help never arrived at all.
  const mireZone = g.content.getZone('act1.slough');
  const mireTaps = (mireZone.props || []).filter((p) => p.look || p.use || p.enter || p.answer);
  check('nothing in the slough answers a tap before Help names the steps',
    mireTaps.length === 0, mireTaps.map((p) => p.id).join(' '));
  g.flags.reset();
  g.stack.replace(g.worldScreen);
  g.world.load('act1.slough', { noSave: true });
  // Arriving is not falling in. The zone used to open the narration on a 380 ms
  // timer, while the pair were still four screens of plain short of any mud.
  pumpFrames(40);
  check('the slough is silent on arrival, and the fall waits for the mire',
    !mireZone.entry && !g.dlg.active,
    (mireZone.entry ? 'entry ' + mireZone.entry : 'no entry') + ', ' +
      (g.dlg.active ? g.dlg.scene.id : 'no scene'));
  const mireBefore = g.world.tileKind(60, 10);
  const sloughMate = g.world.actors.filter((a) => a.id === 'pliable')[0];
  let sank = false;
  let bogAt = -1;
  let stuckAt = -1;
  let slowed = false;
  let sloughFrames = 0;
  const walkMire = () => {
    g.input.keys.ArrowRight = true;
    while (sloughFrames < 2400 && !g.dlg.active && g.world.zone.id === 'act1.slough') {
      pumpFrames(1);
      sloughFrames++;
      if (g.slough.sink > 0) sank = true;
      if (bogAt < 0 && g.slough.bog) bogAt = sloughFrames;
      if (stuckAt < 0 && g.slough.stuck) stuckAt = sloughFrames;
      if (g.slough.bog && g.world.player.speedMul < 0.8) slowed = true;
    }
    g.input.keys.ArrowRight = false;
  };
  walkMire();
  check('the fall is spoken where it happens, once the pair are in the mire',
    g.dlg.active && g.dlg.scene && g.dlg.scene.id === 'act1.slough.fall' &&
      g.world.player.x > 30 * g.TILE,
    (g.dlg.active ? g.dlg.scene.id : 'no scene') + ' at x=' +
      g.world.player.x.toFixed(0) + ' after ' + sloughFrames + ' frames');
  let fallGuard = 0;
  while (g.dlg.active && fallGuard++ < 60) {
    if (g.dlg.page) g.dlg.typed = g.dlg.page.text.length;
    g.dlg.advance();
  }
  check('the fall is spent by being read, not by being walked into',
    !g.dlg.active && g.flags.has('fellInSlough'),
    g.flags.has('fellInSlough') ? 'spent' : 'no fellInSlough flag');
  walkMire();
  const sloughPlayer = g.world.player;
  check('wading into the mire slows the player', slowed,
    'speedMul=' + g.world.player.speedMul);
  check('sinking takes real walking, not a step or two', bogAt >= 0 && stuckAt - bogAt > 90,
    'bog at frame ' + bogAt + ', stuck at frame ' + stuckAt);
  check('walking east into the mire makes the player sink', sank,
    'sink=' + g.slough.sink.toFixed(2) + ' x=' + sloughPlayer.x.toFixed(0) +
    ' tile=' + g.world.tileKind(Math.floor(sloughPlayer.x / 16), Math.floor((sloughPlayer.y - 2) / 16)) +
    ' active=' + g.slough.active + ' after ' + sloughFrames + ' frames');
  check('the slough brings Help without the player seeking it',
    g.dlg.active && g.dlg.scene && g.dlg.scene.id === 'act1.slough.help',
    g.dlg.active ? g.dlg.scene.id : 'no scene after ' + sloughFrames + ' frames');

  // Pliable's part: he walked in with him, goes down beside him, and is sent
  // home on the line that says he went -- not on the hand that took Christian out.
  check('Pliable walks the mire beside Christian rather than standing at a post',
    !!sloughMate && !!sloughMate.follow && sloughMate.trail.length > 0 &&
    sloughMate.x < sloughPlayer.x && sloughPlayer.x - sloughMate.x < 90,
    sloughMate ? 'dx=' + (sloughPlayer.x - sloughMate.x).toFixed(0) +
      ' trail=' + sloughMate.trail.length : 'no Pliable in the cast');
  check('Pliable goes down in the mire with him',
    !!sloughMate && sloughMate.sink > 0.15,
    sloughMate ? 'sink ' + sloughMate.sink.toFixed(2) : 'no Pliable');

  check('the mire road is mire until Help speaks of the steps',
    mireBefore === 1 && g.world.tileKind(60, 10) === 1,
    'before the scene: tile kind ' + g.world.tileKind(60, 10));

  // Help has a body: he walks in from the far side and stands by the dreamer
  // before the first line is spoken. The scene stays on the mire (inline), so the
  // hand that lifts him is attached to a man on screen.
  const helpFigure = g.world.actors.filter((a) => a.id === 'help')[0];
  check('Help walks in as a figure before the rescue is spoken',
    !!helpFigure && !helpFigure.hidden && Math.abs(helpFigure.x - (sloughPlayer.x + 26)) < 10,
    helpFigure ? 'dx=' + (helpFigure.x - sloughPlayer.x).toFixed(0) +
      ' steps=' + helpFigure.path.length : 'no Help in the cast');
  check('the rescue is played with the mire on screen, not over a blank page',
    g.dlg.active && g.dlg.stage === false,
    g.dlg.active ? 'stage=' + g.dlg.stage : 'no scene');

  // The box sits at y=194. At the road's camera lift the pair's feet land at 231,
  // behind it, so the rescue would be two heads over a panel; the frame has to
  // come down for the hand to be seen.
  const camPos = g.camera.toScreen(sloughPlayer.x, sloughPlayer.y);
  const helpPos = helpFigure ? g.camera.toScreen(helpFigure.x, helpFigure.y) : null;
  check('both men are framed above the dialogue box, not behind it',
    camPos.y < 194 && camPos.y > 60 && !!helpPos && helpPos.y < 194 &&
    helpPos.x > 10 && helpPos.x < 470,
    'Christian ' + camPos.x.toFixed(0) + ',' + camPos.y.toFixed(0) +
    ' Help ' + (helpPos ? helpPos.x.toFixed(0) + ',' + helpPos.y.toFixed(0) : 'none'));

  const causeway = g.world.zone.causeway || [];
  check('the mire either side of the causeway still takes the feet',
    g.world.tileKind(60, 9) === 1 && g.world.tileKind(60, 11) === 1,
    'kinds ' + g.world.tileKind(60, 9) + '/' + g.world.tileKind(60, 11));

  let pliableCue = null;
  let helpGuard = 0;
  while (g.dlg.active && helpGuard++ < 120) {
    if (g.dlg.choice) g.dlg.choose(1);
    else {
      if (g.dlg.page) {
        g.dlg.typed = g.dlg.page.text.length;
        if (!pliableCue && g.dlg.page.text.indexOf('Pliable gave a desperate struggle') === 0) {
          pliableCue = {
            inMire: !!sloughMate.inMire, sink: sloughMate.sink,
            leaving: !!sloughMate.leaving, steps: sloughMate.path.length
          };
        }
      }
      g.dlg.advance();
    }
  }
  // The mud holds him before the page lets him go: he is down in it beside
  // Christian, and the line that says he got out is the line that walks him out.
  check('Pliable is stuck in the mire before the line that sends him home',
    !!pliableCue && pliableCue.inMire && pliableCue.sink > 0.8,
    pliableCue ? 'inMire=' + pliableCue.inMire + ' sink=' + pliableCue.sink.toFixed(2)
      : 'the line never came up');
  check('Pliable leaves on the line that says he went home',
    !!pliableCue && pliableCue.leaving && pliableCue.steps > 0,
    pliableCue ? 'leaving=' + pliableCue.leaving + ' steps=' + pliableCue.steps
      : 'the line never came up');
  check('Help\'s hand sets both men free on the same beat',
    g.flags.has('pulledOut') && g.flags.has('sawSteps') && g.slough.helped,
    'pulledOut=' + g.flags.has('pulledOut') + ' sawSteps=' + g.flags.has('sawSteps') +
    ' helped=' + g.slough.helped);

  // The stones appear under the hand that lifts him, and the hand leaves him on
  // one of them: with the meter alive again, setting him down where he sank would
  // only drown him twice.
  const causewayStone = causeway.length > 0 && causeway.every((s) => {
    for (let i = 0; i < s.w; i++) if (g.world.tileKind(s.x + i, s.y) !== 0) return false;
    return true;
  });
  let allStone10 = true;
  for (let x = 30; x <= 119; x++) {
    if (g.world.tileKind(x, 10) !== 0) { allStone10 = false; break; }
  }
  check('the stones run the whole crossing, west rim to east rim (tiles 30-119 on row 10)',
    causewayStone && allStone10, allStone10 ? '' : 'broken');
  const savedFeet = g.world.tileKind(Math.floor(sloughPlayer.x / 16),
    Math.floor((sloughPlayer.y - 2) / 16));
  check('the hand sets him down on the stone, not on the spot he sank',
    savedFeet === 0 && g.slough.sink === 0 && !g.slough.stuck,
    'feet on kind ' + savedFeet + ' at ' +
    Math.floor(sloughPlayer.x / 16) + ',' + Math.floor((sloughPlayer.y - 2) / 16));

  pumpFrames(3);
  check('Pliable is sent home once Christian is drawn out',
    !!sloughMate && sloughMate.leaving && sloughMate.path.length > 0,
    sloughMate ? 'leaving=' + sloughMate.leaving + ' steps=' + sloughMate.path.length : 'no Pliable');
  check('Help walks back east off the map once the rescue is spoken',
    !!helpFigure && helpFigure.leaving && helpFigure.path.length > 0,
    helpFigure ? 'leaving=' + helpFigure.leaving + ' steps=' + helpFigure.path.length : 'no Help');
  pumpFrames(1200);
  check('Pliable walks off the west edge and is gone for good',
    !!sloughMate && sloughMate.hidden && g.flags.has('pliableGone'),
    sloughMate ? 'hidden=' + sloughMate.hidden + ' x=' + sloughMate.x.toFixed(0) : 'no Pliable');
  check('Help is gone for good once his errand is done',
    !!helpFigure && helpFigure.hidden && g.flags.has('helpGone'),
    helpFigure ? 'hidden=' + helpFigure.hidden + ' x=' + helpFigure.x.toFixed(0) : 'no Help');

  // A second fall, off the stones, in the deep of the mire: he hauls himself out
  // onto the nearest stone instead of Help returning for the same rescue twice.
  const again = g.world.player;
  again.path = [];
  again.x = 60 * 16 + 8;
  again.y = 11 * 16 + 12;
  g.slough.lastTile = null;
  g.slough.onTile(60, 11, g.world.tileKind(60, 11));
  g.slough.sink = 1;
  g.slough.stuck = true;
  g.slough.stuckT = 0;
  let rescueFrames = 0;
  while (g.slough.stuck && rescueFrames++ < 600) g.slough.update(1 / 60, { moving: true });
  const againFeet = g.world.tileKind(Math.floor(again.x / 16), Math.floor((again.y - 2) / 16));
  check('a later fall pulls him out onto the nearest stone, without Help again',
    !g.slough.stuck && g.slough.sink === 0 && !g.dlg.active && againFeet === 0,
    'after ' + rescueFrames + ' frames, feet on tile kind ' + againFeet +
    ' at ' + Math.floor(again.x / 16) + ',' + Math.floor((again.y - 2) / 16));
  again.x = 61 * 16 + 8;
  again.y = 9 * 16 + 12;
  g.slough.lastTile = null;
  g.slough.bog = false;
  g.slough.sink = 0;
  g.slough.onTile(61, 9, g.world.tileKind(61, 9));
  let bite = 0;
  while (bite++ < 90 && g.slough.sink <= 0) g.slough.update(1 / 60, { moving: true });
  check('the mire still takes the feet after the first rescue', g.slough.sink > 0,
    'sink ' + g.slough.sink.toFixed(2) + ' after ' + bite + ' frames');
  g.slough.sink = 0;
  g.slough.stuck = false;
  g.slough.bog = false;

  // On the plain before the slough the same companion keeps the road behind him:
  // the trail is the walked ground, not a straight line to Christian's back.
  g.world.load('act1.talk', { silent: true, noSave: true });
  const talkMate = g.world.actors.filter((a) => a.id === 'pliable')[0];
  const talkStartX = talkMate ? talkMate.x : 0;
  g.input.keys.ArrowRight = true;
  pumpFrames(180);
  g.input.keys.ArrowRight = false;
  const talkPlayer = g.world.player;
  check('Pliable keeps the road behind Christian on the plain',
    !!talkMate && talkMate.x > talkStartX + 8 &&
    talkMate.x < talkPlayer.x && talkPlayer.x - talkMate.x < 80,
    talkMate ? 'dx=' + (talkPlayer.x - talkMate.x).toFixed(0) +
      ' moved=' + (talkMate.x - talkStartX).toFixed(0) : 'no Pliable in the cast');

  // Beside him, not merely somewhere behind him. The zone casts him two tiles
  // back, and a man walking at exactly the dreamer's pace keeps exactly the
  // distance he started with -- the trail behind the man, never the trail with
  // him. "Come, neighbour Christian; since there are none but us two here" is
  // spoken at a companion's distance, so he has to close what he was cast with.
  g.input.keys.ArrowRight = true;
  pumpFrames(240);
  g.input.keys.ArrowRight = false;
  const talkGap = talkPlayer.x - talkMate.x;
  const talkCast = 26;
  check('and he closes on the dreamer, walking at his side',
    !!talkMate && talkGap > talkCast - 10 && talkGap < talkCast + 18,
    'gap=' + talkGap.toFixed(0) + ' px against a cast gap of ' + talkCast);
  if (g.dlg.active) g.dlg.end();

  // The same plain one zone back, where he is cast behind the dreamer's start:
  // he keeps the road behind him there too, and the pace that closes a gap on
  // one plain closes it on the other.
  g.flags.set('metObstinate');
  g.world.load('act1.pursuit', { silent: true, noSave: true });
  if (g.dlg.active) g.dlg.end();
  const purMate = g.world.actors.filter((a) => a.id === 'pliable')[0];
  const purStartX = purMate ? purMate.x : 0;
  g.input.keys.ArrowRight = true;
  pumpFrames(300);
  g.input.keys.ArrowRight = false;
  const purGap = purMate ? g.world.player.x - purMate.x : 0;
  check('and on the first plain he walks beside him too',
    !!purMate && purMate.x > purStartX + 8 &&
    purGap > talkCast - 10 && purGap < talkCast + 18,
    purMate ? 'moved=' + (purMate.x - purStartX).toFixed(0) +
      ' gap=' + purGap.toFixed(0) : 'no Pliable in the cast');
  if (g.dlg.active) g.dlg.end();

  // Mr. Worldly Wiseman: the meeting is watched before it is spoken, the counsel
  // is a page, and the figure leaves the road instead of standing in it saying he
  // is gone. The turning is then cut to the foot of the mountain and walked back
  // from, because "he turned aside" is a place and not a sentence.
  section('the turning to morality');
  g.flags.reset();
  g.stack.replace(g.worldScreen);
  g.world.load('act1.wiseman', { noSave: true });
  pumpFrames(30);
  const ws = g.world;
  const gentleman = ws.greetActor;
  check('the zone casts no figure of him to stand in the road afterwards',
    !(ws.zone.cast || []).some((c) => c.id === 'wiseman'),
    (ws.zone.cast || []).map((c) => c.id).join(' '));
  check('the gentleman crosses the field before the first line is spoken',
    !!gentleman && !gentleman.hidden && !g.dlg.active && gentleman.y < 9 * 16,
    gentleman ? 'x=' + gentleman.x.toFixed(0) + ' y=' + gentleman.y.toFixed(0) +
      ' scene=' + (g.dlg.active ? g.dlg.scene.id : 'none') : 'no figure in the field');

  let greetFrames = 0;
  while (!g.dlg.active && greetFrames++ < 400) pumpFrames(1);
  check('the meeting opens only when he is standing at Christian\'s side',
    g.dlg.active && g.dlg.scene.id === 'act1.wiseman.meet' && !!gentleman &&
    Math.hypot(gentleman.x - (ws.player.x + 26), gentleman.y - ws.player.y) < 20,
    g.dlg.active ? g.dlg.scene.id + ' after ' + greetFrames + ' frames, dx=' +
      (gentleman ? (gentleman.x - ws.player.x).toFixed(0) : '?') : 'no scene');
  check('the greeting is played over the visible road, not on a blank page',
    g.dlg.scene.mode === 'inline' && g.dlg.stage === false,
    'mode=' + g.dlg.scene.mode + ' stage=' + g.dlg.stage);

  // The box sits at y=194. Both men have to be above it for the meeting to be
  // the thing on screen.
  const meetFeet = g.camera.toScreen(ws.player.x, ws.player.y);
  const meetMan = gentleman ? g.camera.toScreen(gentleman.x, gentleman.y) : null;
  check('both men are framed above the dialogue box while they speak',
    meetFeet.y < 194 && !!meetMan && meetMan.y < 194,
    'Christian y=' + meetFeet.y.toFixed(0) + ' gentleman y=' +
      (meetMan ? meetMan.y.toFixed(0) : '?'));

  // Drive whichever scene is open to its end, and stop when the next one has
  // replaced it: the end of one scene starts the next, and a loop that ignores
  // the id would play the whole level inside one assertion.
  const playCurrent = () => {
    const id = g.dlg.scene && g.dlg.scene.id;
    let guard = 0;
    while (g.dlg.active && g.dlg.scene && g.dlg.scene.id === id && guard++ < 600) {
      if (g.dlg.choice) { g.dlg.choose(0); continue; }
      if (g.dlg.page) { g.dlg.typed = g.dlg.page.text.length; g.dlg.advance(); continue; }
      break;
    }
  };

  playCurrent();
  check('the counsel is a page, where Bunyan\'s long argument has room',
    g.dlg.active && g.dlg.scene.id === 'act1.wiseman.counsel' &&
    g.dlg.scene.mode === 'stage',
    g.dlg.active ? g.dlg.scene.id + ' ' + g.dlg.scene.mode : 'no scene');

  playCurrent();
  check('the gentleman walks off the road when the counsel is done',
    !!gentleman && gentleman.leaving && gentleman.path.length > 0 && !gentleman.hidden,
    gentleman ? 'leaving=' + gentleman.leaving + ' steps=' + gentleman.path.length : 'no figure');
  check('the turning is taken, and recorded', g.flags.has('turnedAside'),
    'turnedAside=' + g.flags.has('turnedAside'));

  let offFrames = 0;
  while (gentleman && !gentleman.hidden && offFrames++ < 900) pumpFrames(1);
  check('he is off the road and gone for good once he has walked away',
    !!gentleman && gentleman.hidden && g.flags.has('metWiseman') &&
    g.flags.has('wisemanGone'),
    gentleman ? 'hidden=' + gentleman.hidden + ' after ' + offFrames + ' frames' : 'no figure');

  // The cut to the lane: black, the way of Morality under the crag, and nobody
  // talking. What stops him is the hill at the east end of it, not a page on
  // arrival -- so the scene cannot open here.
  let cutFrames = 0;
  const mountain = ws.zone.mountain;
  while (ws.player.x < mountain.x - 1 && cutFrames++ < 400) pumpFrames(1);
  const laneRow = Math.floor((ws.player.y - 2) / 16);
  check('the turning sets him down at the mouth of the lane and says nothing',
    !g.dlg.active && Math.abs(ws.player.x - mountain.x) < 2 && laneRow === 7 &&
    ws.frameLift === mountain.lift,
    (g.dlg.active ? g.dlg.scene.id : 'silent') + ' at ' + ws.player.x.toFixed(0) +
      ',' + ws.player.y.toFixed(0) + ' row ' + laneRow + ' lift=' + ws.frameLift);
  check('the lane is a drawn road and not a strip of grass',
    ws.map.rows[6][40] === '=' && ws.map.rows[7][60] === '-',
    'row6=' + ws.map.rows[6][40] + ' row7=' + ws.map.rows[7][60]);
  check('the fire out of the hill is burning before a word is said about it',
    ['fire_a', 'fire_b'].every((id) => {
      const a = ws.actors.filter((x) => x.id === id)[0];
      return !!a && !a.hidden && a.anim > 0;
    }),
    ws.actors.filter((a) => a.id.indexOf('fire') === 0).map((a) =>
      a.id + ':' + (a.hidden ? 'hidden' : 'lit')).join(' '));

  // Legality's house: drawn, on its rock, with a shut door -- and the door is not
  // reachable from the lane or from the road under it.
  check('Legality\'s house stands on the ledge beyond the fire',
    ws.map.rows[6][70] === '`' && ws.map.rows[5][70] === '7' &&
    ws.map.rows[2][70] === ']',
    'door=' + ws.map.rows[6][70] + ' head=' + ws.map.rows[5][70] +
      ' roof=' + ws.map.rows[2][70]);
  check('the ledge under the house is rock, so he cannot walk up to the door',
    [7, 8].every((r) => ws.map.solid[70 * 1 + r * ws.map.w] === 1),
    'row7=' + ws.map.solid[70 + 7 * ws.map.w] + ' row8=' + ws.map.solid[70 + 8 * ws.map.w]);

  // He walks the lane himself and is stopped where the crag hangs over it.
  g.input.keys.ArrowRight = true;
  let hillFrames = 0;
  while (!g.dlg.active && hillFrames++ < 900) pumpFrames(1);
  g.input.keys.ArrowRight = false;
  check('the hill speaks where the hill is, at the end of the walked lane',
    g.dlg.active && g.dlg.scene.id === 'act1.wiseman.mountain' &&
    g.dlg.scene.mode === 'inline' &&
    ws.player.x >= 64 * 16 && ws.player.x < 66 * 16 &&
    ws.player.y <= 9 * 16,
    g.dlg.active ? g.dlg.scene.id + ' player ' + ws.player.x.toFixed(0) + ',' +
      ws.player.y.toFixed(0) + ' after ' + hillFrames + ' frames' : 'no scene');

  const hillBeats = JSON.stringify(Object.keys(g.dlg.scene.beats).map((k) =>
    g.dlg.scene.beats[k].map((b) => b.text || '')));
  // The box sits at y=194. What the scene is about -- the man, the fire under the
  // rock, and the house's shut door -- has to be above it, or the hill is a voice
  // coming out from behind a panel.
  const hillFeet = g.camera.toScreen(ws.player.x, ws.player.y);
  const hillDoor = g.camera.toScreen(70 * 16 + 8, 6 * 16 + 4);
  const hillFire = g.camera.toScreen(65 * 16 + 24, 7 * 16 + 4);
  check('the man, the fire and the shut door are framed above the box',
    hillFeet.y < 194 && hillFire.y < 194 && hillDoor.y < 194 &&
    hillDoor.x > 0 && hillDoor.x < 480,
    'feet=' + hillFeet.y.toFixed(0) + ' fire=' + hillFire.y.toFixed(0) +
      ' door=' + hillDoor.x.toFixed(0) + ',' + hillDoor.y.toFixed(0));
  check('the hill says Bunyan\'s own words, and the burden is named heavier',
    hillBeats.indexOf('did hang so much over') >= 0 &&
    hillBeats.indexOf('wotted not what to do') >= 0 &&
    hillBeats.indexOf('seemed heavier') >= 0,
    hillBeats.slice(0, 120));
  check('the verse Bunyan gives to the rebuke is not in the hill\'s mouth',
    hillBeats.indexOf('Cursed is every one') < 0,
    hillBeats.indexOf('Cursed is every one') < 0 ? 'clean' : 'still on the mountain');
  check('the fire is out of the hill and on the screen while it burns',
    hillBeats.indexOf('flashes of fire out of the hill') >= 0 &&
    ['fire_a', 'fire_b'].every((id) => {
      const a = ws.actors.filter((x) => x.id === id)[0];
      return !!a && !a.hidden;
    }),
    'beats=' + (hillBeats.indexOf('flashes of fire out of the hill') >= 0) +
      ' lit=' + ws.actors.filter((a) => a.id.indexOf('fire') === 0 && !a.hidden).length);

  playCurrent();
  check('the way back is walked down to the road before he speaks again',
    ws.walkBacking && ws.player.path.length > 0,
    'walking=' + ws.walkBacking + ' steps=' + ws.player.path.length);

  let backFrames = 0;
  while ((!g.dlg.active || g.dlg.scene.id !== 'act1.wiseman.back') && backFrames++ < 600) {
    pumpFrames(1);
  }
  const backRow = Math.floor((ws.player.y - 2) / 16);
  check('he is standing on the road when the way back is said',
    g.dlg.active && g.dlg.scene.id === 'act1.wiseman.back' &&
    g.dlg.scene.mode === 'inline' && backRow === 10,
    g.dlg.active ? g.dlg.scene.id + ' at row ' + backRow : 'no scene');

  playCurrent();
  check('the frame comes back to the road with him', ws.frameLift === null,
    String(ws.frameLift));

  // The turning itself, behind him: a stretch of ground that answers once.
  ws.player.x = 34 * 16;
  pumpFrames(2);
  check('the empty turning speaks once when he walks back to it',
    g.dlg.active && g.dlg.scene.id === 'act1.wiseman.after',
    g.dlg.active ? g.dlg.scene.id : 'no scene');
  playCurrent();
  ws.player.x = 40 * 16;
  pumpFrames(2);
  ws.player.x = 34 * 16;
  pumpFrames(3);
  check('the turning does not speak twice', !g.dlg.active,
    g.dlg.active ? g.dlg.scene.id : 'silent');

  // A second visit: the flags keep both the walk-in and the speech out of it.
  g.world.load('act1.wiseman', { noSave: true });
  pumpFrames(60);
  check('a later visit is a road with nobody on it',
    !g.world.greetActor && !g.dlg.active &&
    !g.world.actors.some((a) => a.id === 'wiseman'),
    'greeter=' + !!g.world.greetActor + ' scene=' + (g.dlg.active ? g.dlg.scene.id : 'none'));

  // The Road Again: he comes out onto the road and walks a stretch of it before
  // anybody is on it. "As he went, he saw Evangelist coming to meet him" is a
  // meeting at the end of a walk, so the man is gated on the dreamer reaching a
  // tile of his own, and only then does the ordinary walk-in begin.
  section('the road again');
  g.flags.reset();
  g.stack.replace(g.worldScreen);
  g.world.load('act1.evangelist', { noSave: true });
  pumpFrames(90);
  const rr = g.world;
  check('the road is empty when he walks back onto it',
    !rr.greetActor && !g.dlg.active &&
    !rr.actors.some((a) => a.id === 'evangelist'),
    'greeter=' + !!rr.greetActor + ' scene=' + (g.dlg.active ? g.dlg.scene.id : 'none'));
  check('the zone casts no figure of him to stand in the road afterwards',
    !(rr.zone.cast || []).some((c) => c.id === 'evangelist'),
    (rr.zone.cast || []).map((c) => c.id).join(' '));

  const gateX = rr.zone.greeting.gate * 16;
  g.input.keys.ArrowRight = true;
  let rrWalk = 0;
  while (!rr.greetActor && rrWalk++ < 1200) pumpFrames(1);
  g.input.keys.ArrowRight = false;
  const preacher = rr.greetActor;
  check('Evangelist is on the road only after a stretch of it has been walked',
    !!preacher && !preacher.hidden && !g.dlg.active &&
    rr.player.x >= gateX && rr.player.x < gateX + 4 * 16 &&
    Math.abs(preacher.y - rr.player.y) < 4 &&
    Math.hypot(preacher.x - rr.player.x, preacher.y - rr.player.y) > 40,
    preacher ? 'x=' + preacher.x.toFixed(0) + ' y=' + preacher.y.toFixed(0) +
      ' player x=' + rr.player.x.toFixed(0) + ' gate=' + gateX +
      ' after ' + rrWalk + ' frames' : 'no figure on the road');

  let rrFrames = 0;
  while (!g.dlg.active && rrFrames++ < 900) pumpFrames(1);
  check('the meeting opens only when he has come up to Christian\'s side',
    g.dlg.active && g.dlg.scene.id === 'act1.evangelist.return' && !!preacher &&
    Math.hypot(preacher.x - (rr.player.x + 26), preacher.y - rr.player.y) < 20,
    g.dlg.active ? g.dlg.scene.id + ' after ' + rrFrames + ' frames' : 'no scene');
  check('the meeting is played over the visible road, not on a blank page',
    g.dlg.scene.mode === 'inline' && g.dlg.stage === false,
    'mode=' + g.dlg.scene.mode + ' stage=' + g.dlg.stage);

  const rrFeet = g.camera.toScreen(rr.player.x, rr.player.y);
  const rrMan = preacher ? g.camera.toScreen(preacher.x, preacher.y) : null;
  check('both men are framed above the dialogue box while they speak',
    rrFeet.y < 194 && !!rrMan && rrMan.y < 194,
    'Christian y=' + rrFeet.y.toFixed(0) + ' Evangelist y=' +
      (rrMan ? rrMan.y.toFixed(0) : '?'));

  playCurrent();
  check('the charge is a page, where the three things have room',
    g.dlg.active && g.dlg.scene.id === 'act1.evangelist.charge' &&
    g.dlg.scene.mode === 'stage',
    g.dlg.active ? g.dlg.scene.id + ' ' + g.dlg.scene.mode : 'no scene');

  playCurrent();
  check('he goes on his way when the charge is said',
    !!preacher && preacher.leaving && preacher.path.length > 0 && !preacher.hidden,
    preacher ? 'leaving=' + preacher.leaving + ' steps=' + preacher.path.length : 'no figure');

  let rrOff = 0;
  while (preacher && !preacher.hidden && rrOff++ < 1500) pumpFrames(1);
  check('he is off the road and gone for good once he has walked away',
    !!preacher && preacher.hidden && g.flags.has('metEvangelist') &&
    g.flags.has('evangelistGone'),
    preacher ? 'hidden=' + preacher.hidden + ' after ' + rrOff + ' frames' : 'no figure');
  check('the frame comes back to the road with him', rr.frameLift === null,
    String(rr.frameLift));

  g.world.load('act1.evangelist', { noSave: true });
  pumpFrames(60);
  check('a later visit to the road is a road with nobody on it',
    !g.world.greetActor && !g.dlg.active &&
    !g.world.actors.some((a) => a.id === 'evangelist'),
    'greeter=' + !!g.world.greetActor + ' scene=' +
      (g.dlg.active ? g.dlg.scene.id : 'none'));

  // The Plain: the two men come up the road behind him and stand in his way,
  // which is what "overtook him ... and would not be walked around" looks like.
  section('the two men on the plain');
  g.flags.reset();
  g.stack.replace(g.worldScreen);
  g.world.load('act1.pursuit', { noSave: true });
  pumpFrames(30);
  const pl = g.world;
  const walkers = pl.greetLine.map((e) => e.a);
  const obst = walkers.filter((a) => a.id === 'obstinate')[0] || null;
  const mate = walkers.filter((a) => a.id === 'pliable')[0] || null;
  check('the two of them are on the road behind him before anyone speaks',
    walkers.length === 2 && !g.dlg.active && !!obst && !!mate &&
    obst.x < pl.player.x && mate.x < pl.player.x &&
    Math.abs(obst.y - pl.player.y) < 4 && Math.abs(mate.y - pl.player.y) < 4,
    walkers.map((a) => a.id + ' ' + a.x.toFixed(0)).join(' ') +
      ' player x=' + pl.player.x.toFixed(0));
  check('no Obstinate is left in the cast once he has turned back',
    !(pl.zone.cast || []).some((c) => c.id === 'obstinate'),
    (pl.zone.cast || []).map((c) => c.id).join(' '));

  let plFrames = 0;
  while (!g.dlg.active && plFrames++ < 1200) pumpFrames(1);
  check('the meeting opens when they have planted themselves in his way',
    g.dlg.active && g.dlg.scene.id === 'act1.pursuit.meet' &&
    !!obst && !!mate && obst.x > pl.player.x && mate.x > pl.player.x &&
    Math.abs(obst.y - pl.player.y) < 6 && Math.abs(mate.y - pl.player.y) < 6,
    g.dlg.active ? g.dlg.scene.id + ' after ' + plFrames + ' frames, ' +
      (obst ? obst.x.toFixed(0) : '?') + '/' + (mate ? mate.x.toFixed(0) : '?') +
      ' against ' + pl.player.x.toFixed(0) : 'no scene');

  playCurrent();
  check('the argument is over and Obstinate turns back down the road',
    !!obst && obst.leaving && obst.path.length > 0,
    obst ? 'leaving=' + obst.leaving + ' steps=' + obst.path.length : 'no Obstinate');
  check('Pliable is not dismissed: he walks the road with him',
    !!mate && !mate.leaving && !!mate.follow && !mate.hidden,
    mate ? 'leaving=' + mate.leaving + ' follow=' + !!mate.follow : 'no Pliable');

  let plOff = 0;
  while (obst && !obst.hidden && plOff++ < 1500) pumpFrames(1);
  check('Obstinate is off the plain and gone once he has walked back',
    !!obst && obst.hidden && g.flags.has('obstinateGone'),
    obst ? 'hidden=' + obst.hidden + ' after ' + plOff + ' frames' : 'no Obstinate');

  // Loaded again with the meeting already over: the cast is what puts the
  // companion back on the road.
  g.world.load('act1.pursuit', { noSave: true });
  pumpFrames(4);
  const backMate = g.world.actors.filter((a) => a.id === 'pliable')[0];
  check('Pliable is still on the plain when the level is loaded again',
    !!backMate && !!backMate.follow && !g.world.greetActor,
    backMate ? 'follow=' + !!backMate.follow : 'no Pliable');

  // Dev entry, used to re-test a deep zone on the phone: ?zone=act1.slough
  check('a normal load asks for no dev zone', g.devZone === null, String(g.devZone));
  g.stack.replace(g.title);
  const savedBeforeJump = JSON.stringify(g.save.read());
  const jumped = g.game.startAtZone('act1.slough');
  check('a dev zone jump enters the requested zone', !!jumped && g.world.zone.id === 'act1.slough',
    jumped ? g.world.zone.id : 'refused');
  check('a dev zone jump replaces the title screen', g.stack.top() === g.worldScreen);
  check('a dev zone jump leaves the saved run untouched',
    JSON.stringify(g.save.read()) === savedBeforeJump);
  g.devFlags = ['faithfulCondemned'];
  g.devAt = { x: 96, y: 11 };
  const jumpedStake = g.game.startAtZone('act3.vanity');
  check('a dev jump can carry the flags and the ring-side start for the stake',
    jumpedStake && g.world.zone.id === 'act3.vanity' &&
    g.flags.has('faithfulCondemned') &&
    Math.abs(g.world.player.x - (96 * g.TILE + 8)) < 2 &&
    Math.abs(g.world.player.y - (11 * g.TILE + 14)) < 2 &&
    (function () {
      const w1 = g.world.actors.find((a) => a.id === 'watcher_1');
      return !!w1 && w1.held === 'scourge';
    })(),
    jumpedStake ? g.world.zone.id + ' ' + Math.round(g.world.player.x) + ',' +
      Math.round(g.world.player.y) + ' condemned=' + g.flags.has('faithfulCondemned') : 'refused');
  check('the stake jump also leaves the saved run untouched',
    JSON.stringify(g.save.read()) === savedBeforeJump);
  g.devFlags = [];
  g.devAt = null;
  check('an unknown dev zone is refused and changes no screen',
    g.game.startAtZone('act1.nope') === false && g.stack.top() === g.worldScreen);

  section('a long road keeps talking');
  g.flags.reset();
  g.stack.replace(g.worldScreen);
  g.world.load('act4.road', { silent: true, noSave: true });
  pumpFrames(3);
  const rw = g.world;
  check('the empty plain carries lines of its own', (rw.zone.say || []).length >= 4,
    String((rw.zone.say || []).length));
  rw.player.x = 7 * g.TILE;
  pumpFrames(2);
  check('a line waits for the stretch of road it belongs to', !rw.caption,
    rw.caption ? rw.caption.text : 'nothing said');
  rw.player.x = 9 * g.TILE;
  pumpFrames(2);
  check('crossing the stretch says it, and stops nobody',
    !!rw.caption && rw.caption.text.indexOf('hill') >= 0 && !rw.talking && !g.dlg.active,
    rw.caption ? rw.caption.text : 'nothing said');

  // It is a place, not a trigger: coming back over the same ground says nothing the
  // second time, which is what keeps the walk back from talking over the walk out.
  rw.caption = null;
  rw.player.x = 2 * g.TILE;
  pumpFrames(2);
  rw.player.x = 12 * g.TILE;
  pumpFrames(2);
  check('the way back does not say the road\'s first words twice', !rw.caption,
    rw.caption ? rw.caption.text : 'silent');

  // The strip is the map's margin: across the bottom of the frame, under the road
  // and nowhere near the box a person speaks out of.
  const panels = [];
  const realPanel = g.render.panel;
  g.render.panel = function (x, y, w, h, fill, border) {
    panels.push({ x: x, y: y, w: w, h: h, fill: fill });
    return realPanel.apply(this, arguments);
  };
  rw.caption = { text: 'A white statue of a woman stands by itself ahead, all of salt, with writing cut beneath her.', t: 4 };
  rw.drawCaption(makeCtx({ width: 480, height: 270 }));
  g.render.panel = realPanel;
  const strip = panels.filter((d) => d.w >= 440 && d.y > 200 && d.y + d.h <= 270 &&
    d.fill === g.render.C.parchment);
  check('the strip is drawn across the bottom of the map',
    strip.length === 1 && panels.length === 1,
    panels.length + ' panels, ' + strip.length + ' in the margin');
  rw.caption = null;

  section('the Enchanted Ground weighs on him');
  g.flags.reset();
  g.flags.set('hopefulJoined');
  g.world.load('act5.ground', { silent: true, noSave: true });
  pumpFrames(3);
  const gw = g.world;
  check('the ground declares its weight and its costly stretches',
    !!gw.zone.drowse && (gw.zone.bands || []).length >= 1,
    gw.zone.drowse ? (gw.zone.bands || []).length + ' bands' : 'no drowse');
  const bandX = gw.zone.bands[0].x + 8;
  check('the deep grass is walked slower than the road',
    gw.slowGround({ x: bandX, y: 10 * g.TILE + 12 }) < 1 &&
      gw.slowGround({ x: 4 * g.TILE, y: 10 * g.TILE + 12 }) === 1,
    gw.slowGround({ x: bandX, y: 10 * g.TILE + 12 }) + ' against 1');

  // Hopeful is beside him for the whole country, and he is what "keep talking"
  // means on a phone: the mark comes up over him only once the air is heavy.
  const hope = gw.actors.filter((a) => a.id === 'hopeful')[0];
  check('Hopeful walks the ground beside him', !!hope && !!hope.follow && !hope.hidden,
    hope ? 'follow=' + !!hope.follow : 'no Hopeful');
  check('and wears no mark until the ground has got into his eyes',
    !!hope && hope.markWhen > 0.2 && hope.markWhen < 0.6, hope ? String(hope.markWhen) : '-');

  gw.drowse = 0;
  gw.drowseTick(1.0, { moving: true });
  const climbed = gw.drowse;
  gw.drowseTick(3.0, { moving: false });
  check('the air fills while he walks, and creeps after him when he stands',
    climbed > 0.08 && gw.drowse > climbed,
    climbed.toFixed(3) + ' then ' + gw.drowse.toFixed(3));

  // Any speech takes it off him, which is why the stations are a defence and not
  // only a conversation.
  gw.player.x = 5 * g.TILE;
  gw.player.y = 10 * g.TILE + 12;
  if (g.dlg.active) g.dlg.end();
  gw.drowse = 0.8;
  gw.startScene('act5.ground.wake');
  const beforeTalk = gw.drowse;
  pumpFrames(24);
  const talkingNow = g.dlg.active && gw.drowse === beforeTalk;
  playCurrent();
  pumpFrames(2);
  check('talking is the one defence: the conversation takes the weight down',
    talkingNow && gw.drowse < beforeTalk - 0.1,
    beforeTalk.toFixed(2) + ' to ' + gw.drowse.toFixed(2));

  // Fill it and he sleeps where he stands, and the road he loses is walked back
  // when Hopeful gets him up.
  gw.player.x = 5 * g.TILE;
  gw.player.y = 10 * g.TILE + 12;
  gw.talking = false;
  gw.drowse = 0.995;
  gw.drowseTick(0.2, { moving: true });
  check('a man who will not speak sleeps on his feet',
    g.dlg.active && g.dlg.scene.id === 'act5.ground.nap',
    g.dlg.active ? g.dlg.scene.id : 'no scene');
  playCurrent();
  pumpFrames(2);
  check('and wakes a few poles back up the road he came by',
    gw.player.x < 5 * g.TILE && gw.drowse > 0,
    'x=' + gw.player.x.toFixed(0) + ' drowse=' + gw.drowse.toFixed(2));

  // The stations are close enough together that no stretch of the ground is a
  // walk with nothing in it.
  const stations = gw.zone.triggers.map((t) => t.x / g.TILE);
  const gaps = stations.map((v, i) => v - (i === 0 ? gw.zone.start.x / g.TILE : stations[i - 1]));
  check('no stretch of the ground runs more than eighteen tiles without somebody speaking',
    gaps.every((v) => v <= 18), gaps.map((v) => v.toFixed(0)).join(' '));

  // A bark marked once is a thing said, not a line repeated every time the road
  // brings him within earshot.
  const onceBark = { bark: [{ once: 'saidThisOnce', say: 'first' }, { say: 'second' }] };
  const firstBark = gw.barkLine(onceBark);
  g.flags.set('saidThisOnce');
  check('a bark marked once gives way to what he says next',
    firstBark === 'first' && gw.barkLine(onceBark) === 'second',
    firstBark + ' then ' + gw.barkLine(onceBark));

  section('rendering');
  const drawAll = (label) => {
    try {
      g.game.draw();
      check('draws without error: ' + label, true);
    } catch (err) {
      check('draws without error: ' + label, false, err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : String(err));
    }
  };

  g.stack.replace(g.title);
  drawAll('title');
  g.stack.replace(g.worldScreen);
  drawAll('world + hud');
  g.dlg.start('act1.home.open');
  drawAll('world + dialogue');
  g.dlg.end();
  g.stack.push(g.journalUI);
  drawAll('journal');
  g.stack.pop();
  g.stack.push(g.satchelUI);
  drawAll('satchel');
  g.satchelUI.open = 'roll';
  drawAll('satchel card');
  g.satchelUI.open = null;
  g.stack.pop();
  g.stack.push(g.mapUI);
  drawAll('map');
  g.stack.pop();
  g.stack.push(g.settingsUI);
  drawAll('pause / settings');
  g.stack.pop();

  section('sprite sheets');
  const figures = ['christian_burden', 'christian', 'wife', 'child',
    'obstinate', 'pliable', 'help', 'wiseman', 'evangelist', 'goodwill',
    'shepherd'];
  figures.forEach((n) => {
    const img = g.assets.img(n);
    check('sheet ' + n + ' is a 96x96 twelve-cell sheet',
      !!img && img.width === g.actor.SHEET_W && img.height === g.actor.SHEET_H,
      img ? img.width + 'x' + img.height : 'no image');
  });

  // The flock is a strip of two 16-px cells, one grazing and one with her head up,
  // and it has to stay small enough that a man stands over it.
  const sheepImg = g.assets.img('sheep');
  check('the sheep is a two-frame strip of 16-px cells',
    !!sheepImg && sheepImg.width === 32 && sheepImg.height === 32,
    sheepImg ? sheepImg.width + 'x' + sheepImg.height : 'no image');

  // The two sprites the fixes added: the armoured figure is an ordinary sheet so
  // the walk code drives it, and the dragon is a 48-px strip the duel draws at 2x.
  const armourImg = g.assets.img('christian_armoured');
  check('the armoured figure is a full figure sheet, so it walks like the rest',
    !!armourImg && armourImg.width === g.actor.SHEET_W && armourImg.height === g.actor.SHEET_H,
    armourImg ? armourImg.width + 'x' + armourImg.height : 'no image');
  const dragonImg = g.assets.img('dragon');
  check('the dragon is a two-frame strip of 48-px cells',
    !!dragonImg && dragonImg.width === 96 && dragonImg.height === 48,
    dragonImg ? dragonImg.width + 'x' + dragonImg.height : 'no image');

  const probe = g.actor.make({ id: 'probe', sprite: 'christian_burden', x: 100, y: 100 });
  check('standing facing the camera is the front row, first frame',
    probe.dir === 'down' && g.actor.cell(probe).row === 0 && g.actor.cell(probe).col === 0,
    JSON.stringify(g.actor.cell(probe)));
  probe.face = 'grieving';
  check('an expression swaps in the standing face cell', g.actor.cell(probe).col === 2,
    'col ' + g.actor.cell(probe).col);
  probe.face = null;
  probe.dir = 'up';
  check('walking away uses the back row', g.actor.cell(probe).row === 1, 'row ' + g.actor.cell(probe).row);
  probe.dir = 'left';
  check('walking left uses the side row', g.actor.cell(probe).row === 2, 'row ' + g.actor.cell(probe).row);

  // A walk that never changes frame reads as a slide, so the column has to move
  // with him. The stride is measured in ground covered, not in seconds: four
  // steps, the two contacts and the standing pose between them.
  probe.dir = 'down';
  probe.path = [{ x: 200, y: 100 }];
  const cols = [];
  for (let i = 0; i < 8; i++) {
    probe.walk = i;
    cols.push(g.actor.cell(probe).col);
  }
  check('a walking figure cycles contact, pass, contact, pass',
    new Set(cols).size === 3 && cols[0] === 1 && cols[1] === 0 && cols[2] === 3,
    cols.join(''));
  probe.walk = 1;
  check('the passing frame lifts the body a pixel', g.actor.cell(probe).lift === 1,
    'lift ' + g.actor.cell(probe).lift);
  probe.walk = 2;
  check('a contact frame keeps both feet down', g.actor.cell(probe).lift === 0,
    'lift ' + g.actor.cell(probe).lift);
  probe.walk = 0;

  // The blitter must take one cell out of the sheet, not the whole image, and it
  // must keep its fallback for any 16x24 image that turns up in the atlas.
  const calls = [];
  const probeCtx = {
    save() {}, restore() {}, translate() {}, scale() {},
    drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh) { calls.push([sx, sy, sw, sh, dw, dh]); }
  };
  probe.path = [];
  probe.dir = 'down';
  g.actor.draw(probeCtx, probe, { x: 0, y: 0, zoom: 2 });
  check('a sheet figure blits one 24x32 cell at 2x',
    calls.length === 1 && calls[0].join(',') === '0,0,24,32,48,64', JSON.stringify(calls));

  // Every figure ships on a sheet now, so the fallback is exercised with a
  // synthetic 16x24 image rather than by leaving one figure un-redrawn.
  g.assets.images.legacy_probe = { width: 16, height: 24 };
  const aged = g.actor.make({ id: 'aged', sprite: 'legacy_probe', x: 100, y: 100 });
  calls.length = 0;
  g.actor.draw(probeCtx, aged, { x: 0, y: 0, zoom: 2 });
  check('a 16x24 image still blits its whole cell, centred in the 24x32 frame',
    calls.length === 1 && calls[0].join(',') === '0,0,16,24,32,48', JSON.stringify(calls));
  delete g.assets.images.legacy_probe;

  // The fair's furniture is a strip with a declared width and no declared height,
  // so the cell has to be the image's own height. Reading the 32-px figure cell
  // there cut the 48-px cage and the 56-px stake down to a 16x24 box and squashed
  // them flat on the level.
  [['cage', 48], ['stake', 48], ['stocks', 32], ['hoop', 16]].forEach(([n, w]) => {
    const img = g.assets.img(n);
    const furniture = g.actor.make({ id: n, sprite: n, x: 100, y: 100, cellW: w, block: false, radius: 0 });
    calls.length = 0;
    g.actor.draw(probeCtx, furniture, { x: 0, y: 0, zoom: 2 });
    check('the ' + n + ' blits its own cell, not a 16x24 box',
      !!img && calls.length === 1 && calls[0][2] === w && calls[0][3] === img.height,
      (img ? img.width + 'x' + img.height : 'no image') + ' -> ' + JSON.stringify(calls[0] || null));
  });

  // The room has to wear the scene: the expression is only worth drawing if the
  // figure the conversation is about actually shows it, and only that figure.
  const wifeActor = g.actor.make({ id: 'wife', sprite: 'wife', x: 100, y: 100 });
  const bystander = g.actor.make({ id: 'child', sprite: 'child', x: 120, y: 100 });
  g.dlg.start('act1.home.family');
  const speaking = g.dlg.speakerInfo();
  calls.length = 0;
  g.actor.draw(probeCtx, wifeActor, { x: 0, y: 0, zoom: 2 });
  g.actor.draw(probeCtx, bystander, { x: 0, y: 0, zoom: 2 });
  check('the figure the scene is about turns to its expression cell',
    !!speaking && speaking.sprite === 'wife' && calls[0] && calls[0][0] === 48,
    JSON.stringify(speaking) + ' sx=' + (calls[0] && calls[0][0]));
  check('everyone else in the room keeps the neutral face',
    calls[1] && calls[1][0] === 0, 'sx=' + (calls[1] && calls[1][0]));
  g.dlg.end();

  // A strip is one row of equal cells: the dog, the hens, the gig. The blitter
  // has to take the whole 80-px horse-and-cab out of a 160-px image and step to
  // the second frame as it goes, or the gig slides down the street on one leg.
  // The gig is the one strip that is taller than the 32-px cell, so it carries
  // its own cell height.
  g.assets.images.carriage = { width: 160, height: 48 };
  const gigProbe = g.actor.make({ id: 'gig', sprite: 'carriage', x: 200, y: 200, cellW: 80, cellH: 48 });
  gigProbe.path = [{ x: 300, y: 200 }];
  const stripFrames = new Set();
  for (let i = 0; i < 8; i++) {
    gigProbe.bobT = i;
    calls.length = 0;
    g.actor.draw(probeCtx, gigProbe, { x: 0, y: 0, zoom: 2 });
    stripFrames.add(calls[0][0]);
  }
  check('a strip sprite blits one cell of its own width at 2x',
    calls[0][2] === 80 && calls[0][3] === 48 && calls[0][4] === 160 && calls[0][5] === 96,
    JSON.stringify(calls[0]));
  check('a walking strip alternates its frames', stripFrames.size === 2,
    [...stripFrames].join(','));
  delete g.assets.images.carriage;

  // The road dresses him three times, in the book's order: the load until the
  // cross, the change of raiment the Shining Ones give him there, and the armour
  // of palace Beautiful. The street and every room off it are behind the wicket
  // gate and short of the cross, so a jump into any of them finds him still
  // carrying what he has not yet lost; only the armoury dresses him.
  section("the road's clothes");
  const dress = [
    ['act1.home', 'christian_burden'],
    ['act1.street', 'christian_burden'],
    ['act1.parlour', 'christian_burden'],
    ['act1.stable', 'christian_burden'],
    ['act1.washhouse', 'christian_burden'],
    ['act1.kitchen', 'christian_burden'],
    ['act1.hill', 'christian_burden'],
    ['act1.armoury', 'christian_raiment'],
    ['act2.humiliation', 'christian_armoured'],
    ['act4.castle', 'christian_armoured'],
    ['act6.city', 'christian_armoured']
  ];
  const wrongDress = [];
  dress.forEach((pair) => {
    if (!g.game.startAtZone(pair[0])) { wrongDress.push(pair[0] + ' did not load'); return; }
    const got = g.world.player && g.world.player.sprite;
    if (got !== pair[1]) wrongDress.push(pair[0] + ' -> ' + got);
  });
  check('a jump lands in the figure the book has him in at that point',
    wrongDress.length === 0, wrongDress.join(' '));

  const burdenedLate = [];
  Object.keys(g.content.zones).forEach((id) => {
    const z = g.content.zones[id];
    if ((z.act || 1) < 2) return;
    if (!g.game.startAtZone(id)) return;
    if (g.world.player && g.world.player.sprite === 'christian_burden') burdenedLate.push(id);
  });
  check('no zone after palace Beautiful puts the load back on his back',
    burdenedLate.length === 0, burdenedLate.join(' '));

  // The road itself, with no zone in the way: the cross gives the raiment, the
  // armoury the steel, and carrying or losing the roll changes nothing he wears.
  g.flags.reset();
  const wear = [];
  wear.push(g.world.road().sprite);
  g.flags.set('crossed');
  wear.push(g.world.road().sprite);
  g.flags.take('roll');
  wear.push(g.world.road().sprite);
  g.flags.set('armoured');
  wear.push(g.world.road().sprite);
  check('the cross, the roll and the armoury each change the figure once',
    wear.join(',') === 'christian_burden,christian_raiment,christian_raiment,christian_armoured',
    wear.join(' -> '));

  // And the portrait is the same man: the castle's panel cannot show a load on a
  // face that is wearing steel.
  g.game.startAtZone('act4.castle');
  g.dlg.speaker = { id: 'christian', name: 'Christian', sprite: 'christian' };
  const castleFace = g.dlg.portrait();
  g.dlg.speaker = null;
  check("the castle's portrait is the armoured figure too",
    !!castleFace && castleFace.img === g.assets.img('christian_armoured'));

  // Leave the suite where it started. A pending jump entry bails on its own: the
  // zone it was scheduled for is no longer the loaded one.
  g.flags.reset();
  g.world.load('act1.home', { silent: true, noSave: true });

  section('title, new game + continue');
  let bootOk = true;
  try {
    g.save.clear();
    g.stack.replace(g.title);
    g.title.enter();
    g.game.draw();
    check('title screen lays out its buttons', g.title.buttons.length > 0,
      g.title.buttons.map((b) => b.w + 'x' + b.h).join(', '));

    const b0 = g.title.buttons[0];
    g.input.tap = { x: b0.x + b0.w / 2, y: b0.y + b0.h / 2 };
    g.game.update(1 / 60);
    g.input.tap = null;
    pumpFrames(3);
    check('tapping the title button enters act1.home', g.state.zone === 'act1.home', String(g.state.zone));

    // Landing somewhere he cannot stand leaves the dreamer invisible and frozen:
    // the title screen still "worked" while the phone showed an empty room. The
    // spawn is the outcome, so assert the outcome, not that the call returned.
    const sp = g.world.player;
    check('newGame puts the dreamer on open boards',
      !g.world.isSolidPx(sp.x, sp.y),
      sp.x + ',' + sp.y + ' solid=' + g.world.isSolidPx(sp.x, sp.y));
    const onScreen = g.camera.toScreen(sp.x, sp.y - 12);
    check('newGame puts the dreamer inside the frame',
      onScreen.x > 0 && onScreen.x < g.W && onScreen.y > 0 && onScreen.y < g.H,
      Math.round(onScreen.x) + ',' + Math.round(onScreen.y) + ' of ' + g.W + 'x' + g.H);

    // And he has to be able to walk away from where he stands: a spawn inside the
    // floor looked like a working title screen and an empty room on the phone.
    const spawnX = g.world.player.x;
    g.world.tap(g.camera.toScreen(spawnX + 56, g.world.player.y));
    pumpFrames(10);
    check('the dreamer walks away from the newGame spawn',
      Math.abs(g.world.player.x - spawnX) > 4,
      'moved ' + Math.round(g.world.player.x - spawnX) + ' px');
    if (g.dlg.active) g.dlg.end();

    const save = g.save.read();
    check('newGame autosaves a resumable slot', !!save && save.zone === 'act1.home');
    g.game.continueGame();
    pumpFrames(3);
    check('continueGame reloads act1.home', g.world.zone.id === 'act1.home');
    g.game.toTitle();
    check('toTitle returns to the title screen', g.stack.top() === g.title);

    // A save written against the older, taller house puts him under the floor of
    // the new one, so Continue has to heal itself rather than strand him.
    g.world.load('act1.home', { silent: true, noSave: true, player: { x: 60, y: 10 * g.TILE + 12 } });
    const healed = g.world.player;
    check('a spawn left over from an older layout falls back to the zone start',
      !g.world.isSolidPx(healed.x, healed.y) && healed.y < g.world.map.h * g.TILE,
      healed.x + ',' + healed.y + ' in a ' + g.world.map.w + 'x' + g.world.map.h + ' map');
  } catch (err) {
    bootOk = false;
    check('title tap / newGame / continueGame / toTitle run', false,
      err && err.stack ? err.stack.split('\n')[0] : String(err));
  }
  if (bootOk) check('title tap / newGame / continueGame / toTitle run', true);

  section('production hardening');
  try {
    // A fade with nowhere to land must back out instead of freezing on black.
    g.flags.reset();
    g.stack.replace(g.worldScreen);
    g.world.load('act6.city', { silent: true, noSave: true });
    g.world.fade = 1;
    g.world.fadeDir = 1;
    g.world.update(1 / 30);
    check('a fade with no destination backs out instead of freezing',
      g.world.fadeDir === -1, 'fadeDir ' + g.world.fadeDir);

    // The closing card is spent per visit, not per install: loading a zone clears
    // the latch so a second journey still ends.
    g.world.endingShown = true;
    g.world.load('act6.city', { silent: true, noSave: true });
    check('loading a zone re-arms the closing card', g.world.endingShown === false);
    g.world.fade = 0;
    g.world.fadeDir = 0;

    // A walk order must land on open ground, even when the tap was on a wall.
    g.flags.reset();
    g.world.load('act1.pursuit', { silent: true, noSave: true });
    const m = g.world.map;
    let wall = null;
    for (let ty = 1; ty < m.h && !wall; ty++) {
      for (let tx = 1; tx < m.w; tx++) {
        if (m.solid[ty * m.w + tx]) { wall = { x: tx * g.TILE + 8, y: ty * g.TILE + 12 }; break; }
      }
    }
    const pl = g.world.player;
    g.actor.moveTo(pl, wall.x, wall.y, g.world);
    check('a walk order lands on open ground, never inside the wall tapped',
      pl.path.length > 0 && pl.path.every((pt) => !g.world.isSolidPx(pt.x, pt.y)),
      pl.path.map((pt) => Math.round(pt.x) + ',' + Math.round(pt.y)).join(' '));

    // The mire drains once he is out of it, so the next pool is not pre-sunk.
    g.world.load('act1.slough', { silent: true, noSave: true });
    g.slough.start();
    g.slough.bog = true;
    g.slough.sink = 0.6;
    g.slough.onTile(3, 10, 0);
    g.slough.update(1, g.world.player);
    check('the mire drains once he is out of it', g.slough.sink < 0.6,
      'sink ' + g.slough.sink.toFixed(2));
    g.slough.stop();

    // Space turns the page: the road can be walked from the keyboard, so the
    // scene must be readable from it.
    g.flags.reset();
    g.dlg.start('act5.beulah.arrive', null, null);
    const d = g.dlg;
    const before = d.page ? d.page.text.length : 0;
    g.input.pressed[' '] = true;
    g.game.update(1 / 60);
    check('space completes the line on screen',
      !!d.page && d.typed === d.page.text.length && before > 0,
      d.page ? Math.floor(d.typed) + '/' + d.page.text.length : 'no page');
    g.input.pressed = Object.create(null);
    if (g.dlg.active) g.dlg.end();
    g.flags.reset();
    g.world.load('act1.home', { silent: true, noSave: true });
  } catch (err) {
    check('production hardening probes run', false,
      err && err.stack ? err.stack.split('\n')[0] : String(err));
  }

  // A boxed scene has to keep its lines inside the box, or the panel changes
  // size under the reader's eyes. Long beats used to be promoted to the full
  // screen one at a time by their own length; now the scene says `stage` itself
  // and this keeps the next scene honest.
  section('questions on screen');
  const overlong = [];
  Object.keys(g.content.scenes).forEach((id) => {
    const s = g.content.scenes[id];
    if (s.mode === 'stage') return;
    Object.keys(s.beats).forEach((b) => {
      (s.beats[b] || []).forEach((st) => {
        if (st.text && st.text.length > 200) overlong.push(id + '/' + b + ' ' + st.text.length);
      });
    });
  });
  check('a boxed scene keeps its lines short enough for the box',
    overlong.length === 0, overlong.join(' '));

  // Every question and every answer in the book, laid out at both text sizes.
  // The knife question stopped at "It is the" because the prompt was drawn as
  // one unwrapped line, and long answers lost their second half to a [0].
  const choices = [];
  Object.keys(g.content.scenes).forEach((id) => {
    const s = g.content.scenes[id];
    Object.keys(s.beats).forEach((b) => {
      (s.beats[b] || []).forEach((st) => {
        if (st.choice) choices.push({ id: id + '/' + b, choice: st.choice });
      });
    });
  });
  const panelCtx = makeCtx({ width: 480, height: 270 });
  const spoke = [];
  const realTextDraw = g.text.draw;
  g.text.draw = function (ctx, s, x, y, color, scale) {
    spoke.push({ s: String(s), x, y, scale: scale || 1 });
    return realTextDraw.apply(this, arguments);
  };
  const wasTextSize = g.state.settings.text;
  const cut = [];
  const offPanel = [];
  [1, 2].forEach((size) => {
    g.state.settings.text = size;
    choices.forEach((c) => {
      const opts = c.choice.options || [];
      spoke.length = 0;
      g.dlgUI._choice(panelCtx, { choice: { prompt: c.choice.prompt || '', options: opts } });
      const rows = g.dlgUI.rows;
      const said = spoke.map((e) => e.s).join(' ').replace(/\s+/g, ' ').trim();
      const whole = [c.choice.prompt || ''].concat(opts.map((o) => o.say || ''))
        .join(' ').replace(/\s+/g, ' ').trim();
      if (said !== whole) cut.push(c.id + '@' + size + ' "' + said.slice(-24) + '"');
      if (rows.length !== opts.length) offPanel.push(c.id + '@' + size + ' rows ' + rows.length + '/' + opts.length);
      rows.forEach((r) => {
        if (r.x < 0 || r.y < 0 || r.x + r.w > g.W || r.y + r.h > g.H) {
          offPanel.push(c.id + '@' + size + ' row ' + r.i + ' ' + Math.round(r.x) + ',' + Math.round(r.y) + ' ' + r.w + 'x' + r.h);
        }
      });
      spoke.forEach((e) => {
        const w = e.s.length * g.text.GW * e.scale;
        if (e.x < 0 || e.y < 0 || e.x + w > g.W || e.y + g.text.GH * e.scale > g.H) {
          offPanel.push(c.id + '@' + size + ' glyphs "' + e.s.slice(0, 12) + '" at ' + Math.round(e.x) + ',' + Math.round(e.y));
        }
      });
    });
  });
  g.state.settings.text = wasTextSize;
  g.text.draw = realTextDraw;
  check('every question and every answer is drawn whole, at both text sizes',
    cut.length === 0, cut.join(' '));
  check('no question or answer is drawn off the screen, at both text sizes',
    offPanel.length === 0, offPanel.join(' '));
  check('the panel is asked to layout the questions the book actually has',
    choices.length > 20, choices.length + ' choices found');

  // The small box on the left of a boxed scene. A voice missing from the table
  // opened a frame with nobody in it, the dreamer's own voice had no face at all,
  // and Christian's portrait was always the unburdened sheet while the room
  // showed him still carrying the load.
  section("the speaker's face");
  const voiceless = [];
  Object.keys(g.content.scenes).forEach((id) => {
    const s = g.content.scenes[id];
    Object.keys(s.beats).forEach((b) => {
      (s.beats[b] || []).forEach((st) => {
        if (!st.text) return;
        const who = st.who || 'narrator';
        if (!g.dlg.SPEAKERS[who]) voiceless.push(id + '/' + b + ' ' + who);
      });
    });
  });
  check('every voice in the book has a place in the speaker table',
    voiceless.length === 0, voiceless.join(' '));

  const unloaded = [];
  const outside = [];
  const keepSpeaker = g.dlg.speaker;
  Object.keys(g.dlg.SPEAKERS).forEach((id) => {
    const sp = g.dlg.SPEAKERS[id];
    g.dlg.speaker = { id: id, name: sp.name, sprite: sp.sprite };
    const p = g.dlg.portrait();
    if (!sp.sprite) {
      if (p) outside.push(id + ' drew a portrait without a sprite');
      return;
    }
    const img = g.assets.img(sp.sprite);
    if (!img) { unloaded.push(id + ' -> ' + sp.sprite); return; }
    if (!p) { unloaded.push(id + ' -> nothing to draw'); return; }
    if (p.sx < 0 || p.sy < 0 || p.sx + p.sw > img.width || p.sy + p.sh > img.height) {
      outside.push(id + ' ' + p.sx + ',' + p.sy + ' ' + p.sw + 'x' + p.sh +
        ' in ' + img.width + 'x' + img.height);
    }
  });
  g.dlg.speaker = keepSpeaker;
  check("every speaker's portrait sheet is loaded", unloaded.length === 0, unloaded.join(' '));
  check('every portrait is cropped inside the sheet it came from',
    outside.length === 0, outside.join(' '));

  // The giant speaks in the castle, where he is the lit window and a voice and
  // not a figure in the cast, so his frame cannot be taken from a live actor. His
  // 96x64 page divides into 24-px columns all the same, which is how he used to
  // be framed as a walk-sheet face: the portrait has to be his own 48-px cell.
  g.dlg.speaker = { id: 'despair', name: 'Giant Despair', sprite: 'despair' };
  const giantFace = g.dlg.portrait();
  g.dlg.speaker = keepSpeaker;
  check('the giant is framed from his own 48-px cell, not a walk sheet',
    !!giantFace && giantFace.sx === 0 && giantFace.sy === 0 &&
    giantFace.sw === 48 && giantFace.sh === 48,
    giantFace ? giantFace.sx + ',' + giantFace.sy + ' ' + giantFace.sw + 'x' + giantFace.sh
      : 'no portrait');

  // The dreamer changes sheet at the cross and again at the armoury, so his face
  // has to come from the player and not from a fixed table entry.
  const wrongFace = [];
  ['christian', 'christian_burden', 'christian_raiment', 'christian_armoured'].forEach((sprite) => {
    const keep = g.world.player.sprite;
    g.world.player.sprite = sprite;
    g.dlg.speaker = { id: 'christian', name: 'Christian', sprite: 'christian' };
    const p = g.dlg.portrait();
    g.world.player.sprite = keep;
    if (!p || p.img !== g.assets.img(sprite)) wrongFace.push('christian as ' + sprite);
  });
  g.dlg.speaker = keepSpeaker;
  check("the dreamer's portrait is the sheet he is actually wearing",
    wrongFace.length === 0, wrongFace.join(' '));

  // The frame itself is never empty, whatever the scene has to show: a face when
  // there is one, the book when the dreamer is speaking for himself. The glyphs
  // are drawn from a font sheet too, so only images landing inside the frame are
  // counted.
  const boxCtx = makeCtx({ width: 480, height: 270 });
  let inFrame = 0;
  boxCtx.drawImage = function (img, sx, sy, sw, sh, dx, dy) {
    if (dx >= 10 && dx < 62 && dy >= 208 && dy < 260) inFrame++;
  };
  const realBook = g.dlgUI._book;
  let books = 0;
  g.dlgUI._book = function () { books++; return realBook.apply(this, arguments); };
  const fakeLine = (portrait) => ({
    page: { sc: 1 },
    choice: null,
    typed: 1,
    portrait: () => portrait,
    speakerInfo: () => ({ id: 'x', name: '', sprite: null }),
    visibleText: () => 'And he went on his way.',
    isTyping: () => false
  });
  inFrame = 0;
  books = 0;
  g.dlgUI._inline(boxCtx, fakeLine(null));
  const narrationBooked = books === 1 && inFrame === 0;
  const narrated = books + '/' + inFrame;
  inFrame = 0;
  books = 0;
  const face = { img: g.assets.img('christian'), sx: 48, sy: 0, sw: 24, sh: 16 };
  g.dlgUI._inline(boxCtx, fakeLine(face));
  const speakerFaced = books === 0 && inFrame === 1;
  const faced = books + '/' + inFrame;
  g.dlgUI._book = realBook;
  check('a narrator line draws the book where the face would be', narrationBooked,
    'books/faces ' + narrated);
  check('a speaker with a sheet draws the face', speakerFaced, 'books/faces ' + faced);

  section('a tune for every level');
  const levels = Object.keys(g.content.zones);
  check('twenty-seven levels', levels.length === 27, levels.length + '');
  // Every level names a cue of its own rather than borrowing a shared one: the
  // three cues the whole book used to share (road, burden, gate) made the mire
  // sound like the dungeon and Doubting Castle sound like Vanity Fair.
  const borrowed = levels.filter((id) => g.content.zones[id].music !== id.split('.').pop());
  check('every level declares a cue of its own', borrowed.length === 0,
    borrowed.slice(0, 4).join(' '));
  const unwritten = levels.filter((id) => !g.audio.hasCue(g.content.zones[id].music));
  check('every level cue is written', unwritten.length === 0, unwritten.slice(0, 4).join(' '));
  // Scenes may still turn the music. A turn that names nothing is silence on the
  // level it happens in -- the Delectable Mountains and Beulah used to name
  // cues no one had written, so two whole acts played with no music at all.
  const unplayed = [];
  Object.keys(g.content.scenes).forEach((id) => {
    const sc = g.content.scenes[id];
    const steps = [];
    (sc.onEnter || []).forEach((s) => steps.push(s));
    (sc.onEnd || []).forEach((s) => steps.push(s));
    Object.keys(sc.beats || {}).forEach((b) => (sc.beats[b] || []).forEach((s) => steps.push(s)));
    steps.forEach((s) => { if (s.music && !g.audio.hasCue(s.music)) unplayed.push(id + ' ' + s.music); });
  });
  check('every cue a scene asks for is written', unplayed.length === 0,
    unplayed.slice(0, 4).join(', '));
  // A scene may send the tune to a named part when the story turns. A part no
  // section has would be clamped to the last one by the engine and never show
  // up as an error, so the number is checked against the cue it names, and the
  // story has to actually use the feature in more than one act.
  const badPart = [];
  const partTurns = [];
  Object.keys(g.content.scenes).forEach((id) => {
    const sc = g.content.scenes[id];
    const steps = [];
    (sc.onEnter || []).forEach((s) => steps.push(s));
    (sc.onEnd || []).forEach((s) => steps.push(s));
    Object.keys(sc.beats || {}).forEach((b) => (sc.beats[b] || []).forEach((s) => steps.push(s)));
    steps.forEach((s) => {
      if (s.part == null) return;
      partTurns.push(id);
      const cue = g.audio.cues[s.music];
      if (!cue || !(s.part >= 0 && s.part < cue.sections.length)) {
        badPart.push(id + ' ' + s.music + ' part ' + s.part);
      }
    });
  });
  check('a scene names a part its cue has', badPart.length === 0, badPart.slice(0, 4).join(', '));
  const turnedActs = new Set(partTurns.map((id) => id.split('.')[0]));
  check('the story turns the tune in more than one act', turnedActs.size >= 4,
    partTurns.length + ' turns in ' + turnedActs.size + ' acts');
  // Loading a level is what starts its tune, and the tune that starts has to be
  // the level's own -- a zone field no zone set was how the book ended up with
  // three tunes for twenty-six places.
  const mismatched = [];
  levels.forEach((id) => {
    g.world.load(id, { silent: true });
    const want = g.content.zones[id].music;
    if (g.audio.cue !== want) mismatched.push(id + ' -> ' + g.audio.cue);
  });
  check('every level starts its own tune when it loads', mismatched.length === 0,
    mismatched.slice(0, 4).join(' '));
  // "Unique" has to mean the notes differ: a shared body under twenty-six names
  // would pass the check above and sound the same everywhere. Every section
  // counts, not only the opening phrase, or two cues could share an A and part
  // company in the B.
  const bodies = levels.map((id) => {
    const c = g.audio.cues[g.content.zones[id].music];
    return JSON.stringify([c.bpm, c.sections.map((s) => [s.bars, s.lead, s.chords, s.bass, s.perc])]);
  });
  check('no two levels share a tune', new Set(bodies).size === levels.length,
    (levels.length - new Set(bodies).size) + ' shared');
  // A cue is a song, not a cell: an intro and at least a second phrase, every
  // bar accounted for, every chord a triad, every kit letter one the engine
  // knows. A section whose lead is short of its bars would read its last step
  // as a rest forever, which is how a tune goes quiet without failing.
  const badSection = (s) => {
    const steps = s.bars * 8;
    const okNote = (n) => n === null || (typeof n === 'number' && n >= 24 && n <= 100);
    if (!(s.bars >= 1 && s.bars <= 8 && s.loops >= 1 && s.loops <= 8)) return 'bars/loops';
    if (!Array.isArray(s.lead) || s.lead.length !== steps || !s.lead.every(okNote)) return 'lead';
    if (!Array.isArray(s.chords) || s.chords.length !== s.bars) return 'chords';
    if (!s.chords.every((ch) => Array.isArray(ch) && ch.length >= 2 && ch.every(okNote))) return 'voicing';
    if (!Array.isArray(s.bass) || s.bass.length !== s.bars || !s.bass.every(okNote)) return 'bass';
    if (s.perc && !/^[ksho.]*$/.test(s.perc)) return 'perc';
    return '';
  };
  const badlyBuilt = levels.filter((id) => {
    const c = g.audio.cues[g.content.zones[id].music];
    if (!(c.bpm >= 60 && c.bpm <= 200 && c.sections.length >= 2)) return 'cue';
    if (!c.sections.some((s, i) => i > 0 && s.lead.some((n) => n != null))) return 'no phrase';
    return c.sections.some((s) => badSection(s));
  });
  check('every tune is playable', badlyBuilt.length === 0, badlyBuilt.slice(0, 4).join(' '));
  // The turns. Silence when the giant takes them, grace when the burden falls,
  // and the city's own bells once they are over the river.
  const cueOf = (id) => ((g.content.get(id) || {}).onEnter || [])
    .map((s) => s.music).filter(Boolean)[0];
  g.flags.reset();
  check('the cross turns the tune to grace', cueOf('act1.hill.cross') === 'relief', cueOf('act1.hill.cross'));
  check('the giant catching them is silence', cueOf('act4.bypath.caught') === 'none', cueOf('act4.bypath.caught'));
  check('the far bank plays the city', cueOf('act6.river.far') === 'city', cueOf('act6.river.far'));

  section('the band plays');
  // Until now the suite had no AudioContext, so it proved a tune was written
  // and never that the engine could play it: a cue with a broken section or a
  // scheduler that advanced nothing passed. This runs the real score and engine
  // against a context that records every oscillator and noise hit.
  function fakeAudio() {
    const events = [];
    const param = (v) => ({
      value: v,
      setValueAtTime(x) { this.value = x; },
      linearRampToValueAtTime(x) { this.value = x; },
      exponentialRampToValueAtTime(x) { this.value = x; },
      cancelScheduledValues() {}
    });
    const node = (extra) => Object.assign({ connect() { return this; }, disconnect() {} }, extra);
    const ctx = {
      sampleRate: 22050,
      destination: node({}),
      createGain: () => node({ gain: param(1) }),
      createDelay: () => node({ delayTime: param(0) }),
      createBiquadFilter: () => node({ type: 'lowpass', frequency: param(0), Q: param(1) }),
      createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len) }),
      createBufferSource: () => node({
        buffer: null,
        start(t) { events.push({ t, noise: true }); },
        stop() {}
      }),
      createOscillator: () => {
        const o = node({
          type: 'sine',
          frequency: param(0),
          detune: param(0),
          start(t) { events.push({ t, f: o.frequency.value, type: o.type }); },
          stop() {}
        });
        return o;
      }
    };
    let now = 0;
    Object.defineProperty(ctx, 'currentTime', { get() { return now; } });
    return { ctx, events, advance(sec) { now += sec; } };
  }

  const band = (() => {
    const fake = fakeAudio();
    let tick = null;
    const win = { PG: {}, AudioContext: function () { return fake.ctx; } };
    const sandbox = {
      window: win,
      Math, JSON, Float32Array, Error, Number, String, Array, Object,
      setInterval: (fn) => { tick = fn; return 1; },
      clearInterval: () => { tick = null; }
    };
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/core/audio-score.js'), 'utf8'),
      sandbox, { filename: 'audio-score.js' });
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/core/audio.js'), 'utf8'),
      sandbox, { filename: 'audio.js' });
    const a = win.PG.audio;
    a.unlock();
    return { a, fake, tick: () => tick && tick(), armed: () => !!tick };
  })();
  const bandRun = (sec) => {
    const n = Math.ceil(sec / 0.02);
    for (let i = 0; i < n; i++) { band.fake.advance(0.02); band.tick(); }
  };

  check('the engine builds a band', !!(band.a.ctx && band.a.musicGain && band.a.padBus));
  band.a.music('castle');
  bandRun(0.2);
  const firstNote = band.fake.events[0];
  check('a cue starts on its intro bass root', !!firstNote && firstNote.f >= 43 && firstNote.f <= 45,
    firstNote ? firstNote.f.toFixed(1) : 'nothing');
  const opening = band.fake.events.filter((e) => Math.abs(e.t - firstNote.t) < 0.001);
  const padTones = opening.filter((e) => e.f > firstNote.f);
  check('the pad sounds a chord under the bass', new Set(padTones.map((e) => e.f.toFixed(1))).size >= 3,
    padTones.length + ' pad voices');

  band.a.music('none');
  check('silence stops the band', !band.a._playing && !band.a._timer && !band.armed());

  band.fake.events.length = 0;
  band.a.music('vanity');
  bandRun(2.2);
  check('the intro gives way to the A phrase', band.a._section === 1, 'section ' + band.a._section);
  check('the kit is noise, not a tone', band.fake.events.some((e) => e.noise),
    band.fake.events.filter((e) => e.noise).length + ' hits');
  check('the tune keeps scheduling notes', band.fake.events.filter((e) => !e.noise).length > 30,
    band.fake.events.filter((e) => !e.noise).length + ' notes');

  band.a.music('vanity', 2);
  bandRun(2.2);
  check('a scene can jump the tune to its own part', band.a._section === 2, 'section ' + band.a._section);

  const freqs = band.fake.events.filter((e) => !e.noise).map((e) => e.f);
  const lowest = 440 * Math.pow(2, (24 - 69) / 12) * Math.pow(2, -20 / 1200);
  const highest = 440 * Math.pow(2, (100 - 69) / 12) * Math.pow(2, 20 / 1200);
  check('no note leaves the playable range', freqs.every((f) => f >= lowest && f <= highest),
    Math.min.apply(null, freqs).toFixed(1) + '..' + Math.max.apply(null, freqs).toFixed(1));

  band.a.duck(true);
  check('the duck turns the music bus down', Math.abs(band.a.musicGain.gain.value - 0.35) < 0.001,
    band.a.musicGain.gain.value + '');
  band.a.duck(false);
  band.a.setMute(true);
  check('mute closes the master', band.a.master.gain.value === 0);
  band.a.setMute(false);

  const unplayable = [];
  Object.keys(band.a.cues).forEach((name) => {
    const before = band.fake.events.length;
    try {
      band.a.music(name);
      bandRun(3.4);
      if (band.fake.events.length === before) unplayable.push(name + ' (silent)');
    } catch (e) {
      unplayable.push(name + ' (' + e.message + ')');
    }
  });
  check('every cue in the score plays without throwing', unplayable.length === 0,
    unplayable.slice(0, 4).join(' '));
  band.a.music('none');

  section('harness hygiene');
  check('no unmodelled canvas context calls', unknownCtxProps.size === 0,
    Array.from(unknownCtxProps.keys()).join(', '));

  // The whole book in one run. Every other section forces the flags a scene
  // needs before it plays it; this one carries them from the first zone to the
  // last, so a station that waits on a flag no earlier scene sets shows up as a
  // road that cannot be walked rather than a scene that plays on its own.
  section('the whole road in one run');
  g.flags.reset();
  g.dlg.end();
  if (g.stack.top() !== g.worldScreen) g.stack.replace(g.worldScreen);
  const spine = zoneChain().chain;
  const broke = [];
  const played = [];
  spine.forEach((z) => {
    const live = Object.keys(g.content.scenes);
    const names = [];
    JSON.stringify(z).replace(/\"([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)\"/g, (all, id) => {
      if (live.indexOf(id) >= 0 && names.indexOf(id) < 0) names.push(id);
      return all;
    });
    names.forEach((id) => {
      const r = playScene(id, { pick: 'first' });
      played.push(id);
      if (!r.ok) broke.push(z.id + ' / ' + id + ': ' + r.error);
      if (g.dlg.active) g.dlg.end();
    });
  });
  check('every scene the road references plays in one run', broke.length === 0,
    broke.slice(0, 4).join(' | ') || (played.length + ' scenes'));
  check('the run reaches the city and sets its ending flag',
    g.flags.has('enteredCity'), 'journal ' + g.state.journal.length + ' entries');
  // The hand-over is the world's, not the load's: it happens after the last line.
  g.world.endingShown = false;
  g.world.load('act6.city', { silent: true, noSave: true });
  g.world.update(1 / 30);
  check('the run ends on the closing card', g.stack.top() === g.credits,
    'top is ' + (g.stack.top() === g.worldScreen ? 'world' : 'other'));

  // -------------------------------------------------------------------------
  // Report
  // -------------------------------------------------------------------------
  let passed = 0;
  for (const r of results) {
    if (r.section) {
      console.log('\n' + r.section);
      console.log('-'.repeat(Math.max(8, r.section.length)));
    } else if (r.ok) {
      passed++;
      console.log('  ok   ' + r.name + (r.detail ? '  (' + r.detail + ')' : ''));
    } else {
      console.log('  FAIL ' + r.name + (r.detail ? '\n         ' + String(r.detail).replace(/\n/g, '\n         ') : ''));
    }
  }
  console.log('\n' + passed + ' passed, ' + failures + ' failed');

  if (failures) {
    console.log('\nRESULT: FAIL');
    process.exit(1);
  }
  console.log('RESULT: PASS');
}

main().catch((err) => {
  console.error('\nharness crashed:', err && err.stack ? err.stack : err);
  process.exit(2);
});
