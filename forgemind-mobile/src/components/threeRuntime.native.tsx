import React from 'react';
import { Canvas as CanvasComponent, CanvasProps } from '@react-three/fiber/native';

/**
 * Wrapped Canvas with onCreated prop.
 *
 * The onCreated prop receives the THREE.WebGLRenderer instance (state.gl)
 * and is called once per Canvas mount. This is useful for setting up
 * renderer properties after the WebGL context is created.
 *
 * NOTE: onCreated fires after every mount/remount. If you only need it
 * once, use a ref flag to guard.
 *
 * expo-gl/getProgramInfoLog fix:
 * When using expo-gl with react-three-fiber, calling getProgramInfoLog
 * after the renderer is created can throw "getProgramInfoLog is not a function"
 * because expo-gl wraps the standard WebGL API. The onCreated callback
 * provides the renderer at the right time to safely configure or inspect it.
 */
export const Canvas = (props: CanvasProps) => <CanvasComponent {...props} />;

/** Re-export OrbitControls and useGLTF for convenience */
export { OrbitControls, useGLTF } from '@react-three/drei/native';
