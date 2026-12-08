// SUNRISE DERBY — match state: clock, score, passes, xG, stamina, banked
// coins, phases. One match, 90:00, played in real time (1 game minute
// ≈ 1.1 real seconds). The banked ledger is the audit trail:
// 600 (HT) -> 900 (67') -> 1,200 (89') -> 2,600 (final win bonus +1,400).

import { AUDIT, DECISION, LEDGER } from './config.js';

export function createMatch() {
  return {
    phase: 'play', // play | decision | goal | halftime | fulltime
    clockMin: 0, // float minutes, 0..90
    score: [0, 0],
    passes: [0, 0],
    passesOk: [0, 0],
    xg: 0,
    xgAway: 0,
    banked: 0,
    stamina: 100,
    goalFlash: 0,
    lastGoal: null,
    decision: null,
    decisionLog: [],
    halftimeShown: false,
    bankedLog: [],
    message: 'KICK OFF — Gulls attack the sun end.',
    crowd: 0, // crowd excitement 0..1
  };
}

export function clockText(m) {
  const mm = Math.floor(m);
  const ss = Math.floor((m - mm) * 60);
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

export function timeLeftText(m) {
  const left = 90 - m;
  const mm = Math.floor(left);
  const ss = Math.round((left - mm) * 60);
  if (mm === 0) return `${ss}s TO FULL TIME`;
  return `FULL TIME IN ${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

// Advance the clock; returns 'halftime' | 'fulltime' | null on crossings.
export function tickClock(m, dt) {
  const before = m.clockMin;
  // dt is real seconds; 1 game minute per 1.1 real seconds, so a 90:00
  // match lasts about 99 real seconds.
  m.clockMin = Math.min(90, before + dt / 1.1);
  if (!m.halftimeShown && before < 45 && m.clockMin >= 45) {
    m.halftimeShown = true;
    m.phase = 'halftime';
    m.bankedLog.push(['HALF-TIME', m.banked]);
    return 'halftime';
  }
  if (before < 90 && m.clockMin >= 90) {
    m.phase = 'fulltime';
    return 'fulltime';
  }
  return null;
}

export function awardGoal(m, scorer, minuteLabel) {
  m.score[0] += 1;
  m.goalFlash = 1;
  m.lastGoal = { scorer, minute: minuteLabel };
  m.banked += 300;
  m.bankedLog.push([`${minuteLabel} GOAL BONUS`, m.banked]);
  m.crowd = 1;
  m.message = `GOAL! ${scorer} — Gulls ${m.score[0]}–${m.score[1]} Tide. +300 coins banked.`;
}

export function concedeGoal(m, scorer, minuteLabel) {
  m.score[1] += 1;
  m.goalFlash = 1;
  m.lastGoal = { scorer, minute: minuteLabel };
  m.crowd = 0.7;
  m.message = `Tide score through ${scorer} — Gulls ${m.score[0]}–${m.score[1]} Tide.`;
}

// Resolve THE FINAL BALL decision. Returns a result line for the panel.
export function resolveDecision(m, choice) {
  const d = DECISION[choice];
  const r = Math.random();
  let outcome;
  if (choice === 0) {
    // INTO THE SUN: glare -18% save, miss 27%.
    if (r < 0.27) outcome = { goal: false, text: 'INTO THE SUN — wide! The glare bent the aim. No bank.' };
    else if (r < 0.27 + 0.55) { outcome = { goal: true, text: 'INTO THE SUN — the keeper never saw it! GOAL, +1,800 banked.' }; }
    else outcome = { goal: false, text: 'INTO THE SUN — saved at full stretch. The glare was not enough.' };
  } else if (choice === 1) {
    if (r < 0.42) outcome = { goal: true, text: 'ALONG THE CLIFF — safe and true. GOAL, +900 banked.' };
    else outcome = { goal: false, text: 'ALONG THE CLIFF — cleared off the line. Safe, but no bank.' };
  } else {
    if (r < 0.5) outcome = { goal: true, text: 'CUT INSIDE — Dario slips it home. GOAL, +1,200 banked.' };
    else outcome = { goal: false, text: 'CUT INSIDE — blocked by the Tide wall. No bank.' };
  }
  m.decision = { choice, ...outcome };
  m.decisionLog.push(`${d.name}: ${outcome.text}`);
  if (outcome.goal) {
    m.score[0] += 1;
    m.banked += d.bank;
    m.xg += 0.42;
    m.crowd = 1;
    m.goalFlash = 1;
    m.message = outcome.text;
  } else {
    m.message = outcome.text;
  }
  m.phase = 'play';
  return outcome;
}

// Final whistle: win bonus +1,400 if ahead, ledger closes at 2,600 target.
export function closeMatch(m) {
  if (m.score[0] > m.score[1]) {
    m.banked += 1400;
    m.bankedLog.push(['FINAL · WIN BONUS', m.banked]);
  }
  return m.banked;
}

export { AUDIT, LEDGER };
