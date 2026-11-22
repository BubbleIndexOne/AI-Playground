/**
 * @fileoverview High-performance canvas drawing routines for Blobbie characters,
 * including interpolated contour vectors, squash/stretch, gaze, and optical eye sizing.
 */

import {
  CONTOUR_POINTS,
  easeInOutCubic,
  interpolateBlobbie,
} from './blobbieEngine';
import type { BlobbieState } from './BlobbieDirector';

export function drawBlobbieInstance(
  ctx: CanvasRenderingContext2D,
  inst: BlobbieState,
  t: number
): void {
  const width = inst.canvas.width;
  if (width === 0) return;

  const radius = width * 0.4;
  const k = easeInOutCubic(inst.morphProgress);
  const p = interpolateBlobbie(
    inst.fromConfig,
    inst.toConfig,
    inst.morphProgress
  );

  // Interpolate contour points
  const cp = inst.currentPoints;
  for (let i = 0; i < cp.length; i++) {
    cp[i] = inst.fromPoints[i] + (inst.toPoints[i] - inst.fromPoints[i]) * k;
  }

  const [gx, gy] = inst.gaze;
  // Gentle natural breathing oscillation
  const breath = 1 + 0.02 * Math.sin(t * 1.7 + inst.phase);

  ctx.clearRect(0, 0, width, width);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.save();

  // Center translation with subtle gaze lean and breathing wobble
  ctx.translate(
    width / 2 + gx * 0.04 * radius,
    width / 2 + (0.025 * Math.sin(t * 1.1 + inst.phase) + gy * 0.03) * radius
  );

  // Squash & stretch scaling
  ctx.scale(breath * (1 + 0.12 * inst.pop), breath * (1 - 0.08 * inst.pop));

  // Draw smooth vector body path
  ctx.beginPath();
  const getX = (i: number) =>
    cp[
      (((i % CONTOUR_POINTS) + CONTOUR_POINTS) % CONTOUR_POINTS) * 2
    ] * radius;
  const getY = (i: number) =>
    cp[
      (((i % CONTOUR_POINTS) + CONTOUR_POINTS) % CONTOUR_POINTS) * 2 + 1
    ] * radius;

  ctx.moveTo((getX(0) + getX(1)) / 2, (getY(0) + getY(1)) / 2);
  for (let i = 1; i <= CONTOUR_POINTS; i++) {
    ctx.quadraticCurveTo(
      getX(i),
      getY(i),
      (getX(i) + getX(i + 1)) / 2,
      (getY(i) + getY(i + 1)) / 2
    );
  }
  ctx.closePath();
  ctx.fillStyle = p.color;
  ctx.fill();

  if (inst.outline) {
    ctx.lineWidth = radius * 0.04;
    ctx.strokeStyle = '#0a0a0a';
    ctx.stroke();
  }

  // Draw Eyes with gaze direction and eyelid contraction during blink
  const eyeVerticalScale =
    Math.max(0.08, 1 - 0.92 * inst.blinkVal) * (1 + 0.25 * inst.pop);

  // Optical sizing: prevent eyes from shrinking into unreadable hairlines at small sizes
  const cssWidth = parseFloat(inst.canvas.style.width) || width;
  const renderRatio = width / (cssWidth || 1);
  const cssRadius = cssWidth * 0.4;
  const opticalBoost =
    cssRadius < 28 ? Math.min(1.4, 1 + (28 - cssRadius) / 36) : 1;

  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1;
    const perspectiveShrink = 1 - 0.14 * gx * side;
    const eyeX =
      (p.fx +
        gx * 0.16 +
        ((side * p.sp) / 2) * (1 - 0.25 * Math.abs(gx))) *
      radius;
    const eyeY = (p.fy + gy * 0.12) * radius;
    let eyeWidth = 0.15 * p.es * perspectiveShrink * radius * opticalBoost;
    let eyeHeight = 0.42 * p.es * perspectiveShrink * radius * opticalBoost;

    // Ensure eyes never drop below 2.5 CSS pixels in physical width
    const minEyeWidth = 2.5 * renderRatio;
    if (eyeWidth < minEyeWidth) {
      const factor = minEyeWidth / eyeWidth;
      eyeWidth = minEyeWidth;
      eyeHeight *= Math.min(1.2, factor);
    }

    ctx.save();
    ctx.translate(eyeX, eyeY);
    ctx.rotate(p.tilt);
    ctx.scale(1, eyeVerticalScale);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(
        -eyeWidth / 2,
        -eyeHeight / 2,
        eyeWidth,
        eyeHeight,
        eyeWidth / 2
      );
    } else {
      ctx.arc(0, 0, eyeWidth / 2, 0, Math.PI * 2);
    }
    ctx.fillStyle = '#0a0a0a';
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
