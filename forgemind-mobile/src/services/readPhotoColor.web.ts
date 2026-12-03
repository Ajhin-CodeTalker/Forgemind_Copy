/**
 * readPhotoColor.web.ts - Web photo color extraction
 * Version: 1.2.0 - 2026-11-22 - Bug C: comprehensive error handling verified
 * Version: 1.1.0 - 2026-11-22 - Bug E fix: willReadFrequently
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';
import { dominantPhotoColor } from '../utils/photoColor';
import { nearestPhoto, photoFeatures } from '../utils/photoFeatures';
import index from '../data/photoFeatureIndex.json';
import { analyzeCutout } from '../utils/photoCutout';

export async function readPhotoColor(uri: string): Promise<{ color: string | null; label: string | null; cutout: { widthRatio?: number; heightRatio?: number; pixelCount?: number; topColor?: string | null; bottomColor?: string | null; colors?: string[] } | null }> {
  const isPrivate = uri.startsWith(`${API_BASE_URL.replace(/\/+$/, '')}/inventory/photos/`);
  let objectUrl: string | null = null;
  
  try {
    // For private photos, fetch with auth and create object URL (same as CrossPlatformImage)
    if (isPrivate) {
      const token = await AsyncStorage.getItem('@forgemind:session_token');
      if (!token) {
        console.warn('[readPhotoColor] No session token available');
        return { color: null, label: null, cutout: null };
      }
      const response = await fetch(uri, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) {
        console.warn(`[readPhotoColor] Photo fetch failed: ${response.status} ${response.statusText}`);
        return { color: null, label: null, cutout: null };
      }
      objectUrl = URL.createObjectURL(await response.blob());
      uri = objectUrl;
    }
    
    const image = new Image(); 
    image.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => { 
      image.onload = () => resolve(); 
      image.onerror = () => reject(new Error('Image pixels unavailable')); 
      image.src = uri; 
    });
    
    const canvas = document.createElement('canvas'); 
    canvas.width = 80; 
    canvas.height = 80;
    const context = canvas.getContext('2d', { willReadFrequently: true }); 
    if (!context) return { color: null, label: null, cutout: null };
    
    context.drawImage(image, image.width * .2, image.height * .2, image.width * .6, image.height * .6, 0, 0, 80, 80);
    const pixels = context.getImageData(0, 0, 80, 80).data;
    const features = photoFeatures(pixels);
    
    context.clearRect(0, 0, 80, 80);
    context.drawImage(image, 0, 0, 80, 80);
    const cutout = analyzeCutout(context.getImageData(0, 0, 80, 80).data, 80, 80);
    
    return { 
      color: cutout?.mainColor ?? dominantPhotoColor(pixels), 
      label: features ? nearestPhoto(features, index)?.label ?? null : null, 
      cutout: cutout ? { 
        widthRatio: cutout.widthRatio, 
        heightRatio: cutout.heightRatio, 
        pixelCount: cutout.pixelCount, 
        topColor: cutout.topColor, 
        bottomColor: cutout.bottomColor, 
        colors: cutout.colors 
      } : null 
    };
  } catch (error) {
    console.error('[readPhotoColor] Failed:', error);
    return { color: null, label: null, cutout: null };
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}
