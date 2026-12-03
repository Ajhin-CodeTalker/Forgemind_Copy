import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import * as THREE from 'three';
import { Asset } from 'expo-asset';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { garmentAssets } from '../data/garmentAssets';
import type { GarmentEntry } from '../utils/blenderGarments';
import loadConfig from '../data/assetLoadConfig.json';

// Resolve failures before React's render/error path, leaving body-copy visible.
const cache = new Map<string, Promise<THREE.Object3D | null>>();
function loadScene(file: string): Promise<THREE.Object3D | null> {
  let pending = cache.get(file);
  if (!pending) {
    pending = Promise.resolve().then(async () => {
      const asset = Asset.fromModule(garmentAssets[file]);
      await asset.downloadAsync();
      const uri = asset.localUri ?? asset.uri;
      return (await new GLTFLoader().loadAsync(uri)).scene as THREE.Object3D;
    }).catch(error => {
      if (__DEV__ && loadConfig.debugFailures) console.debug('[garment asset unavailable]', file, error);
      return null;
    });
    cache.set(file, pending);
  }
  return pending;
}

export function BlenderGarmentLoader({ entry, onLoad }: { entry: GarmentEntry; onLoad: (file: string, scene: THREE.Object3D) => void }) {
  useEffect(() => {
    const file = entry.file;
    if (entry.status !== 'ready' || !file || !garmentAssets[file]) return;
    let active = true;
    void loadScene(file).then(scene => {
      if (active && scene) {
        onLoad(file, scene);
        if (__DEV__ && Platform.OS === 'web' && typeof window !== 'undefined' &&
          typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
          window.dispatchEvent(new CustomEvent('forge:garment-loaded', { detail: { file } }));
        }
      }
    });
    return () => { active = false; };
  }, [entry.file, entry.status, onLoad]);
  return null;
}
