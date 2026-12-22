// npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SWELL_GLSL, updateSwell, waveHeight } from './core/waves.js';
import { bearing } from './ui/Compass.js';

test('the water shader and the boat physics agree on the waves', () => {
  // The GLSL bodies are plain arithmetic, so they also run as JS.
  const { sin, cos } = Math;
  const [, height] = SWELL_GLSL.match(/swellFade\(p\) \* \((.*)\);/);
  const [, slopeX, slopeZ] = SWELL_GLSL.match(/vec2\(\s*(.*),\s*(.*)\s*\);/);
  const run = (code, x, z, t) =>
    new Function('p', 'swellTime', 'sin', 'cos', `return ${code}`)({ x, y: z }, t, sin, cos);

  for (const [x, z, t] of [[0, 0, 0], [12, -7, 3.3], [-40, 55, 120]]) {
    updateSwell(t, { x, z });
    const h = waveHeight(x, z);
    assert.ok(Math.abs(run(height, x, z, t) - h) < 1e-3);
    const d = 0.01;
    assert.ok(Math.abs(run(slopeX, x, z, t) - (waveHeight(x + d, z) - h) / d) < 1e-2);
    assert.ok(Math.abs(run(slopeZ, x, z, t) - (waveHeight(x, z + d) - h) / d) < 1e-2);
  }
});

test('the swell is flat far from the boat', () => {
  updateSwell(5, { x: 0, z: 0 });
  assert.equal(Math.abs(waveHeight(300, 0)), 0);
});

test('the compass points the way you have to steer', () => {
  const boat = { x: 0, z: 0 };
  assert.equal(bearing(boat, 0, { x: 0, z: 10 }), 0); // dead ahead
  // Heading +z, the boat's right-hand side is -x.
  assert.ok(bearing(boat, 0, { x: -10, z: 0 }) > 0);
  assert.ok(bearing(boat, 0, { x: 10, z: 0 }) < 0);
  // Full turns do not matter.
  assert.ok(Math.abs(bearing(boat, 4 * Math.PI, { x: 0, z: 10 })) < 1e-9);
});
