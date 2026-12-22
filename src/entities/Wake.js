import * as THREE from 'three';
import { rideSwell } from '../core/waves.js';

/** A soft, speckled radial foam splotch drawn to a canvas texture. */
function makeFoamTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  // Speckle for a foamy, broken-up look.
  for (let i = 0; i < 150; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 55;
    const x = 64 + Math.cos(a) * r;
    const y = 64 + Math.sin(a) * r;
    ctx.beginPath();
    ctx.fillStyle = `rgba(255,255,255,${(1 - r / 60) * 0.6})`;
    ctx.arc(x, y, Math.random() * 3 + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Foam wake: a recycled pool of flat foam quads dropped on the water behind the
 * boat as it moves. Each puff is spawned in world space (so it stays put while
 * the boat sails on), grows, and fades out — leaving a trailing V-wake.
 */
export class Wake {
  constructor(scene, count = 90) {
    const tex = makeFoamTexture();
    const geo = new THREE.PlaneGeometry(1, 1, 6, 6); // subdivided to bend over waves
    this.pool = [];
    for (let i = 0; i < count; i++) {
      const mat = rideSwell(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      mesh.renderOrder = 2; // draw over the water surface
      scene.add(mesh);
      this.pool.push({ mesh, mat, age: 0, life: 1, start: 1, end: 3, peak: 0.5 });
    }
    this.cursor = 0;
    this.emitAccum = 0;
  }

  #spawn(x, z, scale, life = 2.0, peak = 0.5) {
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % this.pool.length;
    p.mesh.position.set(x, 0.12, z);
    p.mesh.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI * 2);
    p.age = 0;
    p.life = life;
    p.start = scale * 0.6;
    p.end = scale * 2.4;
    p.peak = peak;
    p.mesh.visible = true;
  }

  update(dt, boat) {
    const speed = boat.speed;
    const absSpeed = Math.abs(speed);
    const pos = boat.group.position;

    // Emit along the path, proportional to distance travelled.
    if (absSpeed > 1.2) {
      this.emitAccum += absSpeed * dt;
      const interval = 1.1;
      while (this.emitAccum >= interval) {
        this.emitAccum -= interval;
        const yaw = boat.yaw;
        const fx = Math.sin(yaw);
        const fz = Math.cos(yaw);
        const rx = Math.cos(yaw); // boat's right vector
        const rz = -Math.sin(yaw);
        const sternDist = 3.4 * Math.sign(speed); // foam trails behind travel dir
        const sx = pos.x - fx * sternDist;
        const sz = pos.z - fz * sternDist;
        const sc = 1.5 + (absSpeed / boat.maxForward) * 1.8;
        const spread = 1.3;
        this.#spawn(sx, sz, sc, 2.2, 0.6); // churn directly astern
        this.#spawn(sx + rx * spread, sz + rz * spread, sc * 0.8, 2.6, 0.45);
        this.#spawn(sx - rx * spread, sz - rz * spread, sc * 0.8, 2.6, 0.45);
      }
    } else {
      this.emitAccum = 0;
    }

    // Age every live puff: grow, fade in fast then out.
    for (const p of this.pool) {
      if (!p.mesh.visible) continue;
      p.age += dt;
      const k = p.age / p.life;
      if (k >= 1) {
        p.mesh.visible = false;
        continue;
      }
      const s = THREE.MathUtils.lerp(p.start, p.end, k);
      p.mesh.scale.set(s, s, 1);
      p.mat.opacity = p.peak * (1 - k) * Math.min(1, k * 6);
    }
  }
}
