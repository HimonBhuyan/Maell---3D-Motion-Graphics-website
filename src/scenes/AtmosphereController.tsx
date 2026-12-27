import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollStore } from '../hooks/useScrollProgress';

interface AtmosphereStop {
  progress: number;
  color: THREE.Color;
}

/**
 * Smoothly interpolates Three.js scene background and atmospheric fog colours
 * across Maello's eight scroll-driven chapters.
 */
export function AtmosphereController() {
  const currentColor = useRef(new THREE.Color('#080a08'));
  const targetColor = useRef(new THREE.Color('#080a08'));

  const stops = useMemo<AtmosphereStop[]>(
    () => [
      { progress: 0.0, color: new THREE.Color('#080a08') }, // 01 Hero: Obsidian
      { progress: 0.125, color: new THREE.Color('#081611') }, // 02 Who We Are: Obsidian & Emerald
      { progress: 0.25, color: new THREE.Color('#09130f') }, // 03 Services: Deep Forest Slate
      { progress: 0.375, color: new THREE.Color('#0b2419') }, // 04 Performance: Deep Emerald Forest
      { progress: 0.5, color: new THREE.Color('#0b1713') }, // 05 Content: Dark Emerald & Charcoal
      { progress: 0.625, color: new THREE.Color('#0e1412') }, // 06 Build & Design: Dark Chrome & Forest
      { progress: 0.75, color: new THREE.Color('#0a120f') }, // 07 Process Corridor: Obsidian Forest
      { progress: 0.875, color: new THREE.Color('#131109') }, // 08 Reviews: Warm Obsidian Gold
      { progress: 1.0, color: new THREE.Color('#191208') }, // 09 Contact: Warm Amber & Obsidian
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = THREE.MathUtils.clamp(scrollStore.cinema.progress, 0, 1);

    let lower = stops[0];
    let upper = stops[stops.length - 1];

    for (let i = 0; i < stops.length - 1; i++) {
      if (p >= stops[i].progress && p <= stops[i + 1].progress) {
        lower = stops[i];
        upper = stops[i + 1];
        break;
      }
    }

    const span = Math.max(0.0001, upper.progress - lower.progress);
    const localT = THREE.MathUtils.clamp((p - lower.progress) / span, 0, 1);
    targetColor.current.lerpColors(lower.color, upper.color, localT);

    const alpha = 1 - Math.exp(-3.8 * dt);
    currentColor.current.lerp(targetColor.current, alpha);

    if (state.scene.background instanceof THREE.Color) {
      state.scene.background.copy(currentColor.current);
    }
    if (state.scene.fog instanceof THREE.Fog) {
      state.scene.fog.color.copy(currentColor.current);
    }
  });

  return null;
}
