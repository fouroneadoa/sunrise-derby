// SUNRISE DERBY — renderer: one consistent sunrise world across all four
// frames. Sun low right over the sea, long shadows to the left, three sea-mist
// layers, gulls, a lighthouse silhouette, cliff grass in the foreground,
// green-gold striped pitch, warm chalk lines. Hand-drawn grain on top.

import { W, H, HOME, AWAY, SPONSORS, CONDITIONS, RULE_SHORT } from './config.js';

// Pitch coords (0..1000 x 0..620) -> screen.
export function px(x) { return 90 + x * 1.1; }
export function py(y) { return 252 + y * 0.62; }

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, s, x, y, font, color, align = 'left', shadow = null) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(s, x + 2, y + 2); }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function mulberry(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let grainCanvas = null;
export function grain(ctx) {
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 320; grainCanvas.height = 180;
    const g = grainCanvas.getContext('2d');
    const rnd = mulberry(20261208);
    for (let i = 0; i < 3200; i++) {
      const v = rnd();
      g.fillStyle = v > 0.5 ? 'rgba(255,240,210,0.03)' : 'rgba(20,30,40,0.035)';
      g.fillRect(rnd() * 320, rnd() * 180, 1.6, 1.6);
    }
  }
  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.drawImage(grainCanvas, 0, 0, W, H);
  ctx.restore();
}

