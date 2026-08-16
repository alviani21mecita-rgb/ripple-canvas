// Ripple math, kept free of any DOM or canvas references so it can be
// tested directly and reused by a different renderer later.

export const DEFAULTS = {
  speed: 140, // pixels per second the ring expands
  maxRadius: 240, // the ring is gone once it reaches this
};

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

/** Advances every ripple by `dt` seconds and drops the ones that finished. */
export function step(ripples, dt) {
  return ripples.map((ripple) => advance(ripple, dt)).filter(isAlive);
}
