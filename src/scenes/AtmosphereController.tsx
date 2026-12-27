import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollStore } from '../hooks/useScrollProgress';
import { THEME_PRESETS } from '../hooks/useTheme';
import type { ThemeId } from '../hooks/useTheme';

interface AtmosphereStop {
  progress: number;
  color: THREE.Color;
}

const PROGRESS_STOPS = [0.0, 0.143, 0.286, 0.429, 0.571, 0.714, 0.857, 1.0] as const;

/**
 * Smoothly interpolates Three.js scene background and atmospheric fog colours
 * across Maello's eight scroll-driven chapters AND live user-selected themes.
 */
export function AtmosphereController() {
  const currentColor = useRef(new THREE.Color('#080a08'));
  const targetColor = useRef(new THREE.Color('#080a08'));

  const themedStops = useMemo<Record<ThemeId, AtmosphereStop[]>>(() => {
    const build = (id: ThemeId): AtmosphereStop[] =>
      THEME_PRESETS[id].atmosphereStops.map((hex, i) => ({
        progress: PROGRESS_STOPS[i],
        color: new THREE.Color(hex),
      }));

    return {
      obsidian: build('obsidian'),
      ivory: build('ivory'),
      midnight: build('midnight'),
      crimson: build('crimson'),
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = THREE.MathUtils.clamp(scrollStore.cinema.progress, 0, 1);
    const stops = themedStops[scrollStore.theme] ?? themedStops.obsidian;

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

    const alpha = 1 - Math.exp(-4.5 * dt);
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
