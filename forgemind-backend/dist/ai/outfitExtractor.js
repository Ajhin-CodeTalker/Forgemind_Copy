"use strict";
/**
 * Deterministic outfit extraction from character photos.
 * Fixed pipeline, fixed constants, deterministic k-means in LAB space.
 * Same image bytes ALWAYS produce byte-identical ExtractedOutfit JSON.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractOutfit = extractOutfit;
const colorSpace_1 = require("../utils/colorSpace");
const imageProcessing_1 = require("../utils/imageProcessing");
const outfitPalette_json_1 = __importDefault(require("../data/outfitPalette.json"));
const palette = outfitPalette_json_1.default;
// Fixed configuration
const CONFIG = {
    /** Resize longest side to this value (preserves aspect ratio) */
    targetSize: 512,
    /** K-means clusters per region */
    kClusters: 3,
    /** K-means iterations (fixed, no convergence check) */
    kIterations: 10,
    /** Background mask: ignore pixels within this many pixels from edge */
    edgeMaskPixels: 10,
    /** Confidence thresholds (based on cluster dominance %) */
    confidenceHigh: 0.40, // >= 40% dominance
    confidenceMedium: 0.20, // >= 20% dominance
    /** Vertical region splits (normalized 0-1) for slot estimation */
    regions: {
        wig: { y0: 0.00, y1: 0.15 },
        top: { y0: 0.15, y1: 0.50 },
        bottom: { y0: 0.50, y1: 0.85 },
        shoes: { y0: 0.85, y1: 1.00 },
    },
};
/**
 * Estimate background color from image border pixels (deterministic).
 */
function estimateBackground(width, height, rgba) {
    const borderPixels = [];
    // Top and bottom edges
    for (let x = 0; x < width; x++) {
        const topOffset = x * 4;
        borderPixels.push([rgba[topOffset], rgba[topOffset + 1], rgba[topOffset + 2]]);
        const bottomOffset = ((height - 1) * width + x) * 4;
        borderPixels.push([rgba[bottomOffset], rgba[bottomOffset + 1], rgba[bottomOffset + 2]]);
    }
    // Left and right edges (excluding corners already counted)
    for (let y = 1; y < height - 1; y++) {
        const leftOffset = (y * width) * 4;
        borderPixels.push([rgba[leftOffset], rgba[leftOffset + 1], rgba[leftOffset + 2]]);
        const rightOffset = (y * width + (width - 1)) * 4;
        borderPixels.push([rgba[rightOffset], rgba[rightOffset + 1], rgba[rightOffset + 2]]);
    }
    // Average border pixels
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    for (const [r, g, b] of borderPixels) {
        sumR += r;
        sumG += g;
        sumB += b;
    }
    const count = borderPixels.length;
    return [
        Math.floor(sumR / count),
        Math.floor(sumG / count),
        Math.floor(sumB / count),
    ];
}
/**
 * Mask background pixels (set alpha to 0 for pixels close to background color).
 */
function maskBackground(width, height, rgba, bgColor, edgeMask) {
    const [bgR, bgG, bgB] = bgColor;
    const threshold = 30; // RGB distance threshold for background
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const offset = (y * width + x) * 4;
            const r = rgba[offset];
            const g = rgba[offset + 1];
            const b = rgba[offset + 2];
            // Edge mask: ignore border pixels
            if (x < edgeMask || x >= width - edgeMask || y < edgeMask || y >= height - edgeMask) {
                rgba[offset + 3] = 0;
                continue;
            }
            // Background color similarity
            const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
            if (dist < threshold) {
                rgba[offset + 3] = 0;
            }
        }
    }
}
/**
 * Deterministic k-means in LAB space (farthest-point initialization, fixed iterations).
 */
function kMeansLab(pixels, k, iterations) {
    if (pixels.length === 0)
        return [];
    if (pixels.length <= k)
        return pixels.slice(0, k);
    // Convert all pixels to LAB
    const labs = pixels.map(([r, g, b]) => (0, colorSpace_1.hexToLab)(`#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`));
    // Farthest-point initialization (deterministic)
    const centroids = [];
    centroids.push(labs[0]); // Start with first pixel
    for (let i = 1; i < k; i++) {
        let maxDist = -1;
        let farthest = labs[0];
        for (const lab of labs) {
            let minDistToCentroid = Infinity;
            for (const centroid of centroids) {
                const dist = (0, colorSpace_1.deltaE)(lab, centroid);
                if (dist < minDistToCentroid) {
                    minDistToCentroid = dist;
                }
            }
            if (minDistToCentroid > maxDist) {
                maxDist = minDistToCentroid;
                farthest = lab;
            }
        }
        centroids.push(farthest);
    }
    // Fixed iterations (no convergence check for determinism)
    for (let iter = 0; iter < iterations; iter++) {
        // Assign each pixel to nearest centroid
        const clusters = Array.from({ length: k }, () => []);
        for (const lab of labs) {
            let minDist = Infinity;
            let bestCluster = 0;
            for (let c = 0; c < k; c++) {
                const dist = (0, colorSpace_1.deltaE)(lab, centroids[c]);
                if (dist < minDist) {
                    minDist = dist;
                    bestCluster = c;
                }
            }
            clusters[bestCluster].push(lab);
        }
        // Update centroids (mean of each cluster)
        for (let c = 0; c < k; c++) {
            if (clusters[c].length === 0)
                continue;
            let sumL = 0;
            let sumA = 0;
            let sumB = 0;
            for (const [L, a, b] of clusters[c]) {
                sumL += L;
                sumA += a;
                sumB += b;
            }
            const count = clusters[c].length;
            centroids[c] = [sumL / count, sumA / count, sumB / count];
        }
    }
    // Convert centroids back to RGB
    return centroids.map((lab) => {
        const hex = (0, colorSpace_1.labToHex)(lab[0], lab[1], lab[2]);
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return [r, g, b];
    });
}
/**
 * Extract dominant colors from a vertical region.
 */
