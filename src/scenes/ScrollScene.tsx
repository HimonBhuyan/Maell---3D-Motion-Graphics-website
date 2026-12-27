import { Component, Suspense, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GalleryMediaItem } from '../data/galleryData';
import { scrollStore } from '../hooks/useScrollProgress';
import { THEME_PRESETS } from '../hooks/useTheme';
import { AtmosphereController } from './AtmosphereController';
import { CameraRig } from './CameraRig';
import { FinaleOrbitalEmblem, OrbitalEmblem } from './OrbitalEmblem';
import { ParticleSystem } from './ParticleSystem';
import { PostEffects } from './PostEffects';
import { SceneTransitions } from './SceneTransitions';

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Detects mobile or low-power devices so multi-pass post-processing is skipped
 * in favor of crisp single-pass 60 FPS rendering of all custom GLSL shaders.
 */
function detectLowPowerTier(): boolean {
  if (typeof window === 'undefined') return false;
  const isSmallScreen = window.innerWidth < 768;
  const lowCores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4;
  return isSmallScreen || lowCores;
}

/**
 * Branded ambient backdrop fallback shown if WebGL is unavailable or context is lost.
 */
function WebGLFallbackBackdrop() {
  return (
    <div
      aria-label="Maello ambient visual fallback"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080a08]"
    >
      <div className="absolute -top-32 -right-32 h-[540px] w-[540px] rounded-full border border-[#17a967]/30 bg-[#113b29]/25" />
      <div className="absolute -top-12 -right-12 h-[380px] w-[380px] rounded-full border border-[#ddb653]/40" />
      <div className="absolute top-16 right-16 h-[180px] w-[180px] rounded-full bg-[#ddb653]/80 blur-[2px]" />
      <div className="absolute -bottom-40 -left-32 h-[480px] w-[480px] rounded-full border border-[#17a967]/25 bg-[#113b29]/20" />
    </div>
  );
}

interface BoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Dynamic lights following the camera along the Z-corridor and shifting intensity
 * with GSAP scroll cues & live selected theme, plus a cursor-tracking 3D specular
 * rim light that glides across brushed titanium, OLED displays, and gold bevels.
 */
function DynamicLighting() {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyDirRef = useRef<THREE.DirectionalLight>(null);
  const rimDirRef = useRef<THREE.DirectionalLight>(null);
  const goldLightRef = useRef<THREE.PointLight>(null);
  const emeraldLightRef = useRef<THREE.PointLight>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);
  const tempColor = useRef(new THREE.Color());

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { cinema, pointer, reducedMotion, theme } = scrollStore;
    const { goldLight, emeraldLight } = cinema;
    const presetLight = (THEME_PRESETS[theme] ?? THEME_PRESETS.obsidian).lighting;
    const colorAlpha = 1 - Math.exp(-4.5 * dt);
    const cam = state.camera;

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.damp(
        ambientRef.current.intensity,
        presetLight.ambient,
        4.5,
        dt
      );
    }

    if (keyDirRef.current) {
      tempColor.current.set(presetLight.keyColor);
      keyDirRef.current.color.lerp(tempColor.current, colorAlpha);
    }

    if (rimDirRef.current) {
      tempColor.current.set(presetLight.rimColor);
      rimDirRef.current.color.lerp(tempColor.current, colorAlpha);
    }

    if (goldLightRef.current) {
      goldLightRef.current.position.set(
        cam.position.x + 5.5,
        cam.position.y + 4.2,
        cam.position.z - 2.5
      );
      goldLightRef.current.intensity = THREE.MathUtils.damp(
        goldLightRef.current.intensity,
        goldLight * 18,
        4,
        dt
      );
      tempColor.current.set(presetLight.primaryPoint);
      goldLightRef.current.color.lerp(tempColor.current, colorAlpha);
    }

    if (emeraldLightRef.current) {
      emeraldLightRef.current.position.set(
        cam.position.x - 5.5,
        cam.position.y - 2.6,
        cam.position.z - 4.5
      );
      emeraldLightRef.current.intensity = THREE.MathUtils.damp(
        emeraldLightRef.current.intensity,
        emeraldLight * 16,
        4,
        dt
      );
      tempColor.current.set(presetLight.secondaryPoint);
      emeraldLightRef.current.color.lerp(tempColor.current, colorAlpha);
    }

    if (cursorLightRef.current) {
      const targetX = cam.position.x + (reducedMotion ? 0 : pointer.x * 4.2);
      const targetY = cam.position.y + (reducedMotion ? 0.5 : pointer.y * 2.8);
      const targetZ = cam.position.z - 3.8;
      cursorLightRef.current.position.x = THREE.MathUtils.damp(
        cursorLightRef.current.position.x,
        targetX,
        7,
        dt
      );
      cursorLightRef.current.position.y = THREE.MathUtils.damp(
        cursorLightRef.current.position.y,
        targetY,
        7,
        dt
      );
      cursorLightRef.current.position.z = THREE.MathUtils.damp(
        cursorLightRef.current.position.z,
        targetZ,
        7,
        dt
      );
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.24} />
      <directionalLight ref={keyDirRef} position={[6, 8, 6]} intensity={1.25} color="#fff4d6" />
      <directionalLight ref={rimDirRef} position={[-6, 4.5, -5]} intensity={0.68} color="#cce8da" />
      <pointLight ref={goldLightRef} color="#ddb653" distance={30} decay={2} intensity={24} />
      <pointLight ref={emeraldLightRef} color="#17a967" distance={30} decay={2} intensity={16} />
      <pointLight ref={cursorLightRef} color="#fff2cf" distance={14} decay={2} intensity={10} />
    </>
  );
}

