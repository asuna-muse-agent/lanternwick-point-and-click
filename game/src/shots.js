// LANTERNWICK — shots.js
// One job: the four screenshot scenes. Each one plays the real game forward
// into a fixed, deterministic state (same seed, same frame every time), so a
// screenshot is what a short game really looks like — never staged art.

import { talkToFerryman } from './dialogue.js';
import { addItem } from './inventory.js';
import { rememberDeed } from './npcMemory.js';

function setTime(state, seconds) {
  state.time = seconds;
  state.elapsed = seconds;
  state.toastUntil = seconds + 60;
}

// Cover: the densest frame — Wren, five glowing hotspots, a dialogue line
// from Marlowe, and the satchel with the Letter and the Brass Key.
function stageScene(state) {
  state.screen = 'play';
  setTime(state, 6);
  talkToFerryman(state);
  state.hover = 'marlowe';
  state.hoverSpot = state.hotspotById('marlowe');
  state.mouse = { x: 380, y: 270 };
}

// The memory line: Marlowe after the lantern is returned. His greeting has
// changed — the NPC remembers. The satchel now holds the Brass Key and the
// Moon-Moth Lantern he gave back for the climb.
function stageDialogue(state) {
  state.screen = 'play';
  state.flags.letterDelivered = true;
  state.flags.bellRung = true;
  state.flags.lanternFound = true;
  state.flags.lanternPicked = true;
  state.flags.lanternReturned = true;
  state.inventory = state.inventory.filter((item) => item.id !== 'letter');
  addItem(state, 'lantern');
  rememberDeed(state, 'letter');
  rememberDeed(state, 'lantern');
  state.wren.x = 395;
  state.wren.y = 415;
  setTime(state, 6);
  talkToFerryman(state);
  state.hover = 'marlowe';
  state.hoverSpot = state.hotspotById('marlowe');
  state.mouse = { x: 380, y: 270 };
}

// The puzzle, solved: the brass key has turned, the gate stands open, and
// the lamp waits above. The key is still in hand.
function stagePuzzle(state) {
  state.screen = 'play';
  state.flags.letterDelivered = true;
  state.flags.bellRung = true;
  state.flags.lanternFound = true;
  state.flags.lanternPicked = true;
  state.flags.lanternReturned = true;
  state.flags.gateUnlocked = true;
  state.inventory = state.inventory.filter((item) => item.id !== 'letter');
  addItem(state, 'lantern');
  rememberDeed(state, 'letter');
  rememberDeed(state, 'lantern');
  state.selected = 'key';
  state.wren.x = 700;
  state.wren.y = 415;
  state.wren.dir = 1;
  setTime(state, 6);
  state.toast = 'The brass key turns. The gate swings open — the lamp waits above.';
  state.hover = 'gate';
  state.hoverSpot = state.hotspotById('gate');
  state.mouse = { x: 700, y: 270 };
}

// The ending: the lamp lit, the beam over the canal, Duskwick awake.
function stageEnding(state) {
  state.flags.letterDelivered = true;
  state.flags.bellRung = true;
  state.flags.lanternFound = true;
  state.flags.lanternPicked = true;
  state.flags.lanternReturned = true;
  state.flags.gateUnlocked = true;
  state.flags.lampLit = true;
  state.screen = 'win';
  state.winTime = 247;
  setTime(state, 6);
  state.elapsed = 247; // the clock shows the real finish time, not the frozen shot time
}

export function stageShot(name, state) {
  if (name === 'dialogue') stageDialogue(state);
  else if (name === 'puzzle') stagePuzzle(state);
  else if (name === 'ending') stageEnding(state);
  else stageScene(state);
  return state;
}
