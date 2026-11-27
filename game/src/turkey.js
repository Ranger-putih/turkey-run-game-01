// The turkey: one bird, one job — run, jump and slide. Its physics live here (gravity,
// the jump arc, the slide timer) and so does its drawing, so the bird looks the same
// wherever the game paints it: title screen, play and the end screen.
import { FIELD, PALETTE, TURKEY } from './config.js';

export function createTurkey() {
  const turkey = {
    /** Height above the ground in px; 0 means feet on the grass. */
    air: 0,
    velocityY: 0,
    jumping: false,
    sliding: false,
    slideTimer: 0,
    invulnerable: 0,
    runPhase: 0,
  };

  function reset() {
    turkey.air = 0;
    turkey.velocityY = 0;
    turkey.jumping = false;
    turkey.sliding = false;
    turkey.slideTimer = 0;
    turkey.invulnerable = 0;
    turkey.runPhase = 0;
  }

  function jump() {
    if (turkey.jumping || turkey.sliding) return false;
    turkey.velocityY = -TURKEY.jumpVelocity;
    turkey.jumping = true;
    return true;
  }

  function slide() {
    if (turkey.jumping) return;
    turkey.sliding = true;
    turkey.slideTimer = TURKEY.slideSeconds;
  }

  /** Advance one fixed step; `moving` is true while the turkey runs. Returns 'landed' on touchdown. */
  function step(dt, moving) {
    if (turkey.invulnerable > 0) turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
    if (turkey.sliding) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0) turkey.sliding = false;
    }
    if (turkey.jumping) {
      turkey.velocityY += TURKEY.gravity * dt;
      turkey.air += -turkey.velocityY * dt;
      if (turkey.air <= 0) {
        turkey.air = 0;
        turkey.velocityY = 0;
        turkey.jumping = false;
        return 'landed';
      }
    }
    if (moving) turkey.runPhase += dt * 11;
    return null;
  }

  /** The turkey's collision box in screen space (top-left x/y plus size). */
  function box() {
    const height = turkey.sliding ? TURKEY.slideHeight : TURKEY.height;
    return {
      x: TURKEY.screenX,
      y: FIELD.groundY - height - turkey.air,
      width: TURKEY.width,
      height,
    };
  }

  return { turkey, reset, jump, slide, step, box };
}

/** Draw the turkey at screen position (x, groundY) with the given air height. */
export function drawTurkey(context, x, air, sliding, runPhase, invulnerable) {
  if (invulnerable > 0 && Math.floor(invulnerable * 10) % 2 === 0) return;
  const feet = FIELD.groundY - air;
  const bob = sliding ? 0 : Math.sin(runPhase) * 2;
  const bodyX = x + TURKEY.width / 2;
  const bodyY = feet - 34 + bob;
  const squash = sliding ? 0.62 : 1;

  // Fanned tail, four autumn feathers.
  for (let i = 0; i < 4; i += 1) {
    const spread = (i - 1.5) * 0.5;
    context.save();
    context.translate(bodyX - 14, bodyY + 6);
    context.rotate(spread);
    context.fillStyle = PALETTE.tail[i];
    context.beginPath();
    context.ellipse(0, -26 * squash, 9, 30 * squash, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
  // Plump body.
  context.fillStyle = PALETTE.turkeyBody;
  context.beginPath();
  context.ellipse(bodyX, bodyY, 30, 26 * squash, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.turkeyDark;
  context.beginPath();
  context.ellipse(bodyX - 4, bodyY + 10, 20, 12 * squash, 0, 0, Math.PI * 2);
  context.fill();
  // Head, beak and wattle, held high and looking right — toward freedom.
  const headX = bodyX + 24;
  const headY = bodyY - 30 * squash;
  context.fillStyle = PALETTE.head;
  context.beginPath();
  context.arc(headX, headY, 11, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.beak;
  context.beginPath();
  context.moveTo(headX + 8, headY - 2);
  context.lineTo(headX + 20, headY + 2);
  context.lineTo(headX + 8, headY + 6);
  context.closePath();
  context.fill();
  context.fillStyle = PALETTE.wattle;
  context.beginPath();
  context.ellipse(headX + 4, headY + 10, 4, 7, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#241a12';
  context.beginPath();
  context.arc(headX + 4, headY - 3, 2, 0, Math.PI * 2);
  context.fill();
  // Running legs: two little strides, or tucked while sliding.
  context.strokeStyle = PALETTE.beak;
  context.lineWidth = 4;
  context.lineCap = 'round';
  if (sliding) {
    context.beginPath();
    context.moveTo(bodyX - 6, feet - 4);
    context.lineTo(bodyX + 12, feet);
    context.moveTo(bodyX + 6, feet - 4);
    context.lineTo(bodyX + 20, feet);
    context.stroke();
  } else {
    const stride = Math.sin(runPhase) * 8;
    const lift = Math.max(0, Math.cos(runPhase)) * 6;
    context.beginPath();
    context.moveTo(bodyX - 8, feet - 14);
    context.lineTo(bodyX - 8 + stride, feet - lift);
    context.moveTo(bodyX + 8, feet - 14);
    context.lineTo(bodyX + 8 - stride, feet - Math.max(0, Math.cos(runPhase + Math.PI)) * 6);
    context.stroke();
  }
  // A wing, flapping a little harder in the air.
  const flap = turkeyAirFlap(air, runPhase);
  context.fillStyle = PALETTE.turkeyDark;
  context.beginPath();
  context.ellipse(bodyX - 4, bodyY + 2 + flap, 16, 9, -0.5, 0, Math.PI * 2);
  context.fill();
}

function turkeyAirFlap(air, runPhase) {
  if (air > 4) return Math.sin(runPhase * 2.4) * 7;
  return Math.sin(runPhase) * 2;
}
