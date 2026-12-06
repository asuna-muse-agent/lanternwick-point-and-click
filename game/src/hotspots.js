// LANTERNWICK — hotspots.js
// One job: the five places (plus the found lantern) a player can click.
// Which ones show, what they are called, where they are, and the glow and
// label that make them look usable — in a screenshot as much as in play.

import { HOTSPOTS } from './config.js';

export function visibleHotspots(state) {
  const f = state.flags;
  return Object.values(HOTSPOTS).filter((spot) => {
    if (spot.id === 'lantern') return f.lanternFound && !f.lanternPicked;
    return true;
  });
}

export function hotspotAt(state, x, y) {
  const spots = visibleHotspots(state);
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const spot = spots[i];
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

// The label the cursor shows: what will happen if you click here.
export function hoverLabel(state, spot) {
  if (!spot) return null;
  const f = state.flags;
  if (spot.id === 'gate') {
    if (f.lampLit) return 'Lighthouse Gate — the lamp burns';
    if (!f.lanternReturned) return 'Lighthouse Gate — locked';
    if (!f.gateUnlocked) return 'Unlock the gate (Brass Key)';
    return 'Climb to the lamp';
  }
  if (spot.id === 'marlowe') {
    if (state.selected === 'lantern') return 'Return the lantern to Marlowe';
    if (state.selected === 'letter') return 'Deliver the letter to Marlowe';
    return 'Talk to Marlowe';
  }
  if (spot.id === 'bell') return f.bellRung ? 'Brass Bell — rung' : 'Ring the Brass Bell';
  if (spot.id === 'board') return 'Read the Notice Board';
  if (spot.id === 'rope') return f.lampLit ? 'Ferry Rope — ready to cross' : 'Ferry Rope — the canal is dark';
  if (spot.id === 'lantern') return 'Pick up the Moon-Moth Lantern';
  return spot.name;
}

// The verb the cursor shows for a hotspot: talk, use, ring, read, pick up.
export function hoverVerb(spot) {
  if (!spot) return 'walk';
  if (spot.id === 'marlowe') return 'talk';
  if (spot.id === 'lantern') return 'pick up';
  if (spot.id === 'board') return 'read';
  if (spot.id === 'bell') return 'ring';
  return 'use';
}

// Pulsing gold rings and always-on name pills, so every hotspot reads as
// usable at a glance — even shrunk to a contact sheet.
export function drawHotspots(ctx, state, time) {
  const spots = visibleHotspots(state);
  for (const spot of spots) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + spot.x);
    const hovered = state.hover === spot.id;
    const r = spot.r + (hovered ? 6 : 0) + pulse * 3;
    ctx.save();
    ctx.strokeStyle = hovered ? 'rgba(255, 215, 106, 0.95)' : 'rgba(255, 215, 106, 0.55)';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small sparkle marker above each hotspot, so it reads as clickable.
    const sx = spot.x;
    const sy = spot.y - spot.r - 12 + Math.sin(time * 2 + spot.x) * 2;
    drawSparkle(ctx, sx, sy, 5 + pulse * 2);
    // Name pill — above the ring when it would clip the inventory strip.
    ctx.font = 'bold 12px Georgia, serif';
    const label = spot.name;
    const w = ctx.measureText(label).width + 16;
    const lx = Math.max(4, Math.min(960 - w - 4, spot.x - w / 2));
    let ly = spot.y + spot.r + 6;
    if (ly + 20 > 518) ly = spot.y - spot.r - 26;
    ctx.fillStyle = 'rgba(20, 24, 34, 0.82)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, 20, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 215, 106, 0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + w / 2, ly + 11);
    ctx.restore();
  }
}

export function drawSparkle(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.quadraticCurveTo(0, 0, 0, size);
  ctx.quadraticCurveTo(0, 0, -size, 0);
  ctx.quadraticCurveTo(0, 0, 0, -size);
  ctx.fill();
  ctx.restore();
}
