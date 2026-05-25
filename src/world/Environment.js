import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { Water } from 'three/addons/objects/Water.js';

/**
 * Builds the world's atmosphere: a physically-based Sky, a reflective Water
 * plane, matching fog, lights, and an environment map (so metal surfaces
 * reflect the sky). Returns an object with an `update(dt)` for the water.
 */
export class Environment {
  constructor(scene, renderer) {
    this.scene = scene;

    // --- Sun direction (golden-hour-ish: low, warm) -------------------------
    const sun = new THREE.Vector3();
    const elevation = 9; // degrees above horizon
    const azimuth = 165; // degrees around
    const phi = THREE.MathUtils.degToRad(90 - elevation);
    const theta = THREE.MathUtils.degToRad(azimuth);
    sun.setFromSphericalCoords(1, phi, theta);
    this.sun = sun;

    // --- Sky ---------------------------------------------------------------
    const sky = new Sky();
    sky.scale.setScalar(10000);
    const su = sky.material.uniforms;
    su['turbidity'].value = 8;
    su['rayleigh'].value = 2.2;
    su['mieCoefficient'].value = 0.005;
    su['mieDirectionalG'].value = 0.8;
    su['sunPosition'].value.copy(sun);
    scene.add(sky);
    this.sky = sky;

    // --- Water -------------------------------------------------------------
    const waterGeometry = new THREE.PlaneGeometry(10000, 10000);
    const water = new Water(waterGeometry, {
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
    water.rotation.x = -Math.PI / 2;
    scene.add(water);
    this.water = water;

    // --- Fog (color tuned to the hazy horizon) -----------------------------
    scene.fog = new THREE.FogExp2(0xbfe0ea, 0.0011);

    // --- Lights ------------------------------------------------------------
    const sunLight = new THREE.DirectionalLight(0xffe9c7, 2.6);
    sunLight.position.copy(sun).multiplyScalar(200);
    scene.add(sunLight);

    const hemi = new THREE.HemisphereLight(0xbfe0ea, 0x12435a, 0.55);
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

  update(dt) {
    this.water.material.uniforms['time'].value += dt;
  }
}
