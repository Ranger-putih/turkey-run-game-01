// Thanksgiving Farm Escape — every tuning number and colour in one place.
// The playfield is a fixed 1280x480 logical area (the screenshot aspect), so the
// game paints edge-to-edge at 1280x480 and scales to fit any desktop window.
// Distances are tracked in pixels and shown to the player in metres (10 px = 1 m).

export const FIELD = { width: 1280, height: 480, groundY: 400 };

/** Fixed simulation step: 60 updates a second, whatever the display rate. */
export const STEP = 1 / 60;

/** Metres of track the turkey must cover to reach the forest gate and escape. */
export const GOAL_METRES = 1000;
export const PX_PER_METRE = 10;

export const TURKEY = {
  screenX: 300,
  width: 62,
  height: 78,
  slideHeight: 38,
  jumpVelocity: 640,
  gravity: 1850,
  slideSeconds: 0.55,
  invulnerableSeconds: 1.6,
};

/** Run speeds in px/s: the turkey runs on its own, ← slows it, → hurries it. */
export const RUN = {
  base: 300,
  slow: 175,
  fast: 430,
  mudFactor: 0.45,
};

/** The farmer behind the turkey: gap in px. Caught when the gap closes to zero. */
export const FARMER = {
  startGap: 260,
  maxGap: 430,
  catchGap: 46,
  closeWarningGap: 130,
  baseSpeed: 296,
  speedPerMetre: 0.055,
  throwEverySeconds: 2.6,
  throwRange: 390,
  hitPenalty: 55,
};

export const LIVES = 3;

export const HAZARD = {
  ovenWidth: 96,
  ovenHeight: 92,
  fenceWidth: 58,
  fenceHeight: 64,
  hayWidth: 74,
  hayHeight: 52,
  mudWidth: 130,
  knifeWidth: 54,
  knifeHeight: 16,
  knifeSpeed: 560,
  minSpacingPx: 380,
};

export const PICKUP = {
  cornPoints: 10,
  featherPoints: 50,
  cornSize: 26,
  featherSize: 30,
  heartSize: 30,
};

/** Seconds of running before the farm gets busier; difficulty stops growing here. */
export const RAMP = { seconds: 14, maxLevel: 10 };

/** Warm autumn palette: orange dusk sky, brown earth, green-gold fields. */
export const PALETTE = {
  skyTop: '#f7a94b',
  skyMid: '#f2823d',
  skyLow: '#e86a4e',
  sun: '#ffe9a8',
  cloud: '#ffe3c2',
  hillFar: '#8a7a4e',
  hillNear: '#6f8f3e',
  barn: '#a03d2d',
  barnRoof: '#7c2d20',
  ground: '#7a5a33',
  groundTop: '#9c7a45',
  grass: '#7fae4a',
  leaf: '#d97b29',
  leafGold: '#e8b13c',
  turkeyBody: '#8a5230',
  turkeyDark: '#6e3f22',
  tail: ['#b4551f', '#d2691e', '#e8a33c', '#c94f30'],
  head: '#e8dcc8',
  beak: '#e8a33c',
  wattle: '#d63c2f',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#33507e',
  farmerSkin: '#e8b88a',
  farmerHat: '#d9c25a',
  oven: '#4a4a52',
  ovenDoor: '#2e2e34',
  ovenFire: '#ff9a2a',
  knifeBlade: '#d7dce2',
  knifeHandle: '#5a3a22',
  fence: '#8a6a42',
  hay: '#e0b64f',
  mud: '#5d4426',
  corn: '#f2c94c',
  cornHusk: '#5d8a3a',
  feather: '#ffd94d',
  heart: '#e5484d',
  panel: '#3a2417',
  panelEdge: '#e8a33c',
  text: '#fff6e8',
  muted: '#f2d3a0',
  danger: '#ff5a3c',
  good: '#9be15d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best escape score is kept between visits (this browser only). */
export const BEST_KEY = 'thanksgiving-farm-escape.best';
