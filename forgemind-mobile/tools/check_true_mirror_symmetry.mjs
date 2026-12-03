#!/usr/bin/env node
/**
 * COSTUME-9B Check 2: Mirror symmetry with true body midline.
 * 
 * Compute true midline X (not assumed 0), then report mirror-match
 * nearest-neighbor distances: median and 95th percentile.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  findBodyMesh,
  computeLandmarks,
  resolveBoneSet,
  buildBoneSegments,
  selectPieceTriangles,
} from '../src/utils/costumeBuilder.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const costumePiecesData = JSON.parse(
  await fs.readFile(path.join(ROOT, 'src/data/costumePieces.json'), 'utf8')
);

async function loadGLB(filepath) {
  const data = await fs.readFile(filepath);
  const loader = new GLTFLoader();
  return new Promise((resolve, reject) => {
    loader.parse(data.buffer, '', (gltf) => resolve(gltf), (err) => reject(err));
  });
}

function analyzeGender(gender, glbPath, contract) {
  return new Promise(async (resolve, reject) => {
    try {
      console.log(`\n=== ${gender.toUpperCase()} Mirror Symmetry Analysis ===`);

      const gltf = await loadGLB(glbPath);
      const skinnedMesh = findBodyMesh(gltf.scene);
      const geometry = skinnedMesh.geometry;
      const position = geometry.attributes.position;
      const index = geometry.index;
      
      const bodyBbox = new THREE.Box3().setFromObject(skinnedMesh);
      const landmarks = computeLandmarks(contract, bodyBbox);
      const boneSegments = buildBoneSegments(contract);

      const topPiece = costumePiecesData.pieces.find(p => p.id === 'top');
      const boneSet = resolveBoneSet(topPiece);

      const crewTriangles = selectPieceTriangles(
        geometry,
        topPiece,
        boneSet,
        boneSegments,
        landmarks,
        { neckline: 'crew' }
      );

      // Collect top piece vertices
      const topVertices = new Set();
      for (const triIdx of crewTriangles) {
        for (let j = 0; j < 3; j++) {
          topVertices.add(index.getX(triIdx * 3 + j));
        }
      }

      // Compute true body midline X (average of all top vertices)
      let sumX = 0;
      let count = 0;
      for (const vIdx of topVertices) {
        sumX += position.getX(vIdx);
        count++;
      }
      const midlineX = sumX / count;

      console.log(`Top piece vertices: ${topVertices.size}`);
      console.log(`True body midline X: ${midlineX.toFixed(6)} m`);

      // Build position index for nearest-neighbor search
      // Group by (y, z) quantized to 0.1mm for efficiency
      const QUANT = 0.0001; // 0.1mm
      const positionIndex = new Map();
      
      for (const vIdx of topVertices) {
        const x = position.getX(vIdx);
        const y = position.getY(vIdx);
        const z = position.getZ(vIdx);
        
        const yKey = Math.round(y / QUANT);
        const zKey = Math.round(z / QUANT);
        const key = `${yKey}_${zKey}`;
        
        if (!positionIndex.has(key)) {
          positionIndex.set(key, []);
        }
        positionIndex.get(key).push({ vIdx, x, y, z });
      }

      // For each vertex, find nearest mirror match
      const mirrorDistances = [];
      const SEARCH_RADIUS = 0.005; // 5mm search radius in Y/Z
      
      for (const vIdx of topVertices) {
        const x = position.getX(vIdx);
        const y = position.getY(vIdx);
        const z = position.getZ(vIdx);
        
        // Skip if very close to midline (no meaningful mirror)
        if (Math.abs(x - midlineX) < 0.001) continue;
        
        // Mirror X across midline
        const mirrorX = 2 * midlineX - x;
        
        // Search in nearby Y/Z cells
        const yKey = Math.round(y / QUANT);
        const zKey = Math.round(z / QUANT);
        const searchRange = Math.ceil(SEARCH_RADIUS / QUANT);
        
        let nearestDist = Infinity;
        
        for (let dy = -searchRange; dy <= searchRange; dy++) {
          for (let dz = -searchRange; dz <= searchRange; dz++) {
            const key = `${yKey + dy}_${zKey + dz}`;
            const candidates = positionIndex.get(key) || [];
            
            for (const candidate of candidates) {
              const dx = candidate.x - mirrorX;
              const dyVal = candidate.y - y;
              const dzVal = candidate.z - z;
              const dist = Math.sqrt(dx * dx + dyVal * dyVal + dzVal * dzVal);
              
              if (dist < nearestDist) {
                nearestDist = dist;
              }
            }
          }
        }
        
        if (isFinite(nearestDist)) {
          mirrorDistances.push(nearestDist);
        }
      }

      // Compute statistics
      mirrorDistances.sort((a, b) => a - b);
      
      const median = mirrorDistances[Math.floor(mirrorDistances.length / 2)] || 0;
      const p95Index = Math.floor(mirrorDistances.length * 0.95);
      const p95 = mirrorDistances[p95Index] || 0;
      
      const medianMM = median * 1000;
      const p95MM = p95 * 1000;

      console.log(`\nMirror-match nearest-neighbor distances:`);
      console.log(`  Sample size: ${mirrorDistances.length} vertices`);
      console.log(`  Median: ${medianMM.toFixed(2)} mm`);
      console.log(`  95th percentile: ${p95MM.toFixed(2)} mm`);
      
      // Additional stats
      const mean = mirrorDistances.reduce((a, b) => a + b, 0) / mirrorDistances.length;
      const meanMM = mean * 1000;
      console.log(`  Mean: ${meanMM.toFixed(2)} mm`);
      console.log(`  Min: ${(mirrorDistances[0] * 1000).toFixed(2)} mm`);
      console.log(`  Max: ${(mirrorDistances[mirrorDistances.length - 1] * 1000).toFixed(2)} mm`);

      resolve({
        gender,
        topVertices: topVertices.size,
        midlineX,
        sampleSize: mirrorDistances.length,
        medianMM,
        p95MM,
        meanMM,
      });
    } catch (error) {
      reject(error);
    }
  });
}

// Main
(async () => {
  try {
    const maleContract = JSON.parse(
      await fs.readFile(path.join(ROOT, 'assets/models/3D_Model_Male_V2_contract.json'), 'utf8')
    );

    const femaleContract = JSON.parse(
      await fs.readFile(path.join(ROOT, 'assets/models/3D_Model_Female_V2_contract.json'), 'utf8')
    );

    const maleResult = await analyzeGender(
      'male',
      path.join(ROOT, 'assets/models/3D_Model_Male_V2_rigged.glb'),
      maleContract
    );

    const femaleResult = await analyzeGender(
      'female',
      path.join(ROOT, 'assets/models/3D_Model_Female_V2_rigged.glb'),
      femaleContract
    );

    console.log(`\n=== SUMMARY ===`);
    console.log(`Male   midline X: ${maleResult.midlineX.toFixed(6)} m`);
    console.log(`       median mirror distance: ${maleResult.medianMM.toFixed(2)} mm`);
    console.log(`       95th percentile: ${maleResult.p95MM.toFixed(2)} mm`);
    console.log(`\nFemale midline X: ${femaleResult.midlineX.toFixed(6)} m`);
    console.log(`       median mirror distance: ${femaleResult.medianMM.toFixed(2)} mm`);
    console.log(`       95th percentile: ${femaleResult.p95MM.toFixed(2)} mm`);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
})();
