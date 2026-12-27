import * as THREE from 'three';

const SIMPLEX_CHUNK = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
`;

/**
 * 1. SCENE 03 — FRESNEL DIMENSIONAL CONTAINMENT AURA SHADER
 * Wraps each of the 6 service artifacts in a delicate emerald/gold energy shell
 * that brightens smoothly on hover or focus.
 */
export const AURA_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const AURA_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
    float scan = 0.82 + 0.18 * sin(vWorldPos.y * 10.0 - uTime * 2.2);
    float alpha = fresnel * uIntensity * scan;
    gl_FragColor = vec4(uColor * (1.1 + fresnel * 0.8), clamp(alpha, 0.0, 0.72));
  }
`;

/**
 * 2. SCENE 04 — VOLUMETRIC NEURAL CONDUIT SHADER (Instanced 3D Cylinders)
 * Replaces 1px WebGL lines with glowing pulsing emerald-gold energy conduits.
 */
export const CONDUIT_VERTEX = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const CONDUIT_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMotionScale;
  uniform float uBuild;

  varying vec2 vUv;

  void main() {
    float t = uTime * uMotionScale;
    float pulse = pow(0.5 + 0.5 * sin(vUv.y * 14.0 - t * 3.2), 4.0);
    vec3 emerald = vec3(0.09, 0.68, 0.42);
    vec3 gold = vec3(0.92, 0.74, 0.32);

    vec3 col = mix(emerald, gold, pulse * 0.75) * (0.75 + pulse * 1.2);
    float alpha = (0.34 + pulse * 0.56) * smoothstep(0.0, 0.15, uBuild);
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * 3. SCENE 06 — ETCHED DARK-CHROME & SACRED GEOMETRY ARCHITECTURAL SLAB SHADER
 * Illuminated gold architectural grid lines + brushed dark chrome sheen + emerald edge rim.
 */
export const ETCHED_SLAB_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const ETCHED_SLAB_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uUnfold;
  uniform float uMotionScale;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(vec3(0.55, 0.75, 0.6));
    vec3 H = normalize(L + V);

    float diff = max(dot(N, L), 0.0);
    float spec = pow(max(dot(N, H), 0.0), 36.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    // Architectural etched hairline grid + concentric diamond framing
    vec2 centered = vUv - 0.5;
    float border = max(abs(centered.x), abs(centered.y));
    float outerTrim = smoothstep(0.455, 0.468, border) * (1.0 - smoothstep(0.482, 0.492, border));
    float diamond = abs(centered.x) + abs(centered.y);
    float diamondTrim = smoothstep(0.30, 0.312, diamond) * (1.0 - smoothstep(0.322, 0.334, diamond));

    vec2 gridUv = abs(fract(vUv * 6.0 - 0.5) - 0.5);
    float gridLine = 1.0 - smoothstep(0.015, 0.032, min(gridUv.x, gridUv.y));

    float sweep = pow(0.5 + 0.5 * sin((centered.x + centered.y) * 9.0 - uTime * 1.4 * uMotionScale), 6.0);

    vec3 darkChrome = vec3(0.055, 0.078, 0.066);
    vec3 gold = vec3(0.90, 0.72, 0.31);
    vec3 emerald = vec3(0.09, 0.68, 0.42);

    vec3 col = darkChrome * (0.45 + diff * 0.9) + vec3(0.75, 0.8, 0.72) * spec * 0.38;
    col += gold * (outerTrim * 1.05 + diamondTrim * 0.95) * (0.45 + uUnfold * 0.95);
    col += emerald * gridLine * (0.14 + sweep * 0.35) * uUnfold;
    col += emerald * fresnel * 0.42;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * 4. SCENE 07 — WORMHOLE STARGATE PORTAL MEMBRANE SHADER
 * Swirling dimensional energy membrane inside each of the 5 process rings
 * that ripples alive and parts open radially from the center as the camera flies through.
 */
export const PORTAL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const PORTAL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMotionScale;
  uniform float uActivation;
  uniform float uOpenIris;
  uniform vec3 uPrimaryColor;

  varying vec2 vUv;

  ${SIMPLEX_CHUNK}

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    // Radial iris opens smoothly from center so the camera flies through a parting wormhole
    float irisHole = smoothstep(uOpenIris * 0.85, uOpenIris * 0.85 + 0.24, r);
    if (irisHole < 0.01) discard;

    float angle = atan(p.y, p.x);
    float t = uTime * uMotionScale;

    float swirl = snoise(vec2(cos(angle + r * 4.2 - t * 0.9), sin(angle + r * 4.2 - t * 0.9)) * (1.8 + r * 2.0));
    float waves = 0.5 + 0.5 * sin(r * 16.0 - t * 2.4 + swirl * 2.8);

    float rimGlow = smoothstep(0.62, 0.99, r);
    float outerFade = 1.0 - smoothstep(0.92, 1.0, r);

    vec3 emerald = vec3(0.08, 0.66, 0.40);
    vec3 gold = vec3(0.92, 0.74, 0.31);
    vec3 col = mix(emerald, uPrimaryColor, waves * 0.65 + rimGlow * 0.5);
    col += gold * rimGlow * 0.7;

    float alpha = (0.08 + waves * 0.22 + rimGlow * 0.42) * irisHole * outerFade * (0.25 + uActivation * 0.85);
    gl_FragColor = vec4(col * (0.85 + uActivation * 0.65), clamp(alpha, 0.0, 0.68));
  }
`;

export function createAuraUniforms(color: string) {
  return {
    uColor: { value: new THREE.Color(color) },
    uIntensity: { value: 0.25 },
    uTime: { value: 0 },
  };
}

export function createConduitUniforms() {
  return {
    uTime: { value: 0 },
    uMotionScale: { value: 1 },
    uBuild: { value: 0 },
  };
}

export function createEtchedSlabUniforms() {
  return {
    uTime: { value: 0 },
    uUnfold: { value: 0 },
    uMotionScale: { value: 1 },
  };
}

export function createPortalUniforms(primaryHex: string) {
  return {
    uTime: { value: 0 },
    uMotionScale: { value: 1 },
    uActivation: { value: 0 },
    uOpenIris: { value: 0 },
    uPrimaryColor: { value: new THREE.Color(primaryHex) },
  };
}

/**
 * 5. STUDIO CAUSTIC REFLECTION STAGE SHADER
 * Grounds every 3D showcase over an invisible obsidian glass floor with soft
 * emerald/gold specular pool bounce and fine architectural calibration rings.
 */
export const STAGE_GLOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const STAGE_GLOW_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMotionScale;
  uniform vec3 uAccentColor;
  uniform float uOpacity;

  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float angle = atan(p.y, p.x);
    float t = uTime * uMotionScale;

    // Soft studio caustic bounce pool
    float corePool = exp(-r * r * 3.8);
    // Fine concentric architectural calibration rings
    float ring1 = smoothstep(0.014, 0.0, abs(r - 0.56));
    float ring2 = smoothstep(0.01, 0.0, abs(r - 0.84));
    // Subtle rotating compass tick arc on outer ring
    float arcSweep = smoothstep(0.45, 0.98, cos(angle * 2.0 - t * 0.45));
    float outerFade = 1.0 - smoothstep(0.75, 1.0, r);

    vec3 gold = vec3(0.89, 0.72, 0.32);
    vec3 col = mix(uAccentColor, gold, ring1 * 0.8 + ring2 * arcSweep);
    float alpha = (corePool * 0.28 + ring1 * 0.28 + ring2 * (0.12 + arcSweep * 0.25)) * outerFade * uOpacity;

    gl_FragColor = vec4(col * 1.15, clamp(alpha, 0.0, 0.55));
  }
`;

export function createStageGlowUniforms(accentHex = '#17a967', opacity = 0.85) {
  return {
    uTime: { value: 0 },
    uMotionScale: { value: 1 },
    uAccentColor: { value: new THREE.Color(accentHex) },
    uOpacity: { value: opacity },
  };
}
