#!/usr/bin/env node
/**
 * COSTUME-9B Part C Supplement: Check mesh and bone symmetry.
 * 
 * 1. For top piece vertices, mirror x -> -x and count matches within 1mm
 * 2. Report clavicle.L vs clavicle.R bone head x positions
 * 3. Calculate per-side removed triangle AREA
 * 
 * Run with: node --import tsx tools/check_mesh_symmetry.mjs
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
      console.log(`\n=== Analyzing ${gender} ===`);

      const gltf = await loadGLB(glbPath);
      const skinnedMesh = findBodyMesh(gltf.scene);
      if (!skinnedMesh) throw new Error(`No SkinnedMesh found`);

      const geometry = skinnedMesh.geometry;
      const position = geometry.attributes.position;
      const index = geometry.index;
      
      const bodyBbox = new THREE.Box3().setFromObject(skinnedMesh);
      const landmarks = computeLandmarks(contract, bodyBbox);
      const boneSegments = buildBoneSegments(contract);

      const topPiece = costumePiecesData.pieces.find(p => p.id === 'top');
      if (!topPiece) throw new Error('Top piece not found');

      const boneSet = resolveBoneSet(topPiece);

      // Get crew triangles (all top triangles)
      const crewTriangles = selectPieceTriangles(
        geometry,
        topPiece,
        boneSet,
        boneSegments,
        landmarks,
        { neckline: 'crew' }
      );

      const offShoulderTriangles = selectPieceTriangles(
        geometry,
        topPiece,
        boneSet,
        boneSegments,
        landmarks,
        { neckline: 'off_shoulder' }
      );

      // 1. MESH SYMMETRY CHECK
      console.log(`\n--- 1. Mesh Symmetry Check ---`);
      
      // Collect unique vertices from crew triangles
      const topVertices = new Set();
      for (const triIdx of crewTriangles) {
        for (let j = 0; j < 3; j++) {
          topVertices.add(index.getX(triIdx * 3 + j));
        }
      }

      console.log(`Top piece vertices: ${topVertices.size}`);

      // Build position index for matching
      const MATCH_TOL = 0.001; // 1mm
      const positionIndex = new Map();
      
      for (const vIdx of topVertices) {
        const x = position.getX(vIdx);
        const y = position.getY(vIdx);
        const z = position.getZ(vIdx);
        
        // Quantize to match tolerance
        const yKey = Math.round(y / MATCH_TOL);
        const zKey = Math.round(z / MATCH_TOL);
        const key = `${yKey}_${zKey}`;
        
        if (!positionIndex.has(key)) {
          positionIndex.set(key, []);
        }
        positionIndex.get(key).push({ vIdx, x, y, z });
      }

      let matchedCount = 0;
      const unmatchedLeft = [];
      const unmatchedRight = [];
      
      for (const vIdx of topVertices) {
        const x = position.getX(vIdx);
        const y = position.getY(vIdx);
        const z = position.getZ(vIdx);
        
        // Skip if near centerline (x ≈ 0)
        if (Math.abs(x) < MATCH_TOL) {
          matchedCount++; // center vertices match themselves
          continue;
        }
        
        // Look for mirror match: (-x, y, z)
        const mirrorX = -x;
        const yKey = Math.round(y / MATCH_TOL);
        const zKey = Math.round(z / MATCH_TOL);
        const key = `${yKey}_${zKey}`;
        
        const candidates = positionIndex.get(key) || [];
        let foundMatch = false;
        
        for (const candidate of candidates) {
          const dx = Math.abs(candidate.x - mirrorX);
          if (dx < MATCH_TOL) {
            matchedCount++;
            foundMatch = true;
            break;
          }
        }
        
        if (!foundMatch) {
          if (x > 0) {
            unmatchedLeft.push({ vIdx, x, y, z });
          } else {
            unmatchedRight.push({ vIdx, x, y, z });
          }
        }
      }

      const matchPercent = (matchedCount / topVertices.size) * 100;
      console.log(`Matched vertices: ${matchedCount} / ${topVertices.size} (${matchPercent.toFixed(1)}%)`);
      console.log(`Unmatched LEFT: ${unmatchedLeft.length}, RIGHT: ${unmatchedRight.length}`);

      // 2. BONE SYMMETRY CHECK
      console.log(`\n--- 2. Bone Symmetry Check ---`);
      
      const clavicleL = contract.bones.find(b => b.name === 'clavicle.L');
      const clavicleR = contract.bones.find(b => b.name === 'clavicle.R');
      
      if (clavicleL && clavicleR) {
        // Bones are in Blender coordinates (x, y, z)
        const headLX = clavicleL.head[0];
        const headRX = clavicleR.head[0];
        
        console.log(`clavicle.L head X: ${headLX.toFixed(4)}`);
        console.log(`clavicle.R head X: ${headRX.toFixed(4)}`);
        console.log(`Expected mirror: ${(-headRX).toFixed(4)} (should match L)`);
        console.log(`Difference: ${Math.abs(headLX - (-headRX)).toFixed(4)} m`);
        
        const symmetric = Math.abs(headLX + headRX) < 0.001; // Should be opposite signs, same magnitude
        console.log(`Bone symmetry: ${symmetric ? 'PASS' : 'FAIL'}`);
      } else {
        console.log(`Could not find clavicle bones`);
      }

      // 3. REMOVED TRIANGLE AREA ANALYSIS
      console.log(`\n--- 3. Removed Triangle Area Analysis ---`);
      
      const offShoulderSet = new Set(offShoulderTriangles);
      const removedTriangles = crewTriangles.filter(tri => !offShoulderSet.has(tri));

      let leftArea = 0;
      let rightArea = 0;
      let leftCount = 0;
      let rightCount = 0;
      
      const v0 = new THREE.Vector3();
      const v1 = new THREE.Vector3();
      const v2 = new THREE.Vector3();
      const ab = new THREE.Vector3();
      const ac = new THREE.Vector3();
      const cross = new THREE.Vector3();

      for (const triIdx of removedTriangles) {
        const i0 = index.getX(triIdx * 3);
        const i1 = index.getX(triIdx * 3 + 1);
        const i2 = index.getX(triIdx * 3 + 2);

        v0.set(position.getX(i0), position.getY(i0), position.getZ(i0));
        v1.set(position.getX(i1), position.getY(i1), position.getZ(i1));
        v2.set(position.getX(i2), position.getY(i2), position.getZ(i2));

        // Triangle area = 0.5 * |AB × AC|
        ab.subVectors(v1, v0);
        ac.subVectors(v2, v0);
        cross.crossVectors(ab, ac);
        const area = cross.length() * 0.5;

        const centroidX = (v0.x + v1.x + v2.x) / 3;
        
        if (centroidX > 0) {
          leftArea += area;
          leftCount++;
        } else if (centroidX < 0) {
          rightArea += area;
          rightCount++;
        }
      }

      console.log(`Removed LEFT: count=${leftCount}, area=${leftArea.toFixed(6)} m²`);
      console.log(`Removed RIGHT: count=${rightCount}, area=${rightArea.toFixed(6)} m²`);
      
      const areaDiff = Math.abs(leftArea - rightArea);
      const areaSum = leftArea + rightArea;
      const areaRatio = areaSum > 0 ? (areaDiff / areaSum) * 100 : 0;
      
      console.log(`Area difference: ${areaDiff.toFixed(6)} m² (${areaRatio.toFixed(1)}% of total)`);
      console.log(`Count difference: ${Math.abs(leftCount - rightCount)}`);

      resolve({
        gender,
        topVertices: topVertices.size,
        matchedVertices: matchedCount,
        matchPercent,
        unmatchedLeft: unmatchedLeft.length,
        unmatchedRight: unmatchedRight.length,
        clavicleL: clavicleL ? clavicleL.head[0] : null,
        clavicleR: clavicleR ? clavicleR.head[0] : null,
        removedLeft: { count: leftCount, area: leftArea },
        removedRight: { count: rightCount, area: rightArea },
        areaDiffPercent: areaRatio,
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
    console.log(`\nMesh Symmetry:`);
    console.log(`  Male: ${maleResult.matchPercent.toFixed(1)}% vertices matched`);
    console.log(`  Female: ${femaleResult.matchPercent.toFixed(1)}% vertices matched`);
    
    console.log(`\nRemoved Triangle Areas:`);
    console.log(`  Male: L=${maleResult.removedLeft.area.toFixed(6)} m², R=${maleResult.removedRight.area.toFixed(6)} m² (diff ${maleResult.areaDiffPercent.toFixed(1)}%)`);
    console.log(`  Female: L=${femaleResult.removedLeft.area.toFixed(6)} m², R=${femaleResult.removedRight.area.toFixed(6)} m² (diff ${femaleResult.areaDiffPercent.toFixed(1)}%)`);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
})();
