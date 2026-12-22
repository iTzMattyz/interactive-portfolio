import * as THREE from 'three';
import { loadModel, fitToHeight } from '../core/loadModel.js';
import { rideSwell } from '../core/waves.js';

// Shared materials (created once, reused across islands).
const SAND = new THREE.MeshStandardMaterial({ color: 0xd9c08a, roughness: 1 });
const GRASS = new THREE.MeshStandardMaterial({ color: 0x6f9a4d, roughness: 1 });
const ROCK = new THREE.MeshStandardMaterial({ color: 0x8b8b86, roughness: 1 });
const STONE = new THREE.MeshStandardMaterial({
  color: 0xcdc7bb,
  roughness: 0.85,
  metalness: 0.05,
});
const WOOD = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.8 });
const FOLIAGE = new THREE.MeshStandardMaterial({ color: 0x3f7d4a, roughness: 1 });
const BRONZE = new THREE.MeshStandardMaterial({
  color: 0x8a6a3b,
  metalness: 0.85,
  roughness: 0.45,
});

const TRIGGER_RADIUS = 46;
const COLLISION_RADIUS = 20;
const MOUND_TOP_Y = 5; // flat sand top height above water
const GRASS_TOP_Y = 5.8; // grass cap top (green biomes)

export class Islands {
  constructor(scene, data) {
    this.entries = data.map((d) => this.#buildIsland(scene, d));
  }

  #buildIsland(scene, data) {
    const group = new THREE.Group();
    group.position.set(data.position.x, 0, data.position.z);
    const accent = new THREE.Color(data.accent);
    const surfaceY = data.biome === 'rocky' ? MOUND_TOP_Y : GRASS_TOP_Y;

    // --- Terrain: sandy mound + biome cap ---------------------------------
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(11, 21, 9, 28), SAND);
    mound.position.y = 0.5; // top sits ~+5, base submerged
    group.add(mound);

