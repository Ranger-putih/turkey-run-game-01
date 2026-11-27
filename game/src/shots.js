// The screenshot scenes behind ?shot=title|chase|jump|end. Each scene is staged
// directly from the real rules — a fresh world, real hazards and pickups placed at
// chosen screen positions, the turkey and the farmer in real poses — so the frame
// is exactly what the game draws in play, and the same seed always gives the
// same frame. No randomness is used while staging.
import { FARMER, GOAL_METRES } from './config.js';
import { KIND_FENCE, KIND_KNIFE, KIND_MUD, KIND_OVEN } from './hazards.js';
import { KIND_CORN, KIND_FEATHER } from './collectibles.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function clearField(world) {
  world.state.hazards.length = 0;
  world.state.pickups.length = 0;
  world.state.nextSpawnX = 1e9;
}

/**
 * Set `world` to the named scene (title, chase, jump or end; anything else is the
 * title) and return the screen to draw over it, the best score to show and, for
 * the end scene, whether the turkey escaped.
 */
export function stageShot(name, world) {
  world.reset();
  const turkey = world.turkey.turkey;
  const farmer = world.farmer.farmer;

  if (name === 'chase') {
    world.setDistanceMetres(318);
    world.state.bonus = 162;
    world.state.lives = 3;
    world.state.elapsed = 34;
    world.state.level = 3;
    world.state.time = 34;
    farmer.gap = 108;
    farmer.runPhase = 1.4;
    farmer.throwing = 0.2;
    clearField(world);
    world.placeHazard(KIND_OVEN, 980);
    world.placeHazard(KIND_FENCE, 760);
    const knife = world.placeHazard(KIND_KNIFE, 560);
    knife.y = 400 - 62;
    world.placePickup(KIND_CORN, 420, 0);
    world.placePickup(KIND_CORN, 484, 0);
    world.placePickup(KIND_CORN, 548, 0);
    world.placePickup(KIND_FEATHER, 700, 150);
    world.placeHazard(KIND_MUD, 1180);
    turkey.runPhase = 2.2;
    return { screen: SCREEN_PLAY, best: 480, result: null };
  }

  if (name === 'jump') {
    world.setDistanceMetres(912);
    world.state.bonus = 402;
    world.state.lives = 2;
    world.state.elapsed = 82;
    world.state.level = 6;
    world.state.time = 82;
    farmer.gap = 210;
    farmer.runPhase = 0.7;
    clearField(world);
    // The turkey is at the top of its jump over the fence, corn in reach.
    turkey.air = 96;
    turkey.jumping = true;
    turkey.velocityY = -120;
    turkey.runPhase = 0.4;
    world.placeHazard(KIND_FENCE, 330);
    world.placePickup(KIND_CORN, 330, 118);
    world.placePickup(KIND_CORN, 392, 118);
    world.placePickup(KIND_FEATHER, 520, 150);
    world.placeHazard(KIND_MUD, 880);
    return { screen: SCREEN_PLAY, best: 1314, result: null };
  }

  if (name === 'end') {
    world.setDistanceMetres(GOAL_METRES);
    world.state.bonus = 250;
    world.state.lives = 2;
    world.state.elapsed = 148;
    world.state.level = 10;
    world.state.time = 148;
    farmer.gap = FARMER.maxGap;
    clearField(world);
    world.state.result = 'escaped';
    world.state.cause = 'gate';
    turkey.runPhase = 1.1;
    return { screen: SCREEN_OVER, best: 1314, result: 'escaped' };
  }

  // Title: the farm at dawn, the turkey ready, the farmer already behind it.
  world.setDistanceMetres(12);
  world.state.bonus = 0;
  world.state.lives = 3;
  world.state.time = 2;
  farmer.gap = 235;
  farmer.runPhase = 0.9;
  clearField(world);
  world.placeHazard(KIND_OVEN, 1010);
  world.placeHazard(KIND_FENCE, 760);
  world.placePickup(KIND_CORN, 430, 0);
  world.placePickup(KIND_CORN, 494, 0);
  world.placePickup(KIND_CORN, 558, 0);
  world.placePickup(KIND_FEATHER, 660, 150);
  turkey.runPhase = 0.6;
  return { screen: SCREEN_TITLE, best: 0, result: null };
}
