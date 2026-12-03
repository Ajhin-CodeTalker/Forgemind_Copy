/**
 * CostumeViewer Component
 *
 * Shared 3D viewer for costume pieces on V2 bodies.
 * Presentation-only component - outfit state management stays in calling screens.
 *
 * COSTUME-2 Step 5: One shared viewer for all consumers.
 */

import React, { useCallback, useRef, useState } from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { Canvas, OrbitControls } from './threeRuntime';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, typography } from '../theme';
import { SegmentedControl } from './reference/StepTabs';
import { ErrorBoundary } from './ErrorBoundary';
import { Suspense } from 'react';
import V2CostumeDemo from './V2CostumeDemo';
import { BaseBodySelection } from '../constants/bodyType';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { DemoTemplate } from '../data/demoTemplates.generated';

// Camera positions
const CAMERA_POSITIONS = {
  front: [0, 0.95, 3.5] as [number, number, number],
  side: [3.5, 0.95, 0] as [number, number, number],
  back: [0, 0.95, -3.5] as [number, number, number],
};

// Body bounds for camera fitting
const BODY_BOUNDS = {
  yMin: 0,
  yMax: 1.8,
  width: 0.8,
};

// Calculate camera distance to fit body with margin
const fitCameraDistance = () => {
  const bodyHeight = BODY_BOUNDS.yMax - BODY_BOUNDS.yMin;
  const bodyWidth = BODY_BOUNDS.width;
  const fov = 50;
  const margin = 1.3; // 30% margin
  const aspect = 1; // Assume roughly square viewport
  
  const vFov = (fov * Math.PI) / 180;
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
  
  const distanceV = (bodyHeight / 2) / Math.tan(vFov / 2);
  const distanceH = (bodyWidth / 2) / Math.tan(hFov / 2);
  
  return Math.max(distanceV, distanceH) * margin;
};

const CAMERA_DISTANCE = fitCameraDistance();

export interface CostumeViewerProps {
  inventoryTemplates?: { slot: string; entry: DemoTemplate; color?: string }[];
  onTemplateError?: (message: string) => void;
  bodyType: BaseBodySelection;
  enabledPieces: Set<string>;
  pieceColors: Map<string, string>;
  pieceStyles?: Map<string, Record<string, string>>;
  ghostPieces?: Set<string>;
  debugMode?: boolean;
  showCameraControls?: boolean;
  controlsHeader?: React.ReactNode;
  onDebugInfo?: (info: Map<string, any>) => void;
  onInteractionChange?: (active: boolean) => void;
}

/**
 * CostumeViewer
 * 
 * Renders V2 body with costume pieces in a 3D canvas.
 * Provides camera controls and handles body type switching cleanly.
 */
export default function CostumeViewer({
  inventoryTemplates,
  onTemplateError,
  bodyType,
  enabledPieces,
  pieceColors,
  pieceStyles = new Map(),
  ghostPieces,
  debugMode = false,
  showCameraControls = true,
  controlsHeader,
  onDebugInfo,
  onInteractionChange,
}: CostumeViewerProps) {
  const { themeColors: c } = useTheme();
  const orbitControlsRef = useRef<OrbitControlsImpl>(null);
  const [cameraPosition, setCameraPosition] = useState<'front' | 'side' | 'back'>('front');
  const [loadedBody, setLoadedBody] = useState<string | null>(null);
  const onBodyReady = useCallback(() => setLoadedBody(bodyType), [bodyType]);

  const handleCameraPositionChange = (position: 'front' | 'side' | 'back') => {
    setCameraPosition(position);
    
    // Update OrbitControls target and camera position
    if (orbitControlsRef.current) {
      const controls = orbitControlsRef.current;
      const targetY = (BODY_BOUNDS.yMin + BODY_BOUNDS.yMax) / 2;
      const newCameraPos = CAMERA_POSITIONS[position];
      
      // Set new camera position
      controls.object.position.set(newCameraPos[0], newCameraPos[1], newCameraPos[2]);
      controls.target.set(0, targetY, 0);
      controls.update();
    }
  };

  return (
    <View style={styles.container}>
      {/* 3D Canvas */}
      <View style={[styles.canvasContainer, { backgroundColor: c.surface }]} testID="costume-viewer" onTouchStart={() => onInteractionChange?.(true)} onTouchEnd={() => onInteractionChange?.(false)} onTouchCancel={() => onInteractionChange?.(false)}>
        <ErrorBoundary key={bodyType} label="3D preview">
        <Canvas
          camera={{ 
            position: CAMERA_POSITIONS[cameraPosition], 
            fov: 50 
          }}
          style={{ width: '100%', height: '100%' }}
          gl={{
            preserveDrawingBuffer: true,
            antialias: true,
            alpha: false,
          }}
        >
          <color attach="background" args={[c.surface]} />
          <ambientLight intensity={1.0} />
          <directionalLight position={[0, 5, 10]} intensity={2.0} />
          <directionalLight position={[0, 5, -10]} intensity={1.5} />
          <directionalLight position={[10, 3, 0]} intensity={0.8} />
          
          <OrbitControls
            ref={orbitControlsRef}
            target={[0, (BODY_BOUNDS.yMin + BODY_BOUNDS.yMax) / 2, 0]}
            enableDamping
            dampingFactor={0.25}
            minDistance={2.0}
            maxDistance={6.0}
            enablePan={false}
          />

          <Suspense fallback={null}>
            <V2CostumeDemo
              inventoryTemplates={inventoryTemplates}
              onTemplateError={onTemplateError}
              bodyType={bodyType}
              enabledPieces={enabledPieces}
              pieceColors={pieceColors}
              pieceStyles={pieceStyles}
              ghostPieces={ghostPieces}
              debugMode={debugMode}
              onDebugInfo={onDebugInfo}
              onReady={onBodyReady}
            />
          </Suspense>

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]}>
            <planeGeometry args={[10, 10]} />
            <meshStandardMaterial color={c.border} opacity={0.3} transparent />
          </mesh>
        </Canvas>
        </ErrorBoundary>
        {loadedBody !== bodyType ? <View pointerEvents="none" style={styles.loading}><ActivityIndicator color={c.primary} /><Text style={{ ...typography.body, color: c.text }}>Loading 3D body...</Text></View> : null}
      </View>
      {controlsHeader}
      {showCameraControls ? <SegmentedControl label="Model view" selected={cameraPosition} options={[
        { id: 'front', label: 'Front' }, { id: 'side', label: 'Side' }, { id: 'back', label: 'Back' },
      ]} onChange={position => handleCameraPositionChange(position as 'front' | 'side' | 'back')} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { position: 'absolute', top: spacing.sm, left: spacing.sm, flexDirection: 'row', gap: spacing.sm },
  container: { flex: 1, gap: spacing.sm },
  canvasContainer: { flex: 1, minHeight: 300 },
});
