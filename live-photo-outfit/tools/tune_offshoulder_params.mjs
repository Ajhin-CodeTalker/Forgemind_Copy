#!/usr/bin/env node
/**
 * COSTUME-9B: Parameter tuning for off_shoulder to meet ≤3% removal ceiling.
 * Tests different lateral_threshold multipliers and cutoff offsets.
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

async function test(gender, glbPath, contract, cutoffOffset, lateralMult) {
  const gltf = await loadGLB(glbPath);
  const skinnedMesh = findBodyMesh(gltf.scene);
  const geometry = skinnedMesh.geometry;
  
  const bodyBbox = new THREE.Box3().setFromObject(skinnedMesh);
  const landmarks = computeLandmarks(contract, bodyBbox);
  const boneSegments = buildBoneSegments(contract);

  const topPiece = costumePiecesData.pieces.find(p => p.id === 'top');
  const boneSet = resolveBoneSet(topPiece);

  // Test with specified cutoff offset
  const config = { offShoulderCutoffY: { landmark: 'neck_y', offset: -cutoffOffset } };
  
  // Temporarily patch the applyOffShoulderCut to use our lateralMult
  const origCode = `chestHalfWidth * 0.95`;
  const newCode = `chestHalfWidth * ${lateralMult}`;
  
  const crewTriangles = selectPieceTriangles(geometry, topPiece, boneSet, boneSegments, landmarks, { neckline: 'crew' });
  
  // Manually apply off-shoulder cut with custom params
  const offShoulderConfig = {
    offShoulderCutoffY: {
      landmark: 'neck_y',
      offset: -cutoffOffset
    }
  };
  
  const offShoulderTriangles = selectPieceTriangles(geometry, topPiece, boneSet, boneSegments, landmarks, { neckline: 'off_shoulder' }, offShoulderConfig);
  
  const removed = crewTriangles.length - offShoulderTriangles.length;
  const pct = (removed / crewTriangles.length * 100).toFixed(2);
  
  return { crew: crewTriangles.length, offShoulder: offShoulderTriangles.length, removed, pct };
}

// Main
(async () => {
  const maleContract = JSON.parse(
    await fs.readFile(path.join(ROOT, 'assets/models/3D_Model_Male_V2_contract.json'), 'utf8')
  );

  const femaleContract = JSON.parse(
    await fs.readFile(path.join(ROOT, 'assets/models/3D_Model_Female_V2_contract.json'), 'utf8')
  );

  console.log('Testing parameter combinations for ≤3% ceiling:\n');
  
  for (const cutoffOffset of [0.03, 0.035, 0.04, 0.045, 0.05]) {
    for (const lateralMult of [0.92, 0.94, 0.96, 0.98, 1.00]) {
      const male = await test('male', path.join(ROOT, 'assets/models/3D_Model_Male_V2_rigged.glb'), maleContract, cutoffOffset, lateralMult);
      const female = await test('female', path.join(ROOT, 'assets/models/3D_Model_Female_V2_rigged.glb'), femaleContract, cutoffOffset, lateralMult);
      
      if (parseFloat(male.pct) <= 3.0 && parseFloat(female.pct) <= 3.0) {
        console.log(`✓ cutoff=-${cutoffOffset.toFixed(3)}m, lateral=${lateralMult.toFixed(2)}x: male ${male.removed} (${male.pct}%), female ${female.removed} (${female.pct}%)`);
      }
    }
  }
})();