// --- the world: sky, sun, sea, lighthouse, mist, cliff --------------------
export function drawSky(ctx, t) {
  // Opaque base so nothing outside the pitch shows the page through.
  ctx.fillStyle = '#0d2126';
  ctx.fillRect(0, 0, W, H);
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, '#ffb36b');
  sky.addColorStop(0.45, '#ffc98f');
  sky.addColorStop(0.8, '#f6d9a8');
  sky.addColorStop(1, '#bfe0e8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 262);
  // Sun: the one light source, low right over the sea, with a halo.
  const glow = ctx.createRadialGradient(1060, 178, 8, 1060, 178, 190);
  glow.addColorStop(0, 'rgba(255,190,80,0.95)');
  glow.addColorStop(0.35, 'rgba(255,150,60,0.45)');
  glow.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(830, 0, 450, 330);
  ctx.fillStyle = '#ffcf5e';
  ctx.beginPath(); ctx.arc(1060, 178, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(1060, 178, 38, 0, Math.PI * 2); ctx.fill();
  // Gulls — a few, always moving, always named in the world.
  ctx.strokeStyle = 'rgba(40,50,60,0.85)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  const gulls = [[300, 90, 0], [430, 60, 14], [700, 110, 30], [900, 70, 8], [180, 140, 22]];
  for (const [gx, gy, ph] of gulls) {
    const flap = Math.sin(t * 2 + ph) * 3;
    const x = gx + Math.sin(t * 0.12 + ph) * 12;
    ctx.beginPath();
    ctx.moveTo(x - 13, gy + flap);
    ctx.quadraticCurveTo(x - 4, gy - 6, x, gy);
    ctx.quadraticCurveTo(x + 4, gy - 6, x + 13, gy + flap);
    ctx.stroke();
  }
  // Sea: deep teal with a gold sun-path and slow swell lines.
  const sea = ctx.createLinearGradient(0, 196, 0, 262);
  sea.addColorStop(0, '#1d7d84');
  sea.addColorStop(1, '#0b4a56');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 196, W, 66);
  ctx.fillStyle = 'rgba(255,205,110,0.55)';
  for (let i = 0; i < 7; i++) {
    const wob = Math.sin(t * 0.8 + i * 1.7) * 8;
    const w = 60 + i * 26;
    ctx.fillRect(1060 - w / 2 + wob, 202 + i * 8, w, 3);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 214 + i * 12 + Math.sin(t * 0.7 + x * 0.02 + i) * 2.5);
    ctx.stroke();
  }
  // Lighthouse silhouette, far left on the headland.
  ctx.fillStyle = '#274b57';
  ctx.beginPath();
  ctx.moveTo(52, 200); ctx.lineTo(52, 96); ctx.lineTo(58, 88); ctx.lineTo(58, 74);
  ctx.lineTo(74, 74); ctx.lineTo(74, 88); ctx.lineTo(80, 96); ctx.lineTo(80, 200);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,210,110,0.95)';
  ctx.beginPath(); ctx.arc(66, 70, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,210,110,0.20)';
  ctx.beginPath(); ctx.moveTo(66, 70); ctx.lineTo(240, 40); ctx.lineTo(240, 96); ctx.closePath(); ctx.fill();
  // Headland the lighthouse stands on.
  ctx.fillStyle = '#1c3a44';
  ctx.beginPath();
  ctx.moveTo(0, 262); ctx.lineTo(0, 200); ctx.lineTo(120, 196); ctx.lineTo(190, 230); ctx.lineTo(150, 262);
  ctx.closePath(); ctx.fill();
  // Three sea-mist layers drifting over the water.
  ctx.fillStyle = 'rgba(255,244,220,0.16)';
  for (let i = 0; i < 3; i++) {
    const my = 206 + i * 18 + Math.sin(t * 0.3 + i * 2) * 2;
    ctx.beginPath();
    ctx.ellipse(420 + i * 260 + Math.sin(t * 0.15 + i) * 30, my, 260, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- the pitch --------------------------------------------------------------
export function drawPitch(ctx, t, glareArc) {
  // Striped grass, green-gold in the sunrise.
  const stripes = ['#5da24a', '#79b657', '#6cab52', '#8cc168'];
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = stripes[i % 4];
    const x0 = 90 + i * 110, x1 = 90 + (i + 1) * 110;
    ctx.beginPath();
    ctx.moveTo(x0, 252); ctx.lineTo(x1, 252); ctx.lineTo(x1 - 40, 640); ctx.lineTo(x0 - 40, 640);
    ctx.closePath(); ctx.fill();
  }
  // Warm chalk lines.
  ctx.strokeStyle = 'rgba(255,246,220,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(90, 252); ctx.lineTo(1190, 252); ctx.lineTo(1150, 640); ctx.lineTo(50, 640); ctx.closePath();
  ctx.stroke();
  // Halfway line + centre circle.
  ctx.beginPath(); ctx.moveTo(640, 252); ctx.lineTo(600, 640); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(620, 446, 92, 46, 0, 0, Math.PI * 2); ctx.stroke();
  // Penalty areas, both ends.
  ctx.strokeRect(96, 330, 150, 230);
  ctx.strokeRect(1034, 330, 150, 230);
  ctx.beginPath(); ctx.arc(246, 445, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(1034, 445, 8, 0, Math.PI * 2); ctx.stroke();
  // Goals: west (Tide) small at left, east (sun end) big at right.
  drawGoal(ctx, 96, 392, 14, 118, false);
  drawGoal(ctx, 1184, 372, 16, 156, true);
  // The sun-glare corridor: a golden arc from the ball to the sun-end goal.
  if (glareArc) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,190,70,0.9)';
    ctx.lineWidth = 5;
    ctx.setLineDash([16, 10]);
    ctx.beginPath();
    ctx.moveTo(px(glareArc.from.x), py(glareArc.from.y));
    ctx.quadraticCurveTo(px(850), py(180), px(985), py(310));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('SUN CORRIDOR · GLARE −18% SAVE', px(700), py(150));
    ctx.restore();
  }
  // Ad boards along the far touchline, sponsors named.
  const boardColors = ['#0e7d7b', '#e63946', '#1d3557', '#ff7a1a', '#274b57', '#b8860b'];
  SPONSORS.forEach((s, i) => {
    const bx = 130 + i * 172;
    ctx.fillStyle = boardColors[i % boardColors.length];
    rr(ctx, bx, 218, 160, 26, 4); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(s, bx + 80, 236);
  });
  // Crowd on the cliff stand, behind the boards: dots that jump on goals.
  const rnd = mulberry(7);
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 90; i++) {
      const cx = 120 + i * 12 + rnd() * 6;
      const cy = 196 - r * 9 + rnd() * 4;
      ctx.fillStyle = ['#ffd166', '#f4f1e6', '#e63946', '#1d3557', '#ff7a1a'][Math.floor(rnd() * 5)];
      ctx.fillRect(cx, cy, 5, 6);
    }
  }
  // Cliff edge + wild grass in the foreground, bottom-left.
  ctx.fillStyle = '#23403a';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 648); ctx.quadraticCurveTo(180, 628, 330, 660);
  ctx.quadraticCurveTo(420, 676, 470, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7fb069';
  ctx.lineWidth = 2;
  const grnd = mulberry(99);
  for (let i = 0; i < 46; i++) {
    const gx = grnd() * 420, gy = 668 + grnd() * 44;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 4, gy - 12 - grnd() * 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 8, gy - 10 - grnd() * 8); ctx.stroke();
  }
  // A long shadow cast left from the east goalpost — the sun is the only light.
  ctx.fillStyle = 'rgba(20,30,20,0.22)';
  ctx.beginPath();
  ctx.moveTo(1184, 372); ctx.lineTo(900, 420); ctx.lineTo(900, 470); ctx.lineTo(1184, 470);
  ctx.closePath(); ctx.fill();
}

