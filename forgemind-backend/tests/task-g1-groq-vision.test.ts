import test from 'node:test';
import assert from 'node:assert/strict';
import { GroqProvider } from '../src/ai/providers/groqProvider';
import { createProvider } from '../src/ai/providerFactory';
import { COSTUME_ANALYSIS_SCHEMA } from '../src/ai/costumeAnalysis';
import { validateCostumeAnalysis } from '../src/types/costumeAnalysis';
import type { GeminiTransport } from '../src/ai/geminiAdapter';
import type { StructuredRequest } from '../src/ai/providers/types';

const key = 'SYNTHETIC-SECRET-G1';

// Minimal fixture with explicit array types to avoid inference issues
const fixtureAnalysis: any = {
  schema_version: 1,
  analysis_status: 'completed',
  overall_description: 'Test costume',
  style: 'Modern',
  color_palette: ['blue'],
  layering: 'Single layer',
  distinctive_features: ['Test feature'],
  components: [{
    component_name: 'Test top',
    category: 'shirt',
    review_type: 'top',
    visual_description: 'Blue shirt',
    observed_details: ['Blue color'],
    inferred_details: ['Cotton'],
    primary_color: 'blue',
    secondary_colors: [],
    texture: 'Smooth',
    silhouette: 'Fitted',
    layering: 'Base',
    construction_features: ['Seams'],
    visible_closures: ['Buttons'],
    confidence: 'high',
    uncertainties: [],
    materials: [{
      material_name: 'Cotton',
      purpose: 'Main fabric',
      reason: 'Breathable',
      properties: ['Soft'],
      alternatives: ['Polyester'],
      suitability: 'high',
      source_status: 'suggested'
    }],
    construction_methods: ['Sewing'],
    required_tools: ['Needle'],
    difficulty: 'beginner',
    difficulty_reason: 'Simple',
    estimated_cost: null
  }],
  missing_or_uncertain_details: [],
  user_questions: []
};

// Create a tiny 1x1 PNG image inline (67 bytes)
const tinyPNG = Buffer.from([
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
  0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1 dimensions
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
  0x89, 0x00, 0x00, 0x00, 0x0D, 0x49, 0x44, 0x41, // IDAT chunk
  0x54, 0x08, 0x99, 0x63, 0x60, 0x00, 0x02, 0x00,
  0x00, 0x05, 0x00, 0x01, 0xE2, 0x26, 0x05, 0x9B,
  0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, // IEND chunk
  0xAE, 0x42, 0x60, 0x82
]);

const costumeRequest: StructuredRequest<typeof fixtureAnalysis> = {
  operation: 'costume_analysis',
  prompt: 'Test prompt',
  input: { skill: 'beginner', tools: [] },
  schema: COSTUME_ANALYSIS_SCHEMA,
  validate: validateCostumeAnalysis,
  maxOutputTokens: 16384,
  image: { mime: 'image/png', base64: tinyPNG.toString('base64') }
};

// G1.f: Provider config selects correct models
test('G1.f: Provider config selects correct models', async () => {
  const env = {
    FORGEMIND_AI_PROVIDER: 'groq',
    FORGEMIND_GROQ_ENABLED: 'true',
    GROQ_API_KEY: key,
    FORGEMIND_GROQ_TEXT_MODEL: 'text-model-123',
    FORGEMIND_GROQ_VISION_MODEL: 'qwen/qwen3.8-27b'
  };

  const models: string[] = [];
  const transport: GeminiTransport = async (_url, init) => {
    models.push(JSON.parse(init.body).model);
    return { status: 200, headers: { get: () => null }, json: async () => ({}) };
  };

  const textProvider = createProvider({ env, purpose: 'offline-test', transport, image: false });
  const visionProvider = createProvider({ env, purpose: 'offline-test', transport, image: true });

  assert.ok(textProvider instanceof GroqProvider, 'Text provider should be Groq');
  assert.ok(visionProvider instanceof GroqProvider, 'Vision provider should be Groq');

  await textProvider.generateStructured({ ...costumeRequest, image: undefined });
  await visionProvider.generateStructured(costumeRequest);
  assert.deepEqual(models, ['text-model-123', 'qwen/qwen3.8-27b']);
});

// G1.g: Key never appears in logs or responses
test('G1.g: Key never appears in logs or responses', async () => {
  const logs: unknown[] = [];
  const originalError = console.error;
  console.error = (...v) => logs.push(v);

  try {
    const transport: GeminiTransport = async () => {
      throw Error(`Network error with ${key}`);
    };

    const provider = new GroqProvider({
      apiKey: key,
      model: 'qwen/qwen3.8-27b',
      transport,
      callState: { calls: 0, busy: false }
    });

    const textRequest = { ...costumeRequest };
    delete textRequest.image;

    const result = await provider.generateStructured(textRequest);

    assert.equal(result.ok, false);
    assert.ok(!JSON.stringify(result).includes(key), 'Key should not appear in result');
    assert.deepEqual(logs, [], 'Key should not appear in logs');
  } finally {
    console.error = originalError;
  }
});