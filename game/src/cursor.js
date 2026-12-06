// LANTERNWICK — cursor.js
// One job: the cursor says what answers back. Each hotspot has a verb and a
// label; the label follows the mouse, and the canvas cursor changes with it.

import { hoverLabel, hoverVerb } from './hotspots.js';

// CSS cursor for a hovered hotspot — the shape that answers the click.
export function cursorFor(spot, selected) {
  if (!spot) return 'default';
  if (selected) return 'pointer';
  const verb = hoverVerb(spot);
  if (verb === 'talk') return 'pointer';
  if (verb === 'read') return 'help';
  if (verb === 'pick up') return 'copy';
  return 'pointer';
}

// The label drawn beside the mouse: "Talk to Marlowe", "Unlock the gate".
export function drawCursorLabel(ctx, state) {
  if (state.screen !== 'play' || state.paused) return;
  const { x, y } = state.mouse;
  if (x < 0 || y < 0 || y > 520) return;
  const spot = state.hoverSpot || null;
  const label = spot ? hoverLabel(state, spot) : 'Walk here';
  const verb = spot ? hoverVerb(spot) : 'walk';
  ctx.save();
  ctx.font = 'bold 13px Georgia, serif';
  const text = `${verb} — ${label}`;
  const w = ctx.measureText(text).width + 18;
  let lx = x + 16;
  let ly = y - 26;
  if (lx + w > 956) lx = x - w - 12;
  if (ly < 36) ly = y + 20;
  ctx.fillStyle = 'rgba(20, 24, 34, 0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 24, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.7)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, lx + 9, ly + 13);
  ctx.restore();
}
