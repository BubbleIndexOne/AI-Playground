/**
 * BlobbieDirector
 * Centralized high-performance animation coordinator and global pointer tracker.
 * Ensures butter-smooth 60fps animations across all living blobbie instances
 * with zero redundant event listeners and automatic offscreen pausing.
 */

import {
  BlobbieConfig,
  calculateContourPoints,
  interpolateBlobbie,
} from './blobbieEngine';
import { drawBlobbieInstance } from './blobbieRenderer';

export type BlobbieGazeFocus = 'cursor' | 'down' | 'neutral';

export interface BlobbieState {
  readonly canvas: HTMLCanvasElement;
  config: BlobbieConfig;
  fromConfig: BlobbieConfig;
  toConfig: BlobbieConfig;
  fromPoints: Float32Array;
  toPoints: Float32Array;
  currentPoints: Float32Array;
  morphProgress: number;
  phase: number;
  blinkStart: number;
  nextBlink: number;
  nextLook: number;
  gaze: [number, number];
  gazeTarget: [number, number];
  pop: number;
  blinkVal: number;
  gazeFocus: BlobbieGazeFocus;
  interactive: boolean;
  outline: boolean;
  isVisible: boolean;
  onPop?: () => void;
}

class BlobbieDirector {
  private static instance: BlobbieDirector | null = null;
  private instances = new Set<BlobbieState>();
  private isRunning = false;
  private lastTime = 0;
  private pointer = { on: 0, x: 0, y: 0, t: 0 };
  private intersectionObserver: IntersectionObserver | null = null;

  private constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener(
        'pointermove',
        (e) => {
          this.pointer = {
            on: 1,
            x: e.clientX,
            y: e.clientY,
            t: performance.now() / 1000,
          };
        },
        { passive: true }
      );

