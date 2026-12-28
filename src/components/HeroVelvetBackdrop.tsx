import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ThemeId } from '../hooks/useTheme';

const THEME_PALETTES: Record<
  ThemeId,
  { base: string; mid: string; accent: string; gold: string; strength: number }
> = {
  obsidian: {
    base: '#080a08',
    mid: '#0c261a',
    accent: '#17a967',
    gold: '#ddb653',
    strength: 0.9,
  },
  midnight: {
    base: '#070b14',
    mid: '#0e2240',
    accent: '#38bdf8',
    gold: '#e6c267',
    strength: 0.9,
  },
  crimson: {
    base: '#0d0709',
    mid: '#310f1b',
    accent: '#d9465f',
    gold: '#e4b48c',
    strength: 0.9,
  },
  ivory: {
    base: '#f6f3ec',
    mid: '#e7efe9',
    accent: '#116b43',
    gold: '#c79a35',
    strength: 0.42,
  },
};

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uRes;
  uniform vec3 uBase;
  uniform vec3 uMid;
  uniform vec3 uAccent;
  uniform vec3 uGold;
  uniform float uStrength;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uRes.x / max(1.0, uRes.y), 1.0);
    vec2 p = (uv - 0.5) * aspect;

    // Gentle cursor silk ripple
    vec2 m = (uMouse - 0.5) * aspect;
    float dist = length(p - m);
    float cursorWave = exp(-dist * 3.4) * 0.28;

    float t = uTime * 0.14;
    vec2 q = vec2(
      fbm(p * 1.45 + vec2(t, -t * 0.7)),
      fbm(p * 1.45 + vec2(-t * 0.6, t * 0.9) + 3.4)
    );
    float silk = fbm(p * 1.7 + q * 1.35 + vec2(cursorWave * 0.65, -cursorWave * 0.45));

    // Soft luxury lighting pools
    float emeraldPool = smoothstep(0.32, 0.88, silk) * 0.68;
    float goldRibbon = smoothstep(0.62, 0.94, silk + cursorWave * 0.8) * 0.44;
    float cursorHalo = exp(-dist * 4.2) * 0.24;

    vec3 col = mix(uBase, uMid, emeraldPool * uStrength);
    col = mix(col, uAccent, (emeraldPool * 0.26 + cursorHalo * 0.4) * uStrength);
    col = mix(col, uGold, (goldRibbon * 0.34 + cursorHalo * 0.55) * uStrength);

    // Subtle edge vignette fading cleanly into page background at bottom
    float bottomFade = smoothstep(0.0, 0.26, uv.y);
    col = mix(uBase, col, bottomFade);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Whisper-quiet, cursor-reactive custom GLSL velvet/silk fluid backdrop strictly scoped
 * to the Hero section. Automatically pauses rendering via IntersectionObserver when
 * scrolled off-screen (0% GPU usage below the fold) and adapts live to all 4 themes.
 */
export function HeroVelvetBackdrop({
  theme,
  reducedMotion = false,
}: {
  theme: ThemeId;
  reducedMotion?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<ThemeId>(theme);
  const [useCssBackdrop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth < 768 || window.matchMedia?.('(pointer: coarse)').matches;
  });

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion || useCssBackdrop) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const initPal = THEME_PALETTES[themeRef.current];
    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.68, 0.52) },
      uRes: { value: new THREE.Vector2(canvas.clientWidth || 1280, canvas.clientHeight || 760) },
      uBase: { value: new THREE.Color(initPal.base) },
      uMid: { value: new THREE.Color(initPal.mid) },
      uAccent: { value: new THREE.Color(initPal.accent) },
      uGold: { value: new THREE.Color(initPal.gold) },
      uStrength: { value: initPal.strength },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(geo, mat));

    const targetBase = new THREE.Color(initPal.base);
    const targetMid = new THREE.Color(initPal.mid);
    const targetAccent = new THREE.Color(initPal.accent);
    const targetGold = new THREE.Color(initPal.gold);
    const targetMouse = new THREE.Vector2(0.68, 0.52);

    const resize = () => {
      const w = canvas.parentElement?.clientWidth || window.innerWidth;
      const h = canvas.parentElement?.clientHeight || 760;
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w, h);
    };
    resize();

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMouse.set(
        Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
        Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height))
      );
    };

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });

    const clock = new THREE.Clock();
    let rafId = 0;

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!visible) return;

      const dt = Math.min(0.05, clock.getDelta());
      uniforms.uTime.value += dt;
      uniforms.uMouse.value.lerp(targetMouse, 0.06);

      // Smoothly interpolate velvet colors whenever user switches theme!
      const pal = THEME_PALETTES[themeRef.current];
      targetBase.set(pal.base);
      targetMid.set(pal.mid);
      targetAccent.set(pal.accent);
      targetGold.set(pal.gold);
      uniforms.uBase.value.lerp(targetBase, 0.08);
      uniforms.uMid.value.lerp(targetMid, 0.08);
      uniforms.uAccent.value.lerp(targetAccent, 0.08);
      uniforms.uGold.value.lerp(targetGold, 0.08);
      uniforms.uStrength.value += (pal.strength - uniforms.uStrength.value) * 0.08;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, useCssBackdrop]);

  if (reducedMotion) return null;

  if (useCssBackdrop) {
    const pal = THEME_PALETTES[theme];
    return (
      <div
        aria-hidden="true"
        className="maello-anim-breathe-slow pointer-events-none absolute inset-0 z-0"
        style={{
          background: `radial-gradient(ellipse 85% 60% at 72% 24%, ${pal.mid}, transparent 70%), radial-gradient(ellipse 65% 50% at 24% 68%, ${pal.gold}22, transparent 72%), ${pal.base}`,
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
