import { Platform } from 'react-native';
import { checkedImageData } from '../utils/referenceImage';
import { MAX_REFERENCE_BYTES } from '../utils/planningBriefs';

export async function prepareReferenceImage(asset: { uri: string; base64?: string | null }) {
  if (Platform.OS !== 'web') {
    if (!asset.base64) throw Error('The picker did not return readable image bytes. Choose a locally downloaded JPEG or PNG.');
    return checkedImageData(asset.base64, MAX_REFERENCE_BYTES);
  }
  const image = document.createElement('img');
  await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(Error('The image could not be opened.')); image.src = asset.uri; });
  const scale = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext('2d'); if (!ctx) throw Error('Image processing is unavailable.');
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return checkedImageData(canvas.toDataURL('image/jpeg', 0.8).split(',')[1], MAX_REFERENCE_BYTES);
}
