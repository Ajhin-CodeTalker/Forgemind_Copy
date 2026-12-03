"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockBuildAnswer = exports.mockAttireAnswer = exports.mockCharacterAnswer = exports.mockBudgetAnswer = void 0;
exports.getBudgetAnswer = getBudgetAnswer;
exports.getCharacterAnswer = getCharacterAnswer;
exports.getAttireAnswer = getAttireAnswer;
exports.getBuildAnswer = getBuildAnswer;
exports.cacheMockAnswer = cacheMockAnswer;
exports.getCachedMockAnswer = getCachedMockAnswer;
const answerCache_1 = require("./answerCache");
// Mock answers for development/testing without network calls
exports.mockBudgetAnswer = {
    status: 'available',
    core: 'budget',
    provider: 'gemini',
    model: 'gemini-1.5-flash',
    attempts: 1,
    elapsedMs: 1200,
    totalTokens: 150,
    estimatedCost: 0.01,
    costStatus: 'free',
    data: {
        totalEstimate: 150,
        breakdown: [
            { item: 'fabric', cost: 50, purpose: 'main garment' },
            { item: 'thread', cost: 5, purpose: 'sewing' },
            { item: 'lining', cost: 20, purpose: 'interior finish' }
        ],
        currency: 'USD',
        confidence: 'high'
    }
};
exports.mockCharacterAnswer = {
    status: 'available',
    core: 'character',
    provider: 'groq',
    model: 'qwen/qwen3.8-27b',
    attempts: 1,
    elapsedMs: 950,
    totalTokens: 85,
    estimatedCost: null,
    costStatus: 'free',
    data: {
        name: 'Test Character',
        archetype: 'hero',
        traits: [
            { name: 'brave', description: 'faces danger without fear', strength: 'high' },
            { name: 'resourceful', description: 'finds quick solutions', strength: 'medium' }
        ],
        motivations: ['protect friends', 'complete quest'],
        relationships: ['loyal companion', 'wise mentor']
    }
};
exports.mockAttireAnswer = {
    status: 'available',
    core: 'attire',
    provider: 'gemini',
    model: 'gemini-1.5-flash',
    attempts: 1,
    elapsedMs: 2100,
    totalTokens: 320,
    estimatedCost: null,
    costStatus: 'free',
    data: {
        analysis: {
            schema_version: 1,
            analysis_status: 'completed',
            overall_description: 'Test costume - modern style',
            style: 'Modern',
            color_palette: ['blue', 'white'],
            layering: 'Single layer',
            distinctive_features: ['blue trim'],
            components: [
                {
                    component_name: 'Test top',
                    category: 'shirt',
                    review_type: 'top',
                    visual_description: 'Blue shirt with white trim',
                    observed_details: ['Blue color', 'White trim'],
                    inferred_details: ['Cotton blend'],
                    primary_color: 'blue',
                    secondary_colors: ['white'],
                    texture: 'Smooth',
                    silhouette: 'Fitted',
                    layering: 'Base',
                    construction_features: ['Seams'],
                    visible_closures: ['Buttons'],
                    confidence: 'high',
                    uncertainties: [],
                    materials: [
                        {
                            material_name: 'Cotton',
                            purpose: 'Main fabric',
                            reason: 'Breathable',
                            properties: ['Soft'],
                            alternatives: ['Polyester'],
                            suitability: 'high',
                            source_status: 'suggested'
                        }
                    ],
                    construction_methods: ['Sewing'],
                    required_tools: ['Needle'],
                    difficulty: 'beginner',
                    difficulty_reason: 'Simple',
                    estimated_cost: null
                }
            ],
            missing_or_uncertain_details: [],
            user_questions: []
        }
    }
};
exports.mockBuildAnswer = {
    status: 'available',
    core: 'build',
    provider: 'groq',
    model: 'qwen/qwen3.8-27b',
    attempts: 1,
    elapsedMs: 1800,
    totalTokens: 200,
    estimatedCost: null,
    costStatus: 'free',
    data: {
        steps: [
            { order: 1, action: 'sew', description: 'Seam assembly', estimatedTime: 30, requiredTools: ['Needle', 'Thread'] },
            { order: 2, action: 'fit', description: 'Try on and adjust', estimatedTime: 15, requiredTools: [] },
            { order: 3, action: 'finish', description: 'Hem and details', estimatedTime: 20, requiredTools: ['Scissors'] }
        ],
        estimatedDuration: 65,
        requiredTools: ['Needle', 'Thread', 'Scissors'],
        difficulty: 'beginner'
    }
};
// Core-specific accessors
function getBudgetAnswer() {
    return exports.mockBudgetAnswer;
}
function getCharacterAnswer() {
    return exports.mockCharacterAnswer;
}
function getAttireAnswer() {
    return exports.mockAttireAnswer;
}
function getBuildAnswer() {
    return exports.mockBuildAnswer;
}
// Cache integration for mock answers
function cacheMockAnswer(core, answer) {
    const key = (0, answerCache_1.getCacheKey)(core, JSON.stringify(answer.data));
    (0, answerCache_1.setCachedAnswer)(key, answer);
}
function getCachedMockAnswer(core) {
    // This would need the actual cache key - simplified for mock usage
    return null;
}
//# sourceMappingURL=mockAnswers.js.map