/**
 * CrossPlatformImage Component
 * Handles image URIs consistently across Expo Go, iOS, Android, and Web platforms
 * Version: 1.1.0 - 2026-11-22 - Bug B: Verified auth handling for private photos
 */

import React from 'react';
import { Image, ImageProps, Platform, ImageSourcePropType, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';

interface CrossPlatformImageProps extends Omit<ImageProps, 'source'> {
  uri: string | null | undefined;
  fallbackIcon?: React.ReactNode;
  itemName?: string;
}

/**
 * Normalizes image URI for cross-platform compatibility
 */
const normalizeImageUri = (uri: string | null | undefined, platform: string): ImageSourcePropType | null => {
  if (!uri) return null;
  if (uri.startsWith('data:image/') || uri.startsWith('data:application/octet-stream')) {
    return { uri };
  }
  if (uri.startsWith('http://') || uri.startsWith('https://')) {
    return { uri };
  }
  if (uri.startsWith('blob:')) {
    if (platform === 'web') {
      console.warn('[CrossPlatformImage] Blob URL on web - may not persist across refreshes:', uri.substring(0, 50));
    }
    return { uri };
  }
  if (platform === 'web') {
    return { uri };
  } else {
    if (!uri.startsWith('file://')) {
      return { uri: `file://${uri}` };
    }
    return { uri };
  }
};

export const CrossPlatformImage: React.FC<CrossPlatformImageProps> = ({
  uri,
  fallbackIcon,
  itemName,
  onError,
  onLoad,
  ...imageProps
}) => {
  const [hasError, setHasError] = React.useState(false);
  const [privateUri, setPrivateUri] = React.useState<string | null>(null);
  const [privateToken, setPrivateToken] = React.useState<string | null>(null);
  const [attempt, setAttempt] = React.useState(0);
  const isPrivate = !!uri && uri.startsWith(`${API_BASE_URL.replace(/\/+$/, '')}/inventory/photos/`);

  React.useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setPrivateUri(null); setPrivateToken(null);
    setHasError(false);
    if (isPrivate && uri) void (async () => {
      try {
        const token = await AsyncStorage.getItem('@forgemind:session_token');
        if (!token) throw new Error('Sign in to view this photo.');
        if (Platform.OS === 'web') {
          const response = await fetch(uri, { headers: { Authorization: `Bearer ${token}` } });
          if (!response.ok) throw new Error('Photo unavailable.');
          objectUrl = URL.createObjectURL(await response.blob());
          if (active) setPrivateUri(objectUrl);
          else URL.revokeObjectURL(objectUrl);
        } else if (active) setPrivateToken(token);
      } catch { if (active) setHasError(true); }
    })();
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [isPrivate, uri, attempt]);

  React.useEffect(() => { setHasError(false); }, [uri]);
  const imageSource = isPrivate
    ? Platform.OS === 'web' ? (privateUri ? { uri: privateUri } : null) : (privateToken && uri ? { uri, headers: { Authorization: `Bearer ${privateToken}` } } : null)
    : normalizeImageUri(uri, Platform.OS);

  // Debug logging
  React.useEffect(() => {
    if (uri && __DEV__) {
      console.log('[CrossPlatformImage] Loading image:', {
        platform: Platform.OS,
        uri_preview: uri.substring(0, 80),
        uri_type: uri.startsWith('data:') ? 'data-uri' :
                   uri.startsWith('http') ? 'http' :
                   uri.startsWith('blob:') ? 'blob' :
                   uri.startsWith('file://') ? 'file' : 'unknown',
        has_source: !!imageSource,
      });
    }
  }, [uri]);

  const handleError = (error: any) => {
    console.error('[CrossPlatformImage] Load error:', {
      uri: uri?.substring(0, 80),
      platform: Platform.OS,
      error: error?.nativeEvent,
    });
    setHasError(true);
    onError?.(error);
  };

  const handleLoad = (event: any) => {
    if (__DEV__) {
      console.log('[CrossPlatformImage] ✅ Load success:', uri?.substring(0, 50));
    }
    setHasError(false);
    onLoad?.(event);
  };

  if (!imageSource || hasError) {
    if (itemName && (!uri || hasError)) return <View style={imageProps.style}>
      <Text>{itemName}</Text>
      <Text>Photo unavailable</Text>
      {uri ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Retry photo for ${itemName}`} onPress={() => { setHasError(false); setAttempt(value => value + 1); }}><Text>Retry</Text></TouchableOpacity> : null}
    </View>;
    return <>{fallbackIcon || null}</>;
  }

  return (
    <Image
      {...imageProps}
      source={imageSource}
      onError={handleError}
      onLoad={handleLoad}
    />
  );
};

export const isValidImageUri = (uri: string | null | undefined): boolean => {
  if (!uri || typeof uri !== 'string') return false;

  return (
    uri.startsWith('data:image/') ||
    uri.startsWith('data:application/octet-stream') ||
    uri.startsWith('http://') ||
    uri.startsWith('https://') ||
    uri.startsWith('blob:') ||
    uri.startsWith('file://') ||
    uri.length > 10
  );
};

export default CrossPlatformImage;
