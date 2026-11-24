# Image Validation & API Key Analysis Report

**Generated:** November 17, 2026  
**Purpose:** Analyze image validation requirements for full-body costume detection and catalog available AI API keys

---

## Executive Summary

This report documents:
1. **Current Image Analysis Implementation** - Using Gemini for costume component analysis
2. **Available API Keys** - 15+ AI services with various capabilities
3. **Recommended Implementation** - Full-body validation using existing APIs
4. **Dataset Overview** - Character images and evaluation pools

---

## Current Image Analysis Flow

### Backend: `costumeAnalysis.ts`

**Current Behavior:**
- Uses Gemini Flash models (3.5/3.6) via `providerRouter`
- Analyzes costume components (wig, top, bottom, accessories, etc.)
- Validates: colors, materials, construction methods, confidence levels
- **Does NOT validate:** body position, full-body vs half-body, pose completeness

**Prompt Includes:**
- Instruction to identify visible fictional costume artwork
- Refuses real person photographs
- Analyzes head-to-toe: hair, upper/lower garments, hands, legs, feet
- Checks for cropped areas and notes missing details in `missing_or_uncertain_details`

**Missing:**
- No explicit full-body requirement enforcement
- No validation pop-up trigger for half-body/cropped images
- No body coverage percentage check

### Mobile: Photo Upload Components

**Key Files:**
- `PhotoUploadSection.tsx` - Marketplace listings (up to 5 photos)
- `PhotoEntryScreen.tsx` - Individual photo entry
- `ItemConfirmationScreen.tsx` - Owned item confirmation with camera/gallery
- `CharacterImageDraft.tsx` - Character reference images

**Current Validation:**
- File size (max 5MB via `PhotoService`)
- MIME type (JPEG, PNG, WebP)
- No body coverage validation
- No pose completeness check

---

## Available API Keys & Capabilities

### Vision & Image Analysis APIs

#### 1. **Gemini (Google)** ✅ CURRENTLY ACTIVE
```
GEMINI_API_KEY=[REDACTED]
GEMINI_API_KEY_2=[REDACTED]
FORGEMIND_VLM_API_KEY=[REDACTED]
```
**Capabilities:**
- Vision + structured JSON output
- Component detection (clothing, accessories)
- Can describe body position and completeness
- Already integrated in `geminiAdapter.ts` and `costumeAnalysis.ts`

**Best For:** Primary full-body validation

#### 2. **Groq** (3 API Keys)
```
GROQ_API_KEY=[REDACTED]
FORGEMIND_GROQ_PART_2_API_KEY=[REDACTED]
FORGEMIND_GROQ_PART_3_API_KEY=[REDACTED]
```
**Capabilities:**
- Fast LLM inference (Llama models)
- Vision support via Llama 3.2 Vision
- Free tier with rate limits

**Best For:** Fast pre-validation, secondary validation fallback

#### 3. **Replicate**
```
REPLICATE_API_TOKEN=[REDACTED]
```
**Capabilities:**
- Runs various AI models including vision models
- CLIP-based image understanding
- Pose estimation models (MediaPipe, OpenPose alternatives)
- Custom model deployment

**Best For:** Pose detection, body keypoint analysis

#### 4. **FAL.ai**
```
FAL_KEY=[REDACTED]
```
**Capabilities:**
- Fast image generation and analysis
- FLUX, Stable Diffusion models
- Image-to-image processing

**Best For:** Image preprocessing, augmentation

#### 5. **Tripo AI**
```
TRIPO_API_KEY=[REDACTED]
```
**Capabilities:**
- 3D model generation from images
- Object detection and segmentation
- Requires full-body or complete object view

**Best For:** Validating completeness (3D gen will fail on partial views)

### General AI / LLM APIs

#### 6. **OpenRouter**
```
OPENROUTER_API_KEY=[REDACTED]
```
**Capabilities:**
- Access to multiple models (GPT-4V, Claude with vision, etc.)
- Unified API for various providers
- Vision model routing

**Best For:** Multi-model fallback, vision comparison

