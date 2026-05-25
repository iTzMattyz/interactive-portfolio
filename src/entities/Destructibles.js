import * as THREE from 'three';
import { waveHeight } from '../core/waves.js';

const TYPES = ['buoy', 'barrel', 'crate'];

/**
 * Floating objects scattered across the sea that the boat destroys by ramming
 * them. Each destruction bursts into debris and awards points via `onDestroy`.
 * Objects bob on the same swell as the boat.
 */
export class Destructibles {
  constructor(scene, islands, { count = 16, points = 25, onDestroy } = {}) {
    this.scene = scene;
    this.points = points;
    this.onDestroy = onDestroy;
    this.objects = [];
    this.debris = [];
    this.debrisGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4); // shared, never disposed
    this.#scatter(scene, islands, count);
    this.count = this.objects.length;
  }

  #scatter(scene, islands, count) {
    const isFree = (x, z) => {
      if (Math.hypot(x, z) < 32) return false; // keep clear of the boat's start
      for (const e of islands.entries) {
        if (Math.hypot(x - e.position.x, z - e.position.z) < e.triggerRadius + 10) return false;
      }
      return true;
    };

    let placed = 0;
    let tries = 0;
    while (placed < count && tries < count * 50) {
      tries++;
      const x = (Math.random() * 2 - 1) * 230;
      const z = (Math.random() * 2 - 1) * 230;
      if (!isFree(x, z)) continue;
      const obj = this.#make(TYPES[Math.floor(Math.random() * TYPES.length)]);
      obj.group.position.set(x, 0, z);
      obj.group.rotation.y = Math.random() * Math.PI * 2;
      obj.phase = Math.random() * Math.PI * 2;
      scene.add(obj.group);
      this.objects.push(obj);
      placed++;
    }
  }

  #make(type) {
    const g = new THREE.Group();
    let radius = 2.4;

    if (type === 'buoy') {
      const red = new THREE.MeshStandardMaterial({ color: 0xe8413a, roughness: 0.5 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 14), red);
      body.scale.y = 1.2;
      body.position.y = 0.5;
      g.add(body);
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(1.04, 1.04, 0.4, 16),
        new THREE.MeshStandardMaterial({ color: 0xf5f1e6, roughness: 0.6 }),
      );
      band.position.y = 0.6;
      g.add(band);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 12), red);
      cone.position.y = 1.8;
      g.add(cone);
      const light = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffd36b }),
      );
      light.position.y = 2.25;
      g.add(light);
      radius = 2.0;
    } else if (type === 'barrel') {
      const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.7 });
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.9, 16), wood);
      barrel.position.y = 0.95;
      g.add(barrel);
      const bandMat = new THREE.MeshStandardMaterial({ color: 0x33260f, roughness: 0.6, metalness: 0.3 });
      for (const yy of [0.45, 1.45]) {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.93, 0.18, 16), bandMat);
        band.position.y = yy;
        g.add(band);
      }
      radius = 2.0;
    } else {
      // crate
      const wood = new THREE.MeshStandardMaterial({ color: 0xb07a3c, roughness: 0.85 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), wood);
      box.position.y = 0.85;
      g.add(box);
      const edge = new THREE.MeshStandardMaterial({ color: 0x73481f, roughness: 0.85 });
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.22, 1.72), edge);
      frame.position.y = 0.85;
      g.add(frame);
      radius = 2.4;
    }

    return {
      group: g,
      type,
      radius,
      points: this.points,
      alive: true,
      phase: 0,
      debrisColor: g.children[0].material.color.clone(),
    };
  }

  #explode(obj) {
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(
        this.debrisGeo,
        new THREE.MeshStandardMaterial({ color: obj.debrisColor, roughness: 0.75 }),
      );
      m.position.copy(obj.group.position);
      m.position.y = 1.0;
      this.scene.add(m);
      const ang = Math.random() * Math.PI * 2;
      const sp = 3 + Math.random() * 4;
      this.debris.push({
        mesh: m,
        vel: new THREE.Vector3(Math.cos(ang) * sp, 4 + Math.random() * 4, Math.sin(ang) * sp),
        spin: new THREE.Vector3(
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 9,
        ),
        life: 0.9,
        age: 0,
      });
    }
  }

  update(dt, boat, t) {
    const bp = boat.group.position;

    for (const obj of this.objects) {
      if (!obj.alive) continue;
      const p = obj.group.position;
      p.y = waveHeight(p.x, p.z, t) + (obj.type === 'buoy' ? 0 : 0.1);
      obj.group.rotation.z = Math.sin(t * 1.3 + obj.phase) * 0.12;
      obj.group.rotation.x = Math.cos(t * 1.1 + obj.phase) * 0.1;

      if (Math.hypot(bp.x - p.x, bp.z - p.z) < obj.radius + 2.6) {
        obj.alive = false;
        obj.group.visible = false;
        this.#explode(obj);
        if (this.onDestroy) this.onDestroy(obj.points);
      }
    }

    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.age += dt;
      if (d.age >= d.life) {
        this.scene.remove(d.mesh);
        d.mesh.material.dispose();
        this.debris.splice(i, 1);
        continue;
      }
      d.vel.y -= 14 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.spin.x * dt;
      d.mesh.rotation.y += d.spin.y * dt;
      d.mesh.rotation.z += d.spin.z * dt;
      d.mesh.scale.setScalar(Math.max(0.01, 1 - d.age / d.life));
    }
  }
}
