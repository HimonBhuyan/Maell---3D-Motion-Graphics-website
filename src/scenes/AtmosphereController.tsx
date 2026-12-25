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
      { progress: 0.0, color: new THREE.Color('#080a08') }, // Hero: Obsidian
      { progress: 0.18, color: new THREE.Color('#081611') }, // Intro: Obsidian & Emerald
      { progress: 0.34, color: new THREE.Color('#09130f') }, // Services: Deep Forest Slate
      { progress: 0.49, color: new THREE.Color('#0b2419') }, // Performance: Deep Emerald Forest
      { progress: 0.63, color: new THREE.Color('#0b1713') }, // Content: Dark Emerald & Charcoal
      { progress: 0.76, color: new THREE.Color('#0e1412') }, // Build & Design: Dark Chrome & Forest
      { progress: 0.87, color: new THREE.Color('#0a120f') }, // Process Corridor: Obsidian Forest
      { progress: 0.97, color: new THREE.Color('#191208') }, // Contact: Warm Amber & Obsidian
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