function drawGoal(ctx, x, y, w, h, sunEnd) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillRect(x - w / 2, y, 4, h);
  ctx.fillRect(x + w / 2 - 4, y, 4, h);
  ctx.fillRect(x - w / 2, y, w, 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - w / 2, y + 14 + i * 26); ctx.lineTo(x + w / 2, y + 14 + i * 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 4 + i * 4, y); ctx.lineTo(x - w / 2 + 4 + i * 4, y + h); ctx.stroke();
  }
}

// --- players, ball, shadows --------------------------------------------------
function shadow(ctx, x, y, len) {
  ctx.fillStyle = 'rgba(15,25,15,0.30)';
  ctx.beginPath();
  ctx.ellipse(x - len / 2, y + 16, 26 + len * 0.4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPlayer(ctx, p, t, celebrating) {
  const x = px(p.x), y = py(p.y);
  const shadeLen = 46; // long shadows fall left, away from the low sun
  shadow(ctx, x, y, shadeLen);
  const kit = p.team === 0 ? HOME.kit : AWAY.kit;
  const trim = p.team === 0 ? HOME.trim : AWAY.trim;
  const bob = celebrating ? Math.abs(Math.sin(t * 6)) * 10 : Math.sin(t * 3 + p.num) * 1.5;
  const by = y - bob;
  // Legs.
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  const legSwing = celebrating ? 10 : Math.sin(t * 6 + p.num) * 5;
  ctx.beginPath(); ctx.moveTo(x - 4, by - 16); ctx.lineTo(x - 8 - legSwing, y + 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, by - 16); ctx.lineTo(x + 8 + legSwing, y + 14); ctx.stroke();
  // Torso.
  ctx.fillStyle = kit;
  rr(ctx, x - 11, by - 40, 22, 26, 7); ctx.fill();
  ctx.fillStyle = trim;
  ctx.fillRect(x - 11, by - 40, 22, 5);
  // Arms: up when celebrating.
  ctx.strokeStyle = kit;
  ctx.lineWidth = 5;
  if (celebrating) {
    ctx.beginPath(); ctx.moveTo(x - 9, by - 36); ctx.lineTo(x - 20, by - 58); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 9, by - 36); ctx.lineTo(x + 20, by - 58); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(x - 9, by - 36); ctx.lineTo(x - 16, by - 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 9, by - 36); ctx.lineTo(x + 16, by - 18); ctx.stroke();
  }
  // Head + hair, backlit rim on the sun side.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(x, by - 48, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(x, by - 51, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,110,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, by - 48, 9.5, -0.9, 0.9); ctx.stroke();
  // Number.
  ctx.fillStyle = trim;
  ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
  ctx.fillText(String(p.num), x, by - 21);
  // Name tag for the two heroes.
  if (p.name === 'KAI' || p.name === 'DARIO') {
    ctx.fillStyle = 'rgba(10,25,30,0.75)';
    rr(ctx, x - 26, by - 74, 52, 16, 8); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 11px Arial';
    ctx.fillText(`${p.name} #${p.num}`, x, by - 62);
  }
}

export function drawKeeperDive(ctx, t) {
  // The Tide keeper, full stretch toward the top corner, blinded by the sun
  // — frame 2 close-up. Small, horizontal, head + legs + reaching arms.
  const x = 1050, y = 452;
  shadow(ctx, x, y + 34, 60);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.38 + Math.sin(t * 1.2) * 0.02);
  // Legs, trailing behind the dive.
  ctx.strokeStyle = '#123'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-56, 2); ctx.lineTo(-92, 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-56, 10); ctx.lineTo(-88, 28); ctx.stroke();
  // Torso in the orange keeper kit.
  ctx.fillStyle = '#ff7a1a';
  rr(ctx, -60, -16, 94, 30, 14); ctx.fill();
  ctx.fillStyle = '#123';
  ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
  ctx.fillText('1', -14, 6);
  // Head, hair, eyes screwed shut against the glare.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(-68, -4, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(-71, -8, 11, Math.PI, Math.PI * 2); ctx.fill();
  // Arms reaching up-right for a ball already past him.
  ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(28, -10); ctx.lineTo(70, -30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, 6); ctx.lineTo(64, 14); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(72, -31, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Glare burst where the sun hits his eyes.
  const g = ctx.createRadialGradient(1010, 380, 4, 1010, 380, 80);
  g.addColorStop(0, 'rgba(255,220,120,0.85)');
  g.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(920, 290, 180, 180);
  text(ctx, 'BLINDED BY THE SUN', 1010, 322, 'bold 13px Arial', '#fff', 'center', '#7a4a00');
}

