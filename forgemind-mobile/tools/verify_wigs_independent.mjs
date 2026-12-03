#!/usr/bin/env node
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const wigFiles = [
  'assets/models/wigs/bob-female-64ed7db974cf.glb',
  'assets/models/wigs/bob-male-6a2ef39acee5.glb',
  'assets/models/wigs/long_straight-female-bf0b996ddcaf.glb',
  'assets/models/wigs/long_straight-male-10b6f61b32b6.glb',
  'assets/models/wigs/template-female-198771924318.glb',
  'assets/models/wigs/template-male-dad0c490bdb6.glb',
];

async function loadGLB(filepath) {
  const data = await fs.readFile(filepath);
  const loader = new GLTFLoader();
  return new Promise((resolve, reject) => {
    loader.parse(data.buffer, '', (gltf) => resolve(gltf), (err) => reject(err));
  });
}

const results = [];

for (const file of wigFiles) {
  try {
    const fullPath = path.resolve(root, file);
    const gltf = await loadGLB(fullPath);
    const scene = gltf.scene;
    
    let totalTriangles = 0;
    let materialNames = new Set();
    let layers = [];
    let hasSkeleton = false;
    let hasSwayAttribute = false;
    let swayWeights = { min: Infinity, max: -Infinity };
    
    scene.traverse((obj) => {
      if (obj.isBone) hasSkeleton = true;
      
      if (obj.isMesh) {
        const geom = obj.geometry;
        if (geom.index) {
          totalTriangles += geom.index.count / 3;
        } else if (geom.attributes.position) {
          totalTriangles += geom.attributes.position.count / 3;
        }
        
        if (obj.material) {
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach(m => materialNames.add(m.name));
        }
        
        // Check for _sway attribute
        if (geom.attributes._sway) {
          hasSwayAttribute = true;
          const swayAttr = geom.attributes._sway;
          for (let i = 0; i < swayAttr.count; i++) {
            const val = swayAttr.getX(i);
            swayWeights.min = Math.min(swayWeights.min, val);
            swayWeights.max = Math.max(swayWeights.max, val);
          }
        }
        
        layers.push({ name: obj.name, vertices: geom.attributes.position.count });
      }
    });
    
    results.push({
      file: path.basename(file),
      triangles: Math.round(totalTriangles),
      materials: Array.from(materialNames),
      layers: layers.length,
      layerDetails: layers,
      hasSkeleton,
      hasSwayAttribute,
      swayRange: hasSwayAttribute ? { min: swayWeights.min, max: swayWeights.max } : null,
    });
  } catch (err) {
    results.push({ file: path.basename(file), error: err.message });
  }
}

console.log(JSON.stringify(results, null, 2));
