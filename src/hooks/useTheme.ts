import { useCallback, useEffect, useState } from 'react';

export type ThemeId = 'obsidian' | 'ivory' | 'midnight' | 'crimson';

export interface ThemePreset {
  id: ThemeId;
  label: string;
  subtitle: string;
  isLight: boolean;
  swatchBg: string;
  swatchPrimary: string;
  swatchSecondary: string;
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
  },
  ivory: {
    id: 'ivory',
    label: 'Ivory Atelier',
    subtitle: 'Warm daylight editorial',
    isLight: true,
    swatchBg: '#F4F1EA',
    swatchPrimary: '#A87B1F',
    swatchSecondary: '#116B43',
  },
  midnight: {
    id: 'midnight',
    label: 'Royal Midnight',
    subtitle: 'Deep navy & champagne gold',
    isLight: false,
    swatchBg: '#070B14',
    swatchPrimary: '#E6C267',
    swatchSecondary: '#38BDF8',
  },
  crimson: {
    id: 'crimson',
    label: 'Noir Crimson',
    subtitle: 'Velvet obsidian & rose gold',
    isLight: false,
    swatchBg: '#0D0709',
    swatchPrimary: '#E4B48C',
    swatchSecondary: '#D9465F',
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
 * Manages Maello's luxury multi-theme palette across CSS variables and localStorage.
 */
export function useTheme(): ThemeController {
  const [theme, setThemeState] = useState<ThemeId>(getInitialTheme);

  useEffect(() => {
    applyThemeToDocument(theme);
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