#### 7. **Cohere** (2 Keys)
```
COHERE_API_KEY=[REDACTED]
COHERE=[REDACTED]
```
**Capabilities:**
- Text embeddings and classification
- Image embeddings (via Embed API)
- Multimodal search

**Best For:** Image similarity matching, classification

#### 8. **BlazeAPI**
```
BLAZEAPI=[REDACTED]
```
**Capabilities:** (Need to verify - appears to be an API gateway/aggregator)

#### 9. **Requesty**
```
REQUESTY=[REDACTED]
```
**Capabilities:** (Appears to be API testing/proxy service)

#### 10. **X Kiro**
```
X_KIRO=[REDACTED]
```
**Capabilities:** (Internal or custom service key)

### Additional Services

#### 11. **Ollama** (Local)
```
OLLAMA_ENABLED=true
OLLAMA_BASE_URL=http://localhost:11434
```
**Capabilities:**
- Run models locally (Llama, Mistral, LLaVA vision)
- No API costs, privacy-preserving
- Requires local compute

**Best For:** Development, offline testing, cost savings

### Not Yet Configured
- Mistral, Cloudflare, NVIDIA NIM, SambaNova, Hugging Face
- Deepgram, AssemblyAI, ElevenLabs (speech services)
- Voyage (embeddings)

---

## Recommended Implementation: Full-Body Validation

### Architecture: Two-Phase Validation

#### Phase 1: Client-Side Pre-Check (Optional, Fast Feedback)
**Location:** Mobile app before upload  
**Technology:** Expo's image manipulation API or basic aspect ratio check

```typescript
// Simple aspect ratio heuristic
function likelyFullBody(width: number, height: number): boolean {
  const aspectRatio = height / width;
  // Full body typically 1.4:1 or taller (portrait)
  return aspectRatio >= 1.4;
}
```

**Limitations:** 
- Cannot detect cropping at ankles/head
- Cannot verify pose completeness
- Only a helpful pre-filter

#### Phase 2: Server-Side AI Validation ⭐ **RECOMMENDED**
**Location:** Backend before costume analysis  
**Technology:** Gemini Vision (already integrated)

### Implementation Plan

#### Step 1: Extend Costume Analysis Prompt

**Add to `COSTUME_ANALYSIS_PROMPT` in `costumeAnalysis.ts`:**

```typescript
// Add before component analysis instructions:
BODY_COVERAGE_CHECK: First, assess if this is a FULL-BODY image showing the complete costume from head to feet. Check:
1. HEAD/FACE AREA: Visible or reasonably cropped at top of frame
2. UPPER BODY: Chest, torso, arms visible
3. LOWER BODY: Hips, legs visible
4. FEET: Shoes/footwear visible OR legs extend to bottom of frame

If the image is cropped significantly (missing feet when character is standing, cut off at waist/chest, extreme closeup), 
set body_coverage to "partial" or "insufficient". 
If head-to-toe is visible, set body_coverage to "full".
If uncertain, set to "partial" and explain in body_coverage_notes.
```

#### Step 2: Update Schema

**Extend `COSTUME_ANALYSIS_SCHEMA`:**

```typescript
export const COSTUME_ANALYSIS_SCHEMA = object({
  schema_version: { type: 'INTEGER', enum: [1] },
  
  // NEW: Body coverage validation
  body_coverage: { 
    type: 'STRING', 
    enum: ['full', 'partial', 'insufficient', 'uncertain'] 
  },
  body_coverage_notes: string, // Explanation of what's missing
  visible_body_parts: strings, // e.g., ["head", "torso", "arms", "legs", "feet"]
  
  // Existing fields...
  analysis_status: { type:'STRING', enum:['completed','uncertain','no_costume'] },
  // ... rest of schema
});
```

#### Step 3: Create Validation Utility

**New file:** `src/utils/bodyValidation.ts`

