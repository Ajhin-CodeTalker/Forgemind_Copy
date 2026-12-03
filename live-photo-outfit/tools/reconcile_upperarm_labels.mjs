#!/usr/bin/env node
/**
 * COSTUME-9B Check 1: Reconcile upperarmR labeling contradiction.
 * 
 * Shows how diagnostic labels vs applyOffShoulderCut labels the upperarmR triangle:
 * - Diagnostic: uses labelVerticesByNearestBone (per-vertex dominant bone)
 * - applyOffShoulderCut: computes nearest bone to CENTROID
 * 
 * Print vertex-level bone labels for the leaked triangle.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  sanitizeBoneName,
  findBodyMesh,
  computeLandmarks,
  resolveBoneSet,
  buildBoneSegments,
  labelVerticesByNearestBone,
  selectPieceTriangles,
  distanceToSegment,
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

async function analyzeUpperarmLeak(gender, glbPath, contract, leakedTriIdx) {
  console.log(`\n=== ${gender.toUpperCase()}: Upperarm Triangle ${leakedTriIdx} ===`);

  const gltf = await loadGLB(glbPath);
  const skinnedMesh = findBodyMesh(gltf.scene);
  const geometry = skinnedMesh.geometry;
  const position = geometry.attributes.position;
  const index = geometry.index;
  
  const bodyBbox = new THREE.Box3().setFromObject(skinnedMesh);
  const landmarks = computeLandmarks(contract, bodyBbox);
  const boneSegments = buildBoneSegments(contract);
  const vertexLabels = labelVerticesByNearestBone(geometry, boneSegments);

  // Get triangle vertices
  const i0 = index.getX(leakedTriIdx * 3);
  const i1 = index.getX(leakedTriIdx * 3 + 1);
  const i2 = index.getX(leakedTriIdx * 3 + 2);

  const v0 = new THREE.Vector3(position.getX(i0), position.getY(i0), position.getZ(i0));
  const v1 = new THREE.Vector3(position.getX(i1), position.getY(i1), position.getZ(i1));
  const v2 = new THREE.Vector3(position.getX(i2), position.getY(i2), position.getZ(i2));

  const centroid = new THREE.Vector3().copy(v0).add(v1).add(v2).multiplyScalar(1 / 3);

  console.log(`\nTriangle vertices:`);
  console.log(`  v0 [${i0}]: (${v0.x.toFixed(4)}, ${v0.y.toFixed(4)}, ${v0.z.toFixed(4)})`);
  console.log(`  v1 [${i1}]: (${v1.x.toFixed(4)}, ${v1.y.toFixed(4)}, ${v1.z.toFixed(4)})`);
  console.log(`  v2 [${i2}]: (${v2.x.toFixed(4)}, ${v2.y.toFixed(4)}, ${v2.z.toFixed(4)})`);
  console.log(`  Centroid: (${centroid.x.toFixed(4)}, ${centroid.y.toFixed(4)}, ${centroid.z.toFixed(4)})`);

  // Vertex-level labels (diagnostic method)
  console.log(`\nVertex-level bone labels (labelVerticesByNearestBone):`);
  const label0 = vertexLabels.get(i0);
  const label1 = vertexLabels.get(i1);
  const label2 = vertexLabels.get(i2);
  
  console.log(`  v0 [${i0}]: ${label0 || 'unlabeled'}`);
  console.log(`  v1 [${i1}]: ${label1 || 'unlabeled'}`);
  console.log(`  v2 [${i2}]: ${label2 || 'unlabeled'}`);

  // Dominant bone by vote
  const labels = [label0, label1, label2].filter(Boolean);
  const voteCounts = {};
  for (const lbl of labels) {
    voteCounts[lbl] = (voteCounts[lbl] || 0) + 1;
  }
  
  let dominantByVote = 'unknown';
  let maxVotes = 0;
  for (const [lbl, count] of Object.entries(voteCounts)) {
    if (count > maxVotes) {
      maxVotes = count;
      dominantByVote = lbl;
    }
  }
  
  console.log(`  Dominant bone by vote (2/3 or best): ${dominantByVote} (${maxVotes}/3 vertices)`);

  // Centroid-nearest bone (applyOffShoulderCut method)
  console.log(`\nCentroid-nearest bone (applyOffShoulderCut method):`);
  
  let nearestBone = '';
  let nearestDist = Infinity;
  const topBones = [];
  
  for (const [boneName, segment] of boneSegments) {
    const dist = distanceToSegment(centroid, segment.head, segment.tail);
    topBones.push({ bone: boneName, dist: dist.toFixed(4) });
    
    if (dist < nearestDist) {
      nearestDist = dist;
      nearestBone = boneName;
    }
  }
  
  topBones.sort((a, b) => parseFloat(a.dist) - parseFloat(b.dist));
  
  console.log(`  Nearest: ${nearestBone} (distance ${nearestDist.toFixed(4)} m)`);
  console.log(`  Top 5 nearest bones:`);
  for (let i = 0; i < Math.min(5, topBones.length); i++) {
    console.log(`    ${i + 1}. ${topBones[i].bone}: ${topBones[i].dist} m`);
  }

  // Check if it's in shoulderBones set
  const shoulderBones = new Set([
    sanitizeBoneName('clavicle.L'),
    sanitizeBoneName('clavicle.R'),
  ]);
  
  const cutoffY = landmarks.neck_y - 0.05;
  
  console.log(`\napplyOffShoulderCut logic:`);
  console.log(`  shoulderBones = {${Array.from(shoulderBones).join(', ')}}`);
  console.log(`  nearestBone = "${nearestBone}"`);
  console.log(`  nearestBone in shoulderBones? ${shoulderBones.has(nearestBone)}`);
  console.log(`  centroid.y = ${centroid.y.toFixed(4)}, cutoffY = ${cutoffY.toFixed(4)}`);
  console.log(`  centroid.y > cutoffY? ${centroid.y > cutoffY}`);
  console.log(`  Exclusion condition: shoulderBones.has(nearestBone) && centroid.y > cutoffY`);
  console.log(`    = ${shoulderBones.has(nearestBone)} && ${centroid.y > cutoffY} = ${shoulderBones.has(nearestBone) && centroid.y > cutoffY}`);
  
  if (shoulderBones.has(nearestBone) && centroid.y > cutoffY) {
    console.log(`  Result: EXCLUDED (removed, bare shoulder)`);
  } else {
    console.log(`  Result: INCLUDED (kept in top)`);
  }

  console.log(`\nRECONCILIATION:`);
  console.log(`  Diagnostic labeled this as "${dominantByVote}" (vertex majority vote)`);
  console.log(`  applyOffShoulderCut uses centroid-nearest = "${nearestBone}"`);
  console.log(`  "${nearestBone}" is NOT in shoulderBones set, so triangle PASSES exclusion check`);
  console.log(`  BUT diagnostic reports it in REMOVED set because...`);
  console.log(`  [Need to check: did diagnostic compute removed set correctly?]`);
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

    // From Part C analysis: male tri 6560, female tri 6016
    await analyzeUpperarmLeak(
      'male',
      path.join(ROOT, 'assets/models/3D_Model_Male_V2_rigged.glb'),
      maleContract,
      6560
    );

    await analyzeUpperarmLeak(
      'female',
      path.join(ROOT, 'assets/models/3D_Model_Female_V2_rigged.glb'),
      femaleContract,
      6016
    );

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
})();
