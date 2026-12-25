import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import type { ChromaticAberrationEffect } from 'postprocessing';
import * as THREE from 'three';
import { scrollStore } from '../hooks/useScrollProgress';

/**
 * Refined post-processing stack: Bloom, subtle film grain, cinematic vignette,
 * and velocity-responsive Chromatic Aberration strictly gated to Scene 01
 * (ring pass-through) and Scene 07 (process portal corridor).
 */
export function PostEffects() {
  const caRef = useRef<ChromaticAberrationEffect>(null);
  const currentOffset = useRef(0);
  const initialOffset = useMemo(() => new THREE.Vector2(0, 0), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { cinema, velocity, reducedMotion } = scrollStore;
    const p = cinema.progress;

    // Gate chromatic aberration strictly to Scene 01 dive (0.03..0.15) and Scene 07 corridor (0.82..0.93)
    const scene01Gate =
      THREE.MathUtils.smoothstep(p, 0.03, 0.07) * (1 - THREE.MathUtils.smoothstep(p, 0.12, 0.16));
    const scene07Gate =
      THREE.MathUtils.smoothstep(p, 0.81, 0.85) * (1 - THREE.MathUtils.smoothstep(p, 0.9, 0.94));
    const gate = Math.max(scene01Gate, scene07Gate);

    const speedFactor = THREE.MathUtils.clamp(Math.abs(velocity) / 2600, 0, 1);
    const target = reducedMotion ? 0 : gate * (0.00055 + speedFactor * 0.0024);

    currentOffset.current = THREE.MathUtils.damp(currentOffset.current, target, 6, dt);

    if (caRef.current) {
      caRef.current.offset.set(currentOffset.current, currentOffset.current * 0.65);
    }
  });

  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur luminanceThreshold={0.82} intensity={0.44} />
      <ChromaticAberration
        ref={caRef}
        offset={initialOffset}
        radialModulation
        modulationOffset={0.35}
      />
      <Noise opacity={0.025} premultiply blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette eskil={false} offset={0.22} darkness={0.58} />
    </EffectComposer>
  );
}