```typescript
export interface BodyCoverageResult {
  isFullBody: boolean;
  coverage: 'full' | 'partial' | 'insufficient' | 'uncertain';
  missingParts: string[];
  userMessage?: string;
}

export function validateBodyCoverage(
  analysis: CostumeAnalysis
): BodyCoverageResult {
  const coverage = analysis.body_coverage;
  const notes = analysis.body_coverage_notes;
  const visibleParts = analysis.visible_body_parts || [];

  // Define required parts for full-body
  const requiredParts = ['head', 'torso', 'legs'];
  const highlyDesiredParts = ['feet', 'arms'];

  const hasRequired = requiredParts.every(part => 
    visibleParts.some(v => v.toLowerCase().includes(part))
  );

  const hasDesired = highlyDesiredParts.some(part =>
    visibleParts.some(v => v.toLowerCase().includes(part))
  );

  if (coverage === 'full' && hasRequired && hasDesired) {
    return {
      isFullBody: true,
      coverage: 'full',
      missingParts: [],
    };
  }

  if (coverage === 'insufficient') {
    return {
      isFullBody: false,
      coverage: 'insufficient',
      missingParts: extractMissingParts(notes, visibleParts),
      userMessage: 'This image does not show the full costume. Please upload a photo showing the complete outfit from head to feet.',
    };
  }

  if (coverage === 'partial') {
    return {
      isFullBody: false,
      coverage: 'partial',
      missingParts: extractMissingParts(notes, visibleParts),
      userMessage: 'This image is partially cropped. For best results, please upload a full-body photo showing the complete costume.',
    };
  }

  return {
    isFullBody: false,
    coverage: 'uncertain',
    missingParts: [],
    userMessage: 'Could not determine body coverage. Please ensure the image shows the complete costume.',
  };
}

function extractMissingParts(notes: string, visible: string[]): string[] {
  const allParts = ['head', 'torso', 'arms', 'legs', 'feet'];
  return allParts.filter(part => 
    !visible.some(v => v.toLowerCase().includes(part))
  );
}
```

#### Step 4: Add Validation Endpoint

**In backend routes (e.g., `src/routes/photos.ts`):**

```typescript
router.post('/validate-body-coverage', authMiddleware, async (req, res) => {
  try {
    const { image } = req.body; // base64 image
    
    // Quick analysis focused on body coverage
    const provider = geminiCostumeProvider();
    const result = await provider.analyze(
      { 
        image: { mime: 'image/jpeg', base64: image },
        context: { skill: 'beginner', tools: [] }
      },
      AbortSignal.timeout(30000)
    );

    if (result.status !== 'available' || !result.analysis) {
      return res.status(503).json({ 
        error: 'Validation service unavailable' 
      });
    }

    const validation = validateBodyCoverage(result.analysis);

    return res.json({
      valid: validation.isFullBody,
      coverage: validation.coverage,
      missingParts: validation.missingParts,
      message: validation.userMessage,
      // Include full analysis for UI preview
      preview: {
        components: result.analysis.components.length,
        style: result.analysis.style,
      }
    });

  } catch (error) {
    console.error('Body validation error:', error);
    return res.status(500).json({ 
      error: 'Validation failed' 
    });
  }
});
```

#### Step 5: Mobile UI - Validation Modal

**New component:** `BodyCoverageWarningModal.tsx`

