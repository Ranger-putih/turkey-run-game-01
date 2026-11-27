// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between four screens: title, play, paused
// and over (caught or escaped). Sounds are synthesised, so nothing is fetched.
//
// ?seed=N fixes the farm's spawning. ?shot=title|chase|jump|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, FARMER, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CAUGHT, EVENT_CLOSE, EVENT_ESCAPED, EVENT_FEATHER, EVENT_HEART, EVENT_HIT, EVENT_LANDED, EVENT_PICKUP, EVENT_THROW } from './world.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, scene.best, scene.result);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let result = null;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    audio.unlock();
    audio.click();
    world.reset();
    accumulator = 0;
    result = null;
    screen = SCREEN_PLAY;
    announce('Playing. 3 lives. Reach the forest gate at 1000 metres.');
  }

  function endGame(how) {
    result = how;
    screen = SCREEN_OVER;
    if (world.score() > best) {
      best = world.score();
      saveBest(best);
    }
    if (how === 'escaped') {
      audio.escaped();
      announce(`Escaped! Final score ${world.score()}. Best ${best}.`);
    } else {
      audio.caught();
      announce(`Caught. Final score ${world.score()}. Best ${best}.`);
    }
  }

  function handleEvents(events) {
    if (events & EVENT_PICKUP) audio.pickup();
    if (events & EVENT_FEATHER) audio.feather();
    if (events & EVENT_HEART) audio.heart();
    if (events & EVENT_THROW) audio.throwKnife();
    if (events & EVENT_CLOSE) audio.alarm();
    if (events & EVENT_LANDED) audio.land();
    if (events & EVENT_HIT) {
      audio.hit();
      announce(world.state.lives === 1 ? 'Hit. 1 life left.' : `Hit. ${world.state.lives} lives left.`);
    }
    if (events & EVENT_ESCAPED) endGame('escaped');
    else if (events & EVENT_CAUGHT) endGame('caught');
  }

  function handleActions() {
    const actions = frameActions;
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
      return;
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  // Actions are taken exactly once per frame, here, and handed to both the
  // simulation and the screen handling — a press is never lost or doubled.
  let frameActions = 0;

  function step() {
    if (screen === SCREEN_TITLE) {
      world.stepDemo(STEP);
      return;
    }
    const jumped = Boolean(frameActions & ACTION_JUMP) && world.turkey.jump();
    if (jumped) audio.flap();
    const events = world.step(STEP, {
      speedChoice: input.speedChoice(),
      duck: input.ducking(),
      jump: false,
    });
    handleEvents(events);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    frameActions = input.takeActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) handleActions();
    else if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
        frameActions &= ~ACTION_JUMP;
      }
      handleActions();
    } else {
      accumulator = 0;
      handleActions();
    }
    renderer.draw(world, screen, best, result);
  }

  // Leaving the tab pauses a running game rather than letting the farmer close in unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Thanksgiving Farm Escape. Press Space or click to run from the farmer.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
