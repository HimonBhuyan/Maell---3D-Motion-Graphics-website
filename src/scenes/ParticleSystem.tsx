import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollStore } from '../hooks/useScrollProgress';

const PARTICLE_COUNT = 2800;
const STREAK_COUNT = 220;

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uVelocity;
  uniform float uPixelRatio;
  uniform float uMotionScale;

  attribute vec3 aConstellation;
  attribute vec3 aCorridor;
  attribute vec3 aFinale;
  attribute float aScale;
  attribute float aSeed;
  attribute float aKind;

  varying float vColorMix;
  varying float vAlpha;
  varying float vKind;

  float smoothWindow(float x, float edge0, float edge1) {
    return smoothstep(edge0, edge1, x);
  }

  void main() {
    float w1 = smoothWindow(uProgress, 0.03, 0.12);
    float w2 = smoothWindow(uProgress, 0.16, 0.25);
    float w3 = smoothWindow(uProgress, 0.90, 0.99);

    vec3 p0 = position;
    vec2 localXY = p0.xy - vec2(1.55, 0.0);
    float distR = length(localXY);
    float keplerAngle = uTime * (0.34 / (0.65 + distR * 0.45)) * uMotionScale;
    float ch = cos(keplerAngle);
    float sh = sin(keplerAngle);
    p0.xy = mat2(ch, -sh, sh, ch) * localXY + vec2(1.55, 0.0);

    float detach = smoothWindow(uProgress, 0.02, 0.09) * (1.0 - smoothWindow(uProgress, 0.11, 0.17));
    p0.z -= detach * (3.0 + aSeed * 6.5);

    vec3 p1 = aConstellation;
    float constAngle = uTime * 0.16 * uMotionScale + aSeed * 6.2831;
    p1.x += sin(constAngle) * 0.07 * uMotionScale;
    p1.y += cos(constAngle * 0.9) * 0.07 * uMotionScale;

    vec3 p2 = aCorridor;
    p2.x += sin(uTime * 0.38 * uMotionScale + aSeed * 12.0) * 0.24 * uMotionScale;
    p2.y += cos(uTime * 0.32 * uMotionScale + aSeed * 10.0) * 0.24 * uMotionScale;

    vec3 p3 = aFinale;
    vec2 finLocal = p3.xy - vec2(1.85, 0.15);
    float finR = length(finLocal);
    float finAngle = uTime * (0.32 / (0.65 + finR * 0.45)) * uMotionScale;
    float cf = cos(finAngle);
    float sf = sin(finAngle);
    p3.xy = mat2(cf, -sf, sf, cf) * finLocal + vec2(1.85, 0.15);

    vec3 pos = mix(p0, p1, w1);
    pos = mix(pos, p2, w2);
    pos = mix(pos, p3, w3);

    pos.z += clamp(uVelocity * 0.0005, -1.1, 1.1) * (0.35 + aSeed) * uMotionScale;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = 22.0 / max(1.1, -mvPosition.z);
    gl_PointSize = clamp(aScale * depthScale * uPixelRatio, 1.2, 15.0);

    vColorMix = fract(aSeed * 3.17 + uProgress * 0.9);
    vKind = aKind;

    float twinkle = 0.65 + 0.35 * sin(uTime * (1.8 + aSeed * 2.5) * uMotionScale + aSeed * 31.4);
    float distFade = smoothstep(38.0, 9.0, -mvPosition.z) * smoothstep(0.45, 2.0, -mvPosition.z);
    vAlpha = twinkle * distFade;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vColorMix;
  varying float vAlpha;
  varying float vKind;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = pow(1.0 - dist * 2.0, 3.2);
    float halo = pow(1.0 - dist * 2.0, 1.6) * 0.45;
    float flare = vKind > 0.72
      ? (exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 5.0) + exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 5.0)) * 0.45
      : 0.0;

    vec3 starWhite = vec3(1.0, 0.97, 0.88);
    vec3 warmGold = vec3(0.91, 0.73, 0.32);
    vec3 emeraldDust = vec3(0.09, 0.72, 0.45);

    vec3 col = vKind > 0.72
      ? mix(starWhite, warmGold, 0.35)
      : mix(warmGold, emeraldDust, smoothstep(0.25, 0.85, vColorMix) * 0.65);

    float intensity = (core * 1.4 + halo + flare);
    gl_FragColor = vec4(col * intensity, clamp(intensity * vAlpha, 0.0, 1.0));
  }
