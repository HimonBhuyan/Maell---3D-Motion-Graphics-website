import * as THREE from 'three';

/**
 * Shared Ashima/Gustavson 2D Simplex Noise GLSL chunk — completely eliminates
 * rectangular lattice/block artifacts in nebulae, plasma disks, and planetary clouds.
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
 * 1. EVENT HORIZON SINGULARITY CORE SHADER
 * Deep pitch-black relativistic void ringed by a razor-thin honey-gold photon sphere
 * and subtle ionized emerald gravitational lensing.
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

    float subtlePulse = sin(dir.x * 5.0 + t * 0.7) * cos(dir.y * 5.0 - t * 0.6) * 0.014 * uMotionScale;
    float harmonic = sin(dir.x * 6.0 + t) * cos(dir.y * 6.0 - t * 0.8) * sin(dir.z * 6.0) * 0.16 * uMorph;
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

    // Seamless spherical projection for silky interior spacetime turbulence
    vec2 sphereUv = vec2(atan(vLocalDir.z, vLocalDir.x) * 0.8, vLocalDir.y * 2.2);
    float swirl = sfbm(sphereUv * 2.2 + vec2(t * 0.18, -t * 0.12));

    vec3 trueVoid = vec3(0.008, 0.011, 0.010);
    vec3 deepEmerald = vec3(0.04, 0.24, 0.16);
    vec3 emeraldRim = vec3(0.09, 0.68, 0.42);
    vec3 honeyGold = vec3(0.92, 0.72, 0.29);
    vec3 champagne = vec3(1.0, 0.91, 0.68);

    // Pitch-black gravitational shadow interior with crisp transition to blazing photon sphere
    vec3 color = mix(trueVoid, deepEmerald, smoothstep(0.70, 0.96, swirl) * 0.24 * (1.0 - ndotv));

    // Razor-sharp inner photon ring right at silhouette grazing edge
    float photonRing = exp(-pow((ndotv - 0.115) * 14.5, 2.0));
    float emeraldHalo = pow(1.0 - ndotv, 3.8);

    color += emeraldRim * emeraldHalo * (0.68 + swirl * 0.3);
    color += honeyGold * photonRing * (1.28 + uEnergy * 0.38) * (0.85 + 0.25 * swirl);
    color += champagne * pow(1.0 - ndotv, 9.0) * 0.88;

    // Soft filmic shoulder to prevent flat white clipping
    color = color / (1.0 + color * 0.35);
    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * 2. SILKY GASEOUS RELATIVISTIC ACCRETION DISK & GRAVITATIONAL LENSING ARCH SHADER
 * Smooth Simplex FBM Keplerian plasma streams with zero dotted Moiré aliasing
 * and filmic gold-to-emerald temperature rolloff.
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

    // Differential Keplerian orbital shear
    float keplerSpin = t * (0.55 / (0.4 + rNorm * 1.5));
    float spiralAngle = angle + rNorm * 5.2 - keplerSpin;

    // Smooth domain-warped Simplex FBM for silky gaseous plasma filaments (zero grid/stipple)
    vec2 warpCoord = vec2(cos(spiralAngle), sin(spiralAngle)) * (1.35 + rNorm * 2.4);
    float warp = sfbm(warpCoord + vec2(t * 0.1, -t * 0.08));
    float gasA = sfbm(warpCoord * 1.6 + vec2(warp * 1.4, -t * 0.12));
    float gasB = sfbm(warpCoord * 2.8 - vec2(t * 0.15, warp * 1.1));

    // Smooth spiral ribbon density (low enough frequency to never Moiré)
    float spiralRibbon = 0.5 + 0.5 * sin(angle * 2.0 + rNorm * 11.0 - t * 0.9 + warp * 4.5);
    float wisps = mix(gasA, spiralRibbon * gasB, 0.45);
    wisps = smoothstep(0.18, 0.88, wisps);

    // Smooth inner photon rim & velvety outer dissipation
    float innerFade = smoothstep(0.0, 0.1, rNorm);
    float outerFade = pow(1.0 - smoothstep(0.15, 1.0, rNorm), 2.1);
    float photonEdge = exp(-rNorm * 10.5) * innerFade;

    // Optional top/bottom gravitational-lensing arch mask (for the perpendicular halo plane)
    float archMask = mix(1.0, pow(abs(sin(angle)), 1.35) * 0.85 + 0.15, uArchMode);

    // Subtle relativistic Doppler brightness asymmetry
    float doppler = 0.78 + 0.34 * cos(angle - 0.65);

    vec3 champagne = vec3(1.0, 0.91, 0.68);
    vec3 honeyGold = vec3(0.89, 0.69, 0.28);
    vec3 amber = vec3(0.68, 0.47, 0.15);
    vec3 emeraldGas = vec3(0.08, 0.64, 0.39);
    vec3 deepForest = vec3(0.03, 0.24, 0.16);

    vec3 col = mix(champagne, honeyGold, smoothstep(0.0, 0.24, rNorm));
    col = mix(col, amber, smoothstep(0.24, 0.48, rNorm));
    col = mix(col, emeraldGas, smoothstep(0.42, 0.8, rNorm));
    col = mix(col, deepForest, smoothstep(0.78, 1.0, rNorm));

    // Interwoven fine golden dust veins inside the emerald outer arms
    col += honeyGold * smoothstep(0.62, 0.92, gasB) * (1.0 - rNorm * 0.7) * 0.42;

    float density = (wisps * outerFade * innerFade * 0.78 + photonEdge * 0.72) * archMask * uIntensity;
    vec3 shaded = col * (0.65 + wisps * 0.85 + photonEdge * 0.95) * doppler;

    // Filmic highlight rolloff so overlapping additive disks keep rich gold detail
    shaded = shaded / (1.0 + shaded * 0.42);

    gl_FragColor = vec4(shaded, clamp(density, 0.0, 0.88));
  }
`;

/**
 * 3. PROCEDURAL POCKET-UNIVERSE ATMOSPHERE SHADER
 * Turns orbiting multiverse realms into rich swirled planetary/nebula worlds with
 * realistic day/night terminator lighting and atmospheric Fresnel glow (no glossy marbles!).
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
  uniform float uSeed;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalDir;

  ${SIMPLEX_2D_GLSL}

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(vec3(0.0, 0.1, 0.0) - vWorldPos + vec3(0.4, 0.35, 0.6));

    float t = uTime * 0.09 * uMotionScale;
    vec2 uv = vec2(atan(vLocalDir.z, vLocalDir.x) * 1.1, vLocalDir.y * 2.6) + vec2(uSeed * 3.1, uSeed * 1.7);

    // Swirling planetary cloud bands & cosmic aurora veins
    float warp = sfbm(uv * 1.8 + vec2(t, 0.0));
    float bands = sfbm(vec2(uv.x * 1.4 + warp * 1.6, uv.y * 3.2 + sin(uv.x) * 0.4));
    float veins = smoothstep(0.64, 0.9, sfbm(uv * 3.6 - vec2(t * 1.4, warp)));

    // Realistic day/night crescent shading from the central singularity light
    float ndotl = dot(N, L);
    float dayLight = smoothstep(-0.22, 0.85, ndotl);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

    vec3 surface = mix(uSecondaryColor, uPrimaryColor, bands);
    vec3 lit = surface * (0.14 + dayLight * 0.92);
    lit += uAtmosphereColor * veins * 0.48;
    lit += uAtmosphereColor * fresnel * (0.85 + dayLight * 0.55);

    gl_FragColor = vec4(lit, 1.0);
  }
`;

/**
 * 4. SACRED TIMELINE / WORMHOLE FILAMENT SHADER
 * Delicate, gracefully curling cosmic energy arcs pulsing between parallel universes.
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

    vec3 col = mix(uColorA, uColorB, vUv.x) * (0.45 + pulse * 1.35);
    float alpha = (0.18 + pulse * 0.48) * edgeFade;

    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * 5. SEAMLESS HUBBLE-STYLE VOLUMETRIC COSMIC NEBULA SHADER
 * Powered by 2D Simplex FBM (zero square grid artifacts!) for silky deep-space gas clouds.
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

    float t = uTime * 0.035 * uMotionScale;
    float warp = sfbm(centered * 3.2 + vec2(t, -t * 0.6));
    float cloudA = sfbm(centered * 4.0 + vec2(warp * 1.35, -t * 0.4));
    float cloudB = sfbm(centered * 6.5 - vec2(t * 0.7, warp * 1.1));

    float radialMask = pow(1.0 - smoothstep(0.04, 0.5, dist), 2.3);
    float density = smoothstep(0.32, 0.86, cloudA * 0.68 + cloudB * 0.42) * radialMask;

    vec3 deepEmerald = vec3(0.04, 0.30, 0.20);
    vec3 antiqueGold = vec3(0.54, 0.38, 0.12);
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
    uIntensity: { value: archMode > 0.5 ? 0.5 : 0.82 },
    uInnerRadius: { value: innerRadius },
    uOuterRadius: { value: outerRadius },
    uArchMode: { value: archMode },
  };
}

export function createPocketRealmUniforms(
  primary: string,
  secondary: string,
  atmosphere: string,
  seed: number
) {
  return {
    uTime: { value: 0 },
    uMotionScale: { value: 1 },
    uPrimaryColor: { value: new THREE.Color(primary) },
    uSecondaryColor: { value: new THREE.Color(secondary) },
    uAtmosphereColor: { value: new THREE.Color(atmosphere) },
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

export function createNebulaUniforms(opacity = 0.24) {
  return {
    uTime: { value: 0 },
    uMotionScale: { value: 1 },
    uOpacity: { value: opacity },
  };
}
