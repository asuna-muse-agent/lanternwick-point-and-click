// LANTERNWICK — wren.js
// One job: Wren, the player character — a readable silhouette (red scarf,
// satchel, dark coat) who walks to the clicked hotspot at once, with a
// little bob so the walk reads in a still frame too.

import { WREN_SPEED } from './config.js';

export function createWren(x, y) {
  return { x, y, tx: x, ty: y, walking: false, dir: 1, bob: 0 };
}

export function walkTo(wren, x, y) {
  wren.tx = x;
  wren.ty = y;
  wren.walking = true;
}

// Step the walk. Returns true the moment Wren arrives.
export function stepWalk(wren, dt) {
  if (!wren.walking) return false;
  const dx = wren.tx - wren.x;
  const dy = wren.ty - wren.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 3) {
    wren.x = wren.tx;
    wren.y = wren.ty;
    wren.walking = false;
    wren.bob = 0;
    return true;
  }
  const step = Math.min(dist, WREN_SPEED * dt);
  wren.x += (dx / dist) * step;
  wren.y += (dy / dist) * step;
  wren.dir = dx >= 0 ? 1 : -1;
  wren.bob += dt * 10;
  return false;
}

export function drawWren(ctx, wren, time) {
  const bob = wren.walking ? Math.abs(Math.sin(wren.bob)) * 3 : Math.sin(time * 1.5) * 1;
  const x = wren.x;
  const y = wren.y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(wren.dir, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(10, 14, 24, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat.
  ctx.fillStyle = '#2b3a55';
  ctx.beginPath();
  ctx.moveTo(-9, -34);
  ctx.quadraticCurveTo(0, -40, 9, -34);
  ctx.lineTo(12, -6);
  ctx.lineTo(-12, -6);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -42, 8, 0, Math.PI * 2);
  ctx.fill();
  // Hair.
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(0, -44, 8, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -44, 4, 8);
  // Red scarf — the silhouette that reads at a glance.
  ctx.fillStyle = '#c1272d';
  ctx.fillRect(-9, -36, 18, 5);
  ctx.beginPath();
  ctx.moveTo(6, -32);
  ctx.quadraticCurveTo(14 + Math.sin(time * 3) * 2, -26, 12, -18);
  ctx.lineTo(6, -22);
  ctx.closePath();
  ctx.fill();
  // Satchel.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-16, -22, 9, 11);
  ctx.strokeStyle = '#5d3d22';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-16, -22, 9, 11);
  // Legs.
  const legSwing = wren.walking ? Math.sin(wren.bob) * 5 : 0;
  ctx.strokeStyle = '#1c2430';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-3, -6);
  ctx.lineTo(-3 + legSwing, 0);
  ctx.moveTo(3, -6);
  ctx.lineTo(3 - legSwing, 0);
  ctx.stroke();
  ctx.restore();
}
