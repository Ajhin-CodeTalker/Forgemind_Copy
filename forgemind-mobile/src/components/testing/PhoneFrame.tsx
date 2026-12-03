import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Platform, useWindowDimensions } from 'react-native';

/**
 * Phone frame for web testing.
 * - Width >= 600px: Shows 390×844 centered phone frame with grey background
 * - Width < 600px: No frame, app fills viewport
 * - ?view=full: No frame at any width (for responsive tests)
 * - Native: Unchanged, renders children directly
 */
export const PhoneFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const windowDimensions = useWindowDimensions();
  const [viewMode, setViewMode] = useState<'frame' | 'full'>('frame');

  // Check URL param on web only
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'full') {
      setViewMode('full');
    }
  }, []);

  // Native: always render children unwrapped
  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  const PHONE_WIDTH = 390;
  const PHONE_HEIGHT = 844;

  // Show frame if: browser width >= 600px AND ?view=full is not set
  const showFrame = windowDimensions.width >= 600 && viewMode === 'frame';

  if (!showFrame) {
    // No frame: app fills screen
    return <View style={styles.fullScreen}>{children}</View>;
  }

  // Frame visible: centered phone at 390×844
  return (
    <View style={styles.shell}>
      <View style={[styles.phone, { width: PHONE_WIDTH, height: Math.min(PHONE_HEIGHT, Math.max(320, windowDimensions.height - 48)) }]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    minWidth: 0,
  },
  shell: {
    flex: 1,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
  },
  phone: {
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 8,
    borderColor: '#333',
    // Soft shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
});
