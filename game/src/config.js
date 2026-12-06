// LANTERNWICK — config.js
// One job: every number and name the rest of the game shares, so the scene,
// the hotspots and the screenshots all agree on one layout.

export const VIEW = { width: 960, height: 600 };
export const SCENE_BOTTOM = 520; // inventory strip starts here
export const OBJECTIVE_HEIGHT = 32;

export const COLORS = {
  skyTop: '#1d3a5f',
  skyMid: '#3a5a7d',
  skyHorizon: '#e8a34c',
  duskGold: '#f2b544',
  duskAmber: '#e07b39',
  waterDeep: '#16324a',
  waterLight: '#2e5a74',
  stone: '#8d8578',
  stoneDark: '#6b6455',
  wood: '#7a5230',
  woodDark: '#5d3d22',
  hutWall: '#c9a06a',
  roof: '#a34d2e',
  windowWarm: '#ffd27a',
  lighthouseWhite: '#e8ddc8',
  lighthouseRed: '#b8452e',
  beam: '#ffe9a8',
  scarfRed: '#c1272d',
  coatNavy: '#2b3a55',
  marloweCoat: '#4a3b2a',
  ink: '#1c2430',
  paper: '#f4ead2',
  paperDark: '#e2d3ac',
  gold: '#ffd76a',
  glow: 'rgba(255, 215, 106, 0.85)',
};

// Hotspot geometry in scene coordinates (canvas is 960x600).
// stand: where Wren walks to before the hotspot answers.
export const HOTSPOTS = {
  bell:    { id: 'bell',    name: 'Brass Bell',    verb: 'ring',  x: 150, y: 205, r: 42, standX: 190, standY: 410 },
  marlowe: { id: 'marlowe', name: 'Ferryman Marlowe', verb: 'talk', x: 330, y: 350, r: 58, standX: 395, standY: 415 },
  board:   { id: 'board',   name: 'Notice Board',  verb: 'read',  x: 520, y: 315, r: 46, standX: 520, standY: 410 },
  gate:    { id: 'gate',    name: 'Lighthouse Gate', verb: 'use', x: 762, y: 330, r: 58, standX: 700, standY: 415 },
  rope:    { id: 'rope',    name: 'Ferry Rope',    verb: 'use',   x: 648, y: 462, r: 42, standX: 620, standY: 420 },
  lantern: { id: 'lantern', name: 'Moon-Moth Lantern', verb: 'pick up', x: 432, y: 388, r: 32, standX: 432, standY: 415 },
};

export const WREN_START = { x: 470, y: 400 };
export const WREN_SPEED = 150; // px per second

export const ITEMS = {
  letter: { id: 'letter', name: 'Letter', short: 'Letter', color: '#f4ead2', detail: 'To Marlowe' },
  key:    { id: 'key',    name: 'Brass Key', short: 'Brass Key', color: '#ffd76a', detail: 'Gate key' },
  lantern:{ id: 'lantern',name: 'Moon-Moth Lantern', short: 'Lantern', color: '#9fd8ff', detail: 'Blue glass' },
};

export const OBJECTIVE_START = 'Deliver the letter  ·  Relight the lamp';
export const OBJECTIVE_LAMP = 'Light the lamp — the gate is open';
export const WIN_LINE = 'Letter delivered · Lamp lit — the town wakes';
