// Render: the whole painted scene on one canvas — cottage wall, storm
// window, fireplace, shelf, Bram, table with the brass lantern, the
// sea-chest — plus the dialogue box and the two-object inventory strip.
// Everything is drawn procedurally (no image files); rain, fire and dust
// come from the seeded scatter so a shot is pixel-deterministic.
import { W, H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, PALETTE, HOTSPOTS, ITEMS } from './config.js';
import { scatter } from './random.js';
import { lampLabel } from './world.js';

const RAIN = scatter(7, 90);
const DUST = scatter(21, 40);
const EMBERS = scatter(33, 26);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = Math.max(2, s / 16);
  ctx.strokeStyle = '#2b2118';
  if (id === 'brass-key') {
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = s / 10;
    ctx.beginPath();
    ctx.arc(-s * 0.18, 0, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.42, 0);
    ctx.moveTo(s * 0.3, 0);
    ctx.lineTo(s * 0.3, s * 0.16);
    ctx.moveTo(s * 0.42, 0);
    ctx.lineTo(s * 0.42, s * 0.16);
    ctx.stroke();
  } else if (id === 'tinderbox') {
    ctx.fillStyle = '#7a5233';
    rr(ctx, -s * 0.4, -s * 0.28, s * 0.8, s * 0.56, s * 0.08);
    ctx.fill();
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = s / 12;
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.28);
    ctx.lineTo(s * 0.25, -s * 0.28);
    ctx.stroke();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.arc(s * 0.28, -s * 0.34, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'letter') {
    ctx.fillStyle = '#efe3c2';
    ctx.fillRect(-s * 0.32, -s * 0.4, s * 0.64, s * 0.8);
    ctx.strokeStyle = '#8a6b4f';
    ctx.lineWidth = s / 18;
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, -s * 0.18);
    ctx.lineTo(s * 0.2, -s * 0.18);
    ctx.moveTo(-s * 0.2, 0);
    ctx.lineTo(s * 0.2, 0);
    ctx.moveTo(-s * 0.2, s * 0.18);
    ctx.lineTo(s * 0.05, s * 0.18);
    ctx.stroke();
    ctx.fillStyle = '#a33';
    ctx.beginPath();
    ctx.arc(s * 0.2, s * 0.28, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'wick') {
    ctx.strokeStyle = '#efe3c2';
    ctx.lineWidth = s / 9;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.3);
    ctx.quadraticCurveTo(0, -s * 0.35, s * 0.3, s * 0.25);
    ctx.stroke();
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(-s * 0.38, s * 0.26, s * 0.2, s * 0.12);
  } else if (id === 'oil-can') {
    ctx.fillStyle = '#5e6b73';
    rr(ctx, -s * 0.3, -s * 0.2, s * 0.6, s * 0.5, s * 0.08);
    ctx.fill();
    ctx.fillStyle = '#3d464c';
    ctx.fillRect(-s * 0.3, -s * 0.38, s * 0.22, s * 0.2);
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = s / 12;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.1);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.15, s * 0.45, -s * 0.4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWindow(ctx, world) {
  const lit = world.stage >= 5;
  const t = world.elapsed;
  // Frame
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(962, 58, 264, 280);
  // Storm sky + sea
  const sky = ctx.createLinearGradient(0, 64, 0, 332);
  sky.addColorStop(0, lit ? '#3a5a74' : '#16283a');
  sky.addColorStop(1, lit ? '#7a9ab0' : '#1d3a4d');
  ctx.fillStyle = sky;
  ctx.fillRect(972, 68, 244, 260);
  // Moon / clouds
  ctx.fillStyle = 'rgba(220, 230, 240, 0.75)';
  ctx.beginPath();
  ctx.arc(1050, 108, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 140, 160, 0.5)';
  ctx.beginPath();
  ctx.ellipse(1140, 96, 52, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1010, 140, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sea
  ctx.fillStyle = PALETTE.seaDark;
  ctx.fillRect(972, 220, 244, 108);
  ctx.strokeStyle = 'rgba(180, 210, 230, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 236 + i * 18;
    ctx.beginPath();
    for (let x = 972; x <= 1216; x += 12) {
      const yy = y + Math.sin((x + i * 40 + t * 30) / 34) * 4;
      if (x === 972) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Headland + lighthouse
  ctx.fillStyle = '#0c1620';
  ctx.beginPath();
  ctx.moveTo(972, 328);
  ctx.lineTo(972, 268);
  ctx.lineTo(1060, 250);
  ctx.lineTo(1150, 276);
  ctx.lineTo(1216, 268);
  ctx.lineTo(1216, 328);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8d2c4';
  ctx.fillRect(1108, 176, 18, 78);
  ctx.fillStyle = '#a33';
  ctx.fillRect(1108, 196, 18, 10);
  ctx.fillStyle = '#222';
  ctx.fillRect(1104, 166, 26, 12);
  // Beam when lit: sweeps slowly, fixed angle in shot mode (elapsed 0).
  if (lit) {
    const ang = -0.5 + Math.sin(t * 0.4) * 0.25;
    ctx.save();
    ctx.translate(1117, 172);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -220, 0);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.85)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(-220, -42);
    ctx.lineTo(-220, 42);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(1117, 172, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain streaks (seeded, drift with elapsed)
  ctx.strokeStyle = 'rgba(200, 220, 240, 0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < RAIN.length; i += 2) {
    const rx = 972 + RAIN[i] * 244;
    const ry = 68 + ((RAIN[i + 1] * 260 + t * 160) % 260);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 14);
    ctx.stroke();
  }
  // Mullions
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(1088, 68, 10, 260);
  ctx.fillRect(972, 196, 244, 10);
}

