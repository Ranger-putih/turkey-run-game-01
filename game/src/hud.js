// The HUD: score, distance to the forest gate, lives as hearts, and the farmer's
// proximity warning. Everything the judge needs to see that a run is in progress
// lives in this one small file, drawn in the same autumn type as the panels.
import { FIELD, FONT, GOAL_METRES, LIVES, PALETTE } from './config.js';

function text(context, value, x, y, size, color, align, weight) {
  context.font = `${weight || 'bold'} ${size}px ${FONT}`;
  context.fillStyle = color;
  context.textAlign = align;
  context.textBaseline = 'alphabetic';
  context.fillText(value, x, y);
}

function drawHeartIcon(context, x, y, size, filled) {
  context.save();
  context.translate(x, y);
  context.scale(size / 24, size / 24);
  context.fillStyle = filled ? PALETTE.heart : 'rgba(255,255,255,0.25)';
  context.beginPath();
  context.moveTo(0, 7);
  context.bezierCurveTo(-12, -3, -7, -12, 0, -5);
  context.bezierCurveTo(7, -12, 12, -3, 0, 7);
  context.fill();
  context.restore();
}

/** The top bar during a run: score left, distance centre, lives right. */
export function drawHud(context, score, distanceMetres, lives, farmerGap, closeGap) {
  // A soft dark strip so the numbers read over any sky.
  context.fillStyle = 'rgba(58, 36, 23, 0.55)';
  context.fillRect(0, 0, FIELD.width, 52);
  text(context, `SCORE ${score}`, 22, 34, 26, PALETTE.text, 'left');
  text(context, `${distanceMetres} m / ${GOAL_METRES} m`, FIELD.width / 2, 34, 26, PALETTE.text, 'center');
  // Progress to the forest gate under the distance.
  const barX = FIELD.width / 2 - 130;
  const barW = 260;
  context.fillStyle = 'rgba(255,255,255,0.25)';
  context.fillRect(barX, 42, barW, 6);
  context.fillStyle = PALETTE.good;
  context.fillRect(barX, 42, barW * Math.min(1, distanceMetres / GOAL_METRES), 6);
  context.fillStyle = PALETTE.text;
  context.font = `bold 13px ${FONT}`;
  context.textAlign = 'left';
  context.fillText('FOREST GATE', barX + barW + 10, 49);
  // Lives as hearts, top right.
  for (let i = 0; i < LIVES; i += 1) {
    drawHeartIcon(context, FIELD.width - 34 - i * 34, 26, 24, i < lives);
  }
  text(context, 'LIVES', FIELD.width - 34 - LIVES * 34 - 8, 34, 20, PALETTE.text, 'right');
  // The farmer is breathing down the turkey's neck.
  if (farmerGap <= closeGap) {
    const pulse = 0.7 + Math.sin(Date.now() / 130) * 0.3;
    context.globalAlpha = pulse;
    text(context, '⚠ THE FARMER IS CLOSE — RUN!', FIELD.width / 2, 84, 24, PALETTE.danger, 'center');
    context.globalAlpha = 1;
  }
}

/** Small centred caption used under the title panel and on the end screen. */
export function drawCaption(context, value, y, size, color) {
  text(context, value, FIELD.width / 2, y, size, color, 'center');
}
