// LANTERNWICK — main.js
// One job: the game loop and every screen around the scene — title, play
// (objective bar, toast, dialogue box, inventory), pause, and the win screen.
// ?shot=scene|dialogue|puzzle|ending renders one fixed frame for screenshots.

import { VIEW, HOTSPOTS, OBJECTIVE_START, OBJECTIVE_LAMP, WIN_LINE } from './config.js';
import { createState, update, resetState, formatTime } from './scene.js';
import { drawScene } from './painter.js';
import { drawWren } from './wren.js';
import { drawHotspots } from './hotspots.js';
import { drawInventory } from './inventory.js';
import { drawCursorLabel } from './cursor.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { SoundEngine } from './audio.js';
import * as puzzles from './puzzles.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shotName = params.get('shot');
const shotMode = Boolean(shotName);

const silentSound = {
  unlock() {}, startMusic() {}, stopMusic() {}, setMuted() {},
  click() {}, bell() {}, gulls() {}, keyClick() {}, whoosh() {},
  pickup() {}, winStinger() {}, tone() {},
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createState(seed);
state.sound = shotMode ? silentSound : new SoundEngine();
state.hotspotById = (id) => HOTSPOTS[id] || null;
state.shotMode = shotMode;

attachInput(canvas, state, puzzles);

if (shotMode) {
  stageShot(shotName, state);
  render(state);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(state, dt);
    render(state);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// For the playtest harness (and curious players): the live state.
window.__lanternwick = { state, version: 'lanternwick-v1' };

function render(state) {
  drawScene(ctx, state, state.time);
  if (state.screen !== 'title') drawWren(ctx, state.wren, state.time);
  if (state.screen === 'play') drawHotspots(ctx, state, state.time);
  drawObjective(ctx, state);
  drawToast(ctx, state);
  if (state.screen === 'play' && state.dialogue) drawDialogueBox(ctx, state);
  drawInventory(ctx, state);
  if (state.screen === 'play') drawCursorLabel(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'win') drawWin(ctx, state);
  if (state.paused && state.screen === 'play') drawPaused(ctx);
  updateStatusLine(state);
}

function drawObjective(ctx, state) {
  ctx.fillStyle = 'rgba(16, 20, 30, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, 32);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const objective = state.flags.lampLit
    ? 'The lamp burns — Duskwick wakes!'
    : state.flags.gateUnlocked
      ? OBJECTIVE_LAMP
      : OBJECTIVE_START;
  ctx.fillText(`LANTERNWICK  ·  ${objective}`, 14, 17);
  ctx.fillStyle = '#c9b896';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${formatTime(state.elapsed)}   P pause · R restart · M mute`, VIEW.width - 14, 17);
}

function drawToast(ctx, state) {
  if (!state.toast || state.time > state.toastUntil) return;
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 28;
  const x = (VIEW.width - w) / 2;
  ctx.fillStyle = 'rgba(20, 24, 34, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, 42, w, 30, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, VIEW.width / 2, 58);
  ctx.restore();
}

// The dialogue box: speaker name, the line, and clickable choices. It sits
// across the TOP of the scene (below the objective bar) so Wren, Marlowe and
// the hotspots stay visible below it. Geometry shared with input.js
// choiceAt: rows start at y=124, step 22.
function drawDialogueBox(ctx, state) {
  const box = { x: 40, y: 40, w: 880, h: 200 };
  ctx.save();
  ctx.fillStyle = 'rgba(24, 20, 14, 0.94)';
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.dialogue.speaker, box.x + 20, box.y + 20);
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(box.x + 20, box.y + 34);
  ctx.lineTo(box.x + box.w - 20, box.y + 34);
  ctx.stroke();
  const lines = wrapText(ctx, state.dialogue.line, box.w - 40, '16px Georgia, serif');
  ctx.fillStyle = '#f4ead2';
  ctx.font = '16px Georgia, serif';
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, box.x + 20, box.y + 52 + i * 18);
  });
  state.dialogue.choices.forEach((choice, i) => {
    const rowY = box.y + 84 + i * 22;
    ctx.fillStyle = 'rgba(255, 215, 106, 0.12)';
    ctx.fillRect(box.x + 14, rowY - 2, box.w - 28, 20);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`▸  ${choice.text}`, box.x + 24, rowY + 8);
  });
  ctx.restore();
}

function wrapText(ctx, text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 26, 0.55)';
  ctx.fillRect(0, 32, VIEW.width, 488);
  ctx.fillStyle = 'rgba(20, 24, 34, 0.92)';
  ctx.beginPath();
  ctx.roundRect(130, 110, 700, 300, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('LANTERNWICK', 480, 180);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The last letter of Duskwick', 480, 222);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('You are Wren, post-runner of the canal town. One letter', 480, 268);
  ctx.fillText('remains — and the lighthouse has gone dark.', 480, 292);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('WIN: deliver the letter and light the lamp', 480, 332);
  ctx.fillStyle = '#c9b896';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click to begin  ·  P pause · R restart · M mute', 480, 372);
  ctx.restore();
}

function drawWin(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 26, 0.45)';
  ctx.fillRect(0, 32, VIEW.width, 488);
  ctx.fillStyle = 'rgba(20, 24, 34, 0.94)';
  ctx.beginPath();
  ctx.roundRect(130, 110, 700, 300, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('DUSKWICK WAKES', 480, 180);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText(WIN_LINE, 480, 222);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Marlowe has his lantern. The gate stands open.', 480, 268);
  ctx.fillText('The ferry crosses at dawn — the town is awake.', 480, 292);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`Finished in ${formatTime(state.winTime)}`, 480, 332);
  ctx.fillStyle = '#c9b896';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Press R or click to play again', 480, 372);
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 26, 0.6)';
  ctx.fillRect(0, 32, VIEW.width, 488);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', VIEW.width / 2, 280);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Press P to resume', VIEW.width / 2, 320);
  ctx.restore();
}

function updateStatusLine(state) {
  const el = document.getElementById('status');
  if (!el) return;
  const screen = state.screen === 'title' ? 'Title screen. Click to begin.'
    : state.screen === 'win' ? 'You win! Duskwick wakes.'
    : state.dialogue ? `${state.dialogue.speaker}: ${state.dialogue.line}`
    : state.toast || 'Explore Duskwick. Click a hotspot to walk there.';
  if (el.textContent !== screen) el.textContent = screen;
}

// Re-exported for the input layer's restart path.
export { resetState };