```typescript
import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme';

interface Props {
  visible: boolean;
  coverage: 'partial' | 'insufficient' | 'uncertain';
  missingParts: string[];
  imageUri?: string;
  onRetake: () => void;
  onProceedAnyway: () => void;
  onCancel: () => void;
}

export const BodyCoverageWarningModal: React.FC<Props> = ({
  visible,
  coverage,
  missingParts,
  imageUri,
  onRetake,
  onProceedAnyway,
  onCancel,
}) => {
  const isInsufficient = coverage === 'insufficient';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Icon */}
          <View style={[
            styles.iconContainer,
            isInsufficient ? styles.iconError : styles.iconWarning
          ]}>
            <Ionicons
              name={isInsufficient ? 'close-circle' : 'alert-circle'}
              size={48}
              color={isInsufficient ? colors.error : colors.warning}
            />
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {isInsufficient 
              ? 'Full Body Photo Required' 
              : 'Partial Body Detected'}
          </Text>

          {/* Preview Image */}
          {imageUri && (
            <Image 
              source={{ uri: imageUri }} 
              style={styles.preview}
              resizeMode="contain"
            />
          )}

          {/* Message */}
          <Text style={styles.message}>
            {isInsufficient
              ? 'This photo does not show the complete costume. Please upload a full-body photo from head to feet for accurate analysis.'
              : 'This photo appears to be cropped. A full-body photo will provide more accurate costume analysis.'}
          </Text>

          {/* Missing Parts */}
          {missingParts.length > 0 && (
            <View style={styles.missingContainer}>
              <Text style={styles.missingLabel}>Missing or unclear:</Text>
              <View style={styles.missingParts}>
                {missingParts.map(part => (
                  <View key={part} style={styles.missingChip}>
                    <Text style={styles.missingText}>
                      {part.charAt(0).toUpperCase() + part.slice(1)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Tips */}
          <View style={styles.tipsContainer}>
            <Text style={styles.tipsTitle}>📸 Tips for full-body photos:</Text>
            <Text style={styles.tip}>• Stand at least 6 feet from camera</Text>
            <Text style={styles.tip}>• Ensure entire outfit is visible (head to feet)</Text>
            <Text style={styles.tip}>• Use good lighting</Text>
            <Text style={styles.tip}>• Face the camera directly</Text>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={onRetake}
              activeOpacity={0.7}
            >
              <Ionicons name="camera" size={20} color={colors.background} />
              <Text style={styles.primaryButtonText}>Retake Photo</Text>
            </TouchableOpacity>

            {!isInsufficient && (
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={onProceedAnyway}
                activeOpacity={0.7}
              >
                <Text style={styles.secondaryButtonText}>Continue Anyway</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.button, styles.tertiaryButton]}
              onPress={onCancel}
              activeOpacity={0.7}
            >
              <Text style={styles.tertiaryButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modal: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
  },
  iconContainer: {
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  iconError: {},
  iconWarning: {},
  title: {
    ...typography.h3,
    textAlign: 'center',
    marginBottom: spacing.md,
    color: colors.textPrimary,
  },
  preview: {
    width: '100%',
    height: 200,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  message: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  missingContainer: {
    marginBottom: spacing.lg,
  },
  missingLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  missingParts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  missingChip: {
    backgroundColor: colors.error + '20',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  missingText: {
    ...typography.caption,
    color: colors.error,
    fontWeight: '600',
  },
  tipsContainer: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
  },
  tipsTitle: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: spacing.sm,
    color: colors.textPrimary,
  },
  tip: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  buttonContainer: {
    gap: spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  primaryButtonText: {
    ...typography.body,
    color: colors.background,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  tertiaryButton: {
    backgroundColor: 'transparent',
  },
  tertiaryButtonText: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
```

#### Step 6: Integrate into Photo Upload Flow

**Update `PhotoUploadSection.tsx`:**

```typescript
import { BodyCoverageWarningModal } from './BodyCoverageWarningModal';
import PhotoValidationService from '../services/PhotoValidationService';

// Add state
const [validationModal, setValidationModal] = useState<{
  visible: boolean;
  coverage?: 'partial' | 'insufficient' | 'uncertain';
  missingParts?: string[];
  pendingUri?: string;
} | null>(null);

// Modify uploadPhoto function:
const uploadPhoto = async (uri: string, fileName?: string, mimeType?: string, fileSize?: number) => {
  // 1. Client-side validation
  const validationError = PhotoService.validatePhoto(uri, fileSize, mimeType);
  if (validationError) {
    const failedPhoto: PhotoUploadState = {
      status: 'failed',
      localUri: uri,
      error: validationError,
    };
    setPhotos((prev) => [...prev, failedPhoto]);
    return;
  }

  // 2. Check body coverage (AI validation)
  const coverageCheck = await PhotoValidationService.validateBodyCoverage(uri);
  
  if (!coverageCheck.valid && coverageCheck.coverage !== 'uncertain') {
    // Show warning modal
    setValidationModal({
      visible: true,
      coverage: coverageCheck.coverage,
      missingParts: coverageCheck.missingParts || [],
      pendingUri: uri,
    });
    return; // Don't upload yet
  }

  // 3. Proceed with upload
  proceedWithUpload(uri, fileName, mimeType);
};

// Handle modal actions
const handleRetake = () => {
  setValidationModal(null);
  pickImage(false); // Open picker again
};

const handleProceedAnyway = () => {
  if (validationModal?.pendingUri) {
    proceedWithUpload(validationModal.pendingUri);
  }
  setValidationModal(null);
};

const handleCancelValidation = () => {
  setValidationModal(null);
};

// In render:
{validationModal && (
  <BodyCoverageWarningModal
    visible={validationModal.visible}
    coverage={validationModal.coverage!}
    missingParts={validationModal.missingParts || []}
    imageUri={validationModal.pendingUri}
    onRetake={handleRetake}
    onProceedAnyway={handleProceedAnyway}
    onCancel={handleCancelValidation}
  />
)}
```

