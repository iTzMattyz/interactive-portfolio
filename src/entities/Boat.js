import * as THREE from 'three';
import { waveHeight } from '../core/waves.js';

const UP = new THREE.Vector3(0, 1, 0);

/**
 * The player's sailboat. Forward is local +Z (bow). The visual is hand-built
 * from primitives: a curved, sheered hull, deck + cabin, two billowed sails on
 * a mast, a bowsprit, rigging, rudder and flag. Physics are arcade-style and
 * fully decoupled from the visual, so the mesh can be swapped for a glTF later.
 */
export class Boat {
  constructor() {
    this.group = new THREE.Group();
    this.buildMesh();

    // Physics state
    this.speed = 0; // signed units/sec along heading
    this.yaw = THREE.MathUtils.degToRad(170); // heading: the lighthouse, with the sun behind it

    // Tunables
    this.accel = 14;
    this.maxForward = 26;
    this.maxReverse = 8;
    this.drag = 0.9; // per-second velocity retention (lower = more drag)
    this.turnRate = 1.7; // radians/sec at full effectiveness
  }

  // ── Helpers ────────────────────────────────────────────────────────────
  /** A thin cylinder spanning two points (for rigging / stays). */
  #strut(p1, p2, radius, mat) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(radius, radius, len, 6);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(p1).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
    return mesh;
  }

  /** A gently billowed triangular sail from three corners (fan with a raised
   *  center pushed toward +x so it catches an imaginary wind). */
  #sail(a, b, c, billow, mat) {
    const center = new THREE.Vector3()
      .add(a)
      .add(b)
      .add(c)
      .multiplyScalar(1 / 3);
    center.x += billow;
    const v = [a, b, c, center];
    const positions = [];
    const tri = (i, j) => {
      positions.push(v[i].x, v[i].y, v[i].z, v[j].x, v[j].y, v[j].z, v[3].x, v[3].y, v[3].z);
    };
    tri(0, 1);
    tri(1, 2);
    tri(2, 0);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }

  buildMesh() {
    const g = this.group;

    const hullMat = new THREE.MeshStandardMaterial({ color: 0x5a3320, roughness: 0.75 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0xc69a5e, roughness: 0.85 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x33210f, roughness: 0.6 });
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0xece3d0, roughness: 0.6 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x2f4f4f, roughness: 0.5 });
    const mastMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.6 });
    const sailMat = new THREE.MeshStandardMaterial({
      color: 0xf3efe3,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x20160c, roughness: 0.8 });

    // ── Hull: box pinched into a bow, with a V-bottom and deck sheer ──────
    const hullGeo = new THREE.BoxGeometry(2.8, 1.4, 7.2, 8, 4, 20);
    const pos = hullGeo.attributes.position;
    const v = new THREE.Vector3();
    const halfLen = 3.6;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const tz = v.z / halfLen; // -1 stern .. +1 bow
      if (tz > 0) {
        v.x *= 1 - Math.pow(tz, 1.4) * 0.86; // sharp bow
        if (v.y < 0) v.y += tz * tz * 0.75; // bow rides up
      } else {
        v.x *= 1 + tz * 0.16; // slim stern
        if (v.y < 0) v.y += tz * tz * 0.25;
      }
      if (v.y < 0) v.x *= 0.55; // V-shaped bottom
      if (v.y > 0) v.y += tz * tz * 0.55; // deck edge sweeps up at the ends
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    hullGeo.computeVertexNormals();
    g.add(new THREE.Mesh(hullGeo, hullMat));

    // ── Deck ──────────────────────────────────────────────────────────────
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 6.2), deckMat);
    deck.position.y = 0.52;
    g.add(deck);

    // ── Bulwark rails (port/starboard) ──────────────────────────────────
    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 5.0), trimMat);
      rail.position.set(sx * 1.12, 0.78, -0.4);
      g.add(rail);
    }

    // ── Cabin + roof + window strip ─────────────────────────────────────
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 2.0), cabinMat);
    cabin.position.set(0, 1.02, -1.5);
    g.add(cabin);
    const windows = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.26, 2.02),
      new THREE.MeshStandardMaterial({ color: 0x21323a, roughness: 0.3, metalness: 0.2 }),
    );
    windows.position.set(0, 1.12, -1.5);
    g.add(windows);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.14, 2.24), roofMat);
    roof.position.set(0, 1.5, -1.5);
    g.add(roof);

    // ── Mast + boom ──────────────────────────────────────────────────────
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 6.6, 10), mastMat);
    mast.position.set(0, 3.5, 0.2);
    g.add(mast);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), mastMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 1.35, -1.0);
    g.add(boom);

    // ── Sails ──────────────────────────────────────────────────────────────
    const mainsail = this.#sail(
      new THREE.Vector3(0, 6.1, 0.15), // head (up the mast)
      new THREE.Vector3(0, 1.45, 0.5), // tack (boom front)
      new THREE.Vector3(0, 1.6, -2.5), // clew (boom aft)
      0.55,
      sailMat,
    );
    g.add(mainsail);
    const jib = this.#sail(
      new THREE.Vector3(0, 5.0, 0.25), // head
      new THREE.Vector3(0, 1.0, 4.0), // tack (bowsprit tip)
      new THREE.Vector3(0, 1.3, 1.0), // clew (foredeck)
      0.4,
      sailMat,
    );
    g.add(jib);

    // ── Bowsprit + rigging ──────────────────────────────────────────────
    const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.0, 8), mastMat);
    bowsprit.rotation.x = Math.PI / 2;
    bowsprit.position.set(0, 0.95, 3.2);
    g.add(bowsprit);
    const mastTop = new THREE.Vector3(0, 6.6, 0.2);
    g.add(this.#strut(mastTop, new THREE.Vector3(0, 1.0, 4.0), 0.025, ropeMat)); // forestay
    g.add(this.#strut(mastTop, new THREE.Vector3(0, 0.7, -3.2), 0.025, ropeMat)); // backstay

    // ── Rudder ──────────────────────────────────────────────────────────────
    const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.7), trimMat);
    rudder.position.set(0, -0.1, -3.5);
    g.add(rudder);

    // ── Flag at the masthead ─────────────────────────────────────────────
    this.flag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 0.5),
      new THREE.MeshStandardMaterial({ color: 0xe8b04b, side: THREE.DoubleSide, roughness: 0.5 }),
    );
    this.flag.position.set(0.45, 6.4, 0.2);
    g.add(this.flag);
  }

  update(dt, input, t) {
    // Throttle
    this.speed += input.throttle * this.accel * dt;
    this.speed *= Math.pow(this.drag, dt); // frame-rate-independent drag
    this.speed = THREE.MathUtils.clamp(this.speed, -this.maxReverse, this.maxForward);
    if (input.throttle === 0 && Math.abs(this.speed) < 0.05) this.speed = 0;

    // Steering (sharper at speed; inverts in reverse like a real rudder)
    const speedFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / this.maxForward, 0, 1);
    const turnAuthority = 0.35 + speedFactor * 0.65;
    const reverseSign = this.speed >= 0 ? 1 : -1;
    // Flip the sign here if left/right ever feels inverted to you.
    this.yaw -= input.steer * this.turnRate * turnAuthority * reverseSign * dt;

    // Move along heading
    const forward = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    this.group.position.addScaledVector(forward, this.speed * dt);

    // Float on the swell: measure the water under the bow, stern and both sides
    const { x, z } = this.group.position;
    const heightAt = (ahead, side) =>
      waveHeight(
        x + forward.x * ahead + forward.z * side,
        z + forward.z * ahead - forward.x * side,
      );
    const bow = heightAt(3, 0);
    const stern = heightAt(-3, 0);
    const left = heightAt(0, 1.2);
    const right = heightAt(0, -1.2);
    this.group.position.y = (bow + stern + left + right) / 4 + 0.25;
    const pitch = Math.atan2(bow - stern, 6);
    const roll = Math.atan2(left - right, 2.4);
    this.group.rotation.set(-pitch, this.yaw, roll, 'YXZ');

    // Flag flutter
    this.flag.rotation.y = Math.sin(t * 6) * 0.25;
  }
}