`;

const STREAK_VERTEX = /* glsl */ `
  uniform float uStreakLength;
  uniform float uStreakOpacity;

  attribute float aIsTail;
  attribute float aColorSeed;

  varying float vIsTail;
  varying float vColorSeed;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    // Stretch tail vertices cleanly along Z proportional to scroll velocity
    pos.z += aIsTail * uStreakLength;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    vIsTail = aIsTail;
    vColorSeed = aColorSeed;
    float depthFade = smoothstep(32.0, 7.0, -mvPos.z) * smoothstep(0.5, 2.2, -mvPos.z);
    vAlpha = uStreakOpacity * depthFade * (1.0 - aIsTail * 0.82);
  }
`;

const STREAK_FRAGMENT = /* glsl */ `
  varying float vIsTail;
  varying float vColorSeed;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.01) discard;
    vec3 gold = vec3(0.96, 0.82, 0.45);
    vec3 emerald = vec3(0.14, 0.78, 0.49);
    vec3 col = mix(gold, emerald, smoothstep(0.4, 0.85, vColorSeed) * 0.55);
    gl_FragColor = vec4(col * (1.3 - vIsTail * 0.5), vAlpha);
  }
`;

/**
 * Velocity-stretched hyperspace star streaks that activate during fast scrolling
 * or chapter jumps (disabled when stationary or under prefers-reduced-motion).
 */
function HyperspaceStreaks() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { geometry, uniforms } = useMemo(() => {
    const rand = seededRandom(994411);
    const positions = new Float32Array(STREAK_COUNT * 2 * 3);
    const isTail = new Float32Array(STREAK_COUNT * 2);
    const colorSeed = new Float32Array(STREAK_COUNT * 2);

    for (let i = 0; i < STREAK_COUNT; i++) {
      const angle = rand() * Math.PI * 2;
      // Keep streaks around peripheral tunnel walls so center visuals stay uncluttered
      const radius = 2.6 + rand() * 5.2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius * 0.72;
      const z = 4.0 - rand() * 116.0;
      const seed = rand();

      const headIdx = i * 6;
      positions[headIdx] = x;
      positions[headIdx + 1] = y;
      positions[headIdx + 2] = z;

      positions[headIdx + 3] = x;
      positions[headIdx + 4] = y;
      positions[headIdx + 5] = z;

      isTail[i * 2] = 0;
      isTail[i * 2 + 1] = 1;
      colorSeed[i * 2] = seed;
      colorSeed[i * 2 + 1] = seed;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aIsTail', new THREE.BufferAttribute(isTail, 1));
    geo.setAttribute('aColorSeed', new THREE.BufferAttribute(colorSeed, 1));

    return {
      geometry: geo,
      uniforms: {
        uStreakLength: { value: 0 },
        uStreakOpacity: { value: 0 },
      },
    };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!matRef.current) return;

    const { velocity, reducedMotion } = scrollStore;
    const speed = reducedMotion ? 0 : Math.abs(velocity);
    const normSpeed = THREE.MathUtils.clamp((speed - 280) / 2400, 0, 1);
    const sign = velocity >= 0 ? 1 : -1;

    const targetLen = normSpeed * 3.6 * sign;
    const targetOp = normSpeed * 0.65;

    matRef.current.uniforms.uStreakLength.value = THREE.MathUtils.damp(
      matRef.current.uniforms.uStreakLength.value as number,
      targetLen,
      7,
      dt
    );
    matRef.current.uniforms.uStreakOpacity.value = THREE.MathUtils.damp(
      matRef.current.uniforms.uStreakOpacity.value as number,
      targetOp,
      7,
      dt
    );
  });

  return (
    <lineSegments geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={STREAK_VERTEX}
        fragmentShader={STREAK_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </lineSegments>
  );
}

/**
 * Multi-magnitude 2,800-star cosmic multiverse particle field + hyperspace streaks.
 */
export function ParticleSystem() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { geometry, uniforms } = useMemo(() => {
    const rand = seededRandom(20261226);
    const heroPos = new Float32Array(PARTICLE_COUNT * 3);
    const constPos = new Float32Array(PARTICLE_COUNT * 3);
    const corridorPos = new Float32Array(PARTICLE_COUNT * 3);
    const finalePos = new Float32Array(PARTICLE_COUNT * 3);
    const scales = new Float32Array(PARTICLE_COUNT);
    const seeds = new Float32Array(PARTICLE_COUNT);
    const kinds = new Float32Array(PARTICLE_COUNT);

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const r1 = rand();
      const r2 = rand();
      const r3 = rand();
      const kind = rand();

      if (i < PARTICLE_COUNT * 0.65) {
        const arm = i % 3;
        const armDist = 0.95 + Math.pow(r1, 0.78) * 3.1;
        const spiralTheta = arm * ((Math.PI * 2) / 3) + armDist * 1.55 + (r2 - 0.5) * 0.65;
        const localX = Math.cos(spiralTheta) * armDist;
        const localY = Math.sin(spiralTheta) * armDist;
        const thickness = (r3 - 0.5) * (0.25 + armDist * 0.14);

        heroPos[i3] = 1.55 + localX;
        heroPos[i3 + 1] = localY * 0.42 + thickness;
        heroPos[i3 + 2] = localY * 0.88 + thickness * 0.6;
      } else {
        const theta = r1 * Math.PI * 2;
        const phi = Math.acos(2 * r2 - 1);
        const rad = 4.5 + r3 * 12.0;
        heroPos[i3] = 0.8 + Math.sin(phi) * Math.cos(theta) * rad;
        heroPos[i3 + 1] = Math.cos(phi) * rad * 0.75;
        heroPos[i3 + 2] = -2.0 + Math.sin(phi) * Math.sin(theta) * rad * 0.65;
      }

      if (i < PARTICLE_COUNT * 0.68) {
        const yNorm = 1 - (i / (PARTICLE_COUNT * 0.68)) * 2;
        const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
        const theta = goldenAngle * i;
        const sphereR = 2.05 + (r1 - 0.5) * 0.24;
        constPos[i3] = -1.65 + Math.cos(theta) * radiusAtY * sphereR;
        constPos[i3 + 1] = yNorm * sphereR;
        constPos[i3 + 2] = -14.0 + Math.sin(theta) * radiusAtY * sphereR;
      } else {
        const eqAngle = r2 * Math.PI * 2;
        const eqR = 2.75 + r1 * 1.4;
        constPos[i3] = -1.65 + Math.cos(eqAngle) * eqR;
        constPos[i3 + 1] = Math.sin(eqAngle) * eqR * 0.35 + (r3 - 0.5) * 1.2;
        constPos[i3 + 2] = -14.0 + Math.sin(eqAngle) * eqR * 0.85;
      }

      const zNorm = i / PARTICLE_COUNT;
      const helixAngle = zNorm * Math.PI * 26 + r2 * 1.8;
      const helixR = 2.4 + Math.pow(r1, 0.85) * 5.8;
      corridorPos[i3] = Math.cos(helixAngle) * helixR;
      corridorPos[i3 + 1] = Math.sin(helixAngle) * helixR * 0.78;
      corridorPos[i3 + 2] = -18.0 - zNorm * 88.0;

      const fArm = i % 3;
      const fDist = 0.85 + Math.pow(r1, 0.8) * 3.1;
      const fTheta = fArm * ((Math.PI * 2) / 3) + fDist * 1.45 + (r2 - 0.5) * 0.75;
      const fLocalX = Math.cos(fTheta) * fDist;
      const fLocalY = Math.sin(fTheta) * fDist;
      const fThick = (r3 - 0.5) * 0.45;
      finalePos[i3] = 1.85 + fLocalX;
      finalePos[i3 + 1] = 0.15 + fLocalY * 0.44 + fThick;
      finalePos[i3 + 2] = -112.0 + fLocalY * 0.84 + fThick * 0.5;

      scales[i] = kind > 0.88 ? 1.55 + rand() * 1.15 : 0.38 + rand() * 0.72;
      seeds[i] = rand();
      kinds[i] = kind;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(heroPos, 3));
    geo.setAttribute('aConstellation', new THREE.BufferAttribute(constPos, 3));
    geo.setAttribute('aCorridor', new THREE.BufferAttribute(corridorPos, 3));
    geo.setAttribute('aFinale', new THREE.BufferAttribute(finalePos, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));

    const shaderUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uVelocity: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
      uMotionScale: { value: 1 },
    };

    return { geometry: geo, uniforms: shaderUniforms };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uProgress.value = THREE.MathUtils.damp(
      matRef.current.uniforms.uProgress.value,
      scrollStore.cinema.progress,
      5,
      dt
    );
    matRef.current.uniforms.uVelocity.value = THREE.MathUtils.damp(
      matRef.current.uniforms.uVelocity.value,
      scrollStore.velocity,
      6,
      dt
    );
    matRef.current.uniforms.uMotionScale.value = THREE.MathUtils.damp(
      matRef.current.uniforms.uMotionScale.value,
      scrollStore.reducedMotion ? 0.08 : 1.0,
      5,
      dt
    );
  });

  return (
    <group>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={matRef}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <HyperspaceStreaks />
    </group>
  );
}
