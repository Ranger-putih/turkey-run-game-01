// The farm run itself: no drawing, no browser in here — just the rules. The turkey
// runs right along a track measured in pixels; the world scrolls past it. The farmer
// closes in from behind, hazards and corn are spawned ahead with the seeded random
// generator, and the run ends escaped (1000 m, the forest gate) or caught (the
// farmer's hands, or no lives left). step() advances one fixed step and returns
// what happened as bit flags, so the caller can play sounds without the world
// knowing about screens or speakers.
import {
  FARMER, FIELD, GOAL_METRES, HAZARD, LIVES, PX_PER_METRE, RAMP, RUN, STEP, TURKEY,
} from './config.js';
import { pickRandom, rangeRandom } from './random.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import {
  KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_MUD, KIND_OVEN, makeHazard, hazardBox, overlaps,
} from './hazards.js';
import { KIND_CORN, KIND_FEATHER, KIND_HEART, makePickup, pickupBox, pickupPoints } from './collectibles.js';

export const EVENT_PICKUP = 1;
export const EVENT_FEATHER = 2;
export const EVENT_HEART = 4;
export const EVENT_HIT = 8;
export const EVENT_THROW = 16;
export const EVENT_CLOSE = 32;
export const EVENT_LANDED = 64;
export const EVENT_DODGE = 128;
export const EVENT_ESCAPED = 256;
export const EVENT_CAUGHT = 512;

const SPAWN_AHEAD = 1700;
const FIRST_SPAWN = 850;

