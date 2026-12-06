// LANTERNWICK — scene.js
// One job: the game state — one object, created fresh for a new game and for
// every screenshot, and stepped forward by update().

import { mulberry32, range } from './random.js';
import { createWren, stepWalk } from './wren.js';
import { createInventory } from './inventory.js';
import { WREN_START } from './config.js';
import { runPendingAction } from './puzzles.js';

export function createState(seed) {
  const rng = mulberry32(seed || 1);
  const stars = [];
  for (let i = 0; i < 60; i += 1) {
    stars.push({
      x: range(rng, 10, 950),
      y: range(rng, 8, 180),
      size: range(rng, 1, 2.6),
      phase: range(rng, 0, Math.PI * 2),
    });
  }
  const town = [];
  const townColors = ['#3a2f4a', '#46382e', '#2e3a4a', '#40301f'];
  for (let i = 0; i < 9; i += 1) {
    town.push({
      x: 20 + i * 78 + range(rng, -8, 8),
      y: 268 + range(rng, -6, 10),
      w: range(rng, 44, 62),
      h: range(rng, 26, 44),
      color: townColors[i % townColors.length],
    });
  }
  const gulls = [];
  for (let i = 0; i < 5; i += 1) {
    gulls.push({
      x: 380 + i * 26 + range(rng, -8, 8),
      y: 350 + range(rng, -14, 14),
      vx: 0,
      vy: 0,
      phase: range(rng, 0, Math.PI * 2),
      scattered: false,
      gone: false,
    });
  }
  return {
    seed: seed || 1,
    screen: 'title',
    paused: false,
    muted: false,
    time: 0,
    elapsed: 0,
    flags: {
      letterDelivered: false,
      bellRung: false,
      gullsScattered: false,
      lanternFound: false,
      lanternPicked: false,
      lanternReturned: false,
      gateUnlocked: false,
      lampLit: false,
    },
    memory: [],
    inventory: createInventory(),
    selected: null,
    dialogue: null,
    toast: '',
    toastUntil: 0,
    hover: null,
    mouse: { x: -100, y: -100 },
    wren: createWren(WREN_START.x, WREN_START.y),
    pendingAction: null,
    stars,
    town,
    gulls,
    winTime: 0,
    sound: null, // set by main.js (a SoundEngine) or a silent stub in shots
    hotspotById: (id) => null, // set by main.js from config HOTSPOTS
  };
}

export function resetState(state) {
  const fresh = createState(state.seed);
  fresh.sound = state.sound;
  fresh.hotspotById = state.hotspotById;
  fresh.muted = state.muted;
  Object.keys(state).forEach((key) => delete state[key]);
  Object.assign(state, fresh);
  state.screen = 'play';
}

// One frame: the clock, the walk, the scattered gulls flying off.
export function update(state, dt) {
  if (state.screen !== 'play' || state.paused) return;
  state.time += dt;
  state.elapsed += dt;
  const arrived = stepWalk(state.wren, dt);
  if (arrived && state.pendingAction) runPendingAction(state);
  for (const gull of state.gulls) {
    if (!gull.scattered) continue;
    gull.x += gull.vx * dt;
    gull.y += gull.vy * dt;
    gull.vy += 40 * dt;
    if (gull.y < -20 || gull.x < -30 || gull.x > 990) gull.gone = true;
  }
  if (state.toast && state.time > state.toastUntil) state.toast = '';
}

export function formatTime(seconds) {
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
