// SUNRISE DERBY — main loop: live match or a framed screenshot moment.
// Playable with keyboard + mouse: move, pass, shoot into the sun, open
// THE FINAL BALL in the final third, clock runs to 90:00, full-time pays out.
// ?shot=f1|f2|f3|f4 renders one audited moment of the same run, frozen.

import { W, H, CONDITIONS, FINAL, LEDGER } from './config.js';
import { createMatch, clockText, timeLeftText, tickClock, awardGoal, concedeGoal, resolveDecision, closeMatch } from './state.js';
import { makeActors, movePlayer, updateAi, passBall, shootBall, updateBall, resetKickoff, shotSpeedKmh } from './physics.js';
import { createInput, moveVector, consumePress, consumeClick } from './input.js';
import { whistle, thump, cheer } from './audio.js';
import { shotSnapshot, shotLabel, liveSnapshot } from './shots.js';
import {
  drawSky, drawPitch, drawPlayer, drawBall, drawMinimap, drawFooter,
  drawHUD, drawDecisionPanel, drawGoalRibbon, drawGoalScene,
  drawHalftime, drawChampions, grain, px, py, text,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotKey = params.get('shot');
const input = createInput(canvas);

let t = 0;
let last = performance.now();

function liveLabel(m) {
  return {
    clock: clockText(m.clockMin),
    xg: m.xg,
    passes: [m.passesOk ? m.passesOk[0] : 0, m.passes[0]],
    banked: m.banked,
    stamina: Math.round(m.stamina),
    left: 'SUNRISE CUP · SEMI-FINAL',
  };
}

function drawLive(m, actors) {
  drawSky(ctx, t);
  const inFinalThird = actors.kai.x > 620 && actors.ball.holder === 'kai';
  drawPitch(ctx, t, inFinalThird ? { from: { x: actors.kai.x, y: actors.kai.y } } : null);
  for (const k of ['marlow', 'dario', 'petrel', 'tide1', 'tide2', 'keeper']) {
    drawPlayer(ctx, actors[k], t, false);
  }
  drawPlayer(ctx, actors.kai, t, m.goalFlash > 0);
  drawBall(ctx, actors.ball, t);
  drawMinimap(ctx, actors, actors.ball);
  drawHUD(ctx, m, liveLabel(m));
  if (m.phase === 'decision') drawDecisionPanel(ctx, t);
  if (m.goalFlash > 0.35) {
    drawGoalRibbon(ctx, `${m.lastGoal ? 'KAI #9' : ''} · ${shotSpeedKmh(actors.ball)} km/h`, m.banked);
  }
  if (m.phase === 'halftime') {
    drawHalftime(ctx, t, {
      clock: '45:00', passes: [m.passesOk[0], m.passes[0]], xg: m.xg,
      banked: m.banked, stamina: Math.round(m.stamina),
    });
    drawHUD(ctx, m, liveLabel(m));
    text(ctx, 'PRESS ENTER — SECOND HALF', 640, 700, 'bold 16px Arial', '#ffd166', 'center', '#000');
  }
  if (m.phase === 'fulltime') {
    drawChampions(ctx, t, FINAL, m.bankedLog.length ? ledgerFromLog(m) : LEDGER);
    drawHUD(ctx, m, liveLabel(m));
    text(ctx, 'PRESS ENTER — PLAY AGAIN', 640, 700, 'bold 16px Arial', '#ffd166', 'center', '#000');
  }
  drawFooter(ctx, `${CONDITIONS.weather.toUpperCase()} · ${CONDITIONS.wind} · ${CONDITIONS.sun} · ${CONDITIONS.glare}`, m.message);
  grain(ctx);
}

function ledgerFromLog(m) {
  // Live ledger: whatever was banked, closed with the win bonus.
  const rows = m.bankedLog.map(([label, total]) => [label, total, '']);
  return rows.length ? rows : LEDGER;
}

function drawShot(snap) {
  const { match, actors, audit } = snap;
  const label = shotLabel(match.shot);
  if (match.shot === 'f1') {
    drawSky(ctx, t);
    drawPitch(ctx, t, match.glareArc);
    for (const k of ['marlow', 'dario', 'petrel', 'tide1', 'tide2', 'keeper']) drawPlayer(ctx, actors[k], t, false);
    drawPlayer(ctx, actors.kai, t, false);
    drawBall(ctx, actors.ball, t);
    drawMinimap(ctx, actors, actors.ball);
    drawHUD(ctx, match, label);
    drawDecisionPanel(ctx, t);
    drawFooter(ctx, 'SUNRISE CLEAR · GULL WIND 14 km/h → · SUN 6° ABOVE THE SEA · GLARE −18% SAVE', audit.left + ' · KAI HAS THE BALL — PICK YOUR FINISH');
  } else if (match.shot === 'f2') {
    drawGoalScene(ctx, actors, t, audit);
    drawHUD(ctx, match, label);
    drawFooter(ctx, 'SUNRISE CLEAR · GULL WIND 14 km/h → · SUN 6° ABOVE THE SEA · GLARE −18% SAVE', 'KAI 89′ — SIX PASSES, ONE ARC INTO THE SUN');
  } else if (match.shot === 'f3') {
    drawHalftime(ctx, t, audit);
    drawHUD(ctx, match, label);
    drawFooter(ctx, '12 CLUBS · 8 GROUNDS · 8 WEATHERS — SUNRISE CUP · SEMI-FINAL', audit.left + ' · DRAFT ONE PERK FOR THE FINAL');
  } else if (match.shot === 'f4') {
    drawChampions(ctx, t, FINAL, LEDGER);
    drawHUD(ctx, match, label);
    drawFooter(ctx, 'SUNRISE CUP · FINAL — GUL 2–1 GLACIER ROVERS · TOP SHOT 118 km/h', 'LEDGER 600 → 900 → 1,200 → +1,400 WIN BONUS = 2,600 COINS');
  }
  grain(ctx);
}

// --- live play ---------------------------------------------------------------
const live = liveSnapshot();
let match = live.match;
let actors = live.actors;
const snap = shotKey ? shotSnapshot(shotKey) : null;

function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  t += dt;
  if (snap) {
    drawShot(snap);
    requestAnimationFrame(step);
    return;
  }
  if (match.phase === 'play') {
    const ev = tickClock(match, dt);
    if (ev === 'halftime') whistle();
    if (ev === 'fulltime') { closeMatch(match); whistle(); cheer(); }
    const mv = moveVector(input);
    const sprint = input.keys.has('Shift');
    const dStam = movePlayer(actors.kai, mv.x, mv.y, sprint, match.stamina, dt);
    match.stamina = Math.max(0, Math.min(100, match.stamina + dStam));
    updateAi(actors, dt, t);
    const ballEv = updateBall(actors, dt);
    if (ballEv === 'goal') {
      const kmh = shotSpeedKmh(actors.ball);
      awardGoal(match, 'KAI #9', `${clockText(match.clockMin)}′`);
      match.xg += 0.35;
      cheer();
      match.lastGoal = { scorer: 'KAI #9', minute: `${clockText(match.clockMin)}′` };
      match.lastKmh = kmh;
      setTimeout(() => { resetKickoff(actors, 'kai'); match.goalFlash = 0; }, 1800);
    } else if (ballEv === 'wide') {
      match.message = 'Wide — the sun bent the aim. Gulls keep the ball.';
      resetKickoff(actors, 'kai');
    }
    match.goalFlash = Math.max(0, match.goalFlash - dt * 0.4);
    match.crowd = Math.max(0, match.crowd - dt * 0.2);
    if (consumePress(input, ' ')) {
      if (actors.ball.holder) { passBall(actors, match); thump(); }
    }
    if (consumePress(input, 'f') || consumePress(input, 'F')) {
      if (actors.kai.x > 620 && actors.ball.holder === 'kai') match.phase = 'decision';
    }
    const click = consumeClick(input);
    if (click && actors.ball.holder === 'kai') {
      // Click shoots toward the clicked pitch point; east = into the sun.
      // The shot's fate is pre-decided by shootBall; updateBall awards the
      // goal only when the ball actually crosses the line.
      const tx = ((click.x - 90) / 1.1);
      const ty = ((click.y - 252) / 0.62);
      const intoSun = tx > actors.kai.x;
      const res = shootBall(actors, match, Math.max(20, Math.min(980, tx)), Math.max(20, Math.min(600, ty)), intoSun);
      thump();
      if (res === 'goal') match.message = 'Shot away — into the sun, keeper blind…';
      else if (res === 'miss') match.message = 'Off target — the glare bent the aim. 27% miss, lived.';
      else if (res === 'saved') match.message = 'Saved! The keeper read it through the glare.';
      else match.message = 'Blocked by the Tide wall.';
    }
  } else if (match.phase === 'decision') {
    // Resolve the priced decision, then move the ball to match the verdict:
    // a goal leaves it dead in the net (no double award), a miss/saved shot
    // flies wide or to the keeper and normal physics takes over.
    const resolveFinalBall = (idx) => {
      const outcome = resolveDecision(match, idx);
      if (outcome.goal) {
        actors.ball.holder = null;
        actors.ball.x = 972; actors.ball.y = 310; actors.ball.z = 0;
        actors.ball.vx = 0; actors.ball.vy = 0;
        actors.ball.dead = true;
        setTimeout(() => { resetKickoff(actors, 'kai'); match.goalFlash = 0; }, 1800);
      } else {
        actors.ball.holder = null;
        actors.ball.vx = 420;
        actors.ball.vy = outcome.text.includes('wide') ? -260 : 40;
        actors.ball.vz = 140;
        actors.ball.shot = { result: outcome.text.includes('wide') ? 'miss' : 'saved' };
      }
    };
    if (consumePress(input, '1')) resolveFinalBall(0);
    if (consumePress(input, '2')) resolveFinalBall(1);
    if (consumePress(input, '3')) resolveFinalBall(2);
    const click = consumeClick(input);
    if (click && click.y > 548 && click.y < 640) {
      const idx = Math.floor((click.x - 172) / 322);
      if (idx >= 0 && idx <= 2) resolveFinalBall(idx);
    }
  } else if (match.phase === 'halftime' || match.phase === 'fulltime') {
    if (consumePress(input, 'Enter')) {
      if (match.phase === 'halftime') { match.phase = 'play'; whistle(); }
      else {
        const fresh = liveSnapshot();
        match = fresh.match; actors = fresh.actors;
        whistle();
      }
    }
  }
  drawLive(match, actors);
  requestAnimationFrame(step);
}

document.title = 'Sunrise Derby — Shoot Into The Sun';
requestAnimationFrame(step);
