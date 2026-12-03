#!/usr/bin/env node
/**
 * DIAG-1 STEP 2: Headless geometry probe
 * 
 * Tests BOTH male and female V2 bodies, for default style AND off_shoulder neckline,
 * building every piece and checking for NaN/Infinity in geometry.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

// Import from the real builder
import {
  sanitizeBoneName,
  findBodyMesh,
  computeLandmarks,
  resolveBoneSet,
  distanceToSegment,
  buildBoneSegments,
  labelVerticesByNearestBone,
  selectPieceTriangles,
  buildOffsetGeometry,
} from '../../src/utils/costumeBuilder.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

const costumePiecesData = JSON.parse(
  await fs.readFile(path.join(ROOT, 'src/data/costumePieces.json'), 'utf8')
);

const maleContract = JSON.parse(
  await fs.readFile(path.join(ROOT, 'assets/models/3D_Model_Male_V2_contract.json'), 'utf8')
);

const femaleContract = JSON.parse(
  await fs.readFile(path.join(ROOT, 'assets/models/3D_Model_Female_V2_contract.json'), 'utf8')
);

async function loadGLB(filepath) {
  const data = await fs.readFile(filepath);
  const loader = new GLTFLoader();
  return new Promise((resolve, reject) => {
    loader.parse(data.buffer, '', (gltf) => resolve(gltf), (err) => reject(err));
  });
}

function checkGeometry(geometry, pieceName) {
  const position = geometry.attributes.position;
  const index = geometry.index;
  
  if (!position) {
    return {
      piece: pieceName,
      triangleCount: 0,
      vertexCount: 0,
      hasNaN: 'NO_POSITION',
      boundingBox: 'N/A',
      boundingSphereRadius: 'N/A',
    };
  }
  
  const triangleCount = index ? index.count / 3 : position.count / 3;
  const vertexCount = position.count;
  
  // Check for NaN/Infinity in positions
  let hasNaN = false;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    if (!isFinite(x) || !isFinite(y) || !isFinite(z)) {
      hasNaN = true;
      break;
    }
  }
  
  // Compute bounding box
  geometry.computeBoundingBox();
  const bbox = geometry.boundingBox;
  const bboxStr = bbox 
    ? `(${bbox.min.x.toFixed(3)}, ${bbox.min.y.toFixed(3)}, ${bbox.min.z.toFixed(3)}) to (${bbox.max.x.toFixed(3)}, ${bbox.max.y.toFixed(3)}, ${bbox.max.z.toFixed(3)})`
    : 'NULL';
  
  // Compute bounding sphere
  geometry.computeBoundingSphere();
  const sphere = geometry.boundingSphere;
  const radiusStr = sphere && isFinite(sphere.radius) && sphere.radius > 0
    ? sphere.radius.toFixed(4)
    : `INVALID(${sphere?.radius})`;
  
  return {
    piece: pieceName,
    triangleCount: Math.floor(triangleCount),
    vertexCount,
    hasNaN: hasNaN ? 'YES' : 'NO',
    boundingBox: bboxStr,
    boundingSphereRadius: radiusStr,
  };
}

async function testBodyGender(bodyGltfPath, contract, gender) {
  console.log(`\n=== Testing ${gender} body ===`);
  
  const gltf = await loadGLB(bodyGltfPath);
  const skinnedMesh = findBodyMesh(gltf.scene);
  
  if (!skinnedMesh) {
    console.error(`ERROR: No body mesh found in ${bodyGltfPath}`);
    return { threwError: true, errorMessage: 'No body mesh' };
  }
  
  const bodyGeometry = skinnedMesh.geometry;
  const bodyBbox = new THREE.Box3().setFromObject(skinnedMesh);
  const landmarks = computeLandmarks(contract, bodyBbox);
  const boneSegments = buildBoneSegments(contract);
  
  const results = [];
  let threwError = false;
  let errorStack = null;
  
  // Test default style and off_shoulder style
  const styles = [
    { name: 'default', config: {} },
    { name: 'off_shoulder', config: { neckline: 'off_shoulder' } },
  ];
  
  for (const style of styles) {
    console.log(`\n  Style: ${style.name}`);
    
    // Iterate through all pieces in the json structure
    for (const pieceData of costumePiecesData.pieces) {
      const pieceName = pieceData.id;
      if (!pieceData) {
        console.log(`    ${pieceName}: NO_DATA`);
        continue;
      }
      
      try {
        // Handle belt separately (torus piece)
        if (pieceData.type === 'torus') {
          results.push({
            piece: `${gender}/${pieceName}/${style.name}`,
            triangleCount: 'N/A(torus)',
            vertexCount: 'N/A(torus)',
            hasNaN: 'N/A',
            boundingBox: 'N/A',
            boundingSphereRadius: 'N/A',
          });
          console.log(`    ${pieceName}: N/A (torus)`);
          continue;
        }
        
        const boneSet = resolveBoneSet(pieceData);
        const selectedTriangles = selectPieceTriangles(
          bodyGeometry,
          pieceData,
          boneSet,
          boneSegments,
          landmarks,
          style.config
        );
        
        const offsetGeometry = buildOffsetGeometry(
          bodyGeometry,
          selectedTriangles,
          pieceData.offset_m
        );
        
        const result = checkGeometry(offsetGeometry, `${gender}/${pieceName}/${style.name}`);
        results.push(result);
        
        const nanFlag = result.hasNaN === 'YES' ? ' ⚠️ NaN/Infinity' : '';
        const radiusFlag = result.boundingSphereRadius.includes('INVALID') ? ' ⚠️ Invalid radius' : '';
        console.log(`    ${pieceName}: ${result.triangleCount} tris, ${result.vertexCount} verts${nanFlag}${radiusFlag}`);
        
      } catch (err) {
        threwError = true;
        errorStack = err.stack;
        console.log(`    ${pieceName}: THREW ${err.message}`);
        results.push({
          piece: `${gender}/${pieceName}/${style.name}`,
          triangleCount: 'THREW',
          vertexCount: 'THREW',
          hasNaN: 'THREW',
          boundingBox: 'THREW',
          boundingSphereRadius: 'THREW',
          error: err.message,
        });
      }
    }
  }
  
  return { results, threwError, errorStack };
}

async function main() {
  console.log('DIAG-1 STEP 2: Headless Geometry Probe\n');
  
  const malePath = path.join(ROOT, 'assets/models/3D_Model_Male_V2_rigged.glb');
  const femalePath = path.join(ROOT, 'assets/models/3D_Model_Female_V2_rigged.glb');
  
  const maleResults = await testBodyGender(malePath, maleContract, 'male');
  const femaleResults = await testBodyGender(femalePath, femaleContract, 'female');
  
  console.log('\n=== SUMMARY TABLE ===\n');
  console.log('Piece                              | Triangles | Vertices | NaN/Inf | BoundingSphere.radius | BBox Min/Max');
  console.log('-----------------------------------|-----------|----------|---------|----------------------|-------------');
  
  const allResults = [...maleResults.results, ...femaleResults.results];
  for (const r of allResults) {
    const piece = r.piece.padEnd(34);
    const tris = String(r.triangleCount).padStart(9);
    const verts = String(r.vertexCount).padStart(8);
    const nan = r.hasNaN.padEnd(7);
    const radius = String(r.boundingSphereRadius).padStart(20);
    console.log(`${piece} | ${tris} | ${verts} | ${nan} | ${radius} | ${r.boundingBox}`);
  }
  
  console.log('\n=== ERROR CHECK ===');
  if (maleResults.threwError) {
    console.log('MALE BUILD THREW:');
    console.log(maleResults.errorStack);
  }
  if (femaleResults.threwError) {
    console.log('FEMALE BUILD THREW:');
    console.log(femaleResults.errorStack);
  }
  if (!maleResults.threwError && !femaleResults.threwError) {
    console.log('No build calls threw.');
  }
  
  console.log('\n=== END PROBE ===');
}

main().catch(err => {
  console.error('FATAL:', err);
  process.exit(1);
});