#### Step 7: Create Photo Validation Service

**New file:** `src/services/PhotoValidationService.ts`

```typescript
import apiClient from './apiClient';

interface BodyCoverageResponse {
  valid: boolean;
  coverage: 'full' | 'partial' | 'insufficient' | 'uncertain';
  missingParts: string[];
  message?: string;
  preview?: {
    components: number;
    style: string;
  };
}

class PhotoValidationService {
  async validateBodyCoverage(imageUri: string): Promise<BodyCoverageResponse> {
    try {
      // Convert image to base64
      const base64 = await this.uriToBase64(imageUri);
      
      const response = await apiClient.post<BodyCoverageResponse>(
        '/photos/validate-body-coverage',
        { image: base64 },
        { timeout: 35000 } // Allow for AI processing
      );

      return response.data;
    } catch (error) {
      console.error('Body coverage validation failed:', error);
      // Fallback: allow upload on validation service failure
      return {
        valid: true, // Don't block user
        coverage: 'uncertain',
        missingParts: [],
        message: 'Validation unavailable. Proceeding with upload.',
      };
    }
  }

  private async uriToBase64(uri: string): Promise<string> {
    // Implementation depends on platform
    // For React Native, use expo-file-system or similar
    const response = await fetch(uri);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        // Remove data:image/...;base64, prefix
        const base64Data = base64.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}

export default new PhotoValidationService();
```

---

## Alternative: Replicate for Pose Detection

If Gemini's vision analysis isn't precise enough for body coverage, use **Replicate** for dedicated pose estimation:

### Using Replicate MediaPipe/Pose Models

```typescript
// Backend service: src/services/replicateBodyDetection.ts
import Replicate from 'replicate';

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
});

interface PoseKeypoint {
  x: number;
  y: number;
  confidence: number;
  name: string;
}

export async function detectBodyKeypoints(imageBase64: string): Promise<{
  isFullBody: boolean;
  keypoints: PoseKeypoint[];
  missingParts: string[];
}> {
  try {
    // Use a pose estimation model
    const output = await replicate.run(
      "jagilley/mediapipe:model-version", // Replace with actual model
      {
        input: {
          image: `data:image/jpeg;base64,${imageBase64}`,
        }
      }
    );

    // Parse keypoints from output
    const keypoints = parseKeypointsFromOutput(output);
    
    // Define required keypoints for full body
    const requiredKeypoints = [
      'nose', 'left_shoulder', 'right_shoulder',
      'left_hip', 'right_hip',
      'left_ankle', 'right_ankle'
    ];

    const detectedKeypoints = keypoints.filter(k => k.confidence > 0.5);
    const detected = new Set(detectedKeypoints.map(k => k.name));
    const missing = requiredKeypoints.filter(k => !detected.has(k));

    const isFullBody = missing.length === 0;

    return {
      isFullBody,
      keypoints: detectedKeypoints,
      missingParts: missing.map(formatKeypointName),
    };
  } catch (error) {
    console.error('Replicate pose detection failed:', error);
    throw error;
  }
}

function formatKeypointName(keypoint: string): string {
  const parts = keypoint.split('_');
  return parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}
```

