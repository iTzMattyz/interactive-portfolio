import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { Water } from 'three/addons/objects/Water.js';
import { SWELL_GLSL, patchShader, swell } from '../core/waves.js';

const SEA_RADIUS = 5000;
const SEA_SEGMENTS = 256;

/** A sea-sized grid with cells of about 1.5 units at the centre, growing outward. */
function seaGeometry() {
  const geometry = new THREE.PlaneGeometry(2, 2, SEA_SEGMENTS, SEA_SEGMENTS);
  const pos = geometry.attributes.position;
  const near = 200;
  const spread = (u) => Math.sign(u) * (near * Math.abs(u) + (SEA_RADIUS - near) * Math.abs(u) ** 8);
  for (let i = 0; i < pos.count; i++) pos.setXY(i, spread(pos.getX(i)), spread(pos.getY(i)));
  return geometry;
}

/** three's Water is a flat mirror with ripples; this gives it an actual swell. */
function addSwell(material) {
  Object.assign(material.uniforms, swell);
  let { vertexShader, fragmentShader } = material;
  vertexShader = patchShader(
    vertexShader,
    'worldPosition = mirrorCoord.xyzw;',
    'mirrorCoord.y += swellHeight(mirrorCoord.xz);\nworldPosition = mirrorCoord.xyzw;',
  );
  vertexShader = patchShader(
    vertexShader,
    'modelViewMatrix * vec4( position, 1.0 )',
    'viewMatrix * worldPosition',
  );
  fragmentShader = patchShader(
    fragmentShader,
    'vec3 diffuseLight = vec3(0.0);',
    `vec2 slope = swellSlope(worldPosition.xz);
    surfaceNormal = normalize(surfaceNormal - vec3(slope.x, 0.0, slope.y));
    vec3 diffuseLight = vec3(0.0);`,
  );
  material.vertexShader = SWELL_GLSL + vertexShader;
  material.fragmentShader = SWELL_GLSL + fragmentShader;
}

/**
 * Builds the world's atmosphere: a physically-based Sky, a reflective Water
 * plane, matching fog, lights, and an environment map (so metal surfaces
 * reflect the sky). Returns an object with an `update(dt)` for the water.
 */
export class Environment {
  constructor(scene, renderer) {
    this.scene = scene;

    // --- Sun direction (sunset, to the right of the lighthouse) -------------------------
    const sun = new THREE.Vector3();
    const elevation = 3; // degrees above horizon
    const azimuth = 145; // degrees around
    const phi = THREE.MathUtils.degToRad(90 - elevation);
    const theta = THREE.MathUtils.degToRad(azimuth);
    sun.setFromSphericalCoords(1, phi, theta);
    this.sun = sun;

    // --- Sky ---------------------------------------------------------------
    const sky = new Sky();
    sky.scale.setScalar(10000);
    const su = sky.material.uniforms;
    su['turbidity'].value = 6;
    su['rayleigh'].value = 2.5;
    su['mieCoefficient'].value = 0.004;
    su['mieDirectionalG'].value = 0.8;
    su['sunPosition'].value.copy(sun);
    sky.renderOrder = 1; // draw last: the sky shader is costly and the sea hides half of it
    scene.add(sky);
    this.sky = sky;

    // --- Water -------------------------------------------------------------
    const water = new Water(seaGeometry(), {
      textureWidth: 512,
      textureHeight: 512,
      waterNormals: new THREE.TextureLoader().load(
        'textures/waternormals.jpg',
        (tex) => {
          tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        },
      ),
      sunDirection: sun.clone().normalize(),
      sunColor: 0xfff1dd,
      waterColor: 0x12435a,
      distortionScale: 3.4,
      fog: true,
    });
    addSwell(water.material);
    water.rotation.x = -Math.PI / 2;
    water.frustumCulled = false; // the mesh always surrounds the boat
    scene.add(water);
    this.water = water;

    // --- Fog (color tuned to the hazy horizon) -----------------------------
    scene.fog = new THREE.FogExp2(0x9c7468, 0.0011);

    // --- Lights ------------------------------------------------------------
    const sunLight = new THREE.DirectionalLight(0xffc58a, 4);
    sunLight.position.copy(sun).multiplyScalar(200);
    scene.add(sunLight);

    const hemi = new THREE.HemisphereLight(0xbfe0ea, 0x12435a, 1.6);
    scene.add(hemi);

    // --- Environment map for reflections -----------------------------------
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(sky); // temporarily move sky into its own scene
    const envTarget = pmrem.fromScene(envScene);
    scene.add(sky); // put it back into the world
    scene.environment = envTarget.texture;
    pmrem.dispose();
  }

  /** Keeps the detailed middle of the sea under `center` (the boat). */
  update(dt, center) {
    this.water.position.set(center.x, 0, center.z);
    this.water.material.uniforms['time'].value += dt;
  }
}
