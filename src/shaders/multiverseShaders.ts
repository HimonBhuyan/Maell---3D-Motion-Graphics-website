import * as THREE from 'three';

/**
 * Shared Ashima/Gustavson 2D Simplex Noise GLSL chunk — smooth gradient noise
 * with zero lattice/block artifacts for nebulae, accretion plasma, and planetary terrain.
 */
const SIMPLEX_2D_GLSL = /* glsl */ `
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

  float sfbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * (0.5 + 0.5 * snoise(p));
      p = rot * p * 2.02 + vec2(1.9, 3.7);
      a *= 0.5;
    }
    return v;
  }
`;

/**
 * 1. PHOTOREALISTIC GARGANTUA EVENT HORIZON SINGULARITY SHADER
 * True black gravitational shadow interior separated cleanly from a razor-thin
 * blazing champagne-gold photon sphere and faint emerald relativistic lensing.
 */
export const SINGULARITY_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uMotionScale;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  void main() {
    vec3 dir = normalize(position);
    float t = uTime * uMotionScale;

    float subtlePulse = sin(dir.x * 5.0 + t * 0.6) * cos(dir.y * 5.0 - t * 0.5) * 0.008 * uMotionScale;
    float harmonic = sin(dir.x * 6.0 + t) * cos(dir.y * 6.0 - t * 0.8) * sin(dir.z * 6.0) * 0.14 * uMorph;
    vec3 displaced = position + dir * (subtlePulse + harmonic);

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vLocalDir = dir;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const SINGULARITY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMotionScale;
  uniform float uEnergy;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  ${SIMPLEX_2D_GLSL}

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float t = uTime * uMotionScale;

    vec2 sphereUv = vec2(atan(vLocalDir.z, vLocalDir.x) * 0.8, vLocalDir.y * 2.2);
    float swirl = sfbm(sphereUv * 2.4 + vec2(t * 0.16, -t * 0.1));

    // Pitch-black gravitational shadow interior (like Interstellar / EHT shadow)
    vec3 trueVoid = vec3(0.003, 0.005, 0.004);
    vec3 emeraldRim = vec3(0.08, 0.65, 0.40);
    vec3 honeyGold = vec3(0.95, 0.74, 0.30);
    vec3 whiteGold = vec3(1.0, 0.94, 0.76);

    // Razor-thin Einstein photon ring concentrated right at the silhouette horizon
    float photonRing = exp(-pow((ndotv - 0.095) * 18.0, 2.0));
    float innerShadowCut = smoothstep(0.24, 0.05, ndotv);
    float emeraldLens = pow(1.0 - ndotv, 4.5);

    vec3 color = trueVoid;
    color += emeraldRim * emeraldLens * (0.58 + swirl * 0.25) * innerShadowCut;
    color += honeyGold * photonRing * (1.45 + uEnergy * 0.35) * (0.85 + 0.25 * swirl);
    color += whiteGold * pow(1.0 - ndotv, 11.0) * 0.95;

    color = color / (1.0 + color * 0.32);
    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * 2. PHOTOREALISTIC INTERSTELLAR ACCRETION DISK & DARK DUST-LANE SHADER
 * Features ISCO inner dark gap, dark cosmic absorption dust lanes, strong asymmetric
 * Doppler relativistic beaming, and smooth gold-to-emerald temperature rolloff.
 */
export const ACCRETION_DISK_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;

  void main() {
    vUv = uv;
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ACCRETION_DISK_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMotionScale;
  uniform float uIntensity;
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform float uArchMode;

  varying vec2 vUv;
  varying vec3 vLocalPos;

  ${SIMPLEX_2D_GLSL}

  void main() {
    float r = length(vLocalPos.xy);
    float rNorm = clamp((r - uInnerRadius) / max(0.001, uOuterRadius - uInnerRadius), 0.0, 1.0);
    if (rNorm <= 0.0 || rNorm >= 1.0) discard;

    float angle = atan(vLocalPos.y, vLocalPos.x);
    float t = uTime * uMotionScale;

    // Differential Keplerian orbital rotation
    float keplerSpin = t * (0.58 / (0.36 + rNorm * 1.6));
    float spiralAngle = angle + rNorm * 6.0 - keplerSpin;

    // Smooth domain-warped Simplex FBM for gaseous cosmic dust lanes
    vec2 warpCoord = vec2(cos(spiralAngle), sin(spiralAngle)) * (1.4 + rNorm * 2.5);
    float warp = sfbm(warpCoord + vec2(t * 0.09, -t * 0.07));
    float gasA = sfbm(warpCoord * 1.7 + vec2(warp * 1.6, -t * 0.11));
    float gasB = sfbm(warpCoord * 3.1 - vec2(t * 0.14, warp * 1.2));

    // Fine concentric astrophysical dust lanes + realistic dark absorption bands
    float lanes = 0.5 + 0.5 * sin(rNorm * 18.0 + angle * 2.0 - t * 0.85 + warp * 5.0);
    float darkDustLane = 1.0 - smoothstep(0.66, 0.88, gasB) * 0.62 * smoothstep(0.15, 0.75, rNorm);
    float wisps = smoothstep(0.16, 0.86, mix(gasA, lanes * gasB, 0.5)) * darkDustLane;

    // ISCO inner dark separation + razor hot inner rim + velvety outer dissipation
    float innerFade = smoothstep(0.02, 0.11, rNorm);
    float outerFade = pow(1.0 - smoothstep(0.16, 1.0, rNorm), 2.2);
    float photonEdge = exp(-pow((rNorm - 0.085) * 14.0, 2.0)) * innerFade;

    // Curved Einstein-ring gravitational lensing arch (arcs cleanly over top & under bottom)
    float archMask = mix(1.0, pow(abs(sin(angle)), 1.65) * 0.92 + 0.08, uArchMode);

    // Strong asymmetric relativistic Doppler beaming (left approaching side blazing, right side deep amber)
    float doppler = mix(0.48, 1.38, 0.5 + 0.5 * cos(angle + 2.45));

    vec3 whiteHot = vec3(1.0, 0.95, 0.78);
    vec3 honeyGold = vec3(0.92, 0.70, 0.27);
    vec3 burntAmber = vec3(0.58, 0.36, 0.10);
    vec3 emeraldNebula = vec3(0.07, 0.58, 0.35);
    vec3 deepForest = vec3(0.02, 0.18, 0.12);

    vec3 col = mix(whiteHot, honeyGold, smoothstep(0.04, 0.22, rNorm));
    col = mix(col, burntAmber, smoothstep(0.22, 0.46, rNorm));
    col = mix(col, emeraldNebula, smoothstep(0.42, 0.78, rNorm));
    col = mix(col, deepForest, smoothstep(0.76, 1.0, rNorm));

    col += honeyGold * smoothstep(0.64, 0.9, gasA) * (1.0 - rNorm * 0.65) * 0.38;

    float density = (wisps * outerFade * innerFade * 0.82 + photonEdge * 0.76) * archMask * uIntensity;
    vec3 shaded = col * (0.62 + wisps * 0.95 + photonEdge * 1.15) * doppler;

    shaded = shaded / (1.0 + shaded * 0.44);
    gl_FragColor = vec4(shaded, clamp(density, 0.0, 0.9));
  }
`;

/**
 * 3. PHOTOREALISTIC PROCEDURAL POCKET-UNIVERSE PLANET SHADER
 * Uses screen-space normal perturbation (dFdx/dFdy) for tangible 3D cloud & terrain relief,
 * realistic solar crescent terminator, night-side aurora glints, and Rayleigh atmosphere rim.
 */
export const POCKET_REALM_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const POCKET_REALM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMotionScale;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uAtmosphereColor;
  uniform vec3 uCorePos;
  uniform float uSeed;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  ${SIMPLEX_2D_GLSL}

  void main() {
    vec3 baseN = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    // Light emanates physically from the central Multiverse Singularity + subtle studio key fill
    vec3 L = normalize((uCorePos - vWorldPos) + vec3(0.22, 0.28, 0.35));

    float t = uTime * 0.075 * uMotionScale;
    vec2 uv = vec2(atan(vLocalDir.z, vLocalDir.x) * 1.15, vLocalDir.y * 2.8) + vec2(uSeed * 3.1, uSeed * 1.7);

    // Multi-layer gas bands & wispy cyclone cloud deck
    float warp = sfbm(uv * 1.9 + vec2(t, 0.0));
    float terrain = sfbm(vec2(uv.x * 1.5 + warp * 1.7, uv.y * 3.4 + sin(uv.x * 1.5) * 0.35));
    float clouds = smoothstep(0.46, 0.86, sfbm(uv * 3.4 - vec2(t * 1.3, warp * 0.9)));

    // Screen-space bump normal perturbation for tangible 3D planetary relief
    vec3 dPosX = dFdx(vWorldPos);
    vec3 dPosY = dFdy(vWorldPos);
    float dHx = dFdx(terrain * 0.7 + clouds * 0.3);
    float dHy = dFdy(terrain * 0.7 + clouds * 0.3);
    vec3 N = normalize(baseN - (dPosX * dHx + dPosY * dHy) * 2.8);

    float ndotl = dot(N, L);
    float dayLight = smoothstep(-0.18, 0.88, ndotl);
    float nightSide = smoothstep(0.15, -0.35, ndotl);

    // Specular ocean/ice glint on lit hemisphere
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 32.0) * (1.0 - clouds) * dayLight;

    // Realistic Rayleigh atmospheric scattering rim (strongest along lit limb)
    float fresnel = pow(1.0 - max(dot(baseN, V), 0.0), 3.1);
    float litRim = fresnel * (0.28 + dayLight * 0.95);

    vec3 surface = mix(uSecondaryColor, uPrimaryColor, terrain);
    surface = mix(surface, vec3(0.96, 0.93, 0.84), clouds * 0.36);

    vec3 lit = surface * (0.07 + dayLight * 0.96);
    lit += vec3(1.0, 0.93, 0.76) * spec * 0.45;
    // Delicate emerald/gold aurora shimmer on the dark night side
    lit += uAtmosphereColor * smoothstep(0.68, 0.92, clouds) * nightSide * 0.22;
    lit += uAtmosphereColor * litRim * 0.92;

    gl_FragColor = vec4(lit, 1.0);
  }
`;

/**
 * 4. SACRED TIMELINE / WORMHOLE FILAMENT SHADER
 */
export const TIMELINE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const TIMELINE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMotionScale;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uPhase;

  varying vec2 vUv;

  void main() {
    float t = uTime * uMotionScale;
    float pulse = pow(0.5 + 0.5 * sin(vUv.x * 12.0 - t * 2.1 + uPhase), 5.0);
    float edgeFade = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.72, vUv.x);

    vec3 col = mix(uColorA, uColorB, vUv.x) * (0.4 + pulse * 1.25);
    float alpha = (0.14 + pulse * 0.42) * edgeFade;

    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * 5. SEAMLESS HUBBLE-STYLE VOLUMETRIC COSMIC NEBULA SHADER
 */
export const NEBULA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const NEBULA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMotionScale;
  uniform float uOpacity;

  varying vec2 vUv;

  ${SIMPLEX_2D_GLSL}

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered);
    if (dist > 0.5) discard;

    float t = uTime * 0.032 * uMotionScale;
    float warp = sfbm(centered * 3.2 + vec2(t, -t * 0.6));
    float cloudA = sfbm(centered * 4.0 + vec2(warp * 1.35, -t * 0.4));
    float cloudB = sfbm(centered * 6.5 - vec2(t * 0.7, warp * 1.1));

    float radialMask = pow(1.0 - smoothstep(0.04, 0.5, dist), 2.3);
    float density = smoothstep(0.32, 0.86, cloudA * 0.68 + cloudB * 0.42) * radialMask;

    vec3 deepEmerald = vec3(0.04, 0.28, 0.19);
    vec3 antiqueGold = vec3(0.52, 0.36, 0.11);
    vec3 col = mix(deepEmerald, antiqueGold, smoothstep(0.42, 0.82, cloudB));

    gl_FragColor = vec4(col, density * uOpacity);
  }
