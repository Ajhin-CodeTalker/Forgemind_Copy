#!/usr/bin/env node
/**
 * Generate Procedural Garment GLB Files
 * 
 * Creates simple 3D garment meshes programmatically for Phase 1 catalog.
 * These are basic shapes (cylinders, boxes, spheres) that can be tinted to any color.
 * 
 * Usage: node generate_procedural_garments.mjs
 * 
 * Generates:
 * - 5 wig styles (short, medium, long, spiky, ponytail)
 * - 5 tops (t-shirt, jacket, hoodie, tank, crop)
 * - 3 bottoms (pants, shorts, skirt)
 * - 2 footwear (boots, sneakers)
 * - 5 accessories (headband, gloves, belt, backpack, weapon-stick)
 * 
 * Total: 20 garments across all slots
 */

import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const OUTPUT_DIR = join(__dirname, '../../assets/models/garments/procedural');

// Ensure output directory exists
mkdirSync(OUTPUT_DIR, { recursive: true });

/**
 * Calculate the min/max bounds for vertices
 */
function calculateMin(vertices) {
  const min = [Infinity, Infinity, Infinity];
  for (let i = 0; i < vertices.length; i += 3) {
    min[0] = Math.min(min[0], vertices[i]);
    min[1] = Math.min(min[1], vertices[i + 1]);
    min[2] = Math.min(min[2], vertices[i + 2]);
  }
  return min;
}

function calculateMax(vertices) {
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < vertices.length; i += 3) {
    max[0] = Math.max(max[0], vertices[i]);
    max[1] = Math.max(max[1], vertices[i + 1]);
    max[2] = Math.max(max[2], vertices[i + 2]);
  }
  return max;
}

/**
 * Create a basic GLB file structure
 * This is a minimal binary glTF file with one mesh
 */
function createGLB(name, vertices, indices, color = [0.8, 0.8, 0.8]) {
  // Convert vertices array to Float32Array buffer
  const vertexBuffer = new Float32Array(vertices);
  const indexBuffer = new Uint16Array(indices);
  
  // glTF JSON structure
  const gltf = {
    asset: { version: '2.0', generator: 'CosForge Procedural Generator' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{
      primitives: [{
        attributes: { POSITION: 0 },
        indices: 1,
        material: 0
      }]
    }],
    materials: [{
      name: 'GarmentMaterial',
      pbrMetallicRoughness: {
        baseColorFactor: [...color, 1.0],
        metallicFactor: 0.0,
        roughnessFactor: 0.8
      }
    }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126, // FLOAT
        count: vertices.length / 3,
        type: 'VEC3',
        max: calculateMax(vertices),
        min: calculateMin(vertices)
      },
      {
        bufferView: 1,
        componentType: 5123, // UNSIGNED_SHORT
        count: indices.length,
        type: 'SCALAR'
      }
    ],
    bufferViews: [
      {
        buffer: 0,
        byteOffset: 0,
        byteLength: vertexBuffer.byteLength,
        target: 34962 // ARRAY_BUFFER
      },
      {
        buffer: 0,
        byteOffset: vertexBuffer.byteLength,
        byteLength: indexBuffer.byteLength,
        target: 34963 // ELEMENT_ARRAY_BUFFER
      }
    ],
    buffers: [{
      byteLength: vertexBuffer.byteLength + indexBuffer.byteLength
    }]
  };
  
  // Convert JSON to string and pad to multiple of 4
  const jsonString = JSON.stringify(gltf);
  const jsonPadding = (4 - (jsonString.length % 4)) % 4;
  const jsonBuffer = Buffer.from(jsonString + ' '.repeat(jsonPadding), 'utf-8');
  
  // Combine binary data
  const binaryData = Buffer.concat([
    Buffer.from(vertexBuffer.buffer),
    Buffer.from(indexBuffer.buffer)
  ]);
  
  // GLB header
  const magic = 0x46546C67; // 'glTF' in ASCII
  const version = 2;
  const length = 12 + 8 + jsonBuffer.length + 8 + binaryData.length;
  
  const header = Buffer.alloc(12);
  header.writeUInt32LE(magic, 0);
  header.writeUInt32LE(version, 4);
  header.writeUInt32LE(length, 8);
  
  // JSON chunk header
  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(jsonBuffer.length, 0);
  jsonChunkHeader.writeUInt32LE(0x4E4F534A, 4); // 'JSON' in ASCII
  
  // Binary chunk header
  const binaryChunkHeader = Buffer.alloc(8);
  binaryChunkHeader.writeUInt32LE(binaryData.length, 0);
  binaryChunkHeader.writeUInt32LE(0x004E4942, 4); // 'BIN\0' in ASCII
  
  return Buffer.concat([
    header,
    jsonChunkHeader,
    jsonBuffer,
    binaryChunkHeader,
    binaryData
  ]);
}

