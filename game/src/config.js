// SUNRISE DERBY — world configuration: teams, clubs, grounds, weathers,
// sponsors, perks and the one-run audit numbers every frame must obey.
// All numbers here are the single source of truth for the HUD and the shots.

export const W = 1280;
export const H = 720;

export const HOME = {
  short: 'GUL', name: 'Cliffside Gulls', kit: '#f4f1e6', trim: '#0e7d7b',
  keeper: '#ff7a1a', scorers: ['KAI 19', 'DARIO 57'],
};
export const AWAY = {
  short: 'TID', name: 'Harbour Tide', kit: '#1d3557', trim: '#e63946',
  keeper: '#ffd166', scorers: ['NYX 63'],
};

// 12 clubs, 8 grounds, 8 weathers — all named, shown on the half-time frame.
export const CLUBS = [
  'Cliffside Gulls', 'Harbour Tide', 'Glacier Rovers', 'Harbor Lights',
  'Saltmarsh Rovers', 'Beacon Athletic', 'Dune Strikers', 'Foghorn United',
  'Coral Bay FC', 'North Pier', 'Seagull Town', 'Mistral FC',
];
export const GROUNDS = [
  'Cliffside Bowl', 'Sunrise Terrace', 'Lighthouse Field', 'Harbour Quay',
  'Dune Hollow', 'Foghorn Park', 'Coral Sands', 'North Pier Ground',
];
export const WEATHERS = [
  'Sunrise Clear', 'Sea Mist', 'Golden Haze', 'Salt Spray',
  'Light Rain', 'Gull Wind', 'Low Cloud', 'Dawn Fog',
];

export const SPONSORS = [
  'CLIFFSIDE BOOTS', 'HARBOUR TEA', 'LIGHTHOUSE RADIO',
  'TIDE PIES', 'GULL AIR', 'SUNRISE FERRY',
];

// The one rule, in one sentence, with numbers (L377).
export const RULE = 'SHOOT INTO THE SUN — the low sun blinds the sea-end keeper: glare −18% save, but your aim wobbles: miss 27%.';
export const RULE_SHORT = 'THE FINAL BALL: shoot into the sun, or play it safe.';

// The priced decision on frame 1 — hero headline, payoff + bank (L-TW2-47).
export const DECISION = [
  { key: '1', name: 'INTO THE SUN', detail: 'GLARE −18% SAVE · MISS 27%', bank: 1800, tag: 'BOLD' },
  { key: '2', name: 'ALONG THE CLIFF', detail: 'SAFE · KEEPER SET · NO MISS', bank: 900, tag: 'SAFE' },
  { key: '3', name: 'CUT INSIDE', detail: 'DARIO OVERLAP · ONE TOUCH', bank: 1200, tag: 'SMART' },
];

// One-run audit (L-KK-46): every frame's numbers, checked by hand.
// SF: HT 600 -> 67' 900 -> 89' 1,200 -> FINAL WIN BONUS +1,400 = 2,600.
export const AUDIT = {
  f1: { clock: '67:23', score: [1, 0], passes: [17, 19], xg: 1.73, banked: 900, stamina: 71, left: 'FULL TIME IN 22:37' },
  f2: { clock: '89:12', score: [2, 1], passes: [23, 27], xg: 2.41, banked: 1200, stamina: 58, left: '48s TO FULL TIME', move: '6-PASS MOVE · 118 km/h' },
  f3: { clock: '45:00', score: [1, 0], passes: [11, 13], xg: 1.12, banked: 600, stamina: 84, left: 'SECOND HALF IN 02:00' },
  f4: { clock: '90:00', score: [2, 1], passes: [57, 64], xg: 2.74, banked: 2600, stamina: 41, left: 'SUNRISE CUP CHAMPIONS' },
};

// Final (vs Glacier Rovers) — its own numbers, internally consistent.
export const FINAL = {
  home: 'GUL', away: 'GLA', homeName: 'Cliffside Gulls', awayName: 'Glacier Rovers',
  score: [2, 1], scorersHome: ['KAI 19′', 'DARIO 57′'], scorersAway: ['NYX 63′'],
  stats: [
    ['POSSESSION', '52%', '48%'],
    ['SHOTS (ON TARGET)', '14 (7)', '12 (6)'],
    ['PASSES (COMPLETE)', '57 / 64', '51 / 58'],
    ['EXPECTED GOALS', '2.74', '2.03'],
    ['TACKLES', '16', '13'],
    ['TOP SHOT SPEED', '118 km/h', '111 km/h'],
  ],
  winningMove: "57′ DARIO · 6 PASSES · 118 km/h — INTO THE SUN",
};

// Ledger shown on the champions frame: 600 -> 900 -> 1,200 -> +1,400 = 2,600.
export const LEDGER = [
  ['HALF-TIME', 600, '+600'],
  ["67′ KAI OPENER", 900, '+300'],
  ["89′ KAI WINNER", 1200, '+300'],
  ['FINAL · WIN BONUS', 2600, '+1,400'],
];

// Draft-one-perk choices for the final (each with a priced trade-off).
export const PERKS = [
  { name: 'LIGHTHOUSE LENS', plus: 'GLARE −12% MORE', minus: 'AIM −3%', line: 'Tinted visor — the sun hurts them more than you.' },
  { name: 'SEA-BREEZE BOOTS', plus: 'SPRINT +8%', minus: 'STAMINA DRAIN +6%', line: 'Cliffside studs grip the dew — run harder, tire faster.' },
  { name: "GULL'S EYE", plus: 'PASS ACCURACY +9%', minus: 'SHOT POWER −5%', line: 'See the whole cliff at once — thread it, don’t blast it.' },
];

// Live match conditions, drawn on every frame (wind bends the ball, mist
// shortens the keeper's sight — both feed the glare mechanic).
export const CONDITIONS = {
  weather: 'Sunrise Clear', wind: 'GULL WIND 14 km/h →', mist: 'SEA MIST 3 LAYERS',
  sun: 'SUN 6° ABOVE THE SEA', glare: 'GLARE −18% SAVE', temp: '17°C',
};

export const SQUAD = [
  ['KAI', 9, 'ST — the sunrise striker'],
  ['DARIO', 7, 'CM — the pass that bends light'],
  ['MARLOW', 4, 'CB — the cliff wall'],
  ['PETREL', 11, 'LW — fast as a gull'],
  ['ANCHOR', 1, 'GK — sees through the glare'],
];
export const BENCH = ['FINN 14', 'WREN 17', 'COVE 21', 'BRINE 3'];
export const BRACKET = [
  ['QUARTER-FINAL', 'WON 2–0', 'vs HARBOR LIGHTS'],
  ['SEMI-FINAL · NOW', '1–0 at HT', 'vs HARBOUR TIDE'],
  ['FINAL · TO COME', '—', 'vs GLACIER ROVERS'],
];
