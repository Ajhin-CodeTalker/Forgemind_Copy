import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Asset } from 'expo-asset';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useGLTF } from './threeRuntime';
import { showcaseAssets } from '../data/showcaseAssets';

/** Attach only separately validated showcase geometry to the displayed body. */
export function ShowcaseAttachment({ id, category, body }: { id: string; category: string; body: THREE.Object3D }) {
  const gltf = useGLTF(Asset.fromModule(showcaseAssets[id]).uri);
  const instance = useMemo(() => clone(gltf.scene), [gltf.scene]);
  useEffect(() => {
    let bodyMesh: THREE.SkinnedMesh | undefined;
    body.traverse(node => { if ((node as THREE.SkinnedMesh).isSkinnedMesh && !bodyMesh) bodyMesh = node as THREE.SkinnedMesh; });
    if (!bodyMesh) throw new Error('Showcase body has no skinned mesh');
    const skeleton = bodyMesh.skeleton;
    instance.traverse(node => {
      const mesh = node as THREE.SkinnedMesh;
      if (!mesh.isSkinnedMesh) return;
      const incoming = mesh.skeleton;
      if (incoming.bones.length !== skeleton.bones.length || incoming.bones.some((bone, i) => bone.name !== skeleton.bones[i].name || incoming.boneInverses[i].elements.some((v, j) => Math.abs(v - skeleton.boneInverses[i].elements[j]) > 1e-5))) throw new Error(`Showcase skeleton mismatch: ${id}`);
      mesh.bind(skeleton, mesh.bindMatrix.clone());
    });
    body.add(instance);
    body.updateMatrixWorld(true);
    if (category === 'hair' || category === 'props') {
      const bone = body.getObjectByName(category === 'hair' ? 'head' : 'handR');
      if (!bone || !(bone as THREE.Bone).isBone) { instance.removeFromParent(); throw new Error(`Showcase attachment bone missing: ${id}`); }
      bone.attach(instance);
    }
    return () => { instance.removeFromParent(); };
  }, [body, category, id, instance]);
  return null;
}