    if (data.biome !== 'rocky') {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 11, 2.4, 28), GRASS);
      cap.position.y = 4.6;
      group.add(cap);
    }

    // --- Monument ----------------------------------------------------------
    const monument = this.#buildMonument(data, accent);
    monument.position.y = surfaceY;
    group.add(monument);

    // --- Biome scatter (grounded to the island top) -----------------------
    this.#scatterBiome(group, data.biome, surfaceY);

    // --- Beacon: beam + light + water ring --------------------------------
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 3.2, 130, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    beam.position.y = MOUND_TOP_Y + 65;
    group.add(beam);

    const light = new THREE.PointLight(accent, 40, 160, 2);
    light.position.y = MOUND_TOP_Y + 10;
    group.add(light);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(22, 26, 72, 3),
      rideSwell(
        new THREE.MeshBasicMaterial({
          color: accent,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      ),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.4;
    group.add(ring);

    scene.add(group);

    return {
      data,
      group,
      position: group.position.clone(),
      beam,
      light,
      ring,
      spinners: monument.userData.spinners || [],
      discovered: false,
      triggerRadius: TRIGGER_RADIUS,
      collisionRadius: COLLISION_RADIUS,
    };
  }

  // ─── Monument dispatch ───────────────────────────────────────────────────
  #buildMonument(data, accent) {
    // The "statue" island always shows a person on a pedestal — your own glTF
    // model when `data.model` is set, otherwise the bronze placeholder figure.
    if (data.monument === 'statue') return this.#statue(data, accent);

    // On any other island, a custom `data.model` replaces the built-in monument.
    if (data.model) {
      const g = new THREE.Group();
      this.#loadOnto(g, data.model, { targetHeight: 6, baseY: 0 });
      return g;
    }
    switch (data.monument) {
      case 'lighthouse':
        return this.#lighthouse(accent);
      case 'university':
        return this.#university(accent);
      case 'gear':
        return this.#gear(accent);
      case 'controller':
        return this.#controller(accent);
      default:
        return this.#statue(data, accent);
    }
  }

  /** Async-load a glB into `group`, scaled to height and dropped onto baseY.
   *  `bronze` recolors + poses it as a statue. Falls back if loading fails. */
  #loadOnto(group, url, { targetHeight, baseY = 0, bronze = false, fallback } = {}) {
    loadModel(url)
      .then((obj) => {
        if (bronze) {
          obj.traverse((o) => {
            if (o.isMesh) o.material = BRONZE;
          });
          this.#poseStatue(obj);
        }
        const wrapper = fitToHeight(obj, targetHeight);
        wrapper.position.y = baseY;
        group.add(wrapper);
      })
      .catch((err) => {
        console.warn(`[Islands] could not load ${url}:`, err.message || err);
        if (fallback) group.add(fallback());
      });
  }

  /** Lower a Mixamo-rigged figure's arms from its default T-pose. */
  #poseStatue(obj) {
    obj.traverse((o) => {
      if (!o.isBone) return;
      const n = o.name;
      if (n.endsWith('LeftArm')) o.rotation.z = -1.15;
      else if (n.endsWith('RightArm')) o.rotation.z = 1.15;
      else if (n.endsWith('LeftForeArm')) o.rotation.z = -0.2;
      else if (n.endsWith('RightForeArm')) o.rotation.z = 0.2;
    });
  }

  // ─── Monuments ───────────────────────────────────────────────────────────
  #pedestal() {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 3.4), STONE);
    ped.position.y = 0.6; // top face at y = 1.2
    return ped;
  }

  /** "This is Me" — a person on a pedestal: your own glTF model (real
   *  materials) when provided, otherwise the bronze placeholder figure. */
  #statue(data, accent) {
    const g = new THREE.Group();
    g.add(this.#pedestal());
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.5, 0.1),
      new THREE.MeshStandardMaterial({ color: accent, metalness: 0.6, roughness: 0.4 }),
    );
    plaque.position.set(0, 0.7, 1.71);
    g.add(plaque);
    const custom = Boolean(data.model);
    this.#loadOnto(g, data.model || 'models/statue.glb', {
      targetHeight: custom ? 5.4 : 5.0,
      baseY: 1.2,
      bronze: !custom, // only the placeholder Xbot gets the bronze + arm pose
      fallback: () => this.#figureFallback(),
    });
    return g;
  }

  /** Procedural bronze figure used only if the statue model fails to load. */
  #figureFallback() {
    const g = new THREE.Group();
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), BRONZE);
    hips.position.y = 2.4;
    hips.scale.set(1, 0.7, 0.6);
    g.add(hips);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.4, 6, 12), BRONZE);
    torso.position.y = 3.3;
    g.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), BRONZE);
    head.position.y = 4.5;
    g.add(head);
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.5, 4, 8), BRONZE);
      arm.position.set(sx * 0.65, 3.2, 0);
      arm.rotation.z = sx * 0.12;
      g.add(arm);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.7, 4, 8), BRONZE);
      leg.position.set(sx * 0.28, 1.0, 0);
      g.add(leg);
    }
    g.position.y = 1.2;
    return g;
  }

  /** "Origins" — a striped lighthouse. */
  #lighthouse(accent) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 1.2, 20), ROCK);
    base.position.y = 0.6;
    g.add(base);
    const white = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.7 });
    const red = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.7 });
    let y = 1.2;
    for (let i = 0; i < 5; i++) {
      const r0 = 1.9 - i * 0.18;
      const r1 = 1.9 - (i + 1) * 0.18;
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(r1, r0, 1.6, 20),
        i % 2 === 0 ? white : red,
      );
      seg.position.y = y + 0.8;
      g.add(seg);
      y += 1.6;
    }
    const room = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.2, 1.3, 16),
      new THREE.MeshStandardMaterial({ color: 0x2d3a45, roughness: 0.5 }),
    );
    room.position.y = y + 0.65;
    g.add(room);
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 16, 16),
      new THREE.MeshBasicMaterial({ color: accent }),
    );
    lamp.position.y = y + 0.65;
    g.add(lamp);
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 1.1, 16),
      new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.6 }),
    );
    cap.position.y = y + 1.85;
    g.add(cap);
    return g;
  }

  /** "University" — a neoclassical hall: steps, colonnade, pediment, cupola. */
  #university(accent) {
    const g = new THREE.Group();
    // Steps
    for (let i = 0; i < 3; i++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(8 - i * 0.8, 0.4, 5.5 - i * 0.6),
        STONE,
      );
      step.position.y = 0.2 + i * 0.4;
      g.add(step);
    }
    const baseY = 1.2;
    // Main block
    const block = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 3.8), STONE);
    block.position.set(0, baseY + 1.5, -0.4);
    g.add(block);
    // Colonnade across the front
    for (let i = 0; i < 6; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 2.8, 16), STONE);
      col.position.set(-2.5 + i * 1.0, baseY + 1.4, 1.7);
      g.add(col);
    }
    // Entablature beam
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.6, 1.0), STONE);
    beam.position.set(0, baseY + 3.0, 1.7);
    g.add(beam);
    // Pediment (triangular front gable)
    const tri = new THREE.Shape();
    tri.moveTo(-3.2, 0);
    tri.lineTo(3.2, 0);
    tri.lineTo(0, 1.6);
    tri.closePath();
    const pediment = new THREE.Mesh(
      new THREE.ExtrudeGeometry(tri, { depth: 1.0, bevelEnabled: false }),
      STONE,
    );
    pediment.position.set(0, baseY + 3.3, 1.2);
    g.add(pediment);
    // Bell tower + dome + clock
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 1.6), STONE);
    tower.position.set(0, baseY + 4.0, -0.4);
    g.add(tower);
    const clock = new THREE.Mesh(
      new THREE.CircleGeometry(0.5, 24),
      new THREE.MeshStandardMaterial({ color: accent, metalness: 0.4, roughness: 0.4 }),
    );
    clock.position.set(0, baseY + 4.3, 0.41);
    g.add(clock);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.0, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x4a6b6b, roughness: 0.5, metalness: 0.2 }),
    );
    dome.position.set(0, baseY + 5.1, -0.4);
    g.add(dome);
    const finial = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.7, 8),
      new THREE.MeshStandardMaterial({ color: accent, metalness: 0.6, roughness: 0.3 }),
    );
    finial.position.set(0, baseY + 5.9, -0.4);
    g.add(finial);
    return g;
  }

  /** "The Craft" — a pair of meshing steel gears (slowly turning). */
  #gear(accent) {
    const g = new THREE.Group();
    g.add(this.#pedestal());
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa3ab, metalness: 0.85, roughness: 0.35 });
    const steelDark = new THREE.MeshStandardMaterial({ color: 0x6b7177, metalness: 0.8, roughness: 0.4 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accent, metalness: 0.6, roughness: 0.4 });

    const makeGear = (radius, teeth, thick, mat) => {
      const gg = new THREE.Group();
      gg.add(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thick, Math.max(24, teeth * 2)), mat));
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.28, thick, radius * 0.28), mat);
        tooth.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
        tooth.rotation.y = -a;
        gg.add(tooth);
      }
      gg.add(new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.25, radius * 0.25, thick * 1.4, 16), steelDark));
      gg.rotation.x = -Math.PI / 2; // stand it up as a wheel (axle along world Z)
      return gg;
    };

    // Mounting post from the pedestal up to the big gear's hub.
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.2, 12), steelDark);
    post.position.set(-0.5, 2.3, 0);
    g.add(post);

    const big = makeGear(1.7, 12, 0.5, steel);
    big.position.set(-0.5, 3.4, 0);
    g.add(big);
    const small = makeGear(1.0, 9, 0.5, accentMat);
    small.position.set(1.2, 4.7, 0.05);
    g.add(small);

    // Spin them about their axle (local Y, which now points along world Z).
    g.userData.spinners = [
      { obj: big, axis: 'y', speed: 0.5 },
      { obj: small, axis: 'y', speed: -0.85 },
    ];
    return g;
  }

  /** "Passions" — an oversized game controller, tilted up on a stand. */
  #controller(accent) {
    const g = new THREE.Group();
    g.add(this.#pedestal());

    const shell = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.45, metalness: 0.15 });
    const shellDark = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.5 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accent, metalness: 0.4, roughness: 0.4, emissive: accent, emissiveIntensity: 0.25 });

    const pad = new THREE.Group();

    // Body + rounded ends
    pad.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 1.4), shell));
    for (const sx of [-1, 1]) {
      const end = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.55, 20), shell);
      end.rotation.x = Math.PI / 2;
      end.position.set(sx * 1.2, 0, 0);
      pad.add(end);
      // Hand grips angled down and out
      const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.9, 6, 12), shell);
      grip.position.set(sx * 1.25, -0.65, 0.15);
      grip.rotation.set(-0.25, 0, sx * 0.4);
      pad.add(grip);
      // Shoulder bumpers on the front edge
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.22), shellDark);
      bumper.position.set(sx * 0.85, 0.28, 0.72);
      pad.add(bumper);
    }

    // Thumbsticks (left + right)
    const stick = (x, z) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.16, 18), shellDark);
      base.position.set(x, 0.33, z);
      pad.add(base);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.18, 18), shellDark);
      top.position.set(x, 0.46, z);
      pad.add(top);
    };
    stick(-0.7, 0.25);
    stick(0.45, -0.25);

    // D-pad (a plus made of two crossed bars)
    for (const [w, h] of [[0.5, 0.16], [0.16, 0.5]]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, h), shellDark);
      bar.position.set(-0.4, 0.32, -0.35);
      pad.add(bar);
    }

    // Four face buttons (classic colored diamond)
    const faceColors = [0xf2c94c, 0xeb5757, 0x6fcf97, 0x56ccf2];
    const faceOffsets = [[0, 0.32], [0.32, 0], [0, -0.32], [-0.32, 0]];
    faceOffsets.forEach(([dx, dz], i) => {
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16),
        new THREE.MeshStandardMaterial({ color: faceColors[i], roughness: 0.4 }),
      );
      btn.position.set(0.7 + dx, 0.34, 0.35 + dz);
      pad.add(btn);
    });

    // Glowing accent logo in the center
    const logo = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), accentMat);
    logo.rotation.x = -Math.PI / 2;
    logo.position.set(0, 0.29, 0.05);
    pad.add(logo);

    // Mount: a small stand, controller tilted up to face the visitor
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.5, 1.6, 16), shellDark);
    stand.position.y = 0.8;
    g.add(stand);
    pad.scale.setScalar(1.25);
    pad.position.set(0, 2.4, 0);
    pad.rotation.x = -0.6; // recline so the buttons are visible from the sea
    g.add(pad);

    return g;
  }

  // ─── Biome scatter ────────────────────────────────────────────────────────
  #scatterBiome(group, biome, surfaceY) {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 5 + Math.random() * 3; // 5..8 — on the flat island top
      let prop;
      if (biome === 'tropical') prop = this.#palm();
      else if (biome === 'pine') prop = this.#pine();
      else prop = this.#boulder();
      prop.position.set(Math.cos(angle) * radius, surfaceY, Math.sin(angle) * radius);
      prop.rotation.y = Math.random() * Math.PI * 2;
      prop.scale.setScalar(0.8 + Math.random() * 0.6);
      group.add(prop);
    }
  }

  #palm() {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 4, 8), WOOD);
    trunk.position.y = 2;
    trunk.rotation.z = (Math.random() - 0.5) * 0.4;
    g.add(trunk);
    for (let i = 0; i < 5; i++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.4, 6), FOLIAGE);
      frond.position.y = 4;
      frond.rotation.z = Math.PI / 2.4;
      frond.rotation.y = (i / 5) * Math.PI * 2;
      frond.translateY(0.9);
      g.add(frond);
    }
    return g;
  }

  #pine() {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.6, 8), WOOD);
    trunk.position.y = 0.8;
    g.add(trunk);
    for (let i = 0; i < 3; i++) {
      const tier = new THREE.Mesh(new THREE.ConeGeometry(1.3 - i * 0.3, 1.6, 9), FOLIAGE);
      tier.position.y = 1.7 + i * 1.0;
      g.add(tier);
    }
    return g;
  }

  #boulder() {
    const geo = new THREE.IcosahedronGeometry(0.9, 0);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).multiplyScalar(1 + (Math.random() - 0.5) * 0.3);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, ROCK);
    m.position.y = 0.4;
    m.scale.y = 0.7;
    return m;
  }

  // ─── Per-frame + queries ─────────────────────────────────────────────────
  update(dt, t) {
    for (const e of this.entries) {
      const pulse = 0.7 + Math.sin(t * 2 + e.position.x) * 0.3;
      e.light.intensity = 30 + pulse * 25;
      e.beam.material.opacity = 0.16 + pulse * 0.12;
      e.ring.rotation.z += 0.003;
      e.ring.material.opacity = 0.2 + pulse * 0.12;
      for (const s of e.spinners) s.obj.rotation[s.axis] += s.speed * dt;
    }
  }

  /** Closest island within trigger range of a position, else null. */
  nearest(point) {
    let best = null;
    let bestDist = Infinity;
    for (const e of this.entries) {
      const dx = point.x - e.position.x;
      const dz = point.z - e.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < e.triggerRadius && dist < bestDist) {
        bestDist = dist;
        best = e;
      }
    }
    return best;
  }

  /** Stop the boat from sailing through an island; push it back to the shore. */
  collide(boat) {
    for (const e of this.entries) {
      const dx = boat.group.position.x - e.position.x;
      const dz = boat.group.position.z - e.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < e.collisionRadius && dist > 0.0001) {
        const nx = dx / dist;
        const nz = dz / dist;
        boat.group.position.x = e.position.x + nx * e.collisionRadius;
        boat.group.position.z = e.position.z + nz * e.collisionRadius;
        boat.speed *= -0.25; // soft bounce
      }
    }
  }
}
