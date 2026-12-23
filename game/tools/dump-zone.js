#!/usr/bin/env node
// Print a zone's generated map as characters, so a layout can be read before it
// is walked. The camera at 2x shows about eight rows, so the dump marks the rows
// the player actually sees from the zone's start — a facade that sits above that
// band is a facade nobody will ever look at.
//
//   node tools/dump-zone.js act1.street
//   node tools/dump-zone.js act1.street --cols 0-59
//   node tools/dump-zone.js act1.street --rows 4-11
//
// Characters are the zone legend's, so a patch reads as the letter the zone
// author wrote ('G' well, 'h' tree canopy, '8' door). Set-pieces are one
// character per tile and the map is 30 columns per screen: use --cols to read it
// in slices.

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');

function arg(name, fallback) {
  const i = process.argv.indexOf('--' + name);
  if (i < 0) return fallback;
  return process.argv[i + 1];
}

const zoneId = process.argv[2];
if (!zoneId || zoneId.startsWith('--')) {
  console.error('usage: node tools/dump-zone.js <zone-id> [--cols a-b] [--rows a-b]');
  process.exit(2);
}

const sandbox = { console, Math, Date, JSON, Object, Array, String, Number, setTimeout, window: {} };
sandbox.window.PG = { TILE: 16, W: 480, H: 270 };
vm.createContext(sandbox);

function load(rel) {
  const file = path.join(root, rel);
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
}

load('src/core/util.js');
load('src/game/content.js');
load('src/game/world.js');
// Every act's content, in act order, because a zone in act II can be entered
// from a zone in act I and the dump has to know both of them.
const contentRoot = path.join(root, 'src/content');
fs.readdirSync(contentRoot).filter((d) => /^act\d+$/.test(d)).sort()
  .forEach((dir) => {
    const full = path.join(contentRoot, dir);
    fs.readdirSync(full).filter((f) => f.endsWith('.js')).sort()
      .forEach((f) => load(path.join('src/content', dir, f)));
  });

const PG = sandbox.window.PG;
const zone = PG.content.getZone(zoneId);
if (!zone) {
  console.error('no such zone: ' + zoneId);
  process.exit(2);
}

const rows = PG.world.genRows(zone);
const width = rows[0].length;

// The band the camera shows: it centres above the player (world.js lifts it,
// further outdoors than indoors) and clamps at the map's edges, so a start near
// the bottom of the map shows fewer rows above him.
const zoom = zone.zoom || 2;
const vh = PG.H / zoom;
const lift = (zone.kind || '') === 'interior' ? 8 : 48;
const p = zone.start || { x: 0, y: 0 };
const camY = Math.max(0, Math.min(p.y - lift - vh / 2, rows.length * 16 - vh));
const topRow = Math.floor(camY / 16);
const bottomRow = Math.ceil((camY + vh) / 16) - 1;

const cols = (arg('cols', '0-' + (width - 1))).split('-').map(Number);
const rowRange = arg('rows', null);
const from = rowRange ? Number(rowRange.split('-')[0]) : 0;
const to = rowRange ? Number(rowRange.split('-')[1]) : rows.length - 1;

console.log(zoneId + '  ' + width + 'x' + rows.length + '  zoom ' + zoom +
  '  visible rows ' + topRow + '-' + bottomRow + '  start ' +
  Math.floor(p.x / 16) + ',' + Math.floor(p.y / 16));

let ruler = '     ';
for (let x = cols[0]; x <= cols[1]; x++) ruler += (x % 10);
console.log(ruler);
for (let y = from; y <= to; y++) {
  const mark = y >= topRow && y <= bottomRow ? '>' : ' ';
  console.log(String(y).padStart(2, '0') + mark + ' ' + rows[y].slice(cols[0], cols[1] + 1));
}

const counts = Object.create(null);
rows.forEach((line) => {
  for (const ch of line) counts[ch] = (counts[ch] || 0) + 1;
});
const legend = Object.assign({}, zone.legend || {});
console.log('\ncounts: ' + Object.keys(counts).sort().map((ch) =>
  (legend[ch] && legend[ch].t ? '[' + (legend[ch].t[1] * 8 + legend[ch].t[0] + 1) + ']' : '') +
  ch + '=' + counts[ch]).join('  '));
