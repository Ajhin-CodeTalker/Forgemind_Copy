/**
 * Photo Categorization Service
 * Calls backend proxy /api/ai/categorize-photo endpoint (which proxies to Flask)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { API_BASE_URL } from '../config/api';
import { AttireCategory } from '../types/owned-attire';
import type { InventorySetData } from '../types/owned-attire';

const STORAGE_KEYS = {
  SESSION_TOKEN: '@forgemind:session_token',
} as const;

export interface PhotoCategorizationResult extends Partial<InventorySetData> {
  category: AttireCategory;
  slot: string;
  dominant_colors: string[];
  style_tags: string[];
  confidence: number;
  source: 'openai_vision' | 'baseline' | 'error';
}

export async function categorizePhoto(
  photoUri: string
): Promise<PhotoCategorizationResult | null> {
  try {
    const sessionToken = await AsyncStorage.getItem(STORAGE_KEYS.SESSION_TOKEN);
    if (!sessionToken) {
      console.error('[PhotoCategorization] No session token');
      return null;
    }

    // Create form data
    const formData = new FormData();
    formData.append('external_consent', 'true');

    if (Platform.OS === 'web') {
      // Web: fetch the URI as a Blob
      const response = await fetch(photoUri);
      const blob = await response.blob();
      const file = new File([blob], 'photo.jpg', { type: blob.type });
      formData.append('photo', file);
    } else {
      // Native: append { uri, name, type }
      formData.append('photo', {
        uri: photoUri,
        name: 'photo.jpg',
        type: 'image/jpeg',
      } as any);
    }
    
    // Call backend proxy endpoint (which forwards to Flask with session token)
    const response = await fetch(`${API_BASE_URL}/api/ai/categorize-photo`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${sessionToken}`,
        // No Content-Type - FormData sets it automatically with boundary
      },
      body: formData,
    });
    
    if (!response.ok) {
      console.error('[PhotoCategorization] API error:', response.status, await response.text());
      return null;
    }
    
    const result = await response.json();
    const categories = ['wig', 'top', 'bottom', 'footwear', 'accessory', 'fabric', 'material', 'other'];
    if (!result || !categories.includes(result.category) || !Array.isArray(result.dominant_colors) ||
      !result.dominant_colors.every((color: unknown) => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) ||
      !Array.isArray(result.style_tags) || !result.style_tags.every((tag: unknown) => typeof tag === 'string') ||
      !['openai_vision', 'baseline', 'error'].includes(result.source) || typeof result.confidence !== 'number' ||
      !Number.isFinite(result.confidence) || result.confidence < 0 || result.confidence > 1) return null;
    console.log('[PhotoCategorization] Result:', result);
    
    return result as PhotoCategorizationResult;
  } catch (error) {
    console.error('[PhotoCategorization] Error:', error);
    return null;
  }
}
