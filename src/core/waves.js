/**
 * Cheap analytic "swell" used to bob floating objects. This is independent of
 * the Water shader's own normals — it just needs to feel like the same sea.
 * Returns a height (in world units) at a given x/z position and time.
 */
export function waveHeight(x, z, t) {
  return (
    Math.sin(x * 0.06 + t * 1.1) * 0.35 +
    Math.sin(z * 0.08 + t * 0.9) * 0.35 +
    Math.sin((x + z) * 0.03 + t * 0.6) * 0.18
  );
}
