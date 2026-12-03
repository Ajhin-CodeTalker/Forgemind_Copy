import * as THREE from 'three';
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
  const candidates = manifest.filter(e => e.slot === slot && e.gender === gender);
  if (style.garment && style.garment !== 'auto') return candidates.find(e => e.id === style.garment);
  const automatic = candidates.filter(e => e.automatic);
  const defaults = automatic.find(e => e.default)?.styles ?? {};
  return automatic.find(e => Object.entries(e.styles).every(([key, value]) => (style[key] ?? (defaults as Record<string, string>)[key]) === value));
}

/** Geometry stays cached; every instance owns its material(s). No invented weights. */
export function instantiateGarment(source: THREE.Object3D, color: string, ghost = false): THREE.Object3D {
  const instance = source.clone(true);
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
