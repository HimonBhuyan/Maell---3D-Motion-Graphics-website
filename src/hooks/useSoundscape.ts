import { useCallback, useEffect, useRef, useState } from 'react';
import { registerStoryFoley } from '../animations/storyStageStore';

const STORAGE_KEY = 'maello_soundscape_pref';

export interface SoundscapeController {
  /** Procedural Web Audio studio foley is always available without external files. */
  hasAudioAssets: boolean;
  /** Whether sound is currently active (strictly muted by default; never autoplays). */
  enabled: boolean;
  /** Toggles sound preference cleanly and persists user choice in localStorage. */
  toggle: () => void;
  /** Subtle brushed-brass interaction cue on clicks/navigation. */
  playInteraction: () => void;
  /** Warm low-harmonic lock chime when a 3D cart finishes delivering a section. */
  playLockChime: () => void;
  /** Ultra-gentle graphite-on-cotton-paper whisper while the 3D pencil draws. */
  playPencilWhisper: (speed: number) => void;
}

/**
 * Muted-by-default procedural Web Audio foley hook (zero autoplay, zero external MP3 bloat).
 * Synthesizes subtle luxury mechanical clicks, cart lock-in chimes, and soft pencil paper texture
 * ONLY after the visitor explicitly enables sound in the Navbar.
 */
export function useSoundscape(): SoundscapeController {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);
  const lastLockAtRef = useRef<number>(0);
  const lastWhisperAtRef = useRef<number>(0);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      const ctx = new AudioCtor();
      ctxRef.current = ctx;

      // Pre-generate 0.35s soft noise buffer for graphite-on-paper whisper
      const sampleRate = ctx.sampleRate;
      const buf = ctx.createBuffer(1, Math.floor(sampleRate * 0.35), sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
      }
      noiseBufRef.current = buf;
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume().catch(() => {
        // Ignore gesture-lock rejection
      });
    }
    return ctxRef.current;
  }, []);

  const playInteraction = useCallback(() => {
    if (!enabled) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }, [enabled, ensureContext]);

  const playLockChime = useCallback(() => {
    if (!enabled) return;
    const perfNow = performance.now();
    if (perfNow - lastLockAtRef.current < 900) return;
    lastLockAtRef.current = perfNow;

    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Soft low-brass detent click + warm harmonic bloom
    const freqs = [220, 330, 440];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.018);

      const peak = idx === 0 ? 0.028 : 0.012;
      gain.gain.setValueAtTime(0.0001, now + idx * 0.018);
      gain.gain.linearRampToValueAtTime(peak, now + idx * 0.018 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.018 + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.018);
      osc.stop(now + idx * 0.018 + 0.26);
    });
  }, [enabled, ensureContext]);

  const playPencilWhisper = useCallback(
    (speed: number) => {
      if (!enabled || speed < 0.002) return;
      const perfNow = performance.now();
      if (perfNow - lastWhisperAtRef.current < 110) return;
      lastWhisperAtRef.current = perfNow;

      const ctx = ensureContext();
      const buf = noiseBufRef.current;
      if (!ctx || !buf) return;

      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1950 + Math.min(1400, speed * 2600), now);
      filter.Q.setValueAtTime(3.2, now);

      const gain = ctx.createGain();
      const level = Math.min(0.018, 0.004 + speed * 0.06);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.12);
    },
    [enabled, ensureContext]
  );

  useEffect(() => {
    registerStoryFoley({ playInteraction, playLockChime, playPencilWhisper });
    return () => {
      registerStoryFoley(null);
    };
  }, [playInteraction, playLockChime, playPencilWhisper]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {
          // Ignore close errors
        });
        ctxRef.current = null;
      }
    };
  }, []);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
      } catch {
        // Ignore storage restrictions
      }
      if (next) {
        const ctx = ensureContext();
        if (ctx) {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(392, now);
          osc.frequency.exponentialRampToValueAtTime(587, now + 0.12);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.028, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.18);
        }
      }
      return next;
    });
  }, [ensureContext]);

  return {
    hasAudioAssets: true,
    enabled,
    toggle,
    playInteraction,
    playLockChime,
    playPencilWhisper,
  };
}