export function createWorld(random) {
  const turkey = createTurkey();
  const farmer = createFarmer();
  const state = {
    distancePx: 0,
    bonus: 0,
    lives: LIVES,
    level: 1,
    elapsed: 0,
    time: 0,
    inMud: false,
    result: null,
    cause: '',
    hazards: [],
    pickups: [],
    nextSpawnX: FIRST_SPAWN,
  };

  function reset() {
    turkey.reset();
    farmer.reset();
    state.distancePx = 0;
    state.bonus = 0;
    state.lives = LIVES;
    state.level = 1;
    state.elapsed = 0;
    state.time = 0;
    state.inMud = false;
    state.result = null;
    state.cause = '';
    state.hazards.length = 0;
    state.pickups.length = 0;
    state.nextSpawnX = FIRST_SPAWN;
  }

  function score() {
    return Math.floor(state.distancePx / PX_PER_METRE) + state.bonus;
  }

  function distanceMetres() {
    return Math.floor(state.distancePx / PX_PER_METRE);
  }

  function cameraX() {
    return state.distancePx - TURKEY.screenX;
  }

  /** Track position of a screen x, for staging scenes and throws. */
  function trackX(screenX) {
    return state.distancePx + (screenX - TURKEY.screenX);
  }

  function spawnChunk() {
    const x = state.nextSpawnX;
    const level = state.level;
    const roll = random();
    if (roll < 0.1 && level >= 2) {
      state.hazards.push(makeHazard(KIND_OVEN, x));
      state.pickups.push(makePickup(KIND_CORN, x + 30, 130));
      state.nextSpawnX = x + 520;
    } else if (roll < 0.22 && level >= 2) {
      state.hazards.push(makeHazard(KIND_MUD, x));
      state.hazards.push(makeHazard(KIND_FENCE, x + HAZARD.mudWidth + 130));
      state.nextSpawnX = x + HAZARD.mudWidth + 560;
    } else if (roll < 0.34 && level >= 3) {
      state.hazards.push(makeHazard(KIND_FENCE, x));
      state.hazards.push(makeHazard(KIND_FENCE, x + 300));
      state.pickups.push(makePickup(KIND_CORN, x + 150, 120));
      state.nextSpawnX = x + 700;
    } else if (roll < 0.46) {
      state.hazards.push(makeHazard(KIND_FENCE, x));
      state.pickups.push(makePickup(KIND_CORN, x + 8, 110));
      state.nextSpawnX = x + rangeRandom(random, 430, 560);
    } else if (roll < 0.58) {
      state.hazards.push(makeHazard(KIND_HAY, x));
      state.pickups.push(makePickup(KIND_CORN, x + 10, 95));
      state.nextSpawnX = x + rangeRandom(random, 420, 540);
    } else if (roll < 0.7) {
      for (let i = 0; i < 3; i += 1) state.pickups.push(makePickup(KIND_CORN, x + i * 64, 0));
      state.nextSpawnX = x + 420;
    } else if (roll < 0.8) {
      state.pickups.push(makePickup(KIND_FEATHER, x, 150));
      state.hazards.push(makeHazard(KIND_HAY, x + 90));
      state.nextSpawnX = x + 520;
    } else if (roll < 0.86) {
      state.hazards.push(makeHazard(KIND_MUD, x));
      state.pickups.push(makePickup(KIND_CORN, x + 40, 0));
      state.nextSpawnX = x + 480;
    } else if (roll < 0.9) {
      state.pickups.push(makePickup(KIND_HEART, x, 0));
      state.nextSpawnX = x + 460;
    } else {
      state.hazards.push(makeHazard(pickRandom(random, [KIND_FENCE, KIND_HAY]), x));
      state.nextSpawnX = x + rangeRandom(random, 400, 520);
    }
  }

  function prune() {
    const behind = state.distancePx - 500;
    state.hazards = state.hazards.filter((h) => h.active && h.x + h.width > behind);
    state.pickups = state.pickups.filter((p) => p.active && p.x + p.size > behind);
  }

  /**
   * One fixed step of the run. `controls` is { speedChoice, duck, jump } where jump
   * is true only on the step the player pressed it. Returns EVENT_* flags.
   */
  function step(dt, controls) {
    let events = 0;
    if (state.result) return events;
    state.elapsed += dt;
    state.time += dt;
    state.level = Math.min(RAMP.maxLevel, 1 + Math.floor(state.elapsed / RAMP.seconds));

    while (state.nextSpawnX < state.distancePx + SPAWN_AHEAD) spawnChunk();

    // Speed: the turkey's choice, halved while its feet are in mud.
    let speed = controls.speedChoice > 0 ? RUN.fast : controls.speedChoice < 0 ? RUN.slow : RUN.base;
    const turkeyBox = turkey.box();
    state.inMud = false;
    for (const hazard of state.hazards) {
      if (!hazard.active || hazard.kind !== KIND_MUD) continue;
      const box = hazardBox(hazard, cameraX());
      if (turkeyBox.x + turkeyBox.width > box.x + 8 && turkeyBox.x < box.x + box.width - 8
        && turkey.turkey.air === 0) {
        state.inMud = true;
        break;
      }
    }
    if (state.inMud) speed *= RUN.mudFactor;

    if (controls.jump && turkey.jump()) events |= 0; // the flap sound is played by the caller on jump
    if (controls.duck) turkey.slide();
    const landed = turkey.step(dt, true);
    if (landed === 'landed') events |= EVENT_LANDED;

    state.distancePx += speed * dt;

    // The farmer: faster when the turkey dawdles, and he throws knives in range.
    const farmerEvent = farmer.step(dt, speed, state.level);
    if (farmerEvent === 'throw') {
      const knife = makeHazard(KIND_KNIFE, trackX(TURKEY.screenX - farmer.farmer.gap));
      state.hazards.push(knife);
      events |= EVENT_THROW;
    } else if (farmerEvent === 'close') {
      events |= EVENT_CLOSE;
    } else if (farmerEvent === 'caught') {
      state.result = 'caught';
      state.cause = 'farmer';
      return events | EVENT_CAUGHT;
    }

    // Thrown knives fly right through the world.
    for (const hazard of state.hazards) {
      if (!hazard.active || hazard.kind !== KIND_KNIFE) continue;
      hazard.x += hazard.speed * dt;
      if (hazard.x - state.distancePx > 700) hazard.active = false;
    }

    // Collisions with solid hazards and knives.
    const box = turkey.box();
    for (const hazard of state.hazards) {
      if (!hazard.active || hazard.kind === KIND_MUD) continue;
      const hbox = hazardBox(hazard, cameraX());
      if (hbox.x + hbox.width < TURKEY.screenX - 120 || hbox.x > TURKEY.screenX + 220) continue;
      if (hazard.kind === KIND_KNIFE) {
        if (overlaps(box, hbox)) {
          hazard.active = false;
          if (turkey.turkey.invulnerable === 0) {
            state.lives -= 1;
            turkey.turkey.invulnerable = TURKEY.invulnerableSeconds;
            farmer.lunge(55);
            events |= EVENT_HIT;
            if (state.lives <= 0) {
              state.result = 'caught';
              state.cause = 'knife';
              return events | EVENT_CAUGHT;
            }
          }
        }
        continue;
      }
      // Solid obstacle: cleared only if the turkey's feet are above its top.
      const horizontal = box.x + box.width - 6 > hbox.x && box.x + 6 < hbox.x + hbox.width;
      if (!horizontal) continue;
      if (turkey.turkey.air >= hazard.height - 4) {
        if (!hazard.passed) {
          hazard.passed = true;
          state.bonus += 5;
          events |= EVENT_DODGE;
        }
        continue;
      }
      if (turkey.turkey.invulnerable === 0) {
        hazard.active = false;
        state.lives -= 1;
        turkey.turkey.invulnerable = TURKEY.invulnerableSeconds;
        farmer.lunge(FARMER.hitPenalty);
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.result = 'caught';
          state.cause = hazard.kind;
          return events | EVENT_CAUGHT;
        }
      }
    }

    // Pickups.
    for (const pickup of state.pickups) {
      if (!pickup.active) continue;
      const pbox = pickupBox(pickup, cameraX(), state.time);
      if (pbox.x > TURKEY.screenX + 220 || pbox.x + pbox.width < TURKEY.screenX - 120) continue;
      if (!overlaps(box, pbox)) continue;
      pickup.active = false;
      if (pickup.kind === KIND_HEART) {
        if (state.lives < LIVES) state.lives += 1;
        else state.bonus += 25;
        events |= EVENT_HEART;
      } else if (pickup.kind === KIND_FEATHER) {
        state.bonus += pickupPoints(KIND_FEATHER);
        events |= EVENT_FEATHER;
      } else {
        state.bonus += pickupPoints(KIND_CORN);
        events |= EVENT_PICKUP;
      }
    }

    prune();

    if (state.distancePx >= GOAL_METRES * PX_PER_METRE) {
      state.result = 'escaped';
      state.cause = 'gate';
      return events | EVENT_ESCAPED;
    }
    return events;
  }

  /** The title screen's backdrop: the turkey jogs in place, the farm drifts by. */
  function stepDemo(dt) {
    state.time += dt;
    state.distancePx += 90 * dt;
    turkey.step(dt, true);
    if (state.nextSpawnX < state.distancePx + SPAWN_AHEAD) spawnChunk();
    prune();
  }

  /** Staging helpers for screenshots: place things by screen position. */
  function placeHazard(kind, screenX, extra) {
    const hazard = makeHazard(kind, trackX(screenX), extra);
    state.hazards.push(hazard);
    return hazard;
  }

  function placePickup(kind, screenX, height) {
    const pickup = makePickup(kind, trackX(screenX), height);
    state.pickups.push(pickup);
    return pickup;
  }

  function setDistanceMetres(metres) {
    state.distancePx = metres * PX_PER_METRE;
  }

  reset();
  return {
    state, turkey, farmer, reset, step, stepDemo, score, distanceMetres,
    cameraX, trackX, placeHazard, placePickup, setDistanceMetres,
  };
}
