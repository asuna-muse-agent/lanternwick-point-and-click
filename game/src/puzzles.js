// LANTERNWICK — puzzles.js
// One job: the story puzzles. Each solution follows from the story, never
// from combining everything with everything: bell → gulls scatter → lantern
// found → lantern returned → Marlowe remembers → key opens the gate → the
// lantern lights the lamp.

import { talkToFerryman, openDialogue, readNoticeBoard } from './dialogue.js';
import { addItem, removeItem, hasItem } from './inventory.js';
import { rememberDeed } from './npcMemory.js';

export function setToast(state, message) {
  state.toast = message;
  state.toastUntil = state.time + 4;
}

function say(state, speaker, line, choices) {
  openDialogue(state, speaker, line, choices || [{ text: 'Continue', action: 'leave' }]);
}

// The player asked for a hotspot. Wren walks there first; the deed runs on
// arrival (scene.js calls runPendingAction). Clicking a second hotspot
// replaces the first errand — the player is never stuck waiting.
export function requestHotspot(state, id) {
  const spot = state.hotspotById(id);
  if (!spot) return;
  state.pendingAction = { kind: id, hotspotId: id };
  state.wren.tx = spot.standX;
  state.wren.ty = spot.standY;
  state.wren.walking = true;
}

export function runPendingAction(state) {
  const pending = state.pendingAction;
  state.pendingAction = null;
  if (!pending) return;
  const id = pending.kind;
  if (id === 'bell') ringBrassBell(state);
  else if (id === 'marlowe') meetMarlowe(state);
  else if (id === 'board') readNoticeBoard(state);
  else if (id === 'gate') meetGate(state);
  else if (id === 'rope') useRope(state);
  else if (id === 'lantern') pickUpLantern(state);
}

function meetMarlowe(state) {
  if (state.selected === 'lantern' && hasItem(state, 'lantern')) {
    returnLantern(state);
    return;
  }
  if (state.selected === 'letter' && hasItem(state, 'letter')) {
    deliverLetter(state);
    return;
  }
  talkToFerryman(state);
}

// The brass bell on the hut: one ring, and the gulls give up the lantern.
export function ringBrassBell(state) {
  state.sound.bell();
  if (state.flags.bellRung) {
    setToast(state, "The bell's echo fades over the water.");
    return;
  }
  state.flags.bellRung = true;
  scatterGulls(state);
  state.flags.lanternFound = true;
  setToast(state, 'The gulls scatter! Something blue glints on the bridge.');
}

export function scatterGulls(state) {
  state.sound.gulls();
  state.gulls.forEach((gull) => {
    gull.scattered = true;
    gull.vx = (gull.x < 480 ? -1 : 1) * (60 + Math.random() * 60);
    gull.vy = -70 - Math.random() * 50;
  });
}

export function pickUpLantern(state) {
  if (!state.flags.lanternFound || state.flags.lanternPicked) return;
  state.flags.lanternPicked = true;
  addItem(state, 'lantern');
  state.sound.pickup();
  setToast(state, 'Moon-Moth Lantern — brass and blue glass. Marlowe will want this back.');
}

// The letter, delivered at last. Marlowe reads it — and tells you why the
// lamp is dark.
export function deliverLetter(state) {
  if (!hasItem(state, 'letter')) return;
  removeItem(state, 'letter');
  state.flags.letterDelivered = true;
  rememberDeed(state, 'letter');
  state.sound.pickup();
  say(state, 'Ferryman Marlowe',
    "For me? ... 'Light the lamp tonight, whatever it takes.' Aye — but my lantern's gone, Wren. The gulls took her to the bridge. Ring the bell and they'll scatter.",
    [{ text: 'Ask about the lantern', action: 'lantern' }, { text: 'Leave', action: 'leave' }]);
}

// His lantern, returned. This is the deed Marlowe remembers.
export function returnLantern(state) {
  state.flags.lanternReturned = true;
  rememberDeed(state, 'lantern');
  state.sound.pickup();
  const rude = state.memory.includes('rude');
  say(state, 'Ferryman Marlowe',
    rude
      ? "You found her! Then the gate is yours, Wren — and I'll forget that rude word of yours. Use your brass key on the gate."
      : "You found her! Then the gate is yours, Wren. Take her back up — she'll light the lamp. Use your brass key on the gate.",
    [{ text: 'Leave', action: 'leave' }]);
}

// The locked lighthouse gate: the key, then the climb, then the lamp.
export function meetGate(state) {
  const f = state.flags;
  if (f.lampLit) {
    setToast(state, 'The lamp burns bright over Duskwick.');
    return;
  }
  if (!f.lanternReturned) {
    setToast(state, "Locked. Marlowe holds the gate — and he won't open it till his lantern's home.");
    return;
  }
  if (!f.gateUnlocked) {
    if (state.selected === 'key' || hasItem(state, 'key')) {
      useBrassKeyOnGate(state);
    } else {
      setToast(state, 'Locked. The brass key in your satchel should fit — select it first.');
    }
    return;
  }
  // Gate open: climb, and light the lamp with the lantern.
  lightTheLamp(state);
}

export function useBrassKeyOnGate(state) {
  state.flags.gateUnlocked = true;
  state.selected = null;
  state.sound.keyClick();
  setToast(state, 'The brass key turns. The gate swings open — the lamp waits above.');
}

export function lightTheLamp(state) {
  if (!hasItem(state, 'lantern')) {
    setToast(state, 'The lamp needs a flame — the Moon-Moth Lantern.');
    return;
  }
  state.flags.lampLit = true;
  state.sound.whoosh();
  state.sound.winStinger();
  state.screen = 'win';
  state.winTime = state.elapsed;
}

export function useRope(state) {
  if (state.flags.lampLit) {
    setToast(state, 'The ferry is ready — Duskwick wakes at dawn.');
  } else {
    setToast(state, 'The ferry will not cross a dark canal. Light the lamp first.');
  }
}
