// LANTERNWICK — painter.js
// One job: the painted scene. Layered canvas gradients and shapes — no stock
// art, no images: a warm dusk canal with the lighthouse as the focal point,
// bright enough to read when shrunk to a contact sheet.

import { COLORS, SCENE_BOTTOM } from './config.js';

export function drawScene(ctx, state, time) {
  const W = 960;
  const H = SCENE_BOTTOM;
  const f = state.flags;

  // --- Sky: deep teal down to amber dusk. ---
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.55, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 300);

  // Stars, seeded so screenshots are deterministic.
  ctx.fillStyle = 'rgba(255, 244, 214, 0.9)';
  for (const star of state.stars) {
    const tw = 0.5 + 0.5 * Math.sin(time * 1.5 + star.phase);
    ctx.globalAlpha = 0.35 + 0.55 * tw;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;

  // Moon.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(120, 70, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 234, 208, 0.25)';
  ctx.beginPath();
  ctx.arc(120, 70, 36, 0, Math.PI * 2);
  ctx.fill();

  // --- Distant town: warm windows along the horizon. ---
  drawTown(ctx, state);

  // --- Lighthouse (right, the focal point). ---
  drawLighthouse(ctx, state, time);

  // --- Canal water, lower half. ---
  const water = ctx.createLinearGradient(0, 420, 0, H);
  water.addColorStop(0, COLORS.waterLight);
  water.addColorStop(1, COLORS.waterDeep);
  ctx.fillStyle = water;
  ctx.fillRect(0, 420, W, H - 420);
  // Water shimmer.
  ctx.strokeStyle = 'rgba(255, 210, 122, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const y = 438 + i * 13;
    const offset = Math.sin(time * 0.8 + i * 1.7) * 8;
    ctx.beginPath();
    ctx.moveTo(40 + offset, y);
    ctx.lineTo(220 + offset, y);
    ctx.stroke();
  }
  // Lighthouse beam reflection when lit.
  if (f.lampLit) {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.18)';
    ctx.beginPath();
    ctx.moveTo(800, 420);
    ctx.lineTo(880, 420);
    ctx.lineTo(940, 520);
    ctx.lineTo(740, 520);
    ctx.closePath();
    ctx.fill();
  }

  // --- Cobblestone quay. ---
  ctx.fillStyle = '#7d7466';
  ctx.fillRect(0, 360, W, 60);
  ctx.fillStyle = '#6b6455';
  for (let x = 0; x < W; x += 46) {
    ctx.fillRect(x + 8, 372, 30, 4);
    ctx.fillRect(x + 26, 392, 30, 4);
  }

  // --- Stone bridge over the canal (centre). ---
  drawBridge(ctx);

  // --- Ferryman's hut (left) with warm windows and the brass bell. ---
  drawHut(ctx, state, time);

  // --- Notice board. ---
  drawBoard(ctx);

  // --- Moored ferry with its rope. ---
  drawFerry(ctx, state, time);

  // --- Gulls (gone once scattered). ---
  drawGulls(ctx, state, time);

  // --- The found lantern, glinting on the bridge. ---
  if (f.lanternFound && !f.lanternPicked) {
    const glint = 0.6 + 0.4 * Math.sin(time * 4);
    ctx.save();
    ctx.translate(432, 388);
    ctx.fillStyle = `rgba(159, 216, 255, ${0.5 + 0.4 * glint})`;
    ctx.beginPath();
    ctx.arc(0, 0, 14 + glint * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9fd8ff';
    ctx.beginPath();
    ctx.moveTo(-7, -10);
    ctx.lineTo(7, -10);
    ctx.lineTo(10, 8);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff6c9';
    ctx.beginPath();
    ctx.arc(0, -1, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- Marlowe, the ferryman, waiting by the quay. ---
  drawMarlowe(ctx, state, time);
}

function drawTown(ctx, state) {
  for (const house of state.town) {
    ctx.fillStyle = house.color;
    ctx.fillRect(house.x, house.y, house.w, house.h);
    ctx.fillStyle = '#a34d2e';
    ctx.beginPath();
    ctx.moveTo(house.x - 3, house.y);
    ctx.lineTo(house.x + house.w / 2, house.y - 12);
    ctx.lineTo(house.x + house.w + 3, house.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.windowWarm;
    ctx.fillRect(house.x + 8, house.y + 10, 8, 10);
    if (house.w > 40) ctx.fillRect(house.x + house.w - 16, house.y + 10, 8, 10);
  }
}

function drawLighthouse(ctx, state, time) {
  const f = state.flags;
  const x = 800;
  // Tower.
  ctx.fillStyle = COLORS.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x, 330);
  ctx.lineTo(x + 12, 110);
  ctx.lineTo(x + 68, 110);
  ctx.lineTo(x + 80, 330);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = COLORS.lighthouseRed;
  ctx.fillRect(x + 6, 190, 68, 22);
  ctx.fillRect(x + 9, 260, 62, 22);
  // Lamp room.
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(x + 16, 78, 48, 34);
  if (f.lampLit) {
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(x + 20, 82, 40, 26);
    // Beam — the focal light of the whole scene.
    const flicker = 0.85 + 0.15 * Math.sin(time * 5);
    ctx.save();
    ctx.globalAlpha = 0.55 * flicker;
    ctx.fillStyle = COLORS.beam;
    ctx.beginPath();
    ctx.moveTo(x + 40, 95);
    ctx.lineTo(120, 30);
    ctx.lineTo(120, 160);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.35)';
    ctx.beginPath();
    ctx.arc(x + 40, 95, 34, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(x + 20, 82, 40, 26);
    ctx.fillStyle = '#6b7280';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DARK', x + 40, 100);
  }
  // Roof.
  ctx.fillStyle = '#1c2430';
  ctx.beginPath();
  ctx.moveTo(x + 10, 78);
  ctx.lineTo(x + 40, 52);
  ctx.lineTo(x + 70, 78);
  ctx.closePath();
  ctx.fill();
  // Gate at the tower foot.
  ctx.fillStyle = f.gateUnlocked ? '#5d3d22' : '#3a2f22';
  ctx.fillRect(x - 18, 300, 44, 60);
  ctx.strokeStyle = f.gateUnlocked ? COLORS.gold : '#8d8578';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 18, 300, 44, 60);
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 4, 300);
  ctx.lineTo(x + 4, 360);
  ctx.stroke();
  if (!f.gateUnlocked) {
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(x + 4, 330, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBridge(ctx) {
  ctx.fillStyle = COLORS.stone;
  ctx.beginPath();
  ctx.moveTo(350, 400);
  ctx.quadraticCurveTo(455, 330, 560, 400);
  ctx.lineTo(560, 424);
  ctx.quadraticCurveTo(455, 356, 350, 424);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLORS.stoneDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(350, 400);
  ctx.quadraticCurveTo(455, 330, 560, 400);
  ctx.stroke();
  // Arch shadow over the water.
  ctx.fillStyle = 'rgba(10, 18, 30, 0.45)';
  ctx.beginPath();
  ctx.ellipse(455, 415, 42, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHut(ctx, state, time) {
  // Walls.
  ctx.fillStyle = COLORS.hutWall;
  ctx.fillRect(60, 250, 150, 130);
  // Roof.
  ctx.fillStyle = COLORS.roof;
  ctx.beginPath();
  ctx.moveTo(48, 252);
  ctx.lineTo(135, 200);
  ctx.lineTo(222, 252);
  ctx.closePath();
  ctx.fill();
  // Warm windows.
  ctx.fillStyle = COLORS.windowWarm;
  ctx.fillRect(80, 285, 26, 30);
  ctx.fillRect(164, 285, 26, 30);
  ctx.strokeStyle = '#5d3d22';
  ctx.lineWidth = 2;
  ctx.strokeRect(80, 285, 26, 30);
  ctx.strokeRect(164, 285, 26, 30);
  // Door.
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(122, 310, 30, 70);
  // Bell post + brass bell — the hotspot.
  ctx.fillStyle = COLORS.wood;
  ctx.fillRect(146, 170, 8, 46);
  const swing = state.flags.bellRung ? 0 : Math.sin(time * 1.2) * 0.06;
  ctx.save();
  ctx.translate(150, 205);
  ctx.rotate(swing);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-16, 8);
  ctx.quadraticCurveTo(-14, -16, 0, -18);
  ctx.quadraticCurveTo(14, -16, 16, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(0, 10, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBoard(ctx) {
  ctx.fillStyle = COLORS.wood;
  ctx.fillRect(512, 300, 8, 80);
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(480, 262, 80, 48);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(486, 268, 68, 36);
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(492, 280);
  ctx.lineTo(548, 280);
  ctx.moveTo(492, 290);
  ctx.lineTo(540, 290);
  ctx.moveTo(492, 300);
  ctx.lineTo(548, 300);
  ctx.stroke();
  ctx.fillStyle = '#b8452e';
  ctx.beginPath();
  ctx.arc(520, 274, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawFerry(ctx, state, time) {
  const bob = Math.sin(time * 1.1) * 2;
  ctx.save();
  ctx.translate(640, 448 + bob);
  // Hull.
  ctx.fillStyle = '#5d3d22';
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.quadraticCurveTo(0, 22, 70, 0);
  ctx.lineTo(58, -14);
  ctx.lineTo(-58, -14);
  ctx.closePath();
  ctx.fill();
  // Cabin + lantern.
  ctx.fillStyle = COLORS.hutWall;
  ctx.fillRect(-26, -38, 52, 26);
  ctx.fillStyle = COLORS.windowWarm;
  ctx.fillRect(-18, -32, 12, 12);
  ctx.fillRect(6, -32, 12, 12);
  // Mooring rope to the quay.
  ctx.strokeStyle = '#c9b896';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.quadraticCurveTo(20, 26, 8, 34);
  ctx.stroke();
  ctx.restore();
}

function drawGulls(ctx, state, time) {
  for (const gull of state.gulls) {
    if (gull.gone) continue;
    const flap = Math.sin(time * 6 + gull.phase) * 4;
    ctx.strokeStyle = '#f4ead2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gull.x - 9, gull.y + flap);
    ctx.quadraticCurveTo(gull.x, gull.y - 3, gull.x, gull.y);
    ctx.quadraticCurveTo(gull.x, gull.y - 3, gull.x + 9, gull.y + flap);
    ctx.stroke();
  }
}

function drawMarlowe(ctx, state, time) {
  const x = 330;
  const y = 400;
  const bob = Math.sin(time * 1.2) * 1;
  ctx.save();
  ctx.translate(x, y - bob);
  // Shadow.
  ctx.fillStyle = 'rgba(10, 14, 24, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long coat.
  ctx.fillStyle = COLORS.marloweCoat;
  ctx.beginPath();
  ctx.moveTo(-12, -48);
  ctx.quadraticCurveTo(0, -54, 12, -48);
  ctx.lineTo(15, -4);
  ctx.lineTo(-15, -4);
  ctx.closePath();
  ctx.fill();
  // Head + wide hat.
  ctx.fillStyle = '#d9b48a';
  ctx.beginPath();
  ctx.arc(0, -56, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2418';
  ctx.beginPath();
  ctx.ellipse(0, -62, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -74, 18, 12);
  // Beard.
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.moveTo(-7, -52);
  ctx.quadraticCurveTo(0, -38, 7, -52);
  ctx.quadraticCurveTo(0, -46, -7, -52);
  ctx.fill();
  // Lantern pole in hand.
  ctx.strokeStyle = '#5d3d22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -40);
  ctx.lineTo(20, -70);
  ctx.stroke();
  ctx.fillStyle = state.flags.lanternReturned ? '#9fd8ff' : '#4a3d28';
  ctx.beginPath();
  ctx.moveTo(14, -72);
  ctx.lineTo(26, -72);
  ctx.lineTo(28, -60);
  ctx.lineTo(12, -60);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
