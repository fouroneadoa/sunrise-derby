// SUNRISE DERBY — physics: running, passing, shooting, the keeper, and the
// sun glare that makes shooting into the sun a priced decision.
// Pitch coordinates: 0..1000 wide (x), 0..620 deep (y); goals at x=0 (Tide,
// west) and x=1000 (Gulls attack the sun end, east).

export const PITCH_W = 1000;
export const PITCH_H = 620;

// Shot speed shown on the goal ribbon (km/h, from the ball's launch speed).
export function shotSpeedKmh(b) {
  const v = Math.hypot(b.vx, b.vy);
  return Math.round(96 + Math.min(28, v / 60));
}

// Glare factor at a pitch point: 1.0 deep in the sun corridor, 0 at the cliff.
export function glareAt(x) {
  return Math.max(0, (x - 500) / 500);
}

export function makeActors() {
  return {
    kai: { x: 640, y: 300, vx: 0, vy: 0, num: 9, name: 'KAI', team: 0, hasBall: true },
    dario: { x: 520, y: 380, vx: 0, vy: 0, num: 7, name: 'DARIO', team: 0, hasBall: false },
    marlow: { x: 300, y: 200, vx: 0, vy: 0, num: 4, name: 'MARLOW', team: 0, hasBall: false },
    petrel: { x: 560, y: 160, vx: 0, vy: 0, num: 11, name: 'PETREL', team: 0, hasBall: false },
    keeper: { x: 940, y: 310, vx: 0, vy: 0, num: 1, name: 'BRINE', team: 1, hasBall: false },
    tide1: { x: 700, y: 240, vx: 0, vy: 0, num: 5, name: 'REEF', team: 1, hasBall: false },
    tide2: { x: 680, y: 420, vx: 0, vy: 0, num: 8, name: 'SURGE', team: 1, hasBall: false },
    ball: { x: 648, y: 308, vx: 0, vy: 0, z: 0, vz: 0, holder: 'kai' },
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Move the controlled player toward the input vector. Sprint costs stamina.
export function movePlayer(p, ix, iy, sprint, stamina, dt) {
  const speed = sprint && stamina > 0 ? 340 : 210;
  const len = Math.hypot(ix, iy) || 1;
  p.vx = (ix / len) * speed;
  p.vy = (iy / len) * speed;
  p.x = clamp(p.x + p.vx * dt, 20, PITCH_W - 20);
  p.y = clamp(p.y + p.vy * dt, 20, PITCH_H - 20);
  return sprint && (ix || iy) ? 7 * dt : -2 * dt; // stamina delta
}

// Teammates drift into space; Tide defenders press the ball carrier.
export function updateAi(a, dt, t) {
  const drift = (p, tx, ty, sp) => {
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
    if (d > 12) { p.x += (dx / d) * sp * dt; p.y += (dy / d) * sp * dt; }
  };
  drift(a.dario, 520 + Math.sin(t * 0.4) * 60, 380 + Math.cos(t * 0.3) * 40, 90);
  drift(a.petrel, 580, 160 + Math.sin(t * 0.5) * 50, 110);
  drift(a.marlow, 300, 220 + Math.sin(t * 0.25) * 30, 60);
  // Defenders chase the ball; keeper shuffles on his line, blinded by glare.
  const ball = a.ball;
  drift(a.tide1, ball.x - 40, ball.y - 30, 150);
  drift(a.tide2, ball.x - 20, ball.y + 40, 140);
  const glareWobble = Math.sin(t * 2.1) * 14; // the sun makes him guess
  a.keeper.y = clamp(310 + glareWobble + (ball.y - 310) * 0.25, 180, 440);
  a.keeper.x = 940;
}

// Pass to the nearest teammate in the facing direction.
export function passBall(a, match) {
  const from = a[a.ball.holder];
  if (!from) return false;
  const mates = [a.dario, a.petrel, a.marlow].filter((p) => p !== from);
  let best = null, bestD = 1e9;
  for (const p of mates) {
    const d = dist(from, p);
    if (d < bestD) { bestD = d; best = p; }
  }
  if (!best) return false;
  a.ball.holder = null;
  a.ball.vx = (best.x - from.x) * 2.2;
  a.ball.vy = (best.y - from.y) * 2.2;
  a.ball.target = best;
  match.passes[0] += 1;
  match.passesOk[0] += 1;
  return true;
}

// Shoot toward a pitch point. Returns 'goal' | 'saved' | 'miss' | 'blocked'.
// Shooting INTO THE SUN (east goal): keeper save −18%, but miss 27%.
export function shootBall(a, match, tx, ty, intoSun) {
  const from = a[a.ball.holder] || a.kai;
  a.ball.holder = null;
  a.ball.vx = (tx - from.x) * 3.1;
  a.ball.vy = (ty - from.y) * 3.1;
  a.ball.vz = 260;
  a.ball.shot = { intoSun, target: { x: tx, y: ty }, from: { x: from.x, y: from.y } };
  match.passes[0] += 1; // a shot counts as an attempted pass of the ball
  const r = Math.random();
  const missP = intoSun ? 0.27 : 0.12;
  const saveP = intoSun ? 0.22 : 0.40; // glare cuts the save chance by 18 pts
  if (r < missP) a.ball.shot.result = 'miss';
  else if (r < missP + saveP) a.ball.shot.result = 'saved';
  else a.ball.shot.result = 'goal';
  return a.ball.shot.result;
}

// Free ball motion: friction, keeper-line catch, goal-line crossing.
export function updateBall(a, dt) {
  const b = a.ball;
  if (b.dead) return null; // ball already in the net after a decided goal
  if (b.holder) {
    const h = a[b.holder];
    b.x = h.x + 8; b.y = h.y + 8; b.z = 0;
    return null;
  }
  b.x += b.vx * dt; b.y += b.vy * dt;
  b.vx *= (1 - 1.6 * dt); b.vy *= (1 - 1.6 * dt);
  if (b.z > 0 || b.vz > 0) { b.z += b.vz * dt; b.vz -= 900 * dt; if (b.z < 0) { b.z = 0; b.vz = 0; } }
  // Pass arrives at its target.
  if (b.target && dist(b, b.target) < 26) {
    const t = b.target; b.target = null;
    for (const k of ['kai', 'dario', 'petrel', 'marlow']) if (a[k] === t) b.holder = k;
    b.vx = 0; b.vy = 0;
    return 'pass';
  }
  // Ball slows to a stop: nearest Gull collects it.
  if (Math.hypot(b.vx, b.vy) < 12 && !b.target) {
    let best = null, bestD = 1e9;
    for (const k of ['kai', 'dario', 'petrel']) {
      const d = dist(b, a[k]);
      if (d < bestD) { bestD = d; best = k; }
    }
    if (best && bestD < 60) { b.holder = best; b.vx = 0; b.vy = 0; return 'collect'; }
  }
  // Goal line: east goal x >= 985, mouth y 240..380. The pre-decided shot
  // result rules: a 'saved'/'miss' shot can never cross as a goal.
  if (b.x >= 985 && b.y > 240 && b.y < 380) {
    if (b.shot) { const r = b.shot.result; b.shot = null; return r === 'goal' ? 'goal' : 'wide'; }
    return 'goal';
  }
  if (b.x >= 985) return 'wide';
  if (b.x <= 15) return 'wide';
  return null;
}

// After a goal, reset for kick-off with the scorer celebrating.
export function resetKickoff(a, scorerKey) {
  const fresh = makeActors();
  for (const k of Object.keys(fresh)) a[k] = fresh[k];
  a[scorerKey].x = 700; a[scorerKey].y = 300;
}