export interface ScrollSceneProps {
  onSelectService?: (index: number) => void;
  onSelectMedia?: (item: GalleryMediaItem) => void;
  onCanvasReady?: () => void;
}

/**
 * Full-viewport fixed WebGL canvas driving the continuous 8-scene 3D multiverse film,
 * with automatic mobile/low-power GPU tiering for sustained 60 FPS.
 */
export function ScrollScene({ onSelectService, onSelectMedia, onCanvasReady }: ScrollSceneProps) {
  const [webglAvailable] = useState(detectWebGLSupport);
  const [lowPowerTier] = useState(detectLowPowerTier);
  const [contextLost, setContextLost] = useState(false);
  const [dpr, setDpr] = useState(() => (detectLowPowerTier() ? 1.2 : 1.5));

  if (!webglAvailable || contextLost) {
    return <WebGLFallbackBackdrop />;
  }

  return (
    <WebGLErrorBoundary fallback={<WebGLFallbackBackdrop />}>
      <div className="fixed inset-0 z-0 h-screen w-screen">
        <Canvas
          dpr={dpr}
          camera={{ position: [0.25, 0.16, 6.4], fov: 42, near: 0.1, far: 165 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          onCreated={({ gl }) => {
            onCanvasReady?.();
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
            canvas.addEventListener('webglcontextrestored', handleRestored, false);
          }}
        >
          <PerformanceMonitor
            onDecline={() => setDpr(1)}
            onIncline={() =>
              setDpr(Math.min(window.devicePixelRatio || 1.5, lowPowerTier ? 1.25 : 1.75))
            }
          />

          <color attach="background" args={['#080a08']} />
          <fog attach="fog" args={['#080a08', 11, 36]} />

          <AtmosphereController />
          <DynamicLighting />

          <Environment resolution={256} frames={1}>
            {/* Narrow high-contrast studio overhead specular strip for crisp automotive/hardware glare */}
            <Lightformer
              form="rect"
              intensity={3.5}
              color="#fff8e8"
              position={[0, 7.5, 1.5]}
              scale={[10, 1.35, 1]}
              target={[0, 0, 0]}
            />
            {/* Warm champagne studio key softbox */}
            <Lightformer
              form="rect"
              intensity={3.6}
              color="#ffebc0"
              position={[6.5, 4.5, 5]}
              scale={[5.5, 3.2, 1]}
              target={[0, 0, 0]}
            />
            {/* Emerald signature rim light ring */}
            <Lightformer
              form="ring"
              intensity={2.4}
              color="#17a967"
              position={[-6.5, -2.5, 1.5]}
              scale={5.5}
              target={[0, 0, 0]}
            />
            {/* Cool crisp photographic rim fill */}
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#e4f5ed"
              position={[-6, 4, -5]}
              scale={[3.5, 7, 1]}
              target={[0, 0, 0]}
            />
            {/* Deep subtle forest floor bounce for rich metallic contrast */}
            <Lightformer
              form="rect"
              intensity={0.24}
              color="#0c1b14"
              position={[0, -7, 0]}
              scale={[14, 14, 1]}
              target={[0, 0, 0]}
            />
          </Environment>

          <Suspense fallback={null}>
            <CameraRig />
            <OrbitalEmblem />
            <ParticleSystem />
            <SceneTransitions onSelectService={onSelectService} onSelectMedia={onSelectMedia} />
            <FinaleOrbitalEmblem />
            {!lowPowerTier && <PostEffects />}
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}

export default ScrollScene;
