import { useCallback, useEffect, useState } from 'react';
import { setThemeStore } from './useScrollProgress';

export type ThemeId = 'obsidian' | 'ivory' | 'midnight' | 'crimson';

export interface ThemePreset {
  id: ThemeId;
  label: string;
  subtitle: string;
  isLight: boolean;
  swatchBg: string;
  swatchPrimary: string;
  swatchSecondary: string;
  /** 8-chapter 3D WebGL background & fog hex stops matching scroll progress [0..1]. */
  atmosphereStops: readonly [string, string, string, string, string, string, string, string];
  /** 3D dynamic lighting colors & intensities tuned per theme. */
  lighting: {
    ambient: number;
    keyColor: string;
    rimColor: string;
    primaryPoint: string;
    secondaryPoint: string;
    vignetteDarkness: number;
  };
}

export const THEME_PRESETS: Record<ThemeId, ThemePreset> = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Emerald',
    subtitle: 'Signature Maello gold & forest',
    isLight: false,
    swatchBg: '#080A08',
    swatchPrimary: '#DDB653',
    swatchSecondary: '#17A967',
    atmosphereStops: [
      '#080a08',
      '#081611',
      '#09130f',
      '#0b2419',
      '#0b1713',
      '#0e1412',
      '#0a120f',
      '#191208',
    ],
    lighting: {
      ambient: 0.24,
      keyColor: '#fff4d6',
      rimColor: '#cce8da',
      primaryPoint: '#ddb653',
      secondaryPoint: '#17a967',
      vignetteDarkness: 0.58,
    },
  },
  ivory: {
    id: 'ivory',
    label: 'Ivory Atelier',
    subtitle: 'Daylight museum porcelain & gold',
    isLight: true,
    swatchBg: '#F4F1EA',
    swatchPrimary: '#A87B1F',
    swatchSecondary: '#116B43',
    atmosphereStops: [
      '#ede8dd',
      '#e4ece6',
      '#eae6dc',
      '#dfebe4',
      '#ece8df',
      '#e6eae7',
      '#e5e8e2',
      '#f1e8d4',
    ],
    lighting: {
      ambient: 0.78,
      keyColor: '#ffffff',
      rimColor: '#d9eee3',
      primaryPoint: '#d4a33b',
      secondaryPoint: '#17a967',
      vignetteDarkness: 0.2,
    },
  },
  midnight: {
    id: 'midnight',
    label: 'Royal Midnight',
    subtitle: 'Cosmic sapphire & champagne',
    isLight: false,
    swatchBg: '#070B14',
    swatchPrimary: '#E6C267',
    swatchSecondary: '#38BDF8',
    atmosphereStops: [
      '#070b14',
      '#091426',
      '#0a1220',
      '#0b1e36',
      '#0c1628',
      '#0e1522',
      '#09111f',
      '#18130b',
    ],
    lighting: {
      ambient: 0.26,
      keyColor: '#f5f0df',
      rimColor: '#bae6fd',
      primaryPoint: '#e6c267',
      secondaryPoint: '#38bdf8',
      vignetteDarkness: 0.58,
    },
  },
  crimson: {
    id: 'crimson',
    label: 'Noir Crimson',
    subtitle: 'Velvet obsidian & rose gold',
    isLight: false,
    swatchBg: '#0D0709',
    swatchPrimary: '#E4B48C',
    swatchSecondary: '#D9465F',
    atmosphereStops: [
      '#0d0709',
      '#1a0c11',
      '#160b0f',
      '#240e16',
      '#180c10',
      '#140d10',
      '#13090c',
      '#1c110c',
    ],
    lighting: {
      ambient: 0.26,
      keyColor: '#ffece0',
      rimColor: '#f5c2cd',
      primaryPoint: '#e4b48c',
      secondaryPoint: '#d9465f',
      vignetteDarkness: 0.6,
    },
  },
};

export const THEME_LIST: ReadonlyArray<ThemePreset> = [
  THEME_PRESETS.obsidian,
  THEME_PRESETS.ivory,
  THEME_PRESETS.midnight,
  THEME_PRESETS.crimson,
];

const STORAGE_KEY = 'maello_theme';

function isValidTheme(value: unknown): value is ThemeId {
  return value === 'obsidian' || value === 'ivory' || value === 'midnight' || value === 'crimson';
}

function getInitialTheme(): ThemeId {
  if (typeof window === 'undefined') return 'obsidian';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isValidTheme(saved)) return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'obsidian';
}

function applyThemeToDocument(theme: ThemeId): void {
  if (typeof document === 'undefined') return;
  const preset = THEME_PRESETS[theme];
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = preset.isLight ? 'light' : 'dark';
  const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.content = preset.swatchBg;
  }
}

export interface ThemeController {
  theme: ThemeId;
  preset: ThemePreset;
  setTheme: (next: ThemeId) => void;
}

/**
 * Manages Maello's luxury theme selector across DOM CSS tokens, localStorage,
 * and the imperative R3F scrollStore for real-time 3D scene cross-fading.
 */
export function useTheme(): ThemeController {
  const [theme, setThemeState] = useState<ThemeId>(getInitialTheme);

  useEffect(() => {
    applyThemeToDocument(theme);
    setThemeStore(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  const setTheme = useCallback((next: ThemeId) => {
    setThemeState(next);
  }, []);

  return {
    theme,
    preset: THEME_PRESETS[theme],
    setTheme,
  };
}
