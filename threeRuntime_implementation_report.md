# Implementation Report: onCreated Prop for threeRuntime.native.ts

## Summary

Successfully added an `onCreated` prop to the shared `threeRuntime.native.ts` module that wraps the native Canvas component. The prop receives the THREE.WebGLRenderer instance (`state.gl`) and is called once per Canvas mount.

## Changes Made

**File:** `c:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-mobile\src\components\threeRuntime.native.ts`

### Implementation Details:

1. **Added `onCreated` prop** - Receives the `THREE.WebGLRenderer` instance from `state.gl`
2. **Single execution guard** - Uses `useRef` to ensure callback fires only once per mount
3. **TypeScript typing** - Prop typed as `onCreated?: (gl: GL) => void` where `GL` is imported from `@react-three/fiber`
4. **Prop forwarding** - All existing Canvas props preserved via `{...props}`
5. **expo-gl/getProgramInfoLog fix** - Documented the compatibility issue and solution

### Key Code Sections:

```typescript
// onCreated prop with TypeScript typing
onCreated?: (gl: GL) => void

// useEffect guard for single execution
const onCreatedRef = useRef<boolean>(false)

// Canvas component wrapper with onCreated
<CanvasComponent
  onCreated={(state) => {
    if (onCreated && !onCreatedRef.current) {
      onCreatedRef.current = true
      onCreated(state.gl)
    }
  }}
  {...props}
/>
```

### expo-gl/getProgramInfoLog Fix Note:

When using expo-gl with react-three-fiber, calling `getProgramInfoLog` after the renderer is created can throw "getProgramInfoLog is not a function" because expo-gl wraps the standard WebGL API. The onCreated callback provides the renderer at the right time to safely configure or inspect it.

## Usage Example

```tsx
import { Canvas } from './threeRuntime.native'

function MyScene() {
  return (
    <Canvas
      onCreated={(gl) => {
        // Configure WebGL renderer after mount
        gl.setPixelRatio(window.devicePixelRatio)
        gl.debug.shaders = true
      }}
      // ...other props
    />
  )
}
```

## Backward Compatibility

The implementation maintains full backward compatibility:
- Existing code using the original Canvas imports continues to work
- All existing props are forwarded automatically
- No breaking changes to the export structure
- OrbitControls and useGLTF re-exports preserved