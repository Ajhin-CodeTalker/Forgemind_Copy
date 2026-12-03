import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import manifest from '../data/garmentsManifest.json';

export type GarmentEntry = (typeof manifest)[number];
export const garmentManifest = manifest;

/** Failed/pending garments cannot hide the working fallback in another slot. */
export function hiddenGarmentSlots(entries: GarmentEntry[], loadedFiles: ReadonlySet<string>): Set<string> {
  return new Set(entries
    .filter(entry => entry.status === 'ready' && entry.file && loadedFiles.has(entry.file))
    .flatMap(entry => entry.hidesSlots));
}

/** Explicit selection wins. Otherwise use the existing sleeve/shape/length styles. */
export function selectBlenderGarment(slot: string, gender: string, style: Record<string, string> = {}): GarmentEntry | undefined {
  const candidates = manifest.filter(e => e.slot === slot && e.gender === gender && e.status === 'ready' && !!e.file);
  if (style.garment && style.garment !== 'auto') return candidates.find(e => e.id === style.garment);
  const automatic = candidates.filter(e => e.automatic);
  const defaults = automatic.find(e => e.default)?.styles ?? {};
  return automatic.find(e => Object.entries(e.styles).every(([key, value]) => (style[key] ?? (defaults as Record<string, string>)[key]) === value));
}

/** Geometry stays cached; every instance owns its material(s). No invented weights. */
export function instantiateGarment(source: THREE.Object3D, color: string, ghost = false, body?: THREE.Object3D): THREE.Object3D {
  const instance = cloneSkeleton(source);
  // The V3 export includes reference meshes; only the authored skinned shirt belongs here.
  let isV3Shirt = false;
  instance.traverse(node => { if ((node as THREE.SkinnedMesh).isSkinnedMesh && node.name === 'Top_TShirt001') isV3Shirt = true; });
  if (isV3Shirt) {
    const unwanted: THREE.Object3D[] = [];
    instance.traverse(node => { if ((node as THREE.Mesh).isMesh && node.name !== 'Top_TShirt001') unwanted.push(node); });
    unwanted.forEach(node => node.removeFromParent());
  }
  let bodyMesh: THREE.SkinnedMesh | undefined;
  body?.traverse(node => { if ((node as THREE.SkinnedMesh).isSkinnedMesh && !bodyMesh) bodyMesh = node as THREE.SkinnedMesh; });
  if (body) {
    let hasSkin = false;
    let hasUnskinnedMesh = false;
    instance.traverse(node => {
      const mesh = node as THREE.SkinnedMesh;
      if (mesh.isMesh && !mesh.isSkinnedMesh) hasUnskinnedMesh = true;
      if (mesh.isSkinnedMesh) hasSkin = true;
    });
    if (!hasSkin || hasUnskinnedMesh) throw new Error('Garment contains unskinned geometry; rigged attachment is unavailable');
  }
  instance.traverse(node => {
    const mesh = node as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    // Standalone asset inspection may keep the garment's own cloned skeleton.
    // The viewer always supplies a body and requires a compatible skeleton.
    if (!body) return;
    if (!bodyMesh) throw new Error('Skinned garment requires a body skeleton');
    const target = bodyMesh.skeleton;
    const sourceSkeleton = mesh.skeleton;
    if (sourceSkeleton.bones.length !== target.bones.length || sourceSkeleton.bones.some((bone, i) =>
      bone.name !== target.bones[i].name || sourceSkeleton.boneInverses[i].elements.some((value, j) =>
        Math.abs(value - target.boneInverses[i].elements[j]) > 1e-5))) {
      throw new Error('Garment skeleton does not match the selected body');
    }
    mesh.bind(target, mesh.bindMatrix.clone());
  });
  instance.traverse(node => {
    const object = node as THREE.Mesh;
    if (!object.isMesh) return;
    const tint = (original: THREE.Material) => {
      const material = original.clone();
      if ('color' in material) (material as THREE.MeshStandardMaterial).color.set(color);
      material.transparent = ghost;
      material.opacity = ghost ? 0.42 : 1;
      material.depthWrite = !ghost;
      return material;
    };
    object.material = Array.isArray(object.material) ? object.material.map(tint) : tint(object.material);
  });
  instance.userData.blenderGarment = true;
  return instance;
}

export function disposeGarment(instance: THREE.Object3D): void {
  instance.traverse(node => {
    const object = node as THREE.Mesh;
    if (!object.isMesh) return;
    (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => material.dispose());
  });
}
