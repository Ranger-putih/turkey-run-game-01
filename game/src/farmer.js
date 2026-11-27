// The farmer: the chase itself. He starts a gap behind the turkey and closes it
// whenever the turkey dawdles, wades through mud or takes a hit; he falls back when
// the turkey hurries. Close enough and he grabs the bird. He also hurls carving
// knives when the turkey is in range — the knives fly at head height, so sliding
// under them is the safe answer.
import { FARMER, FIELD, PALETTE, TURKEY } from './config.js';

export function createFarmer() {
  const farmer = {
    gap: FARMER.startGap,
    throwTimer: FARMER.throwEverySeconds,
    runPhase: 0,
    throwing: 0,
    warned: false,
  };

  function reset() {
    farmer.gap = FARMER.startGap;
    farmer.throwTimer = FARMER.throwEverySeconds;
    farmer.runPhase = 0;
    farmer.throwing = 0;
    farmer.warned = false;
  }

  /**
   * Advance one fixed step. `turkeySpeed` is the turkey's px/s, `level` the ramp.
   * Returns 'throw' on the step the farmer lets a knife fly, 'caught' when he
   * closes the gap, 'close' once when he first gets dangerously near.
   */
  function step(dt, turkeySpeed, level) {
    const farmerSpeed = FARMER.baseSpeed + FARMER.speedPerMetre * level * 10;
    farmer.gap += (farmerSpeed - turkeySpeed) * dt;
    if (farmer.gap > FARMER.maxGap) farmer.gap = FARMER.maxGap;
    farmer.runPhase += dt * 10;
    if (farmer.throwing > 0) farmer.throwing = Math.max(0, farmer.throwing - dt);
    if (farmer.gap <= FARMER.closeWarningGap && !farmer.warned) {
      farmer.warned = true;
      return 'close';
    }
    if (farmer.gap > FARMER.closeWarningGap + 60) farmer.warned = false;
    if (farmer.gap <= FARMER.catchGap) return 'caught';
    farmer.throwTimer -= dt;
    if (farmer.throwTimer <= 0 && farmer.gap <= FARMER.throwRange) {
      farmer.throwTimer = FARMER.throwEverySeconds;
      farmer.throwing = 0.35;
      return 'throw';
    }
    return null;
  }

  /** Shove the farmer closer after a hit or a stumble. */
  function lunge(px) {
    farmer.gap = Math.max(0, farmer.gap - px);
  }

  function screenX() {
    return TURKEY.screenX - farmer.gap;
  }

  return { farmer, reset, step, lunge, screenX };
}

/** Draw the farmer mid-stride at screen x, chasing right. */
export function drawFarmer(context, x, runPhase, throwing) {
  const feet = FIELD.groundY;
  const bob = Math.abs(Math.sin(runPhase)) * 3;
  const bodyY = feet - 52 + bob;
  const cx = x + 26;
  // Straw hat.
  context.fillStyle = PALETTE.farmerHat;
  context.beginPath();
  context.ellipse(cx, feet - 96, 26, 6, 0, 0, Math.PI * 2);
  context.fill();
  context.fillRect(cx - 14, feet - 110, 28, 14);
  // Head and moustache.
  context.fillStyle = PALETTE.farmerSkin;
  context.beginPath();
  context.arc(cx, feet - 84, 12, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#5a3a22';
  context.fillRect(cx + 2, feet - 78, 12, 4);
  // Shirt and overalls, leaning forward into the chase.
  context.fillStyle = PALETTE.farmerShirt;
  context.beginPath();
  context.moveTo(cx - 14, feet - 72);
  context.lineTo(cx + 16, feet - 72);
  context.lineTo(cx + 12, feet - 34);
  context.lineTo(cx - 10, feet - 34);
  context.closePath();
  context.fill();
  context.fillStyle = PALETTE.farmerOveralls;
  context.fillRect(cx - 10, feet - 36, 22, 22);
  // Arms pumping; the right one raised while a knife leaves his hand.
  context.strokeStyle = PALETTE.farmerShirt;
  context.lineWidth = 7;
  context.lineCap = 'round';
  const swing = Math.sin(runPhase) * 10;
  context.beginPath();
  context.moveTo(cx - 10, feet - 62);
  context.lineTo(cx - 22, feet - 44 + swing);
  context.moveTo(cx + 12, feet - 62);
  if (throwing > 0) context.lineTo(cx + 30, feet - 78);
  else context.lineTo(cx + 24, feet - 44 - swing);
  context.stroke();
  // Legs mid-stride.
  context.strokeStyle = PALETTE.farmerOveralls;
  context.lineWidth = 8;
  const stride = Math.sin(runPhase) * 12;
  context.beginPath();
  context.moveTo(cx - 4, feet - 16);
  context.lineTo(cx - 4 + stride, feet);
  context.moveTo(cx + 6, feet - 16);
  context.lineTo(cx + 6 - stride, feet);
  context.stroke();
  // A shout bubble when he is right on the turkey's tail.
  void bodyY;
}
