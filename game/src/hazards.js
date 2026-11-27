// Hazards of the farmyard: the hot oven, the fences, the hay bales, the mud that
// grabs the turkey's feet, and the carving knives the farmer hurls. Each hazard is
// a plain record ({kind, x, ...}) placed on the track in world pixels; this file
// owns their sizes, their collision boxes and how each one is drawn.
import { FIELD, HAZARD, PALETTE } from './config.js';

export const KIND_OVEN = 'oven';
export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_MUD = 'mud';
export const KIND_KNIFE = 'knife';

/** Make a hazard record sitting on the track at world x `x`. */
export function makeHazard(kind, x, extra) {
  const base = { kind, x, active: true, passed: false };
  if (kind === KIND_OVEN) {
    base.width = HAZARD.ovenWidth;
    base.height = HAZARD.ovenHeight;
  } else if (kind === KIND_FENCE) {
    base.width = HAZARD.fenceWidth;
    base.height = HAZARD.fenceHeight;
  } else if (kind === KIND_HAY) {
    base.width = HAZARD.hayWidth;
    base.height = HAZARD.hayHeight;
  } else if (kind === KIND_MUD) {
    base.width = HAZARD.mudWidth;
    base.height = 14;
  } else {
    // A thrown knife flies at head height toward the turkey.
    base.width = HAZARD.knifeWidth;
    base.height = HAZARD.knifeHeight;
    base.speed = HAZARD.knifeSpeed;
    base.y = FIELD.groundY - 62;
  }
  return Object.assign(base, extra || {});
}

/** The hazard's box in screen space, given the camera (turkey's track position). */
export function hazardBox(hazard, cameraX) {
  const screenX = hazard.x - cameraX;
  if (hazard.kind === KIND_KNIFE) {
    return { x: screenX, y: hazard.y, width: hazard.width, height: hazard.height };
  }
  if (hazard.kind === KIND_MUD) {
    return { x: screenX, y: FIELD.groundY - hazard.height, width: hazard.width, height: hazard.height };
  }
  return { x: screenX, y: FIELD.groundY - hazard.height, width: hazard.width, height: hazard.height };
}

/** AABB overlap, shared by every collision check in the game. */
export function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function drawOven(context, box, time) {
  context.fillStyle = PALETTE.oven;
  context.fillRect(box.x, box.y, box.width, box.height);
  context.fillStyle = PALETTE.ovenDoor;
  context.fillRect(box.x + 12, box.y + 26, box.width - 24, box.height - 38);
  // Fire glowing in the oven window, and heat shimmering above the chimney.
  const flicker = 0.75 + Math.sin(time * 9 + box.x) * 0.25;
  context.fillStyle = PALETTE.ovenFire;
  context.globalAlpha = flicker;
  context.beginPath();
  context.ellipse(box.x + box.width / 2, box.y + box.height - 22, 26, 12, 0, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;
  context.fillStyle = PALETTE.oven;
  context.fillRect(box.x + box.width - 26, box.y - 22, 14, 24);
  context.fillStyle = PALETTE.ovenFire;
  context.beginPath();
  context.arc(box.x + box.width - 19, box.y - 24, 5 + flicker * 2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.text;
  context.font = 'bold 13px system-ui, sans-serif';
  context.textAlign = 'center';
  context.fillText('HOT OVEN', box.x + box.width / 2, box.y + 18);
}

function drawFence(context, box) {
  context.fillStyle = PALETTE.fence;
  context.fillRect(box.x, box.y + 8, box.width, 8);
  context.fillRect(box.x, box.y + 34, box.width, 8);
  context.fillRect(box.x + 4, box.y, 10, box.height);
  context.fillRect(box.x + box.width - 14, box.y, 10, box.height);
  context.beginPath();
  context.moveTo(box.x + 4, box.y);
  context.lineTo(box.x + 9, box.y - 8);
  context.lineTo(box.x + 14, box.y);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(box.x + box.width - 14, box.y);
  context.lineTo(box.x + box.width - 9, box.y - 8);
  context.lineTo(box.x + box.width - 4, box.y);
  context.closePath();
  context.fill();
}

function drawHay(context, box) {
  context.fillStyle = PALETTE.hay;
  context.beginPath();
  context.arc(box.x + box.width / 2, box.y + box.height / 2, box.width / 2 - 2, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#b98f2e';
  context.lineWidth = 2;
  context.beginPath();
  context.arc(box.x + box.width / 2, box.y + box.height / 2, box.width / 3, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.arc(box.x + box.width / 2, box.y + box.height / 2, box.width / 5, 0, Math.PI * 2);
  context.stroke();
}

function drawMud(context, box, time) {
  context.fillStyle = PALETTE.mud;
  context.beginPath();
  context.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 2, box.height / 2 + 3, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#7a5c33';
  for (let i = 0; i < 3; i += 1) {
    const bx = box.x + 20 + i * 42 + Math.sin(time * 2 + i) * 3;
    context.beginPath();
    context.arc(bx, box.y + 6, 5, 0, Math.PI * 2);
    context.fill();
  }
}

function drawKnife(context, box) {
  context.fillStyle = PALETTE.knifeBlade;
  context.beginPath();
  context.moveTo(box.x, box.y + 3);
  context.lineTo(box.x + box.width - 16, box.y + 3);
  context.lineTo(box.x + box.width, box.y + box.height / 2);
  context.lineTo(box.x + box.width - 16, box.y + box.height - 3);
  context.lineTo(box.x, box.y + box.height - 3);
  context.closePath();
  context.fill();
  context.fillStyle = PALETTE.knifeHandle;
  context.fillRect(box.x - 14, box.y + 2, 16, box.height - 4);
}

/** Paint one hazard at its screen box. */
export function drawHazard(context, hazard, cameraX, time) {
  const box = hazardBox(hazard, cameraX);
  if (box.x + box.width < -40 || box.x > FIELD.width + 40) return;
  if (hazard.kind === KIND_OVEN) drawOven(context, box, time);
  else if (hazard.kind === KIND_FENCE) drawFence(context, box);
  else if (hazard.kind === KIND_HAY) drawHay(context, box);
  else if (hazard.kind === KIND_MUD) drawMud(context, box, time);
  else drawKnife(context, box);
}
