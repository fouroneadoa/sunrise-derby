// SUNRISE DERBY — screenshot presets: the four framed moments of one run.
// Each preset sets the exact audited numbers (config AUDIT) and poses the
// actors, so the screenshots are renders of the game itself at 67:23, 89:12,
// half-time and full-time. The live game uses the same renderer.

import { AUDIT, FINAL, LEDGER } from './config.js';
import { createMatch } from './state.js';
import { makeActors } from './physics.js';

export const SHOT_NAMES = {
  f1: '1-sunrise-derby.jpg',
  f2: '2-goal-into-the-sun.jpg',
  f3: '3-half-time-perk.jpg',
  f4: '4-champions.jpg',
};

// Build a frozen match+actors snapshot for a shot key.
export function shotSnapshot(key) {
  const a = AUDIT[key];
  const actors = makeActors();
  const match = {
    phase: 'shot',
    clockMin: parseInt(a.clock.split(':')[0], 10) + parseInt(a.clock.split(':')[1], 10) / 60,
    score: [...a.score],
    passes: [...a.passes],
    xg: a.xg,
    banked: a.banked,
    stamina: a.stamina,
    goalFlash: 0,
    lastGoal: null,
    decision: null,
    message: '',
    crowd: 1,
    shot: key,
  };
  if (key === 'f1') {
    actors.kai.x = 640; actors.kai.y = 300; actors.kai.hasBall = true;
    actors.dario.x = 520; actors.dario.y = 250;
    actors.petrel.x = 560; actors.petrel.y = 160;
    actors.tide1.x = 700; actors.tide1.y = 240;
    actors.tide2.x = 680; actors.tide2.y = 300;
    actors.keeper.x = 940; actors.keeper.y = 310;
    actors.ball.holder = 'kai';
    match.glareArc = { from: { x: 640, y: 300 } };
    match.message = '67:23 — KAI HAS THE BALL IN THE FINAL THIRD. THE FINAL BALL IS OPEN.';
  }
  if (key === 'f2') {
    actors.kai.x = 760; actors.kai.y = 330;
    actors.dario.x = 640; actors.dario.y = 420;
    actors.keeper.x = 880; actors.keeper.y = 420;
    actors.ball.holder = null;
    actors.ball.x = 985; actors.ball.y = 310;
    match.goalFlash = 1;
    match.lastGoal = { scorer: 'KAI #9', minute: "89′" };
  }
  if (key === 'f3') {
    match.phase = 'halftime';
  }
  if (key === 'f4') {
    match.phase = 'fulltime';
    match.final = FINAL;
    match.ledger = LEDGER;
    match.score = [...FINAL.score];
  }
  return { match, actors, audit: a };
}

// Live-play defaults: a fresh match starts at 0:00 with the same world.
export function liveSnapshot() {
  const actors = makeActors();
  const match = createMatch();
  return { match, actors };
}

// Label block the HUD draws for a shot (audit numbers, not live ones).
export function shotLabel(key) {
  const a = AUDIT[key];
  if (key === 'f4') {
    return {
      clock: a.clock, xg: FINAL.stats[3] ? 2.74 : a.xg, passes: [57, 64],
      banked: a.banked, stamina: a.stamina,
      left: 'SUNRISE CUP · FINAL — GUL 2–1 GLA',
      homeShort: 'GUL', awayShort: 'GLA',
    };
  }
  return {
    clock: a.clock, xg: a.xg, passes: a.passes,
    banked: a.banked, stamina: a.stamina,
    left: key === 'f3' ? 'SEMI-FINAL — HALF-TIME' : 'SUNRISE CUP · SEMI-FINAL',
  };
}
