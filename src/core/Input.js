const clamp1 = (v) => Math.max(-1, Math.min(1, v));

/**
 * Unified input: keyboard (WASD / arrows) on desktop and an analog touch
 * joystick on mobile. The two sources are summed and clamped, so either works
 * — or both at once. Exposes two normalized axes the boat reads each frame.
 */
export class Input {
  constructor() {
    this.keys = new Set();
    this.touchThrottle = 0;
    this.touchSteer = 0;

    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }

  has(...codes) {
    return codes.some((c) => this.keys.has(c));
  }

  /** Set by the on-screen joystick: throttle and steer in -1..1. */
  setTouch(throttle, steer) {
    this.touchThrottle = throttle;
    this.touchSteer = steer;
  }

  /** Forward/back: +1 = forward (W / Up), -1 = reverse (S / Down). */
  get throttle() {
    const k = (this.has('KeyW', 'ArrowUp') ? 1 : 0) - (this.has('KeyS', 'ArrowDown') ? 1 : 0);
    return clamp1(k + this.touchThrottle);
  }

  /** Steering: +1 = right (D / Right), -1 = left (A / Left). */
  get steer() {
    const k = (this.has('KeyD', 'ArrowRight') ? 1 : 0) - (this.has('KeyA', 'ArrowLeft') ? 1 : 0);
    return clamp1(k + this.touchSteer);
  }
}
