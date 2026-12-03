#!/usr/bin/env node
/**
 * COSTUME-9B: Sensitivity analysis - test parameter combinations
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  sanitizeBoneName, findBodyMesh, computeLandmarks, resolveBoneSet,
  buildBoneSegments, labelVerticesByNearestBone, selectPieceTriangles
} from '../src/utils/costumeBuilder.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const costumePiecesData = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/costumePieces.json'), 'utf8'));

async function loadGLB(fp) {
  const data = await fs.readFile(fp);
  const loader = new GLTFLoader();
  return new Promise((resolve, reject) => loader.parse(data.buffer, '', (gltf) => resolve(gltf), (err) => reject(err)));
}

async function testParams(gender, glbPath, contract, cutoffOffset, lateralPct) {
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

  const crewTris = selectPieceTriangles(geometry, topPiece, boneSet, boneSegments, landmarks, { neckline: 'crew' });
  
  // Manual off-shoulder with custom params
  const cutoffY = landmarks.neck_y - cutoffOffset;
  let sumX = 0, countX = 0;
  const topVertexSet = new Set();
  for (const triIdx of crewTris) {
    for (let j = 0; j < 3; j++) {
      const vIdx = index.getX(triIdx * 3 + j);
      if (!topVertexSet.has(vIdx)) {
        topVertexSet.add(vIdx);
        sumX += position.getX(vIdx);
        countX++;
      }
    }
  }
  const midlineX = sumX / countX;
  
  const yTol = 0.01;
  const torsoBones = new Set(['pelvis', 'spine_01', 'spine_02', 'spine_03'].map(sanitizeBoneName));
  const vertexLabels = labelVerticesByNearestBone(geometry, boneSegments);
  let maxAbsX = 0;
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    if (Math.abs(y - cutoffY) > yTol) continue;
    const label = vertexLabels.get(i);
    if (!label || !torsoBones.has(label)) continue;
    maxAbsX = Math.max(maxAbsX, Math.abs(position.getX(i) - midlineX));
  }
  
  const chestHalfWidth = maxAbsX;
  const lateralThreshold = chestHalfWidth * (lateralPct / 100);
  
  const filtered = [];
  const removed = [];
  for (const triIdx of crewTris) {
    const i0 = index.getX(triIdx * 3);
    const i1 = index.getX(triIdx * 3 + 1);
    const i2 = index.getX(triIdx * 3 + 2);
    const cx = (position.getX(i0) + position.getX(i1) + position.getX(i2)) / 3;
    const cy = (position.getY(i0) + position.getY(i1) + position.getY(i2)) / 3;
    const lateralDist = Math.abs(cx - midlineX);
    
    if (cy > cutoffY && lateralDist > lateralThreshold) {
      removed.push(triIdx);
    } else {
      filtered.push(triIdx);
    }
  }
  
  // Compute L/R areas
  let leftA = 0, rightA = 0;
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const ab = new THREE.Vector3(), ac = new THREE.Vector3(), cross = new THREE.Vector3();
  
  for (const triIdx of removed) {
    const i0 = index.getX(triIdx * 3);
    const i1 = index.getX(triIdx * 3 + 1);
    const i2 = index.getX(triIdx * 3 + 2);
    v0.set(position.getX(i0), position.getY(i0), position.getZ(i0));
    v1.set(position.getX(i1), position.getY(i1), position.getZ(i1));
    v2.set(position.getX(i2), position.getY(i2), position.getZ(i2));
    ab.subVectors(v1, v0);
    ac.subVectors(v2, v0);
    cross.crossVectors(ab, ac);
    const area = cross.length() * 0.5;
    const cx = (v0.x + v1.x + v2.x) / 3;
    if (cx > 0) leftA += area;
    else if (cx < 0) rightA += area;
  }
  
  return { removed: removed.length, leftA, rightA };
}

(async () => {
  const maleContract = JSON.parse(await fs.readFile(path.join(ROOT, 'assets/models/3D_Model_Male_V2_contract.json'), 'utf8'));
  const femaleContract = JSON.parse(await fs.readFile(path.join(ROOT, 'assets/models/3D_Model_Female_V2_contract.json'), 'utf8'));
  
  console.log('SENSITIVITY TABLE\n');
  console.log('lateral% | cutoff(m) | Male removed | Male L area | Male R area | Female removed | Female L area | Female R area');
  console.log('---------|-----------|--------------|-------------|-------------|----------------|---------------|---------------');
  
  for (const lateralPct of [50, 70, 85, 95]) {
    for (const cutoff of [0.02, 0.03, 0.05]) {
      const m = await testParams('male', path.join(ROOT, 'assets/models/3D_Model_Male_V2_rigged.glb'), maleContract, cutoff, lateralPct);
      const f = await testParams('female', path.join(ROOT, 'assets/models/3D_Model_Female_V2_rigged.glb'), femaleContract, cutoff, lateralPct);
      console.log(`${lateralPct.toString().padStart(8)} | ${cutoff.toFixed(2).padStart(9)} | ${m.removed.toString().padStart(12)} | ${m.leftA.toFixed(5).padStart(11)} | ${m.rightA.toFixed(5).padStart(11)} | ${f.removed.toString().padStart(14)} | ${f.leftA.toFixed(5).padStart(13)} | ${f.rightA.toFixed(5).padStart(13)}`);
    }
  }
})();
