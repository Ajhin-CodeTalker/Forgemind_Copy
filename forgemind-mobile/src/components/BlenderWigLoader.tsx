import { useEffect } from 'react';
import * as THREE from 'three';
import { Asset } from 'expo-asset';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { wigAssets } from '../data/wigAssets';
import type { WigEntry } from '../utils/blenderWigs';
import loadConfig from '../data/assetLoadConfig.json';

const cache = new Map<string, Promise<THREE.Object3D | null>>();
function loadScene(file: string): Promise<THREE.Object3D | null> {
  let pending = cache.get(file);
  if (!pending) {
    pending = Promise.resolve().then(async () => {
      const uri = Asset.fromModule(wigAssets[file]).uri;
      return (await new GLTFLoader().loadAsync(uri)).scene;
    }).catch(error => {
      if (__DEV__ && loadConfig.debugFailures) console.debug('[wig asset unavailable]', file, error);
      return null;
    });
    cache.set(file, pending);
  }
  return pending;
}

export function BlenderWigLoader({ entry, onLoad }: { entry: WigEntry; onLoad: (file: string, scene: THREE.Object3D) => void }) {
  useEffect(() => {
    if (entry.status !== 'ready' || !wigAssets[entry.file]) return;
    let active = true;
    void loadScene(entry.file).then(scene => {
      if (active && scene) onLoad(entry.file, scene);
    });
    return () => { active = false; };
  }, [entry.file, entry.status, onLoad]);
  return null;
}
