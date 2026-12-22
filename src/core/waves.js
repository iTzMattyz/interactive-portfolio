/**
 * The sea's swell, defined once and used twice: in GLSL to move the water, and
 * in JS to float things on it. Both come from the WAVES table, so the boat
 * always rides the wave you can see.
 */
const GRAVITY = 9.8;

// Heights and lengths in world units (the boat is about 7 long).
const WAVES = [
  { amp: 0.7, length: 46, heading: 200 },
  { amp: 0.38, length: 27, heading: 145 },
  { amp: 0.17, length: 15, heading: 255 },
].map(({ amp, length, heading }) => {
  const k = (2 * Math.PI) / length;
  const angle = (heading * Math.PI) / 180;
  return {
    amp,
    kx: Math.sin(angle) * k,
    kz: Math.cos(angle) * k,
    speed: Math.sqrt(GRAVITY * k), // deep water: long waves travel faster
  };
});

// The swell fades out far from the boat, where the water mesh is too coarse
// to show it and would shimmer instead.
const FADE_START = 100;
const FADE_END = 280;

/** Shared uniforms: every material on the water reads these same objects. */
export const swell = {
  swellTime: { value: 0 },
  swellCenter: { value: { x: 0, y: 0 } }, // y holds world z
};

/** Call once per frame, before anything asks for a wave height. */
export function updateSwell(t, center) {
  swell.swellTime.value = t;
  swell.swellCenter.value.x = center.x;
  swell.swellCenter.value.y = center.z;
}

/** Water height at a world x/z position, right now. */
export function waveHeight(x, z) {
  const t = swell.swellTime.value;
  const { x: cx, y: cz } = swell.swellCenter.value;
  const f = Math.min(1, Math.max(0, (Math.hypot(x - cx, z - cz) - FADE_START) / (FADE_END - FADE_START)));
  const fade = 1 - f * f * (3 - 2 * f); // GLSL smoothstep
  return fade * WAVES.reduce((h, w) => h + w.amp * Math.sin(w.kx * x + w.kz * z - w.speed * t), 0);
}

const n = (v) => v.toFixed(6);
const phase = (w) => `${n(w.kx)} * p.x + ${n(w.kz)} * p.y - ${n(w.speed)} * swellTime`;
const sum = (term) => WAVES.map(term).join(' + ');

export const SWELL_GLSL = /* glsl */ `
  uniform float swellTime;
  uniform vec2 swellCenter;
  float swellFade(vec2 p) {
    return 1.0 - smoothstep(${n(FADE_START)}, ${n(FADE_END)}, distance(p, swellCenter));
  }
  float swellHeight(vec2 p) {
    return swellFade(p) * (${sum((w) => `${n(w.amp)} * sin(${phase(w)})`)});
  }
  vec2 swellSlope(vec2 p) {
    return swellFade(p) * vec2(
      ${sum((w) => `${n(w.amp * w.kx)} * cos(${phase(w)})`)},
      ${sum((w) => `${n(w.amp * w.kz)} * cos(${phase(w)})`)}
    );
  }
`;

/** Replace that fails loudly, in case a three.js upgrade changes its shaders. */
export function patchShader(source, from, to) {
  if (!source.includes(from)) throw new Error(`Shader patch no longer applies: ${from}`);
  return source.replace(from, to);
}

/** Makes a flat, floating mesh (foam, rings) follow the swell. */
export function rideSwell(material) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, swell);
    shader.vertexShader =
      SWELL_GLSL +
      patchShader(
        shader.vertexShader,
        '#include <project_vertex>',
        /* glsl */ `
        vec4 floating = modelMatrix * vec4(transformed, 1.0);
        floating.y += swellHeight(floating.xz);
        vec4 mvPosition = viewMatrix * floating;
        gl_Position = projectionMatrix * mvPosition;`,
      );
  };
  return material;
}
