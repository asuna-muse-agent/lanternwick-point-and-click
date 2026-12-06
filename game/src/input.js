// LANTERNWICK — input.js
// One job: mouse and keyboard. Clicks route to the inventory strip, the
// dialogue choices, a hotspot (Wren walks there, the deed runs on arrival)
// or open ground (Wren just walks). P pauses, R restarts, M mutes.

import { hotspotAt } from './hotspots.js';
import { slotAt, selectItem } from './inventory.js';
import { chooseDialogue, closeDialogue } from './dialogue.js';
import { requestHotspot } from './puzzles.js';
import { walkTo } from './wren.js';
import { cursorFor } from './cursor.js';
import { resetState } from './scene.js';

export function attachInput(canvas, state, puzzles) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = toCanvas(event);
    state.mouse = pos;
    if (state.screen === 'play') {
      const spot = hotspotAt(state, pos.x, pos.y);
      state.hover = spot ? spot.id : null;
      state.hoverSpot = spot;
      canvas.style.cursor = cursorFor(spot, state.selected);
    }
  });

  canvas.addEventListener('click', (event) => {
    state.sound.unlock();
    state.sound.startMusic();
    const pos = toCanvas(event);
    handleClick(state, puzzles, pos.x, pos.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      state.sound.setMuted(state.muted);
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      resetState(state);
      return;
    }
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      if (state.screen === 'play') state.paused = !state.paused;
    }
  });
}

export function handleClick(state, puzzles, x, y) {
  if (state.screen === 'title') {
    state.screen = 'play';
    state.sound.click();
    return;
  }
  if (state.screen === 'win') {
    resetState(state);
    return;
  }
  if (state.screen !== 'play' || state.paused) return;

  // Dialogue choices first: they are buttons on top of the scene.
  if (state.dialogue) {
    const choice = choiceAt(state, x, y);
    if (choice) {
      state.sound.click();
      chooseDialogue(state, choice.action, puzzles);
      return;
    }
    // Clicking outside the box dismisses it.
    if (y < 36 || y > 244 || x < 36 || x > 924) closeDialogue(state);
    return;
  }

  // Inventory strip.
  const slot = slotAt(state, x, y);
  if (slot) {
    selectItem(state, slot);
    state.sound.click();
    return;
  }

  // A hotspot: walk there, deed on arrival.
  const spot = hotspotAt(state, x, y);
  if (spot) {
    state.sound.click();
    requestHotspot(state, spot.id);
    return;
  }

  // Open ground: just walk (the quay band, never into the water).
  if (y < 515) {
    walkTo(state.wren, x, Math.max(385, Math.min(418, y)));
    state.pendingAction = null;
  }
}

// Dialogue choice rows live in the dialogue box (drawn by main.js): box at
// y=40, rows start at y=124, each 22px tall. Must match the drawing code exactly.
export function choiceAt(state, x, y) {
  if (!state.dialogue) return null;
  const choices = state.dialogue.choices;
  for (let i = 0; i < choices.length; i += 1) {
    const rowY = 124 + i * 22;
    if (x >= 54 && x <= 906 && y >= rowY - 2 && y <= rowY + 18) return choices[i];
  }
  return null;
}
