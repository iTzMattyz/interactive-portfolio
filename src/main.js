import * as THREE from 'three';
import './style.css';

import { ISLANDS } from './data/islands.js';
import { Input } from './core/Input.js';
import { Environment } from './world/Environment.js';
import { Islands } from './world/Islands.js';
import { Boat } from './entities/Boat.js';
import { Wake } from './entities/Wake.js';
import { Destructibles } from './entities/Destructibles.js';
import { InfoPanel } from './ui/InfoPanel.js';
import { Score } from './ui/Score.js';
import { setupLanding } from './ui/Landing.js';
import { setupJoystick } from './ui/Joystick.js';

const ISLAND_POINTS = 100; // awarded for discovering an island

// ─── Renderer ───────────────────────────────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.55;
document.body.appendChild(renderer.domElement);

// ─── Scene & camera ──────────────────────────────────────────────────────────
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.5,
  12000,
);
camera.position.set(0, 12, -24);

// ─── World ───────────────────────────────────────────────────────────────────
const environment = new Environment(scene, renderer);
const islands = new Islands(scene, ISLANDS);
const boat = new Boat();
scene.add(boat.group);
const wake = new Wake(scene);

const input = new Input();

// Touch devices get an on-screen joystick; flag the body so the CSS reveals it.
if (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) {
  document.body.classList.add('touch');
}
setupJoystick((throttle, steer) => input.setTouch(throttle, steer));

// Scoring: islands (on discovery) + destructibles (on ramming). `score` is
// referenced by callbacks created before it, so declare it up front.
let score;
const destructibles = new Destructibles(scene, islands, {
  onDestroy: (pts) => score.add(pts),
});
const total = ISLANDS.length * ISLAND_POINTS + destructibles.count * destructibles.points;
score = new Score(total);

const ui = new InfoPanel(ISLANDS.length, () => score.add(ISLAND_POINTS));

// Gameplay stays paused behind the landing screen until a language is chosen.
const IDLE_INPUT = { throttle: 0, steer: 0 };
let started = false;

const landing = setupLanding((lang) => {
  ui.setLanguage(lang);
  score.setLanguage(lang);
  document.documentElement.lang = lang;
  document.body.classList.add('playing');
  started = true;
});

// ─── Chase camera ──────────────────────────────────────────────────────────
const camOffset = new THREE.Vector3(0, 6.5, -14); // behind (-Z) and above
const desiredCamPos = new THREE.Vector3();
const lookTarget = new THREE.Vector3();
const tmpLook = new THREE.Vector3();

function updateCamera(dt) {
  // Offset rotated into the boat's heading, then placed in world space.
  desiredCamPos
    .copy(camOffset)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), boat.yaw)
    .add(boat.group.position);
  // Frame-rate-independent smoothing.
  const k = 1 - Math.pow(0.0015, dt);
  camera.position.lerp(desiredCamPos, k);

  tmpLook.set(0, 2.5, 8).applyAxisAngle(new THREE.Vector3(0, 1, 0), boat.yaw);
  lookTarget.copy(boat.group.position).add(tmpLook);
  camera.lookAt(lookTarget);
}

// ─── Resize ──────────────────────────────────────────────────────────────────
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onResize);
window.addEventListener('orientationchange', onResize);

// ─── Loop ────────────────────────────────────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05); // clamp big frame gaps
  const t = clock.elapsedTime;

  // While on the landing screen the boat just idles and bobs (no steering).
  boat.update(dt, started ? input : IDLE_INPUT, t);
  wake.update(dt, boat);
  destructibles.update(dt, boat, t);
  islands.collide(boat);
  islands.update(dt, t);
  environment.update(dt);
  updateCamera(dt);

  if (started) ui.show(islands.nearest(boat.group.position));

  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// ─── After the first frame: hide loader, reveal the language picker ──────────
requestAnimationFrame(() => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    landing.reveal();
  }, 400);
});