/**
 * Generate a cylinder mesh (for wigs, tops, bottoms)
 */
function createCylinder(radius, height, segments = 16) {
  const vertices = [];
  const indices = [];
  
  // Top and bottom circles
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    
    // Top vertex
    vertices.push(x, height / 2, z);
    // Bottom vertex
    vertices.push(x, -height / 2, z);
  }
  
  // Side faces
  for (let i = 0; i < segments; i++) {
    const topA = i * 2;
    const bottomA = i * 2 + 1;
    const topB = (i + 1) * 2;
    const bottomB = (i + 1) * 2 + 1;
    
    // Two triangles per face
    indices.push(topA, bottomA, topB);
    indices.push(topB, bottomA, bottomB);
  }
  
  return { vertices, indices };
}

/**
 * Generate a box mesh (for footwear, accessories)
 */
function createBox(width, height, depth) {
  const w = width / 2;
  const h = height / 2;
  const d = depth / 2;
  
  const vertices = [
    // Front face
    -w, -h, d,  w, -h, d,  w, h, d,  -w, h, d,
    // Back face
    -w, -h, -d,  -w, h, -d,  w, h, -d,  w, -h, -d,
    // Top face
    -w, h, -d,  -w, h, d,  w, h, d,  w, h, -d,
    // Bottom face
    -w, -h, -d,  w, -h, -d,  w, -h, d,  -w, -h, d,
    // Right face
    w, -h, -d,  w, h, -d,  w, h, d,  w, -h, d,
    // Left face
    -w, -h, -d,  -w, -h, d,  -w, h, d,  -w, h, -d
  ];
  
  const indices = [
    0, 1, 2,  0, 2, 3,    // front
    4, 5, 6,  4, 6, 7,    // back
    8, 9, 10,  8, 10, 11, // top
    12, 13, 14,  12, 14, 15, // bottom
    16, 17, 18,  16, 18, 19, // right
    20, 21, 22,  20, 22, 23  // left
  ];
  
  return { vertices, indices };
}

/**
 * Generate a sphere mesh (for round accessories)
 */
function createSphere(radius, segments = 16) {
  const vertices = [];
  const indices = [];
  
  for (let lat = 0; lat <= segments; lat++) {
    const theta = (lat * Math.PI) / segments;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);
    
    for (let lon = 0; lon <= segments; lon++) {
      const phi = (lon * 2 * Math.PI) / segments;
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      
      const x = cosPhi * sinTheta * radius;
      const y = cosTheta * radius;
      const z = sinPhi * sinTheta * radius;
      
      vertices.push(x, y, z);
    }
  }
  
  for (let lat = 0; lat < segments; lat++) {
    for (let lon = 0; lon < segments; lon++) {
      const first = lat * (segments + 1) + lon;
      const second = first + segments + 1;
      
      indices.push(first, second, first + 1);
      indices.push(second, second + 1, first + 1);
    }
  }
  
  return { vertices, indices };
}

// === GARMENT DEFINITIONS ===

