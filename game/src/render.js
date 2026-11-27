// Drawing only: the farm, the sky, the forest gate and the menu panels. The 1280x480
// playfield is scaled to fit the window and centred, the margin filled with the dusk
// colour. Every scene is flat autumn shapes — one coherent style, no borrowed art.
import { FIELD, FONT, GOAL_METRES, LIVES, PALETTE, PX_PER_METRE, TURKEY } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawHazard } from './hazards.js';
import { drawPickup } from './collectibles.js';
import { drawHud } from './hud.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const PANEL = { width: 640, top: 118, line: 32, bottom: 64 };

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, weight) {
    const key = `${weight || ''}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight || 'bold'} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawSky(distancePx) {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.groundY);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.groundY);
    // Low autumn sun.
    context.fillStyle = PALETTE.sun;
    context.beginPath();
    context.arc(1050, 92, 44, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(255, 233, 168, 0.35)';
    context.beginPath();
    context.arc(1050, 92, 62, 0, Math.PI * 2);
    context.fill();
    // Drifting clouds, parallaxed against the run.
    context.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 360 - distancePx * 0.12) % (FIELD.width + 320) + FIELD.width + 320) % (FIELD.width + 320) - 160;
      const cy = 56 + i * 34;
      context.beginPath();
      context.ellipse(cx, cy, 66, 16, 0, 0, Math.PI * 2);
      context.ellipse(cx + 40, cy + 6, 44, 12, 0, 0, Math.PI * 2);
      context.fill();
    }
    // Rolling hills and a red barn in the middle distance.
    context.fillStyle = PALETTE.hillFar;
    context.beginPath();
    context.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 80) {
      const hillX = x - ((distancePx * 0.25) % 80);
      context.lineTo(hillX, FIELD.groundY - 46 - Math.sin((x + distancePx * 0.25) / 180) * 22);
    }
    context.lineTo(FIELD.width, FIELD.groundY);
    context.closePath();
    context.fill();
    const barnX = 880 - ((distancePx * 0.35) % (FIELD.width + 500));
    context.fillStyle = PALETTE.barn;
    context.fillRect(barnX, FIELD.groundY - 96, 120, 96);
    context.fillStyle = PALETTE.barnRoof;
    context.beginPath();
    context.moveTo(barnX - 8, FIELD.groundY - 96);
    context.lineTo(barnX + 60, FIELD.groundY - 128);
    context.lineTo(barnX + 128, FIELD.groundY - 96);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.text;
    context.fillRect(barnX + 48, FIELD.groundY - 52, 24, 52);
    // Near trees with falling leaves.
    context.fillStyle = PALETTE.hillNear;
    for (let i = 0; i < 9; i += 1) {
      const tx = ((i * 173 - distancePx * 0.6) % (FIELD.width + 200) + FIELD.width + 200) % (FIELD.width + 200) - 100;
      context.fillRect(tx, FIELD.groundY - 58, 10, 58);
      context.beginPath();
      context.arc(tx + 5, FIELD.groundY - 72, 26, 0, Math.PI * 2);
      context.fill();
    }
    // Leaves drifting down across the scene.
    for (let i = 0; i < 14; i += 1) {
      const lx = ((i * 137 + distancePx * 0.9) % FIELD.width);
      const ly = ((i * 97 + distancePx * 0.55) % 300) + 30;
      context.fillStyle = i % 2 ? PALETTE.leaf : PALETTE.leafGold;
      context.beginPath();
      context.ellipse(lx, ly, 5, 3, Math.sin(distancePx / 90 + i) * 0.8, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawGround(distancePx) {
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = PALETTE.groundTop;
    context.fillRect(0, FIELD.groundY, FIELD.width, 8);
    // Grass tufts and fence posts scrolling with the track.
    context.fillStyle = PALETTE.grass;
    for (let i = 0; i < 26; i += 1) {
      const gx = ((i * 97 - distancePx) % (FIELD.width + 120) + FIELD.width + 120) % (FIELD.width + 120) - 60;
      context.fillRect(gx, FIELD.groundY + 2, 4, 12);
      context.fillRect(gx + 6, FIELD.groundY + 4, 4, 9);
    }
    context.fillStyle = PALETTE.fence;
    for (let i = 0; i < 8; i += 1) {
      const fx = ((i * 190 - distancePx) % (FIELD.width + 240) + FIELD.width + 240) % (FIELD.width + 240) - 120;
      context.fillRect(fx, FIELD.groundY - 34, 8, 40);
    }
    context.fillRect(0, FIELD.groundY - 26, FIELD.width, 5);
  }

  function drawGate(distancePx) {
    const gateX = GOAL_METRES * PX_PER_METRE - distancePx + TURKEY.screenX;
    if (gateX < -160 || gateX > FIELD.width + 160) return;
    // Two tall pines and a wooden arch: the forest gate, freedom itself.
    context.fillStyle = '#2e5d33';
    for (const side of [-1, 1]) {
      const tx = gateX + side * 86;
      context.beginPath();
      context.moveTo(tx, FIELD.groundY - 190);
      context.lineTo(tx - 34, FIELD.groundY - 110);
      context.lineTo(tx + 34, FIELD.groundY - 110);
      context.closePath();
      context.fill();
      context.beginPath();
      context.moveTo(tx, FIELD.groundY - 150);
      context.lineTo(tx - 26, FIELD.groundY - 84);
      context.lineTo(tx + 26, FIELD.groundY - 84);
      context.closePath();
      context.fill();
      context.fillStyle = '#5a3a22';
      context.fillRect(tx - 6, FIELD.groundY - 84, 12, 84);
      context.fillStyle = '#2e5d33';
    }
    context.fillStyle = '#6e4a26';
    context.fillRect(gateX - 70, FIELD.groundY - 168, 12, 168);
    context.fillRect(gateX + 58, FIELD.groundY - 168, 12, 168);
    context.fillRect(gateX - 78, FIELD.groundY - 168, 168, 16);
    const labelX = Math.min(Math.max(gateX, 200), FIELD.width - 200);
    text('FOREST GATE — FREEDOM!', labelX, FIELD.groundY - 182, 22, PALETTE.text, 'center');
  }

  function drawField(world, time) {
    const state = world.state;
    drawSky(state.distancePx);
    drawGround(state.distancePx);
    drawGate(state.distancePx);
    const camera = world.cameraX();
    for (const pickup of state.pickups) {
      if (pickup.active) drawPickup(context, pickup, camera, time);
    }
    for (const hazard of state.hazards) {
      if (hazard.active) drawHazard(context, hazard, camera, time);
    }
    // The farmer runs behind the turkey; off-screen left he is only a shout.
    const farmerX = world.farmer.screenX();
    if (farmerX > -90) drawFarmer(context, farmerX, world.farmer.farmer.runPhase, world.farmer.farmer.throwing);
    const turkey = world.turkey.turkey;
    drawTurkey(context, TURKEY.screenX, turkey.air, turkey.sliding, turkey.runPhase, turkey.invulnerable);
  }

  function drawPanel(title, lines, prompt, shiftX) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2 + (shiftX || 0);
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(20, 10, 4, 0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, PANEL.width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 4;
    context.strokeRect(x, y, PANEL.width, height);
    const centre = x + PANEL.width / 2;
    text(title, centre, y + 72, 36, PALETTE.text, 'center');
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], centre, y + PANEL.top + i * PANEL.line, 21, PALETTE.muted, 'center', 'normal');
    }
    text(prompt, centre, y + height - 34, 23, PALETTE.corn, 'center');
  }

  function draw(world, screen, best, result) {
    const state = world.state;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.skyLow;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawField(world, state.time);
    if (screen === SCREEN_TITLE) {
      drawPanel('THANKSGIVING FARM ESCAPE', [
        'The farmer wants you for Thanksgiving dinner. Run!',
        'SPACE / ↑ / click — jump   ↓ — slide under the knives',
        '← dawdle   → hurry   Dodge the oven, fences and hay.',
        'Grab corn (+10) and golden feathers (+50). Reach the',
        `forest gate at ${GOAL_METRES} m and you are FREE. Best score: ${best}`,
      ], 'Press SPACE or click to run', 60);
      return;
    }
    drawHud(context, world.score(), world.distanceMetres(), state.lives, world.farmer.farmer.gap, 130);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The farmer waits. The oven stays hot.'], 'Press P to keep running');
    } else if (screen === SCREEN_OVER) {
      if (result === 'escaped') {
        drawPanel('ESCAPED! 🦃', [
          `You reached the forest gate — free at last!`,
          `Final score ${world.score()}   •   Distance ${world.distanceMetres()} m`,
          `Lives left ${state.lives}   •   Best ${Math.max(best, world.score())}`,
          'The farmer is still looking for his dinner.',
        ], 'Press SPACE or click to run again');
      } else {
        const cause = state.cause === 'farmer' ? 'The farmer caught you!'
          : state.cause === 'knife' ? 'A carving knife got you!'
          : state.cause === 'oven' ? 'You ran into the hot oven!'
          : 'You ran out of lives!';
        drawPanel('CAUGHT FOR DINNER!', [
          cause,
          `Final score ${world.score()}   •   Distance ${world.distanceMetres()} m`,
          `Best ${Math.max(best, world.score())}   •   The forest gate was ${GOAL_METRES - world.distanceMetres()} m away`,
          'Tip: slide (↓) under thrown knives, jump the fences.',
        ], 'Press SPACE or click to try again');
      }
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
