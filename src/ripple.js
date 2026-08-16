// Ripple math, kept free of any DOM or canvas references so it can be
// tested directly and reused by a different renderer later.

export const DEFAULTS = {
  speed: 140, // pixels per second the ring expands
  maxRadius: 240, // the ring is gone once it reaches this
};

// Browsers stop firing animation frames while a tab is in the background, so
// the first frame after returning reports the whole time away. Treating that
// as one step would jump every ripple past its maximum radius at once, and
// they would all disappear together. Cap the step at roughly two frames.
export const MAX_STEP = 1 / 30;

/** A ripple starts as a zero-radius ring at the point that was clicked. */
export function createRipple(x, y, options = {}) {
  return { x, y, radius: 0, ...DEFAULTS, ...options };
}

/** Expands a ripple by `dt` seconds. Returns a new object; never mutates. */
export function advance(ripple, dt) {
  return { ...ripple, radius: ripple.radius + ripple.speed * dt };
}

/** A ripple is done once it has grown past its maximum radius. */
export function isAlive(ripple) {
  return ripple.radius < ripple.maxRadius;
}

/** Fades from fully opaque at the centre to fully transparent at the edge. */
export function opacity(ripple) {
  const remaining = 1 - ripple.radius / ripple.maxRadius;
  return Math.min(1, Math.max(0, remaining));
}

/**
 * Advances every ripple and drops the ones that finished. `dt` is capped at
 * `MAX_STEP` seconds, so an unusually long gap between frames slows the
 * animation down rather than skipping it.
 */
export function step(ripples, dt) {
  const capped = Math.min(dt, MAX_STEP);

  return ripples.map((ripple) => advance(ripple, capped)).filter(isAlive);
}
