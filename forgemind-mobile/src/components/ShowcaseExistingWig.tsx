import React, { useEffect } from 'react';
import * as THREE from 'three';
import { Asset } from 'expo-asset';
import { useGLTF } from './threeRuntime';
import { wigAssets } from '../data/wigAssets';
import { instantiateWig, disposeWig } from '../utils/blenderWigs';

/** Existing registered wig fallback; source-template V3 hair still needs fit repair. */
export function ShowcaseExistingWig({ file, body }: { file: string; body: THREE.Object3D }) {
  const gltf = useGLTF(Asset.fromModule(wigAssets[file]).uri);
  useEffect(() => {
    const wig = instantiateWig(gltf.scene, body, 'head', '#ffffff');
    return () => disposeWig(wig);
  }, [body, gltf.scene]);
  return null;
}
