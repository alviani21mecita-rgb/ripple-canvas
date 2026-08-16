import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createRipple,
  advance,
  isAlive,
  opacity,
  step,
  MAX_STEP,
} from '../src/ripple.js';

test('a new ripple starts at the given point with no radius', () => {
  const ripple = createRipple(30, 40);

  assert.equal(ripple.x, 30);
  assert.equal(ripple.y, 40);
  assert.equal(ripple.radius, 0);
});

test('options override the defaults', () => {
  const ripple = createRipple(0, 0, { speed: 10, maxRadius: 50 });

  assert.equal(ripple.speed, 10);
  assert.equal(ripple.maxRadius, 50);
});

test('advancing grows the radius by speed * dt', () => {
  const ripple = createRipple(0, 0, { speed: 100 });

  assert.equal(advance(ripple, 0.5).radius, 50);
});

test('advancing leaves the original ripple untouched', () => {
  const ripple = createRipple(0, 0, { speed: 100 });
  advance(ripple, 1);

  assert.equal(ripple.radius, 0);
});

test('a ripple stays alive until it reaches its maximum radius', () => {
  const ripple = createRipple(0, 0, { maxRadius: 100 });

  assert.equal(isAlive({ ...ripple, radius: 99 }), true);
  assert.equal(isAlive({ ...ripple, radius: 100 }), false);
});

test('opacity fades from 1 at the centre to 0 at the edge', () => {
  const ripple = createRipple(0, 0, { maxRadius: 100 });

  assert.equal(opacity({ ...ripple, radius: 0 }), 1);
  assert.equal(opacity({ ...ripple, radius: 50 }), 0.5);
  assert.equal(opacity({ ...ripple, radius: 100 }), 0);
});

test('step advances every ripple it is given', () => {
  const ripples = [createRipple(0, 0, { speed: 100 })];

  assert.equal(step(ripples, 0.01)[0].radius, 1);
});

test('step drops ripples that have finished', () => {
  const nearly = { ...createRipple(0, 0, { speed: 100, maxRadius: 10 }), radius: 9 };
  const fresh = createRipple(5, 5, { speed: 100, maxRadius: 500 });

  assert.equal(step([nearly, fresh], MAX_STEP).length, 1);
});

test('step caps the time delta at MAX_STEP', () => {
  const ripple = createRipple(0, 0, { speed: 100, maxRadius: 500 });

  // Five seconds away from the tab must not count as five seconds of growth.
  assert.equal(step([ripple], 5)[0].radius, 100 * MAX_STEP);
});

test('step leaves a normal frame delta alone', () => {
  const ripple = createRipple(0, 0, { speed: 100 });

  assert.equal(step([ripple], 0.016)[0].radius, 1.6);
});

test('ripples survive a long gap between frames', () => {
  const ripples = [createRipple(0, 0), createRipple(10, 10)];

  assert.equal(step(ripples, 5).length, 2);
});