function extractRegionColors(width, height, rgba, y0Norm, y1Norm) {
    const y0 = Math.floor(y0Norm * height);
    const y1 = Math.ceil(y1Norm * height);
    const pixels = [];
    for (let y = y0; y < y1 && y < height; y++) {
        for (let x = 0; x < width; x++) {
            const offset = (y * width + x) * 4;
            const alpha = rgba[offset + 3];
            // Skip masked (background) pixels
            if (alpha === 0)
                continue;
            const r = rgba[offset];
            const g = rgba[offset + 1];
            const b = rgba[offset + 2];
            pixels.push([r, g, b]);
        }
    }
    if (pixels.length === 0)
        return [];
    return kMeansLab(pixels, CONFIG.kClusters, CONFIG.kIterations);
}
/**
 * Determine confidence based on dominant color percentage.
 */
function determineConfidence(dominancePercent) {
    if (dominancePercent >= CONFIG.confidenceHigh)
        return 'high';
    if (dominancePercent >= CONFIG.confidenceMedium)
        return 'medium';
    return 'low';
}
/**
 * Extract outfit from RGBA buffer (deterministic).
 */
function extractOutfit(width, height, rgba) {
    // Resize to fixed size
    const { width: w, height: h, rgba: resized } = (0, imageProcessing_1.resizeRgba)(width, height, rgba, CONFIG.targetSize);
    // Estimate and mask background
    const bgColor = estimateBackground(w, h, resized);
    maskBackground(w, h, resized, bgColor, CONFIG.edgeMaskPixels);
    // Extract colors from each region
    const wigColors = extractRegionColors(w, h, resized, CONFIG.regions.wig.y0, CONFIG.regions.wig.y1);
    const topColors = extractRegionColors(w, h, resized, CONFIG.regions.top.y0, CONFIG.regions.top.y1);
    const bottomColors = extractRegionColors(w, h, resized, CONFIG.regions.bottom.y0, CONFIG.regions.bottom.y1);
    const shoesColors = extractRegionColors(w, h, resized, CONFIG.regions.shoes.y0, CONFIG.regions.shoes.y1);
    // Gloves: low confidence heuristic (hands are hard to detect)
    const gloves = {
        present: false,
        color: null,
        keywords: [],
        confidence: 'low',
    };
    // Build palette for snapping
    const paletteColors = palette.colors.map((c) => ({
        id: c.id,
        name: c.name,
        hex: c.hex,
    }));
    // Convert to palette colors
    const wig = {
        present: wigColors.length > 0,
        color: wigColors.length > 0 ? (0, colorSpace_1.snapToPalette)(`#${wigColors[0][0].toString(16).padStart(2, '0')}${wigColors[0][1].toString(16).padStart(2, '0')}${wigColors[0][2].toString(16).padStart(2, '0')}`, paletteColors).id : null,
        keywords: [],
        confidence: determineConfidence(wigColors.length > 0 ? 0.5 : 0),
    };
    const top = {
        present: topColors.length > 0,
        color: topColors.length > 0 ? (0, colorSpace_1.snapToPalette)(`#${topColors[0][0].toString(16).padStart(2, '0')}${topColors[0][1].toString(16).padStart(2, '0')}${topColors[0][2].toString(16).padStart(2, '0')}`, paletteColors).id : null,
        keywords: [],
        confidence: determineConfidence(topColors.length > 0 ? 0.6 : 0),
    };
    const bottom = {
        present: bottomColors.length > 0,
        color: bottomColors.length > 0 ? (0, colorSpace_1.snapToPalette)(`#${bottomColors[0][0].toString(16).padStart(2, '0')}${bottomColors[0][1].toString(16).padStart(2, '0')}${bottomColors[0][2].toString(16).padStart(2, '0')}`, paletteColors).id : null,
        keywords: [],
        confidence: determineConfidence(bottomColors.length > 0 ? 0.6 : 0),
    };
    const shoes = {
        present: shoesColors.length > 0,
        color: shoesColors.length > 0 ? (0, colorSpace_1.snapToPalette)(`#${shoesColors[0][0].toString(16).padStart(2, '0')}${shoesColors[0][1].toString(16).padStart(2, '0')}${shoesColors[0][2].toString(16).padStart(2, '0')}`, paletteColors).id : null,
        keywords: [],
        confidence: determineConfidence(shoesColors.length > 0 ? 0.5 : 0),
    };
    return {
        version: '1.0.0',
        slots: { top, bottom, shoes, gloves, wig },
        unmapped: [],
    };
}
//# sourceMappingURL=outfitExtractor.js.map