// Collectibles on the escape route: corn cobs worth points, rare golden feathers
// worth a bonus, and very rare hearts that give a life back. Each one is a plain
// record on the track; this file owns their values and how each one is drawn.
import { FIELD, PALETTE, PICKUP } from './config.js';

export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';
export const KIND_HEART = 'heart';

/** Make a collectible record on the track at world x `x`, floating `height` px up. */
export function makePickup(kind, x, height) {
  const size = kind === KIND_CORN ? PICKUP.cornSize : kind === KIND_FEATHER ? PICKUP.featherSize : PICKUP.heartSize;
  return { kind, x, height, size, active: true, bob: Math.random() * Math.PI * 2 };
}

export function pickupPoints(kind) {
  if (kind === KIND_FEATHER) return PICKUP.featherPoints;
  if (kind === KIND_CORN) return PICKUP.cornPoints;
  return 0;
}

/** The collectible's box in screen space, given the camera (turkey's track position). */
export function pickupBox(pickup, cameraX, time) {
  const wobble = Math.sin(time * 3 + pickup.bob) * 4;
  const screenX = pickup.x - cameraX;
  return {
    x: screenX,
    y: FIELD.groundY - pickup.height - pickup.size + wobble,
    width: pickup.size,
    height: pickup.size,
  };
}

function drawCorn(context, box) {
  context.fillStyle = PALETTE.cornHusk;
  context.beginPath();
  context.moveTo(box.x + box.width / 2, box.y + box.height);
  context.lineTo(box.x + 2, box.y + box.height + 8);
  context.lineTo(box.x + box.width - 2, box.y + box.height + 8);
  context.closePath();
  context.fill();
  context.fillStyle = PALETTE.corn;
  context.beginPath();
  context.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 3, box.height / 2, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#d9a92c';
  context.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    context.beginPath();
    context.moveTo(box.x + box.width / 2 + i * 5, box.y + 4);
    context.lineTo(box.x + box.width / 2 + i * 5, box.y + box.height - 4);
    context.stroke();
  }
}

function drawFeather(context, box, time) {
  const glow = 0.6 + Math.sin(time * 5) * 0.3;
  context.globalAlpha = glow;
  context.fillStyle = PALETTE.feather;
  context.beginPath();
  context.ellipse(box.x + box.width / 2, box.y + box.height / 2, 8, 15, 0.4, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;
  context.strokeStyle = '#b98f2e';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(box.x + box.width / 2 - 6, box.y + box.height - 2);
  context.lineTo(box.x + box.width / 2 + 6, box.y + 2);
  context.stroke();
}

function drawHeart(context, box, time) {
  const pulse = 1 + Math.sin(time * 6) * 0.12;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  context.save();
  context.translate(cx, cy);
  context.scale(pulse, pulse);
  context.fillStyle = PALETTE.heart;
  context.beginPath();
  context.moveTo(0, 8);
  context.bezierCurveTo(-14, -4, -8, -14, 0, -6);
  context.bezierCurveTo(8, -14, 14, -4, 0, 8);
  context.fill();
  context.restore();
}

/** Paint one collectible at its screen box. */
export function drawPickup(context, pickup, cameraX, time) {
  const box = pickupBox(pickup, cameraX, time);
  if (box.x + box.width < -40 || box.x > FIELD.width + 40) return;
  if (pickup.kind === KIND_CORN) drawCorn(context, box);
  else if (pickup.kind === KIND_FEATHER) drawFeather(context, box, time);
  else drawHeart(context, box, time);
}