function drawFireplace(ctx, world) {
  const flick = 0.85 + Math.sin(world.elapsed * 7) * 0.08 + Math.sin(world.elapsed * 13) * 0.07;
  // Stone surround
  ctx.fillStyle = '#6f6a63';
  ctx.fillRect(40, 300, 220, 276);
  ctx.fillStyle = '#7d7870';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillRect(48 + c * 54, 308 + r * 34, 48, 28);
    }
  }
  // Firebox
  ctx.fillStyle = '#1c1210';
  ctx.fillRect(84, 400, 132, 140);
  // Glow
  const glow = ctx.createRadialGradient(150, 500, 8, 150, 500, 120);
  glow.addColorStop(0, `rgba(255, 154, 60, ${0.55 * flick})`);
  glow.addColorStop(1, 'rgba(255, 154, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(40, 380, 220, 196);
  // Logs + flames
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(104, 516, 92, 14);
  ctx.fillStyle = '#3a2110';
  ctx.fillRect(112, 504, 76, 12);
  ctx.fillStyle = PALETTE.fire;
  ctx.beginPath();
  ctx.moveTo(120, 516);
  ctx.quadraticCurveTo(130, 470 * flick + 20, 150, 462);
  ctx.quadraticCurveTo(172, 480, 180, 516);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.moveTo(134, 516);
  ctx.quadraticCurveTo(142, 486, 150, 480);
  ctx.quadraticCurveTo(160, 492, 166, 516);
  ctx.closePath();
  ctx.fill();
  // Embers
  ctx.fillStyle = 'rgba(255, 180, 80, 0.9)';
  for (let i = 0; i < EMBERS.length; i += 2) {
    const ex = 100 + EMBERS[i] * 100;
    const ey = 520 - ((EMBERS[i + 1] * 60 + world.elapsed * 24) % 60);
    ctx.fillRect(ex, ey, 2, 2);
  }
  // Mantel
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(32, 288, 236, 16);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(70, 262, 14, 26);
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(200, 256, 34, 32);
}

