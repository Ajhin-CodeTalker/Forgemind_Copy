/**
 * V2 Costume Demo Component
 *
 * Renders runtime-derived costume pieces on V2 bodies.
 * Pieces are built from the body mesh at runtime (no asset pipeline).
 *
 * COSTUME-1: Visible result first.
 */

import React, { useEffect, useRef, useMemo, useState, useCallback, Suspense } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { AccessibilityInfo, Platform } from 'react-native';
import * as THREE from 'three';
import { useGLTF } from './threeRuntime';
import { Asset } from 'expo-asset';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { getCostumeBodyAsset } from '../config/bodyAssets';
import { BaseBodySelection } from '../constants/bodyType';
import { BlenderGarmentLoader } from './BlenderGarmentLoader';
import { BlenderWigLoader } from './BlenderWigLoader';
import { TemplateAttachment } from './DemoTemplateViewer';
import type { DemoTemplate } from '../data/demoTemplates.generated';
import { selectWig, instantiateWig, disposeWig, updateWigSway } from '../utils/blenderWigs';
import wigConfig from '../data/wigConfig.json';
import { selectBlenderGarment, instantiateGarment, disposeGarment, hiddenGarmentSlots } from '../utils/blenderGarments';
import {
  buildCostumePiece,
  setPieceColor,
  disposeCachedPieces,
  computePieceDebugInfo,
  type PieceDefinition,
  type CostumePiecesData,
  type PieceDebugInfo,
} from '../utils/costumeBuilder';

// Import the pieces data
const costumePiecesData: CostumePiecesData = require('../data/costumePieces.json');

interface V2CostumeDemoProps {
  inventoryTemplates?: { slot: string; entry: DemoTemplate; color?: string }[];
  onTemplateError?: (message: string) => void;
  bodyType: BaseBodySelection;
  enabledPieces: Set<string>;
  pieceColors: Map<string, string>;
  pieceStyles?: Map<string, Record<string, string>>;
  ghostPieces?: Set<string>;
  debugMode?: boolean;
  onDebugInfo?: (info: Map<string, PieceDebugInfo>) => void;
  onReady?: () => void;
  onAssetDiagnostics?: (info: string) => void;
  showcaseEntries?: { id: string; category: string; existingWigFile?: string }[];
}

/**
 * Renders costume pieces on the V2 body.
 * Builds pieces on mount and when bodyType or enabledPieces change.
 */
const DEBUG_COLORS = [
  '#FF0000', // red - top
  '#00FF00', // green - bottom
  '#0000FF', // blue - shoes
  '#FFFF00', // yellow - gloves
  '#FF00FF', // magenta - wig
  '#00FFFF', // cyan - belt
];

