// Keyboard and pointer input for the farm run. Held keys steer the turkey's speed
// and duck; one-shot presses (jump, start, restart, pause) are queued as bit flags
// and taken once by the loop, so a press between two frames is never lost or doubled.

export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;

const SLOW = new Set(['ArrowLeft', 'KeyA']);
const FAST = new Set(['ArrowRight', 'KeyD']);
const DUCK = new Set(['ArrowDown', 'KeyS']);
const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  let slow = false;
  let fast = false;
  let duck = false;
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (SLOW.has(event.code)) slow = true;
    else if (FAST.has(event.code)) fast = true;
    else if (DUCK.has(event.code)) duck = true;
    else if (JUMP.has(event.code)) {
      if (!event.repeat) actions |= ACTION_JUMP | ACTION_CONFIRM;
    } else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (SLOW.has(event.code)) slow = false;
    else if (FAST.has(event.code)) fast = false;
    else if (DUCK.has(event.code)) duck = false;
  });
  // A key released while the tab is hidden never sends keyup: let go on blur.
  window.addEventListener('blur', () => {
    slow = false;
    fast = false;
    duck = false;
  });
  // A click (or tap) is a jump while running, and a start/restart press on menus.
  target.addEventListener('pointerdown', () => {
    actions |= ACTION_JUMP | ACTION_CONFIRM;
  });

  return {
    /** -1 to dawdle, 1 to hurry, 0 to run at the usual pace. */
    speedChoice() {
      return (fast ? 1 : 0) - (slow ? 1 : 0);
    },
    ducking() {
      return duck;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
