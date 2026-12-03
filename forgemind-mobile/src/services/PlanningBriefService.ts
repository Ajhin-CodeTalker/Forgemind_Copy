import AsyncStorage from '@react-native-async-storage/async-storage';
import { PlanningBriefRepository } from '../utils/planningBriefs';
import { Image } from 'react-native';

export const planningBriefs = new PlanningBriefRepository(AsyncStorage, uri => new Promise<void>((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('Reference decoder unavailable')), 5000);
  Image.getSize(uri, (width, height) => { clearTimeout(timeout); width > 0 && height > 0 ? resolve() : reject(new Error('Invalid image')); },
    () => { clearTimeout(timeout); reject(new Error('Reference image cannot be decoded')); });
}));