export function drawBall(ctx, b, t) {
  const x = px(b.x), y = py(b.y) - (b.z || 0) * 0.35;
  shadow(ctx, x, y, 30);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d3557';
  ctx.beginPath(); ctx.arc(x - 2, y - 2, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4, y + 4, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,110,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 11, -0.6, 0.6); ctx.stroke();
}

// --- minimap + footer --------------------------------------------------------
export function drawMinimap(ctx, actors, ball) {
  const mx = 300, my = 76, mw = 200, mh = 110;
  ctx.fillStyle = 'rgba(8,24,30,0.82)';
  rr(ctx, mx, my, mw, mh, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.strokeRect(mx + 10, my + 10, mw - 20, mh - 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.moveTo(mx + mw / 2, my + 10); ctx.lineTo(mx + mw / 2, my + mh - 10); ctx.stroke();
  for (const k of ['kai', 'dario', 'marlow', 'petrel']) {
    const p = actors[k];
    ctx.fillStyle = '#f4f1e6';
    ctx.beginPath(); ctx.arc(mx + 10 + (p.x / 1000) * (mw - 20), my + 10 + (p.y / 620) * (mh - 20), 4, 0, Math.PI * 2); ctx.fill();
  }
  for (const k of ['tide1', 'tide2', 'keeper']) {
    const p = actors[k];
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(mx + 10 + (p.x / 1000) * (mw - 20), my + 10 + (p.y / 620) * (mh - 20), 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(mx + 10 + (ball.x / 1000) * (mw - 20), my + 10 + (ball.y / 620) * (mh - 20), 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 11px Arial'; ctx.textAlign = 'left';
  ctx.fillText('MINIMAP', mx + 10, my + mh - 6);
}

export function drawFooter(ctx, left, right) {
  ctx.fillStyle = 'rgba(8,24,30,0.88)';
  ctx.fillRect(0, 676, W, 44);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px Arial'; ctx.textAlign = 'left';
  ctx.fillText(left, 16, 694);
  ctx.fillStyle = '#cfe3e6';
  ctx.font = '13px Arial'; ctx.textAlign = 'right';
  ctx.fillText(right, W - 16, 694);
  text(ctx, RULE_SHORT, 16, 716, '12px Arial', '#8fb8bd', 'left');
}

// --- HUD, decision panel, and the four framed moments -----------------------

export function drawHUD(ctx, m, label) {
  ctx.fillStyle = 'rgba(8,24,30,0.88)';
  rr(ctx, 12, 12, 1256, 56, 12); ctx.fill();
  const homeShort = label.homeShort || 'GUL';
  const awayShort = label.awayShort || 'TID';
  text(ctx, `${homeShort} ${m.score[0]}–${m.score[1]} ${awayShort}`, 28, 50, 'bold 30px Arial', '#fff', 'left', '#000');
  text(ctx, label.clock, 560, 50, 'bold 30px Arial', '#ffd166', 'center', '#000');
  text(ctx, label.left || 'SUNRISE CUP · SEMI-FINAL', 700, 38, 'bold 15px Arial', '#cfe3e6', 'left');
  text(ctx, `xG ${label.xg.toFixed(2)}  ·  PASSES ${label.passes[0]}/${label.passes[1]}`, 700, 58, '13px Arial', '#8fb8bd', 'left');
  text(ctx, `BANKED ${label.banked.toLocaleString('en-US')} COINS`, 1000, 38, 'bold 15px Arial', '#ffd166', 'left');
  // Stamina bar, draining across the run (71 -> 58 -> 41).
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  rr(ctx, 1000, 46, 150, 10, 5); ctx.fill();
  ctx.fillStyle = label.stamina > 60 ? '#7fb069' : label.stamina > 45 ? '#ffd166' : '#e63946';
  rr(ctx, 1000, 46, 150 * (label.stamina / 100), 10, 5); ctx.fill();
  text(ctx, `STAMINA ${label.stamina}`, 1160, 56, 'bold 11px Arial', '#fff', 'left');
}

export function drawDecisionPanel(ctx, t) {
  const y = 470;
  ctx.fillStyle = 'rgba(8,24,30,0.92)';
  rr(ctx, 150, y, 980, 186, 14); ctx.fill();
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3;
  rr(ctx, 150, y, 980, 186, 14); ctx.stroke();
  text(ctx, 'THE FINAL BALL — SHOOT INTO THE SUN?', 640, y + 38, 'bold 30px Arial', '#ffd166', 'center', '#000');
  text(ctx, 'The low sun blinds the sea-end keeper: glare −18% save · miss 27%. Pick your finish — press 1 / 2 / 3.', 640, y + 62, '15px Arial', '#cfe3e6', 'center');
  const cards = [
    { name: 'INTO THE SUN', detail: 'GLARE −18% SAVE · MISS 27%', bank: 'BANK 1,800', tag: 'BOLD', hot: true },
    { name: 'ALONG THE CLIFF', detail: 'SAFE · KEEPER SET · NO MISS', bank: 'BANK 900', tag: 'SAFE', hot: false },
    { name: 'CUT INSIDE', detail: 'DARIO OVERLAP · ONE TOUCH', bank: 'BANK 1,200', tag: 'SMART', hot: false },
  ];
  cards.forEach((c, i) => {
    const cx = 172 + i * 322;
    ctx.fillStyle = c.hot ? '#ffb347' : 'rgba(255,255,255,0.10)';
    rr(ctx, cx, y + 78, 300, 92, 10); ctx.fill();
    if (c.hot) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; rr(ctx, cx, y + 78, 300, 92, 10); ctx.stroke(); }
    text(ctx, `${i + 1} · ${c.name}`, cx + 150, y + 106, 'bold 19px Arial', c.hot ? '#123' : '#fff', 'center');
    text(ctx, c.detail, cx + 150, y + 130, '13px Arial', c.hot ? '#4a2c00' : '#cfe3e6', 'center');
    text(ctx, `${c.bank}  ·  ${c.tag}`, cx + 150, y + 154, 'bold 14px Arial', c.hot ? '#123' : '#ffd166', 'center');
  });
}

export function drawGoalRibbon(ctx, move, banked) {
  ctx.fillStyle = '#e63946';
  rr(ctx, 340, 96, 600, 74, 12); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  rr(ctx, 340, 96, 600, 74, 12); ctx.stroke();
  text(ctx, 'GOAL!  KAI #9', 640, 132, 'bold 40px Arial', '#fff', 'center', '#7a1020');
  text(ctx, `${move}  ·  BANKED ${banked.toLocaleString('en-US')}`, 640, 158, 'bold 17px Arial', '#ffe9a8', 'center');
}

// Frame 2: the 89:12 winner — keeper beaten by the sun, Kai in the light.
export function drawGoalScene(ctx, actors, t, audit) {
  drawSky(ctx, t);
  drawPitch(ctx, t, null);
  // Confetti + gulls in the light.
  const rnd = mulberry(41);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = ['#ffd166', '#ff7a1a', '#f4f1e6', '#0e7d7b', '#e63946'][i % 5];
    const cx = 200 + rnd() * 900, cy = 60 + rnd() * 300 + Math.sin(t * 2 + i) * 6;
    ctx.fillRect(cx, cy, 6, 4);
  }
  drawKeeperDive(ctx, t);
  drawPlayer(ctx, { ...actors.kai, x: 760, y: 330 }, t, true);
  drawPlayer(ctx, { ...actors.dario, x: 640, y: 420 }, t, true);
  drawBall(ctx, { x: 985, y: 310, z: 0 }, t);
  drawGoalRibbon(ctx, audit.move, audit.banked);
  text(ctx, audit.left, 640, 182, 'bold 20px Arial', '#fff', 'center', '#000');
  text(ctx, 'KAI RISES INTO THE SUN — THE KEEPER NEVER SAW IT COME', 640, 660, 'bold 16px Arial', '#ffe9a8', 'center', '#000');
}

// Frame 3: half-time report — lineup, bench, bracket, draft one perk.
export function drawHalftime(ctx, t, audit) {
  drawSky(ctx, t);
  ctx.fillStyle = 'rgba(8,24,30,0.94)';
  ctx.fillRect(0, 250, W, 470);
  text(ctx, 'HALF-TIME  ·  GUL 1–0 TID  ·  45:00', 640, 300, 'bold 34px Arial', '#fff', 'center', '#000');
  text(ctx, `PASSES ${audit.passes[0]}/${audit.passes[1]}  ·  xG ${audit.xg.toFixed(2)}  ·  BANKED ${audit.banked}  ·  STAMINA ${audit.stamina}`, 640, 330, '16px Arial', '#ffd166', 'center');
  // Three panels: lineup / bracket / bench.
  const panels = [
    { title: 'GULLS XI — STARTING', lines: ['KAI 9 · ST — sunrise striker', 'DARIO 7 · CM — bends the light', 'MARLOW 4 · CB — the cliff wall', 'PETREL 11 · LW — fast as a gull', 'ANCHOR 1 · GK — sees through glare'] },
    { title: 'ROAD TO THE CUP', lines: ['QF  WON 2–0  vs HARBOR LIGHTS', 'SF  NOW 1–0 at HT  vs HARBOUR TIDE', 'FINAL  TO COME  vs GLACIER ROVERS', '12 CLUBS · 8 GROUNDS · 8 WEATHERS', 'WEATHER: SUNRISE CLEAR · 17°C'] },
    { title: 'BENCH + SUBS', lines: ['FINN 14 · WREN 17 · COVE 21', 'BRINE 3 — fresh legs at 60′', 'GULL WIND 14 km/h →', 'SEA MIST 3 LAYERS', 'SUN 6° ABOVE THE SEA'] },
  ];
  panels.forEach((p, i) => {
    const x = 40 + i * 410;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    rr(ctx, x, 352, 390, 150, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.6)'; ctx.lineWidth = 1.5;
    rr(ctx, x, 352, 390, 150, 10); ctx.stroke();
    text(ctx, p.title, x + 18, 382, 'bold 15px Arial', '#ffd166', 'left');
    p.lines.forEach((ln, j) => text(ctx, ln, x + 18, 410 + j * 22, '14px Arial', '#eaf3f4', 'left'));
  });
  // Draft one perk for the final.
  text(ctx, 'DRAFT ONE PERK FOR THE FINAL', 640, 538, 'bold 24px Arial', '#ffd166', 'center', '#000');
  const perks = [
    { name: 'LIGHTHOUSE LENS', plus: 'GLARE −12% MORE', minus: 'AIM −3%' },
    { name: 'SEA-BREEZE BOOTS', plus: 'SPRINT +8%', minus: 'STAMINA DRAIN +6%' },
    { name: "GULL'S EYE", plus: 'PASS ACCURACY +9%', minus: 'SHOT POWER −5%' },
  ];
  perks.forEach((p, i) => {
    const x = 40 + i * 410;
    ctx.fillStyle = i === 1 ? '#ffb347' : 'rgba(255,255,255,0.10)';
    rr(ctx, x, 552, 390, 78, 10); ctx.fill();
    text(ctx, p.name, x + 195, 582, 'bold 18px Arial', i === 1 ? '#123' : '#fff', 'center');
    text(ctx, `${p.plus}  ·  ${p.minus}`, x + 195, 610, 'bold 14px Arial', i === 1 ? '#4a2c00' : '#ffd166', 'center');
  });
}

// Frame 4: champions — cup lift, full stats, the winning move, the ledger.
export function drawChampions(ctx, t, finalData, ledger) {
  drawSky(ctx, t);
  drawPitch(ctx, t, null);
  // Confetti rain.
  const rnd = mulberry(77);
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = ['#ffd166', '#ff7a1a', '#f4f1e6', '#0e7d7b'][i % 4];
    const cx = 60 + rnd() * 1160, cy = 30 + rnd() * 420 + Math.sin(t * 2 + i) * 8;
    ctx.fillRect(cx, cy, 6, 4);
  }
  // Cup lift: three Gulls on the pitch, Kai centre with the cup above him.
  drawPlayer(ctx, { x: 560, y: 480, num: 7, name: 'DARIO', team: 0 }, t, true);
  drawPlayer(ctx, { x: 640, y: 460, num: 9, name: 'KAI', team: 0 }, t, true);
  drawPlayer(ctx, { x: 720, y: 480, num: 11, name: 'PETREL', team: 0 }, t, true);
  // The Sunrise Cup, gold, just above Kai's raised hands.
  const cupX = 640, cupY = 398;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(cupX - 26, cupY); ctx.quadraticCurveTo(cupX - 26, cupY + 34, cupX, cupY + 34);
  ctx.quadraticCurveTo(cupX + 26, cupY + 34, cupX + 26, cupY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(cupX - 4, cupY + 34, 8, 16);
  ctx.fillRect(cupX - 16, cupY + 50, 32, 6);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cupX - 28, cupY + 10, 12, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(cupX + 28, cupY + 10, 12, Math.PI * 1.5, Math.PI * 0.5); ctx.stroke();
  // Headline + scorers.
  text(ctx, 'SUNRISE CUP CHAMPIONS', 640, 130, 'bold 44px Arial', '#ffd166', 'center', '#000');
  text(ctx, 'GUL 2–1 GLA  ·  FULL-TIME 90:00  ·  KAI 19′  ·  DARIO 57′  ·  NYX 63′', 640, 164, 'bold 17px Arial', '#fff', 'center', '#000');
  // Stats table, both teams — solid fill so the ad boards stay behind it.
  ctx.fillStyle = '#0a1e26';
  rr(ctx, 40, 200, 400, 250, 12); ctx.fill();
  text(ctx, 'FINAL · FULL STATS', 60, 230, 'bold 16px Arial', '#ffd166', 'left');
  finalData.stats.forEach((row, i) => {
    const y = 258 + i * 28;
    text(ctx, row[0], 60, y, '13px Arial', '#cfe3e6', 'left');
    text(ctx, row[1], 330, y, 'bold 13px Arial', '#fff', 'right');
    text(ctx, row[2], 420, y, '13px Arial', '#8fb8bd', 'right');
  });
  text(ctx, 'GUL', 330, 230, 'bold 13px Arial', '#ffd166', 'right');
  text(ctx, 'GLA', 420, 230, 'bold 13px Arial', '#8fb8bd', 'right');
  // The winning move + ledger — solid panel, tall enough for all 4 rows.
  ctx.fillStyle = '#0a1e26';
  rr(ctx, 840, 200, 400, 300, 12); ctx.fill();
  text(ctx, 'THE WINNING MOVE', 860, 230, 'bold 16px Arial', '#ffd166', 'left');
  text(ctx, finalData.winningMove, 860, 256, 'bold 15px Arial', '#fff', 'left');
  // Mini pitch: the 6-pass move, numbered, arcing into the sun-end goal.
  ctx.fillStyle = '#2f7d3a';
  rr(ctx, 860, 268, 360, 100, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(866, 274, 348, 88);
  ctx.beginPath(); ctx.moveTo(1040, 274); ctx.lineTo(1040, 362); ctx.stroke();
  ctx.beginPath(); ctx.arc(1040, 318, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
  ctx.strokeRect(1204, 298, 10, 40);
  const nodes = [[884, 352], [930, 330], [980, 306], [1030, 296], [1090, 300], [1150, 312]];
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(nodes[0][0], nodes[0][1]);
  for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i][0], nodes[i][1]);
  ctx.stroke(); ctx.setLineDash([]);
  nodes.forEach(([nx, ny], i) => {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(nx, ny, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#123';
    ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), nx, ny + 4);
  });
  text(ctx, 'Six passes, one arc into the sun. Keeper blind.', 860, 386, '13px Arial', '#cfe3e6', 'left');
  text(ctx, 'BANKED LEDGER', 860, 414, 'bold 14px Arial', '#ffd166', 'left');
  ledger.forEach((row, i) => {
    const y = 436 + i * 17;
    text(ctx, row[0], 860, y, '12px Arial', '#cfe3e6', 'left');
    text(ctx, `${row[2]}  →  ${row[1].toLocaleString('en-US')}`, 1220, y, 'bold 12px Arial', '#fff', 'right');
  });
  text(ctx, 'TOTAL BANKED  2,600 COINS', 640, 660, 'bold 18px Arial', '#ffd166', 'center', '#000');
}