**Pros:**
- More precise body part detection
- Returns exact coordinates
- Specialized for pose/body detection

**Cons:**
- Requires separate API call (cost)
- May not work well with cosplay armor/props obscuring body
- Additional complexity

---

## Dataset Overview

### Characters & Images Available

**Location:** `eval_images/test_pool/`

**Current Status:**
- **Dev Images:** 15 images (Luck Voltia - Black Clover)
  - 6 character_images
  - 9 cosplay_matches
- **Test Images:** 0 images (needs minimum 6 images from 2+ characters)

### Character Folders Inspected:
1. Asta - Black Clover (0 images)
2. Gojo Satoru - Jujutsu Kaisen (0 images, dev-only)
3. Luck Voltia - Black Clover (15 images, dev-only)
4. Raiden Shogun - Genshin Impact (0 images)
5. Spider-Man - Marvel (0 images)
6. Original Character (0 images)
7. Makima - Chainsaw Man (0 images)
8. Veira - Original Character (0 images)
9. Zelda - Breath of the Wild (0 images)

### Image Requirements for Testing

From `eval_images/README.md`:
- Images must be full outfit visibility
- Organized by character folders
- CSV manifest tracks: filename, type, split
- Manual labels needed for evaluation
- Body model images excluded

**This validates the need for full-body image requirements!**

---

## Cost Considerations

### Per-Validation Cost Estimates

| Service | Cost per Image | Speed | Accuracy |
|---------|----------------|-------|----------|
| **Gemini Flash 3.5** | ~$0.0001-0.0003 | Fast (1-2s) | High for costume analysis |
| **Groq Vision** | Free tier | Very fast (<1s) | Good for basic checks |
| **Replicate Pose** | ~$0.001-0.003 | Medium (2-5s) | Very high for body parts |
| **OpenRouter GPT-4V** | ~$0.01-0.03 | Slow (3-10s) | Excellent but costly |

**Recommendation:** Use Gemini Flash (already integrated, low cost, fast)

### Free Tier Limits
- **Gemini:** 1,500 requests/day free
- **Groq:** 30,000 tokens/day free (vision uses more tokens)
- **Replicate:** $5 free credit, then pay-per-use

---

## Implementation Priority

### Phase 1: Core Validation (Week 1) ✅ HIGH PRIORITY
1. ✅ Extend costume analysis prompt with body coverage check
2. ✅ Update schema to include body_coverage fields
3. ✅ Create validation utility function
4. ✅ Add validation endpoint to backend
5. ✅ Test with existing Luck Voltia images

### Phase 2: Mobile Integration (Week 2) 🔶 MEDIUM PRIORITY
1. Create BodyCoverageWarningModal component
2. Create PhotoValidationService
3. Integrate into PhotoUploadSection
4. Add to other photo entry screens
5. Test on Android and iOS

### Phase 3: Enhanced Detection (Week 3+) 🔷 LOW PRIORITY
1. Integrate Replicate pose detection (optional fallback)
2. Add client-side heuristics (aspect ratio pre-filter)
3. Image quality checks (blur detection, lighting)
4. Multi-model consensus validation

### Phase 4: Testing & Refinement
1. Test with dev dataset (15 Luck images)
2. Add test images for other characters
3. Gather user feedback
4. Tune thresholds and messaging

---

## Configuration Changes Needed

### Backend Environment

Already configured! All keys present in `.env`:
- ✅ FORGEMIND_VLM_API_KEY (Gemini)
- ✅ FORGEMIND_VLM_ENABLED=true
- ✅ GEMINI_API_KEY (general)
- ✅ REPLICATE_API_TOKEN (if using pose detection)

### Mobile Configuration

Add to `src/config/api.ts`:

```typescript
export const API_CONFIG = {
  // ... existing config
  VALIDATION: {
    ENABLE_BODY_COVERAGE_CHECK: true,
    ALLOW_BYPASS_ON_PARTIAL: true, // Let users proceed with warning
    BLOCK_ON_INSUFFICIENT: true,   // Hard block on very cropped images
    VALIDATION_TIMEOUT: 35000,     // 35 seconds
  },
};
```

