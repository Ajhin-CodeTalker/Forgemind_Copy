import * as THREE from 'three';
import manifest from '../data/wigsManifest.json';
import config from '../data/wigConfig.json';
import { resolveBone } from './attachToBone';

export const wigManifest = manifest;
export type WigEntry = (typeof manifest)[number];
export function selectWig(gender: string, style: Record<string, string> = {}): WigEntry | undefined {
  if (style.gradient === 'two_tone') return undefined;
  return manifest.find(row => row.status === 'ready' && row.gender === gender && row.presetId === style[config.selectionKey]);
}

/** World-body export frame is preserved; no guessed bone offset. */
export function instantiateWig(source: THREE.Object3D, body: THREE.Object3D, headName: string, color: string, ghost = false): THREE.Object3D {
  const head = resolveBone(body, headName);
  const instance = source.clone(true);
  const displacement = { value: 0 };
  const axis = new THREE.Vector3().fromArray(config.sway.axis).normalize();
  instance.traverse(node => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!mesh.geometry.getAttribute(config.weightAttribute)) throw Error('Wig has no sway weights');
    const tint = (original: THREE.Material) => {
      if (original.name !== config.materialName) throw Error('Unexpected wig material');
      const material = original.clone() as THREE.MeshStandardMaterial;
      material.color.set(color);
      material.transparent = ghost;
      material.opacity = ghost ? 0.42 : 1;
      material.depthWrite = !ghost;
      material.onBeforeCompile = shader => {
        shader.uniforms.wigDisplacement = displacement;
        shader.uniforms.wigAxis = { value: axis };
        shader.vertexShader = `attribute float ${config.weightAttribute};\nuniform float wigDisplacement;\nuniform vec3 wigAxis;\n` + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += wigAxis * wigDisplacement * ${config.weightAttribute};`);
      };
      material.customProgramCacheKey = () => 'forge-wig-weighted-sway-v1';
      return material;
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(tint) : tint(mesh.material);
  });
  body.add(instance);
  body.updateMatrixWorld(true);
  head.attach(instance);
  instance.userData.blenderWig = true;
  instance.userData.wigDisplacement = displacement;
  return instance;
}

export function updateWigSway(instance: THREE.Object3D, elapsed: number, delta: number, enabled: boolean): void {
  const uniform = instance.userData.wigDisplacement;
  if (!uniform) return;
  const target = enabled ? Math.sin(elapsed * config.sway.speed) * config.sway.amplitudeMetres : 0;
  uniform.value = THREE.MathUtils.damp(uniform.value, target, config.sway.damping, delta);
  if (!enabled && Math.abs(uniform.value) < 1e-7) uniform.value = 0;
}

/** Only cloned materials are owned here; shared geometry stays cached. */
export function disposeWig(instance: THREE.Object3D): void {
  instance.removeFromParent();
  instance.traverse(node => {
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh) (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(material => material.dispose());
  });
}