export default function V2CostumeDemo({
  inventoryTemplates = [],
  onTemplateError,
  bodyType,
  enabledPieces,
  pieceColors,
  pieceStyles = new Map(),
  ghostPieces,
  debugMode = false,
  onDebugInfo,
  onReady,
  onAssetDiagnostics,
  showcaseEntries = [],
}: V2CostumeDemoProps) {
  const bodyAsset = getCostumeBodyAsset(bodyType);
  const uri = Asset.fromModule(bodyAsset.glb).uri;
  const gltf = useGLTF(uri) as any;
  const contract = bodyAsset.contract;

  const scene = useThree((state) => state.scene);
  const pieceMeshesRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const [loadedGarments, setLoadedGarments] = useState<Map<string, THREE.Object3D>>(() => new Map());
  const onGarmentLoaded = useCallback((file: string, loaded: THREE.Object3D) => {
    setLoadedGarments(previous => previous.get(file) === loaded ? previous : new Map(previous).set(file, loaded));
  }, []);
  const requestedGarments = costumePiecesData.pieces
    .filter(piece => piece.supported !== false && enabledPieces.has(piece.id))
    .map(piece => selectBlenderGarment(piece.id, bodyType, pieceStyles.get(piece.id)))
    .filter((entry): entry is NonNullable<typeof entry> => !!entry);
  const hiddenSlots = hiddenGarmentSlots(requestedGarments, new Set(loadedGarments.keys()));
  const requestedWig = enabledPieces.has('wig') ? selectWig(bodyType, pieceStyles.get('wig')) : undefined;
  const [loadedWigs, setLoadedWigs] = useState<Map<string, THREE.Object3D>>(() => new Map());
  const onWigLoaded = useCallback((file: string, loaded: THREE.Object3D) => {
    setLoadedWigs(previous => previous.get(file) === loaded ? previous : new Map(previous).set(file, loaded));
  }, []);
  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (active) setReducedMotion(value); }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    return () => { active = false; subscription.remove(); };
  }, []);
  const swayEnabled = !reducedMotion && (pieceStyles.get('wig')?.sway ?? (wigConfig.sway.defaultOn ? 'on' : 'off')) === 'on';
  useFrame(({ clock }, delta) => {
    const wig = pieceMeshesRef.current.get('wig');
    if (wig?.userData.blenderWig) updateWigSway(wig, clock.elapsedTime, delta, swayEnabled);
  });
  const debugPointsRef = useRef<Map<string, THREE.Points>>(new Map());

  // Find body scene root
  const bodyScene = useMemo(() => {
    const result = clone(gltf.scene);
    if (bodyType === 'female') {
      const bodies: THREE.SkinnedMesh[] = [];
      result.traverse(node => {
        const mesh = node as THREE.SkinnedMesh;
        if (mesh.isSkinnedMesh && mesh.skeleton.bones.length === 23) bodies.push(mesh);
      });
      if (bodies.length === 1) result.traverse(node => {
        if ((node as THREE.Mesh).isMesh && node !== bodies[0]) node.visible = false;
      });
    }
    return result;
  }, [gltf, bodyType]);

  // Development-only scene probe for live evidence; no production state or frame work.
  useEffect(() => {
    if (!__DEV__ || Platform.OS !== 'web' || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    const target = window;
    const inspect = (event: Event) => (event as CustomEvent).detail?.capture?.(bodyScene);
    target.addEventListener('forge:inspect-wigs', inspect);
    return () => {
      if (typeof target.removeEventListener === 'function') target.removeEventListener('forge:inspect-wigs', inspect);
    };
  }, [bodyScene]);

  useEffect(() => {
    if (!contract) {
      console.warn('[V2CostumeDemo] No contract found for body');
      return;
    }

    // Clean up old pieces and debug points
    pieceMeshesRef.current.forEach((mesh) => {
      bodyScene.remove(mesh);
      if (mesh.userData.blenderGarment) disposeGarment(mesh);
      if (mesh.userData.blenderWig) disposeWig(mesh);
    });
    pieceMeshesRef.current.clear();
    
    debugPointsRef.current.forEach((points) => {
      bodyScene.remove(points);
      points.geometry.dispose();
      if (Array.isArray(points.material)) {
        points.material.forEach(m => m.dispose());
      } else {
        points.material.dispose();
      }
    });
    debugPointsRef.current.clear();

    // Collect debug info
    const debugInfo = new Map<string, PieceDebugInfo>();

    // Build enabled pieces
    for (let pieceIdx = 0; pieceIdx < costumePiecesData.pieces.length; pieceIdx++) {
      const pieceDef = costumePiecesData.pieces[pieceIdx];
      
      if (pieceDef.supported !== false && enabledPieces.has(pieceDef.id) && !hiddenSlots.has(pieceDef.id)) {
        try {
          // Compute debug info before building
          const info = computePieceDebugInfo(bodyScene, contract, pieceDef, costumePiecesData);
          if (info) {
            debugInfo.set(pieceDef.id, info);
            
            // In debug mode, render missing vertices as red points (top and wig only)
            if (debugMode && (pieceDef.id === 'top' || pieceDef.id === 'wig') && info.missingVertexPositions && info.missingVertexPositions.length > 0) {
              const pointsGeometry = new THREE.BufferGeometry();
              pointsGeometry.setAttribute('position', new THREE.BufferAttribute(info.missingVertexPositions, 3));
              
              const pointsMaterial = new THREE.PointsMaterial({
                color: 0xff0000,
                size: 0.005,
                sizeAttenuation: true,
              });
              
              const points = new THREE.Points(pointsGeometry, pointsMaterial);
              bodyScene.add(points);
              debugPointsRef.current.set(`${pieceDef.id}-missing`, points);
              
              // Log missing vertex details
              console.log(`[${pieceDef.id}] Missing ${info.missingVertexPositions.length / 3} vertices:`);
              if (info.missingVertexInfo && info.missingVertexInfo.length <= 20) {
                // Log details for first 20 missing vertices
                const sampleCount = Math.min(20, info.missingVertexInfo.length);
                for (let i = 0; i < sampleCount; i++) {
                  const v = info.missingVertexInfo[i];
                  console.log(`  v${v.index}: bone=${v.dominantBone}, reason=${v.reason}`);
                }
                if (info.missingVertexInfo.length > 20) {
                  console.log(`  ... and ${info.missingVertexInfo.length - 20} more`);
                }
              } else if (info.missingVertexInfo) {
                // Summarize by reason
                const reasonCounts = new Map<string, number>();
                for (const v of info.missingVertexInfo) {
                  const key = v.reason.includes('y-band') ? 'y-band' : v.reason.includes('weight') ? 'weight' : 'clip/2-of-3';
                  reasonCounts.set(key, (reasonCounts.get(key) || 0) + 1);
                }
                console.log(`  Summary by reason:`);
                reasonCounts.forEach((count, reason) => {
                  console.log(`    ${reason}: ${count} vertices`);
                });
              }
            }
          }

          // Use debug color or user color
          const color = debugMode ? DEBUG_COLORS[pieceIdx % DEBUG_COLORS.length] : pieceColors.get(pieceDef.id);
          const style = pieceStyles.get(pieceDef.id);
          const wigEntry = pieceDef.id === 'wig' ? selectWig(bodyType, style) : undefined;
          const loadedWig = wigEntry ? loadedWigs.get(wigEntry.file) : undefined;
          if (loadedWig && wigEntry) {
            try {
              const instance = instantiateWig(loadedWig, bodyScene, contract.attach.wig[0], color ?? pieceDef.defaultColor, ghostPieces?.has(pieceDef.id));
              instance.userData.wigId = wigEntry.id;
              pieceMeshesRef.current.set(pieceDef.id, instance);
              continue;
            } catch (error) {
              if (__DEV__) console.debug('[wig attachment unavailable]', error);
            }
          }
          const entry = selectBlenderGarment(pieceDef.id, bodyType, style);
          const loaded = entry?.status === 'ready' && entry.file ? loadedGarments.get(entry.file) : undefined;
          if (loaded && entry) {
            try {
              const instance = instantiateGarment(loaded, color ?? entry.defaultColor, ghostPieces?.has(pieceDef.id), bodyScene);
              // Both exports use the V2 model coordinate frame. Preserve authored TRS.
              bodyScene.add(instance);
              pieceMeshesRef.current.set(pieceDef.id, instance);
              continue;
            } catch (error) {
              if (__DEV__) console.debug('[garment attachment unavailable]', error);
            }
          }

          // Never present a generated body-region copy as the selected V3 shirt.
          if (bodyType === 'female' && entry?.id === 'top-tshirt') continue;
          
          const mesh = buildCostumePiece(
            bodyScene,
            contract,
            pieceDef,
            costumePiecesData,
            color,
            style ? { style } : undefined
          );
          if (pieceDef.id === 'wig') mesh.userData.proceduralWig = true;
          
          // Add to body scene (same transform as body)
          const ghost = ghostPieces?.has(pieceDef.id) ?? false;
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach(material => { material.transparent = ghost; material.opacity = ghost ? 0.42 : 1; material.depthWrite = !ghost; material.needsUpdate = true; });
          mesh.userData.targetGhost = ghost;
          bodyScene.add(mesh);
          pieceMeshesRef.current.set(pieceDef.id, mesh);
        } catch (error) {
          console.error(`[V2CostumeDemo] Failed to build piece ${pieceDef.id}:`, error);
          // Still collect debug info on failure
          const info = computePieceDebugInfo(bodyScene, contract, pieceDef, costumePiecesData);
          if (info) {
            debugInfo.set(pieceDef.id, { ...info, triangleCount: 0 });
          }
        }
      }
    }

    // Report debug info
    if (onDebugInfo && debugInfo.size > 0) {
      onDebugInfo(debugInfo);
    }

    onReady?.();

    if (__DEV__ && onAssetDiagnostics && bodyType === 'female') {
      let bodyMesh: THREE.SkinnedMesh | undefined;
      let bodyMeshes = 0;
      gltf.scene.traverse((node: THREE.Object3D) => { if ((node as THREE.Mesh).isMesh) bodyMeshes++; });
      bodyScene.traverse(node => {
        if ((node as THREE.SkinnedMesh).isSkinnedMesh && node.name === 'Body001') bodyMesh = node as THREE.SkinnedMesh;
      });
      const garment = pieceMeshesRef.current.get('top');
      let garmentMesh: THREE.SkinnedMesh | undefined;
      let garmentMeshes = 0;
      garment?.traverse(node => { if ((node as THREE.Mesh).isMesh) garmentMeshes++; if ((node as THREE.SkinnedMesh).isSkinnedMesh) garmentMesh = node as THREE.SkinnedMesh; });
      const shirtEntry = requestedGarments.find(entry => entry.id === 'top-tshirt');
      onAssetDiagnostics([
        `Body GLB: assets/models/3D_Model_Female_V3_rigged.glb`,
        `Resolved body URI: ${uri}`,
        `Body mesh: ${bodyMesh?.name ?? 'not found'}; armature: ${bodyMesh?.parent?.name ?? 'not found'}; bones: ${bodyMesh?.skeleton.bones.length ?? 0}`,
        `Loaded body scene meshes: ${bodyMeshes}; attached top meshes: ${garmentMeshes}`,
        `Garment GLB: ${shirtEntry?.file ?? 'not requested'}`,
        `Garment mesh: ${garmentMesh?.name ?? (shirtEntry ? 'not attached / loading or failed' : 'not attached')}`,
        `Shared skeleton: ${garmentMesh && bodyMesh ? String(garmentMesh.skeleton === bodyMesh.skeleton) : 'not attached'}`,
      ].join('\n'));
    }

    return () => {
      pieceMeshesRef.current.forEach(mesh => {
        bodyScene.remove(mesh);
        if (mesh.userData.blenderGarment) disposeGarment(mesh);
        if (mesh.userData.blenderWig) disposeWig(mesh);
      });
      pieceMeshesRef.current.clear();
      disposeCachedPieces(bodyScene);
      
      // Clean up debug points
      debugPointsRef.current.forEach((points) => {
        points.geometry.dispose();
        if (Array.isArray(points.material)) {
          points.material.forEach(m => m.dispose());
        } else {
          points.material.dispose();
        }
      });
      debugPointsRef.current.clear();
    };
  }, [bodyType, ghostPieces, enabledPieces, pieceColors, pieceStyles, debugMode, contract, bodyScene, scene, onDebugInfo, onReady, onAssetDiagnostics, uri, loadedGarments, loadedWigs]);

  // Update colors without rebuilding geometry (skip in debug mode)
  useEffect(() => {
    if (!debugMode) {
      pieceColors.forEach((color, pieceId) => {
        if (enabledPieces.has(pieceId)) {
          setPieceColor(bodyScene, pieceId, color);
        }
      });
    }
  }, [pieceColors, enabledPieces, bodyScene, debugMode]);

  return <>
    <primitive object={bodyScene} dispose={null} />
    {requestedGarments.map(entry => <BlenderGarmentLoader key={`${bodyType}:${entry.id}`} entry={entry} onLoad={onGarmentLoaded} />)}
    {requestedWig && <BlenderWigLoader key={requestedWig.id} entry={requestedWig} onLoad={onWigLoaded} />}
    {inventoryTemplates.map(piece => <TemplateAttachment key={piece.slot} scene={bodyScene} entry={piece.entry} color={piece.color} onError={onTemplateError ?? (() => {})} />)}
  </>;
}