`;

export function createSingularityUniforms() {
  return {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uMotionScale: { value: 1 },
    uEnergy: { value: 0.4 },
  };
}

export function createAccretionUniforms(innerRadius: number, outerRadius: number, archMode = 0) {
  return {
    uTime: { value: 0 },
    uMotionScale: { value: 1 },
    uIntensity: { value: archMode > 0.5 ? 0.52 : 0.86 },
    uInnerRadius: { value: innerRadius },
    uOuterRadius: { value: outerRadius },
    uArchMode: { value: archMode },
  };
}

export function createPocketRealmUniforms(
  primary: string,
  secondary: string,
  atmosphere: string,
  seed: number,
  corePos: [number, number, number] = [1.42, 0.15, 0.2]
) {
  return {
    uTime: { value: 0 },
    uMotionScale: { value: 1 },
    uPrimaryColor: { value: new THREE.Color(primary) },
    uSecondaryColor: { value: new THREE.Color(secondary) },
    uAtmosphereColor: { value: new THREE.Color(atmosphere) },
    uCorePos: { value: new THREE.Vector3(corePos[0], corePos[1], corePos[2]) },
    uSeed: { value: seed },
  };
}

export function createTimelineUniforms(colorA: string, colorB: string, phase: number) {
  return {
    uTime: { value: 0 },
    uMotionScale: { value: 1 },
    uColorA: { value: new THREE.Color(colorA) },
    uColorB: { value: new THREE.Color(colorB) },
    uPhase: { value: phase },
  };
}

export function createNebulaUniforms(opacity = 0.22) {
  return {
    uTime: { value: 0 },
    uMotionScale: { value: 1 },
    uOpacity: { value: opacity },
  };
}
