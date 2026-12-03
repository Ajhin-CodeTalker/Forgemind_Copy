"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBodyCoverage = validateBodyCoverage;
exports.formatBodyParts = formatBodyParts;
exports.getPhotoTips = getPhotoTips;
/**
 * Validates body coverage from costume analysis result.
 * Used to determine if user should be warned/blocked from uploading partial photos.
 */
function validateBodyCoverage(analysis) {
    const coverage = analysis.body_coverage;
    const notes = analysis.body_coverage_notes;
    const visibleParts = analysis.visible_body_parts || [];
    // Normalize visible parts to lowercase for easier matching
    const visibleLower = visibleParts.map(p => p.toLowerCase());
    // Define required body regions for full-body costume photos
    const requiredRegions = ['head', 'torso', 'legs'];
    const highlyDesiredRegions = ['feet', 'arms'];
    const allRegions = [...requiredRegions, ...highlyDesiredRegions];
    // Check which regions are present
    const hasRegion = (region) => visibleLower.some(part => part.includes(region) ||
        (region === 'legs' && (part.includes('leg') || part.includes('lower_body'))) ||
        (region === 'arms' && (part.includes('arm') || part.includes('hand'))) ||
        (region === 'feet' && (part.includes('foot') || part.includes('shoe') || part.includes('boot'))));
    const presentRegions = allRegions.filter(hasRegion);
    const missingRequired = requiredRegions.filter(r => !hasRegion(r));
    const missingDesired = highlyDesiredRegions.filter(r => !hasRegion(r));
    // Determine result based on coverage assessment and visible regions
    if (coverage === 'full' && missingRequired.length === 0) {
        return {
            isFullBody: true,
            coverage: 'full',
            missingParts: [],
            severity: 'none',
        };
    }
    if (coverage === 'insufficient' || missingRequired.length >= 2) {
        const allMissing = extractMissingParts(notes, visibleParts, allRegions);
        return {
            isFullBody: false,
            coverage: 'insufficient',
            missingParts: allMissing,
            userMessage: 'This image does not show the full costume. Please upload a photo showing the complete outfit from head to feet for accurate analysis.',
            severity: 'error',
        };
    }
    if (coverage === 'partial' || missingRequired.length === 1 || missingDesired.length > 0) {
        const allMissing = extractMissingParts(notes, visibleParts, allRegions);
        return {
            isFullBody: false,
            coverage: 'partial',
            missingParts: allMissing,
            userMessage: 'This image appears to be partially cropped. A full-body photo will provide more accurate costume analysis and better results.',
            severity: 'warning',
        };
    }
    // Uncertain case
    return {
        isFullBody: false,
        coverage: 'uncertain',
        missingParts: [],
        userMessage: 'Could not determine body coverage. Please ensure the image clearly shows the complete costume from head to feet.',
        severity: 'warning',
    };
}
/**
 * Extracts missing body parts from coverage notes and visible parts list.
 */
function extractMissingParts(notes, visible, allParts) {
    const visibleLower = visible.map(p => p.toLowerCase()).join(' ');
    const notesLower = notes.toLowerCase();
    return allParts.filter(part => {
        // Check if part is mentioned as missing/cropped in notes
        const missingInNotes = notesLower.includes(`missing ${part}`) ||
            notesLower.includes(`no ${part}`) ||
            notesLower.includes(`cropped ${part}`) ||
            notesLower.includes(`${part} not visible`) ||
            notesLower.includes(`${part} cropped`) ||
            notesLower.includes(`without ${part}`);
        // Check if part is not in visible list
        const notInVisible = !visibleLower.includes(part) &&
            !(part === 'legs' && (visibleLower.includes('leg') || visibleLower.includes('lower'))) &&
            !(part === 'arms' && (visibleLower.includes('arm') || visibleLower.includes('hand'))) &&
            !(part === 'feet' && (visibleLower.includes('foot') || visibleLower.includes('shoe') || visibleLower.includes('boot')));
        return missingInNotes || notInVisible;
    });
}
/**
 * Formats body parts list for user display.
 */
function formatBodyParts(parts) {
    const formatted = parts.map(part => {
        switch (part.toLowerCase()) {
            case 'head': return 'Head/Face';
            case 'torso': return 'Upper Body';
            case 'arms': return 'Arms';
            case 'legs': return 'Legs';
            case 'feet': return 'Feet/Footwear';
            default: return part.charAt(0).toUpperCase() + part.slice(1);
        }
    });
    // Remove duplicates and sort
    return Array.from(new Set(formatted)).sort();
}
/**
 * Generates helpful tips based on missing body parts.
 */
function getPhotoTips(missingParts) {
    const tips = [
        'Stand 6-8 feet away from the camera',
        'Ensure the entire outfit is in frame',
        'Use good lighting from the front',
        'Face the camera directly or at a slight angle',
    ];
    if (missingParts.includes('feet')) {
        tips.push('Make sure your feet and shoes are visible');
    }
    if (missingParts.includes('head')) {
        tips.push('Include your full head and wig/hair in the shot');
    }
    if (missingParts.includes('arms')) {
        tips.push('Keep your arms in the frame');
    }
    return tips;
}
//# sourceMappingURL=bodyValidation.js.map