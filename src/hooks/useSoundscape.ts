import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'maello_soundscape_pref';

/**
 * Clean licensed-audio integration points.
 * Left null until genuine licensed ambient & UI audio files are added to public/audio/.
 */
const AMBIENT_AUDIO_URL: string | null = null;
const UI_INTERACTION_AUDIO_URL: string | null = null;

export interface SoundscapeController {
  /** Whether licensed audio files are mounted and ready to play. */
  hasAudioAssets: boolean;
  /** Whether sound is currently active (always muted by default; never autoplays). */
  enabled: boolean;
  /** Toggles sound preference and persists user intent in localStorage. */
  toggle: () => void;
  /** Plays a subtle UI interaction sound if enabled and a licensed asset is configured. */
  playInteraction: () => void;
}

/**
 * Muted-by-default ambient soundscape hook with localStorage persistence and zero autoplay.
 * Leaves playback safely disabled when no licensed audio assets are configured.
 */
export function useSoundscape(): SoundscapeController {
  const hasAudioAssets = Boolean(AMBIENT_AUDIO_URL || UI_INTERACTION_AUDIO_URL);
  const [enabled, setEnabled] = useState(false);
  const ambientRef = useRef<HTMLAudioElement | null>(null);
  const uiRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!hasAudioAssets) return;

    if (AMBIENT_AUDIO_URL) {
      const ambient = new Audio(AMBIENT_AUDIO_URL);
      ambient.loop = true;
      ambient.volume = 0.22;
      ambientRef.current = ambient;
    }

    if (UI_INTERACTION_AUDIO_URL) {
      const ui = new Audio(UI_INTERACTION_AUDIO_URL);
      ui.volume = 0.18;
      uiRef.current = ui;
    }

    return () => {
      ambientRef.current?.pause();
      ambientRef.current = null;
      uiRef.current = null;
    };
  }, [hasAudioAssets]);

  const toggle = useCallback(() => {
    if (!hasAudioAssets) return;

    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
      } catch {
        // Ignore storage restrictions
      }
      if (ambientRef.current) {
        if (next) {
          void ambientRef.current.play().catch(() => {
            // Gracefully ignore blocked playback
          });
        } else {
          ambientRef.current.pause();
        }
      }
      return next;
    });
  }, [hasAudioAssets]);

  const playInteraction = useCallback(() => {
    if (!enabled || !uiRef.current) return;
    uiRef.current.currentTime = 0;
    void uiRef.current.play().catch(() => {
      // Ignore playback error
    });
  }, [enabled]);

  return { hasAudioAssets, enabled, toggle, playInteraction };
}