const garments = [
  // WIGS (5 styles)
  { name: 'Wig_Short_Cap', type: 'cylinder', params: [0.12, 0.15], color: [0.2, 0.2, 0.2] },
  { name: 'Wig_Medium_Bob', type: 'cylinder', params: [0.13, 0.25], color: [0.4, 0.25, 0.15] },
  { name: 'Wig_Long_Straight', type: 'cylinder', params: [0.12, 0.45], color: [0.1, 0.1, 0.1] },
  { name: 'Wig_Spiky_Short', type: 'sphere', params: [0.14], color: [0.9, 0.8, 0.2] },
  { name: 'Wig_Ponytail', type: 'cylinder', params: [0.10, 0.35], color: [0.6, 0.3, 0.1] },
  
  // TOPS (5 styles)
  { name: 'Top_TShirt', type: 'cylinder', params: [0.20, 0.35], color: [0.3, 0.3, 0.8] },
  { name: 'Top_Jacket', type: 'cylinder', params: [0.22, 0.40], color: [0.2, 0.2, 0.2] },
  { name: 'Top_Hoodie', type: 'cylinder', params: [0.23, 0.45], color: [0.5, 0.5, 0.5] },
  { name: 'Top_Tank', type: 'cylinder', params: [0.18, 0.30], color: [0.9, 0.9, 0.9] },
  { name: 'Top_Crop', type: 'cylinder', params: [0.19, 0.20], color: [0.8, 0.2, 0.3] },
  
  // BOTTOMS (3 styles)
  { name: 'Bottom_Pants', type: 'cylinder', params: [0.15, 0.60], color: [0.2, 0.2, 0.4] },
  { name: 'Bottom_Shorts', type: 'cylinder', params: [0.16, 0.25], color: [0.4, 0.3, 0.2] },
  { name: 'Bottom_Skirt', type: 'cylinder', params: [0.18, 0.30], color: [0.6, 0.1, 0.2] },
  
  // FOOTWEAR (2 styles)
  { name: 'Footwear_Boots', type: 'box', params: [0.12, 0.25, 0.18], color: [0.1, 0.1, 0.1] },
  { name: 'Footwear_Sneakers', type: 'box', params: [0.13, 0.12, 0.20], color: [0.9, 0.9, 0.9] },
  
  // ACCESSORIES (5 styles)
  { name: 'Accessory_Headband', type: 'cylinder', params: [0.13, 0.05], color: [0.8, 0.1, 0.1] },
  { name: 'Accessory_Gloves', type: 'box', params: [0.08, 0.15, 0.05], color: [0.3, 0.3, 0.3] },
  { name: 'Accessory_Belt', type: 'cylinder', params: [0.19, 0.05], color: [0.4, 0.25, 0.1] },
  { name: 'Accessory_Backpack', type: 'box', params: [0.20, 0.25, 0.12], color: [0.2, 0.4, 0.2] },
  { name: 'Accessory_Weapon', type: 'box', params: [0.05, 0.60, 0.05], color: [0.5, 0.5, 0.5] }
];

// === GENERATION ===

console.log('🎨 Generating procedural garment models...\n');

let successCount = 0;

for (const garment of garments) {
  try {
    let mesh;
    
    switch (garment.type) {
      case 'cylinder':
        mesh = createCylinder(...garment.params);
        break;
      case 'box':
        mesh = createBox(...garment.params);
        break;
      case 'sphere':
        mesh = createSphere(...garment.params);
        break;
      default:
        throw new Error(`Unknown type: ${garment.type}`);
    }
    
    const glb = createGLB(garment.name, mesh.vertices, mesh.indices, garment.color);
    const outputPath = join(OUTPUT_DIR, `${garment.name}.glb`);
    
    writeFileSync(outputPath, glb);
    console.log(`✅ ${garment.name}.glb`);
    successCount++;
  } catch (error) {
    console.error(`❌ Failed to generate ${garment.name}:`, error.message);
  }
}

console.log(`\n🎉 Generated ${successCount}/${garments.length} garment models`);
console.log(`📁 Output directory: ${OUTPUT_DIR}`);
console.log('\n💡 Next step: Update garmentCatalog.ts to import these models');
