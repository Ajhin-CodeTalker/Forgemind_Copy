#!/usr/bin/env node
/**
 * GLB reader - reads basic GLB structure without external dependencies
 * Outputs JSON with materials, triangle count, vertex colors, skins, transforms
 */

import fs from 'fs';
import path from 'path';

function readGLB(filePath) {
  const buffer = fs.readFileSync(filePath);
  
  // Read 12-byte header
  const magic = buffer.readUInt32LE(0);
  const version = buffer.readUInt32LE(4);
  const length = buffer.readUInt32LE(8);
  
  if (magic !== 0x46546C67) {
    throw new Error('Not a GLB file (bad magic)');
  }
  
  // Read first chunk (JSON)
  const chunkLength = buffer.readUInt32LE(12);
  const chunkType = buffer.readUInt32LE(16);
  
  if (chunkType !== 0x4E4F534A) {
    throw new Error('First chunk is not JSON');
  }
  
  const jsonBytes = buffer.slice(20, 20 + chunkLength);
  const gltf = JSON.parse(jsonBytes.toString('utf-8'));
  
  return { filePath, gltf, fileSize: buffer.length };
}

function analyzeGLTF(data) {
  const { filePath, gltf, fileSize } = data;
  const result = {
    path: filePath,
    size: fileSize,
    triangles: 0,
    materials: [],
    hasVertexColors: false,
    hasSkin: gltf.skins && gltf.skins.length > 0,
    hasNonIdentityTransform: false
  };
  
  // Count triangles from accessors
  if (gltf.meshes) {
    for (const mesh of gltf.meshes) {
      for (const primitive of mesh.primitives) {
        const indexAccessor = primitive.indices !== undefined ? gltf.accessors[primitive.indices] : null;
        const positionAccessor = gltf.accessors[primitive.attributes.POSITION];
        
        if (indexAccessor) {
          result.triangles += indexAccessor.count / 3;
        } else if (positionAccessor) {
          result.triangles += positionAccessor.count / 3;
        }
        
        // Check for vertex colors
        if (primitive.attributes.COLOR_0 !== undefined) {
          result.hasVertexColors = true;
        }
      }
    }
  }
  
  // Analyze materials
  if (gltf.materials) {
    for (const mat of gltf.materials) {
      const materialInfo = {
        name: mat.name || 'unnamed',
        baseColorFactor: mat.pbrMetallicRoughness?.baseColorFactor || [1, 1, 1, 1],
        hasBaseColorTexture: !!mat.pbrMetallicRoughness?.baseColorTexture
      };
      result.materials.push(materialInfo);
    }
  }
  
  // Check for non-identity transforms
  if (gltf.nodes) {
    for (const node of gltf.nodes) {
      if (node.translation || node.rotation || node.scale) {
        const t = node.translation || [0, 0, 0];
        const r = node.rotation || [0, 0, 0, 1];
        const s = node.scale || [1, 1, 1];
        
        const isIdentity = 
          t[0] === 0 && t[1] === 0 && t[2] === 0 &&
          r[0] === 0 && r[1] === 0 && r[2] === 0 && r[3] === 1 &&
          s[0] === 1 && s[1] === 1 && s[2] === 1;
        
        if (!isIdentity) {
          result.hasNonIdentityTransform = true;
          break;
        }
      }
    }
  }
  
  return result;
}

// Main
if (process.argv.length < 3) {
  console.error('Usage: node _audit_glb_reader.mjs <path-to-glb>');
  process.exit(1);
}

const glbPath = process.argv[2];
try {
  const data = readGLB(glbPath);
  const analysis = analyzeGLTF(data);
  console.log(JSON.stringify(analysis, null, 2));
} catch (err) {
  console.error('Error:', err.message);
  process.exit(1);
}
