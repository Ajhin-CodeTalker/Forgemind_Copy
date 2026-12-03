#!/usr/bin/env node
/**
 * COSTUME-9B Part C: Symmetry analysis of off_shoulder style.
 * 
 * Uses PRODUCTION path (selectPieceTriangles with style parameter).
 * Reports removed triangles per side with centroid positions and bones.
 * 
 * Run with: node --import tsx tools/analyze_offshoulder_symmetry.mjs
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

// Import from the real builder
import {
  findBodyMesh,
  computeLandmarks,
  resolveBoneSet,
  buildBoneSegments,
  labelVerticesByNearestBone,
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
      console.log(`\n=== Analyzing ${gender} off_shoulder symmetry ===`);

      const gltf = await loadGLB(glbPath);
      const skinnedMesh = findBodyMesh(gltf.scene);
      if (!skinnedMesh) throw new Error(`No SkinnedMesh found`);

      const geometry = skinnedMesh.geometry;
      const position = geometry.attributes.position;
      const index = geometry.index;
      
      const bodyBbox = new THREE.Box3().setFromObject(skinnedMesh);
      const landmarks = computeLandmarks(contract, bodyBbox);
      const boneSegments = buildBoneSegments(contract);
      const vertexLabels = labelVerticesByNearestBone(geometry, boneSegments);

      const topPiece = costumePiecesData.pieces.find(p => p.id === 'top');
      if (!topPiece) throw new Error('Top piece not found');

      const boneSet = resolveBoneSet(topPiece);

      // Get triangle sets using PRODUCTION path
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

      console.log(`Crew triangles: ${crewTriangles.length}`);
      console.log(`Off-shoulder triangles: ${offShoulderTriangles.length}`);
      console.log(`Removed: ${crewTriangles.length - offShoulderTriangles.length}`);

      // Compute removed set (crew - off_shoulder)
      const offShoulderSet = new Set(offShoulderTriangles);
      const removedTriangles = crewTriangles.filter(tri => !offShoulderSet.has(tri));

      console.log(`\nRemoved triangle count: ${removedTriangles.length}`);

      // Analyze each removed triangle
      const removedDetails = [];
      let leftCount = 0;
      let rightCount = 0;
      let minY = Infinity;
      let maxY = -Infinity;

      for (const triIdx of removedTriangles) {
        const i0 = index.getX(triIdx * 3);
        const i1 = index.getX(triIdx * 3 + 1);
        const i2 = index.getX(triIdx * 3 + 2);

        const x0 = position.getX(i0);
        const y0 = position.getY(i0);
        const z0 = position.getZ(i0);
        const x1 = position.getX(i1);
        const y1 = position.getY(i1);
        const z1 = position.getZ(i1);
        const x2 = position.getX(i2);
        const y2 = position.getY(i2);
        const z2 = position.getZ(i2);

        const centroidX = (x0 + x1 + x2) / 3;
        const centroidY = (y0 + y1 + y2) / 3;
        const centroidZ = (z0 + z1 + z2) / 3;

        minY = Math.min(minY, centroidY);
        maxY = Math.max(maxY, centroidY);

        // Determine side based on centroid x (relative to body midline x=0)
        const side = centroidX > 0 ? 'LEFT' : (centroidX < 0 ? 'RIGHT' : 'CENTER');
        if (side === 'LEFT') leftCount++;
        else if (side === 'RIGHT') rightCount++;

        // Get dominant bone from vertex labels
        const bones = [
          vertexLabels.get(i0),
          vertexLabels.get(i1),
          vertexLabels.get(i2)
        ].filter(Boolean);

        const boneCounts = {};
        for (const bone of bones) {
          boneCounts[bone] = (boneCounts[bone] || 0) + 1;
        }

        let dominantBone = 'unknown';
        let maxCount = 0;
        for (const [bone, count] of Object.entries(boneCounts)) {
          if (count > maxCount) {
            maxCount = count;
            dominantBone = bone;
          }
        }

        removedDetails.push({
          triIdx,
          centroidX: centroidX.toFixed(4),
          centroidY: centroidY.toFixed(4),
          centroidZ: centroidZ.toFixed(4),
          side,
          dominantBone
        });
      }

      // Sort by y descending, then by x
      removedDetails.sort((a, b) => {
        const yDiff = parseFloat(b.centroidY) - parseFloat(a.centroidY);
        if (Math.abs(yDiff) > 0.001) return yDiff;
        return parseFloat(a.centroidX) - parseFloat(b.centroidX);
      });

      // Print removed triangle details
      console.log(`\nRemoved triangle details (sorted by Y desc, then X):`);
      console.log(`Tri#\tX\tY\tZ\tSide\tBone`);
      for (const detail of removedDetails) {
        console.log(`${detail.triIdx}\t${detail.centroidX}\t${detail.centroidY}\t${detail.centroidZ}\t${detail.side}\t${detail.dominantBone}`);
      }

      // Cutoff analysis
      const cutoffY = landmarks.neck_y - 0.05;
      console.log(`\n--- Side and Y-range Analysis ---`);
      console.log(`Removed LEFT (x > 0): ${leftCount}`);
      console.log(`Removed RIGHT (x < 0): ${rightCount}`);
      console.log(`Difference |L-R|: ${Math.abs(leftCount - rightCount)}`);
      console.log(`\nRemoved Y-range: ${minY.toFixed(4)} to ${maxY.toFixed(4)} m`);
      console.log(`Cutoff Y (neck_y - 0.05): ${cutoffY.toFixed(4)} m`);
      console.log(`neck_y: ${landmarks.neck_y.toFixed(4)} m`);

      // Count removed triangles by Y relative to cutoff
      let aboveCutoff = 0;
      let belowCutoff = 0;
      for (const detail of removedDetails) {
        const y = parseFloat(detail.centroidY);
        if (y > cutoffY) aboveCutoff++;
        else belowCutoff++;
      }
      console.log(`\nRemoved above cutoff: ${aboveCutoff}`);
      console.log(`Removed below cutoff: ${belowCutoff}`);

      // Verdict
      const diff = Math.abs(leftCount - rightCount);
      const symmetric = diff <= 1;
      console.log(`\n--- VERDICT ---`);
      console.log(`Symmetry: ${symmetric ? 'PASS' : 'FAIL'} (|L-R| = ${diff} ${symmetric ? '<=' : '>'} 1)`);

      resolve({
        gender,
        totalRemoved: removedTriangles.length,
        leftCount,
        rightCount,
        diff,
        symmetric,
        yMin: minY,
        yMax: maxY,
        cutoffY,
        neckY: landmarks.neck_y,
        aboveCutoff,
        belowCutoff,
        details: removedDetails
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
    console.log(`Male: ${maleResult.totalRemoved} removed, L=${maleResult.leftCount} R=${maleResult.rightCount} diff=${maleResult.diff} → ${maleResult.symmetric ? 'PASS' : 'FAIL'}`);
    console.log(`Female: ${femaleResult.totalRemoved} removed, L=${femaleResult.leftCount} R=${femaleResult.rightCount} diff=${femaleResult.diff} → ${femaleResult.symmetric ? 'PASS' : 'FAIL'}`);

    const overallPass = maleResult.symmetric && femaleResult.symmetric;
    console.log(`\nOverall symmetry: ${overallPass ? 'PASS' : 'FAIL'}`);

    process.exit(overallPass ? 0 : 1);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
})();
