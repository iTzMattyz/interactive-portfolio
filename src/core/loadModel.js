import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

/**
 * Loads a .glb/.gltf and returns a Promise of its root scene (a THREE.Group).
 * Use for the ship or any island monument — drop a file in `public/models/`
 * and pass its url (e.g. 'models/ship.glb').
 */
export function loadModel(url) {
  return new Promise((resolve, reject) => {
    loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
  });
}

/**
 * Uniformly scales a loaded object so its tallest dimension equals
 * `targetHeight`, then drops it so its base sits at the wrapper's y=0
 * (feet on the ground). Returns the wrapper Group, ready to position.
 */
export function fitToHeight(object, targetHeight) {
  const box = new THREE.Box3().setFromObject(object);
  const size = new THREE.Vector3();
  box.getSize(size);
  const scale = targetHeight / (size.y || 1);
  object.scale.setScalar(scale);
  // After scaling, lift so the (scaled) lowest point sits at y = 0.
  object.position.y -= box.min.y * scale;
  const wrapper = new THREE.Group();
  wrapper.add(object);
  return wrapper;
}