function drawShelf(ctx, world) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(52, 156, 260, 12);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(52, 78, 260, 10);
  // Jars
  ctx.fillStyle = '#8a7a5a';
  ctx.fillRect(70, 118, 34, 38);
  ctx.fillStyle = '#6b7a5a';
  ctx.fillRect(116, 122, 30, 34);
  ctx.fillStyle = '#7a5a6b';
  ctx.fillRect(158, 116, 30, 40);
  // Oil can on the shelf until Bram hands it over (stage 2).
  if (world.stage < 2) {
    drawItemIcon(ctx, 'oil-can', 258, 132, 44);
  } else {
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(258, 140, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Rope + chart on the wall
  ctx.strokeStyle = '#a8895a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(52, 200);
  ctx.quadraticCurveTo(120, 230, 180, 204);
  ctx.stroke();
}

function drawBram(ctx, world) {
  const x = 330;
  const lit = world.stage >= 5;
  // Warm light pool under him when the lamp burns
  if (lit) {
    const g = ctx.createRadialGradient(405, 480, 10, 405, 480, 150);
    g.addColorStop(0, 'rgba(255, 210, 120, 0.28)');
    g.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(260, 340, 290, 236);
  }
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(405, 566, 62, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oilskin coat
  ctx.fillStyle = '#2e4a3f';
  ctx.beginPath();
  ctx.moveTo(368, 300);
  ctx.lineTo(442, 300);
  ctx.lineTo(458, 560);
  ctx.lineTo(352, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#243a32';
  ctx.fillRect(398, 300, 14, 260);
  // Brass buttons
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(405, 330 + i * 42, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms: one holds a mug, one rests — after stage 2 he holds the letter.
  ctx.strokeStyle = '#2e4a3f';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(372, 330);
  ctx.lineTo(336, 420);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(438, 330);
  ctx.lineTo(470, 410);
  ctx.stroke();
  // Mug in left hand
  ctx.fillStyle = '#8a6b4f';
  ctx.fillRect(324, 412, 22, 26);
  // Head + beard + cap
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(405, 268, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(378, 276);
  ctx.quadraticCurveTo(405, 330, 432, 276);
  ctx.quadraticCurveTo(418, 296, 405, 296);
  ctx.quadraticCurveTo(392, 296, 378, 276);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e4a3f';
  ctx.beginPath();
  ctx.arc(405, 252, 31, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(372, 246, 66, 10);
  // Eyes
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(394, 266, 3, 0, Math.PI * 2);
  ctx.arc(416, 266, 3, 0, Math.PI * 2);
  ctx.fill();
  // Letter in his hand after stage 2
  if (world.stage >= 2) {
    ctx.save();
    ctx.translate(474, 402);
    ctx.rotate(0.3);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(-14, -20, 28, 40);
    ctx.strokeStyle = '#8a6b4f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(8, -8);
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.moveTo(-8, 8);
    ctx.lineTo(2, 8);
    ctx.stroke();
    ctx.restore();
  }
}

function drawTableAndLantern(ctx, world) {
  // Table
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(560, 448, 340, 18);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(560, 448, 340, 6);
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(580, 466, 16, 94);
  ctx.fillRect(864, 466, 16, 94);
  // Chart + compass on the table
  ctx.fillStyle = PALETTE.parchment;
  ctx.save();
  ctx.translate(840, 420);
  ctx.rotate(-0.12);
  ctx.fillRect(-40, -26, 80, 52);
  ctx.strokeStyle = '#8a6b4f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-30, 10);
  ctx.quadraticCurveTo(0, -14, 30, 8);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(596, 428, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(596, 414);
  ctx.lineTo(596, 442);
  ctx.moveTo(582, 428);
  ctx.lineTo(610, 428);
  ctx.stroke();
  // Lantern (hotspot centre ~693, 375)
  const lx = 693;
  const ly = 448;
  const lit = world.stage >= 5;
  if (lit) {
    const g = ctx.createRadialGradient(lx, ly - 70, 6, lx, ly - 70, 190);
    g.addColorStop(0, 'rgba(255, 215, 110, 0.5)');
    g.addColorStop(1, 'rgba(255, 215, 110, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 190, ly - 260, 380, 380);
  }
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(lx, ly + 2, 46, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Base + glass + cap + handle
  ctx.fillStyle = '#8a6b2f';
  ctx.fillRect(lx - 34, ly - 14, 68, 14);
  ctx.fillStyle = lit ? '#ffe9a8' : '#c9b48a';
  ctx.beginPath();
  ctx.moveTo(lx - 26, ly - 14);
  ctx.lineTo(lx - 20, ly - 92);
  ctx.lineTo(lx + 20, ly - 92);
  ctx.lineTo(lx + 26, ly - 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4f1f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx - 26, ly - 14);
  ctx.lineTo(lx - 20, ly - 92);
  ctx.moveTo(lx + 26, ly - 14);
  ctx.lineTo(lx + 20, ly - 92);
  ctx.stroke();
  // Wick nub visible once fitted
  if (world.stage >= 4) {
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 92);
    ctx.lineTo(lx, ly - 104);
    ctx.stroke();
  }
  // Flame when lit
  if (lit) {
    const fl = 1 + Math.sin(world.elapsed * 9) * 0.08;
    ctx.fillStyle = PALETTE.fire;
    ctx.beginPath();
    ctx.moveTo(lx - 10, ly - 92);
    ctx.quadraticCurveTo(lx - 12, ly - 128 * fl, lx, ly - 138 * fl);
    ctx.quadraticCurveTo(lx + 12, ly - 128 * fl, lx + 10, ly - 92);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.moveTo(lx - 5, ly - 92);
    ctx.quadraticCurveTo(lx - 6, ly - 116 * fl, lx, ly - 122 * fl);
    ctx.quadraticCurveTo(lx + 6, ly - 116 * fl, lx + 5, ly - 92);
    ctx.closePath();
    ctx.fill();
  }
  // Cap + handle
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(lx - 26, ly - 92);
  ctx.lineTo(lx - 14, ly - 112);
  ctx.lineTo(lx + 14, ly - 112);
  ctx.lineTo(lx + 26, ly - 92);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(lx, ly - 112, 18, Math.PI, 0);
  ctx.stroke();
  // Oil sheen once oiled
  if (world.stage >= 3 && world.stage < 5) {
    ctx.fillStyle = 'rgba(201, 151, 63, 0.35)';
    ctx.beginPath();
    ctx.ellipse(lx, ly - 8, 30, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawChest(ctx, world) {
  const open = world.stage >= 1;
  const x = 940;
  const y = 448;
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 120, y + 124, 120, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lid
  ctx.fillStyle = '#6b4423';
  if (open) {
    ctx.save();
    ctx.translate(x + 10, y + 26);
    ctx.rotate(-0.9);
    ctx.fillRect(0, -24, 220, 26);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(0, -24, 220, 6);
    ctx.restore();
    // Interior glow + letter + wick
    ctx.fillStyle = '#2b1a0e';
    ctx.fillRect(x + 12, y + 26, 216, 40);
    ctx.fillStyle = 'rgba(255, 220, 140, 0.25)';
    ctx.fillRect(x + 12, y + 26, 216, 40);
    ctx.fillStyle = PALETTE.parchment;
    ctx.save();
    ctx.translate(x + 60, y + 46);
    ctx.rotate(-0.08);
    ctx.fillRect(-22, -12, 44, 24);
    ctx.restore();
    ctx.strokeStyle = '#efe3c2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 150, y + 56);
    ctx.quadraticCurveTo(x + 180, y + 30, x + 205, y + 52);
    ctx.stroke();
  } else {
    ctx.fillRect(x, y, 240, 26);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x, y + 20, 240, 6);
    // Padlock
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(x + 108, y + 26, 24, 22);
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 120, y + 26, 10, Math.PI, 0);
    ctx.stroke();
  }
  // Body
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(x, y + 26, 240, 100);
  ctx.fillStyle = '#6b4f38';
  ctx.fillRect(x, y + 26, 240, 10);
  // Brass bands
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 18, y + 26, 12, 100);
  ctx.fillRect(x + 210, y + 26, 12, 100);
  // Key left in the lock after opening
  if (open) {
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 120, y + 40, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 120, y + 45);
    ctx.lineTo(x + 120, y + 58);
    ctx.stroke();
  }
}

function drawHover(ctx, world) {
  if (!world.hovered) return;
  const spot = HOTSPOTS.find((s) => s.id === world.hovered);
  if (!spot) return;
  const pulse = 0.55 + Math.sin(world.elapsed * 4) * 0.2;
  ctx.save();
  ctx.strokeStyle = `rgba(242, 201, 107, ${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  rr(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  // Label tag: above the hotspot, or below it when the hotspot sits at
  // the top of the scene (so it never collides with the HUD pills).
  ctx.font = 'bold 15px Georgia, serif';
  const label = spot.label;
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(W - tw - 28, spot.x + spot.w / 2 - tw / 2 - 8));
  const ly = spot.y < 100 ? spot.y + spot.h + 8 : Math.max(8, spot.y - 34);
  ctx.fillStyle = 'rgba(20, 14, 10, 0.85)';
  rr(ctx, lx, ly, tw + 16, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#f2c96b';
  ctx.textAlign = 'left';
  ctx.fillText(label, lx + 8, ly + 18);
  ctx.restore();
}

function drawDialogue(ctx, world) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, DIALOGUE_Y, W, DIALOGUE_H);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(16, DIALOGUE_Y + 8, W - 32, DIALOGUE_H - 16);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(16, DIALOGUE_Y + 8, W - 32, DIALOGUE_H - 16);
  const d = world.dialogue;
  ctx.fillStyle = '#8a5a1f';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker || '—', 36, DIALOGUE_Y + 30);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, d.line || '', W - 120);
  lines.forEach((line, i) => {
    ctx.fillText(line, 36, DIALOGUE_Y + 54 + i * 20);
  });
}

function drawInventory(ctx, world) {
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(0, INVENTORY_Y, W, 64);
  ctx.fillStyle = '#8a5a1f';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 16);
  const items = world.inventory.ids.map((id) => ITEMS[id]).filter(Boolean);
  items.forEach((item, i) => {
    const sx = 24 + i * 156;
    const sy = INVENTORY_Y + 20;
    const selected = world.inventory.selected === item.id;
    ctx.fillStyle = selected ? '#3a2c14' : '#2b2118';
    rr(ctx, sx, sy, 144, 40, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2c96b' : '#6b4f38';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, sx, sy, 144, 40, 8);
    ctx.stroke();
    drawItemIcon(ctx, item.id, sx + 26, sy + 20, 30);
    ctx.fillStyle = selected ? '#f2c96b' : '#efe3c2';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(item.name, sx + 48, sy + 24);
  });
  // Hint, right side
  ctx.fillStyle = '#a8895a';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a hotspot to use it  •  Tab: cycle  •  Enter: use  •  I: switch item  •  M: mute  •  R: restart', W - 24, INVENTORY_Y + 40);
  ctx.textAlign = 'left';
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(20, 14, 10, 0.7)';
  rr(ctx, 12, 12, 330, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c96b';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Last Light of Marrowick', 24, 32);
  const lamp = lampLabel(world);
  ctx.fillStyle = 'rgba(20, 14, 10, 0.7)';
  rr(ctx, W - 212, 12, 200, 30, 8);
  ctx.fill();
  ctx.fillStyle = lamp === 'LIT' ? '#ffd76b' : '#efe3c2';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Lamp: ${lamp}`, W - 24, 32);
  // Progress dots: oil, wick, flame
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = world.lampDone > i ? '#ffd76b' : 'rgba(239, 227, 194, 0.35)';
    ctx.beginPath();
    ctx.arc(W - 60 + i * 16, 58, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'left';
}

export function render(ctx, world) {
  // Wall
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#7a5c42');
  wall.addColorStop(1, '#5a4030');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, SCENE_H);
  // Wooden beams
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, 44, W, 14);
  ctx.fillRect(300, 0, 14, SCENE_H);
  ctx.fillRect(920, 0, 14, SCENE_H);
  // Floor
  ctx.fillStyle = '#3d2817';
  ctx.fillRect(0, 520, W, 56);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 520);
    ctx.lineTo(x - 24, 576);
    ctx.stroke();
  }
  // Dust motes in the lamplight
  ctx.fillStyle = 'rgba(255, 230, 170, 0.35)';
  for (let i = 0; i < DUST.length; i += 2) {
    const dx = DUST[i] * W;
    const dy = 60 + DUST[i + 1] * 440;
    ctx.fillRect(dx, dy + Math.sin(world.elapsed + i) * 3, 2, 2);
  }

  drawWindow(ctx, world);
  drawFireplace(ctx, world);
  drawShelf(ctx, world);
  drawBram(ctx, world);
  drawTableAndLantern(ctx, world);
  drawChest(ctx, world);

  // Vignette: dusk closing in, lifted when the lamp burns
  const vig = ctx.createRadialGradient(W / 2, SCENE_H / 2, 260, W / 2, SCENE_H / 2, 760);
  vig.addColorStop(0, 'rgba(10, 16, 26, 0)');
  vig.addColorStop(1, world.stage >= 5 ? 'rgba(10, 16, 26, 0.12)' : 'rgba(10, 16, 26, 0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, SCENE_H);

  drawHover(ctx, world);
  drawHud(ctx, world);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);

  if (world.ended) {
    ctx.fillStyle = 'rgba(10, 16, 26, 0.25)';
    ctx.fillRect(0, 0, W, SCENE_H);
    ctx.fillStyle = '#ffd76b';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The light burns again.', W / 2, 120);
    ctx.fillStyle = '#efe3c2';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Mara\u2019s ship turns for home. Marrowick is a harbour once more.', W / 2, 152);
    ctx.textAlign = 'left';
  }
}