      if ('IntersectionObserver' in window) {
        this.intersectionObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const canvas = entry.target as HTMLCanvasElement;
              for (const inst of this.instances) {
                if (inst.canvas === canvas) {
                  inst.isVisible = entry.isIntersecting;
                  break;
                }
              }
            }
          },
          { threshold: 0.05 }
        );
      }
    }
  }

  public static getInstance(): BlobbieDirector {
    if (!BlobbieDirector.instance) {
      BlobbieDirector.instance = new BlobbieDirector();
    }
    return BlobbieDirector.instance;
  }

  public register(
    canvas: HTMLCanvasElement,
    initialConfig: BlobbieConfig,
    options?: {
      interactive?: boolean;
      gazeFocus?: BlobbieGazeFocus;
      outline?: boolean;
    }
  ): {
    setConfig: (newConfig: BlobbieConfig, immediate?: boolean) => void;
    setGazeFocus: (focus: BlobbieGazeFocus) => void;
    triggerPop: () => void;
    triggerBlink: () => void;
    destroy: () => void;
  } {
    const points = calculateContourPoints(initialConfig);
    const now = performance.now() / 1000;

    const state: BlobbieState = {
      canvas,
      config: initialConfig,
      fromConfig: initialConfig,
      toConfig: initialConfig,
      fromPoints: points,
      toPoints: points,
      currentPoints: new Float32Array(points),
      morphProgress: 1,
      phase: Math.random() * 6,
      blinkStart: -9,
      nextBlink: now + 1 + Math.random() * 3,
      nextLook: now + 1 + Math.random() * 3,
      gaze: [0, 0],
      gazeTarget: [0, 0],
      pop: 0,
      blinkVal: 0,
      gazeFocus: options?.gazeFocus ?? 'cursor',
      interactive: options?.interactive ?? true,
      outline: options?.outline ?? false,
      isVisible: true,
    };

    this.instances.add(state);
    if (this.intersectionObserver) {
      this.intersectionObserver.observe(canvas);
    }

    if (!this.isRunning) {
      this.startLoop();
    }

    return {
      setConfig: (newConfig: BlobbieConfig, immediate = false) => {
        if (immediate) {
          const newPts = calculateContourPoints(newConfig);
          state.fromConfig = newConfig;
          state.toConfig = newConfig;
          state.fromPoints = newPts;
          state.toPoints = newPts;
          state.currentPoints = new Float32Array(newPts);
          state.morphProgress = 1;
        } else {
          state.fromConfig = interpolateBlobbie(
            state.fromConfig,
            state.toConfig,
            state.morphProgress
          );
          state.fromPoints = new Float32Array(state.currentPoints);
          state.toConfig = newConfig;
          state.toPoints = calculateContourPoints(newConfig);
          state.morphProgress = 0;
        }
      },
      setGazeFocus: (focus: BlobbieGazeFocus) => {
        state.gazeFocus = focus;
      },
      triggerPop: () => {
        state.pop = 1;
        state.blinkStart = performance.now() / 1000;
      },
      triggerBlink: () => {
        state.blinkStart = performance.now() / 1000;
      },
      destroy: () => {
        this.instances.delete(state);
        if (this.intersectionObserver) {
          this.intersectionObserver.unobserve(canvas);
        }
        if (this.instances.size === 0) {
          this.stopLoop();
        }
      },
    };
  }

  private startLoop() {
    this.isRunning = true;
    this.lastTime = performance.now() / 1000;
    const loop = () => {
      if (!this.isRunning) return;
      const t = performance.now() / 1000;
      const dt = Math.min(0.05, t - this.lastTime);
      this.lastTime = t;

      for (const inst of this.instances) {
        if (inst.isVisible) {
          this.updateInstance(inst, t, dt);
          this.drawInstance(inst, t);
        }
      }

      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  private stopLoop() {
    this.isRunning = false;
  }

  private updateInstance(inst: BlobbieState, t: number, dt: number) {
    // Advance morphing transition
    if (inst.morphProgress < 1) {
      inst.morphProgress = Math.min(1, inst.morphProgress + dt / 0.65);
    }

    // Natural blinking physics
    if (t > inst.nextBlink) {
      inst.blinkStart = t;
      inst.nextBlink = t + (Math.random() < 0.2 ? 0.45 : 2.2 + Math.random() * 3.5);
    }
    const blinkU = (t - inst.blinkStart) / 0.32;
    inst.blinkVal =
      blinkU >= 0 && blinkU < 1
        ? blinkU < 0.42
          ? blinkU / 0.42
          : 1 - (blinkU - 0.42) / 0.58
        : 0;

    // Gaze and Eye Movement
    if (inst.gazeFocus === 'down') {
      // Focus eye contact downward (e.g. user typing in composer)
      inst.gazeTarget = [0, 0.85];
    } else if (inst.gazeFocus === 'neutral') {
      inst.gazeTarget = [0, 0];
    } else if (
      inst.interactive &&
      this.pointer.on &&
      t - this.pointer.t < 4.5
    ) {
      // Follow cursor coordinates relative to canvas center
      const rect = inst.canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        let x = (this.pointer.x - rect.left - rect.width / 2) / 220;
        let y = (this.pointer.y - rect.top - rect.height / 2) / 220;
        const dist = Math.hypot(x, y);
        if (dist > 1) {
          x /= dist;
          y /= dist;
        }
        inst.gazeTarget = [x, y];
      }
    } else if (t > inst.nextLook) {
      // Idle natural glance shifts
      inst.gazeTarget =
        Math.random() < 0.35
          ? [0, 0]
          : [Math.random() * 1.8 - 0.9, (Math.random() * 1.6 - 0.8) * 0.7];
      inst.nextLook = t + 1.2 + Math.random() * 3.2;
    }

    // Exponential smoothing for gaze acceleration
    const gazeLerp = 1 - Math.exp(-dt * 10);
    inst.gaze[0] += (inst.gazeTarget[0] - inst.gaze[0]) * gazeLerp;
    inst.gaze[1] += (inst.gazeTarget[1] - inst.gaze[1]) * gazeLerp;

    // Squash & stretch decay
    inst.pop *= Math.exp(-dt * 4.5);
  }

  private drawInstance(inst: BlobbieState, t: number) {
    const ctx = inst.canvas.getContext('2d');
    if (!ctx) return;
    drawBlobbieInstance(ctx, inst, t);
  }
}

export const blobbieDirector = BlobbieDirector.getInstance();
