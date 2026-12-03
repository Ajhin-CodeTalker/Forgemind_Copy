import AsyncStorage from '@react-native-async-storage/async-storage';
import { LocalAiConsentRepository } from '../utils/localAiConsent';

export const localAiConsent = new LocalAiConsentRepository(AsyncStorage);