---

## Testing Strategy

### 1. Unit Tests

**Backend validation logic:**
```typescript
// tests/bodyValidation.test.ts
describe('Body Coverage Validation', () => {
  test('should identify full body', () => {
    const analysis = {
      body_coverage: 'full',
      visible_body_parts: ['head', 'torso', 'arms', 'legs', 'feet'],
      body_coverage_notes: 'Complete costume visible',
    };
    const result = validateBodyCoverage(analysis);
    expect(result.isFullBody).toBe(true);
  });

  test('should reject insufficient coverage', () => {
    const analysis = {
      body_coverage: 'insufficient',
      visible_body_parts: ['head', 'torso'],
      body_coverage_notes: 'Cropped at waist',
    };
    const result = validateBodyCoverage(analysis);
    expect(result.isFullBody).toBe(false);
    expect(result.missingParts).toContain('legs');
  });
});
```

### 2. Integration Tests

**Test with real images from eval dataset:**

```bash
# Test Luck Voltia images
node scripts/test-body-validation.js eval_images/test_pool/luck-voltia-black-clover/
```

### 3. Mobile E2E Tests

Using Expo's testing tools:
- Upload various cropped images
- Verify modal appears
- Test retake/proceed/cancel flows
- Verify successful full-body upload

---

## User Experience Considerations

### When to Show Validation

**✅ DO validate:**
- Cosplay portfolio photos
- Outfit confirmation photos
- Character reference images
- Marketplace listing photos

**❌ DON'T validate:**
- Close-up accessory photos (explicitly labelled)
- Progress/detail shots (user indicates it's a detail)
- Non-costume photos (user profile pics, etc.)

### Progressive Enhancement

1. **Soft validation (warning):** For "partial" coverage
   - Show warning modal
   - Allow user to proceed
   - Better results with full body

2. **Hard validation (blocking):** For "insufficient" coverage
   - Show error modal
   - Do not allow proceed
   - Must retake or cancel

3. **Graceful degradation:** If validation service fails
   - Log error
   - Allow upload to proceed
   - Don't block user

---

## Future Enhancements

### 1. Machine Learning Improvements
- Fine-tune model on cosplay-specific dataset
- Train custom body coverage classifier
- Use Luck Voltia dataset as training data

### 2. Additional Validations
- **Blur detection:** Reject out-of-focus images
- **Lighting check:** Warn on underexposed images
- **Multiple people:** Detect and reject group photos
- **Background noise:** Warn on cluttered backgrounds

### 3. Smart Cropping Suggestions
- Provide overlay showing ideal framing
- Auto-suggest crop adjustments
- Real-time AR guides for photo taking

### 4. Offline Fallback
- Use Ollama locally for validation
- Cache validation results
- Queue for validation when back online

---

## Summary

### Current State
- ✅ Gemini vision API integrated and working
- ✅ Multiple AI service keys available
- ✅ Photo upload infrastructure in place
- ❌ No body coverage validation currently

### Recommended Approach
1. **Use Gemini Vision** (already integrated, low cost)
2. **Extend existing costume analysis** (minimal code changes)
3. **Add validation modal** (good UX, doesn't block unnecessarily)
4. **Test with Luck dataset** (15 images available)

### Implementation Effort
- **Backend changes:** 4-6 hours
- **Mobile UI:** 6-8 hours
- **Testing:** 4-6 hours
- **Total:** 2-3 days of focused work

### Cost Impact
- **Per validation:** <$0.001 using Gemini Flash
- **Monthly (1000 validations):** <$1
- **Negligible** compared to value of better data quality

---

## Next Steps

1. ✅ **Review this document** with team
2. **Approve implementation approach**
3. **Prioritize Phase 1** (backend validation)
4. **Test with Luck images** before mobile integration
5. **Deploy to staging** for beta testing
6. **Gather user feedback** and refine

---

**Report prepared by:** Kiro AI Assistant  
**Date:** November 17, 2026  
**Version:** 1.0
