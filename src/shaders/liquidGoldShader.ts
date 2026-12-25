import * as THREE from 'three';

export const LIQUID_GOLD_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uMotionScale;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vRipple;
  varying float vElevation;

  // Compact 3D hash-based gradient/value noise for molten surface ripples
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3D(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);
    return mix(nxy0, nxy1, f.z);
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amp = 0.52;
    for (int i = 0; i < 3; i++) {
      value += amp * noise3D(p);
      p = p * 2.04 + vec3(1.7, 9.2, 4.1);
      amp *= 0.48;
    }
    return value;
  }

  float computeDisplacement(vec3 dir, float t) {
    // Organic molten-gold ripples
    float liquid = fbm(dir * 2.8 + vec3(t * 0.42, -t * 0.31, t * 0.25)) - 0.5;
    float fineWave = sin(dir.x * 8.0 + t * 1.1) * cos(dir.y * 8.0 - t * 0.9) * 0.018;

    // Crystalline geometric scroll-morph expansion
    float crystal =
      sin(dir.x * 6.0) * cos(dir.y * 6.0) * sin(dir.z * 6.0) * 0.28 +
      pow(abs(dir.x) + abs(dir.y) + abs(dir.z), 1.35) * 0.13;

    return (liquid * 0.095 + fineWave) * uMotionScale + (crystal + 0.15) * uMorph;
  }

  void main() {
    vec3 dir = normalize(position);
    float t = uTime * uMotionScale;
    float disp = computeDisplacement(dir, t);

    // Finite-difference normal perturbation for realistic liquid specular reflections
    float eps = 0.035;
    vec3 up = abs(dir.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(up, dir));
    vec3 bitangent = normalize(cross(dir, tangent));

    float dT = computeDisplacement(normalize(dir + tangent * eps), t);
    float dB = computeDisplacement(normalize(dir + bitangent * eps), t);

    vec3 displacedPos = position + dir * disp;
    vec3 pT = (dir + tangent * eps) * (length(position) + dT);
    vec3 pB = (dir + bitangent * eps) * (length(position) + dB);
    vec3 perturbedNormal = normalize(cross(pT - displacedPos, pB - displacedPos));
    // Ensure outward facing normal
    if (dot(perturbedNormal, dir) < 0.0) {
      perturbedNormal = -perturbedNormal;
    }

    vec4 worldPosition = modelMatrix * vec4(displacedPos, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * perturbedNormal);
    vRipple = disp;
    vElevation = clamp(disp * 2.4 + 0.45, 0.0, 1.0);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const LIQUID_GOLD_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMaterialBlend;
  uniform float uEmeraldBoost;
  uniform float uEmissiveIntensity;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vRipple;
  varying float vElevation;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Metallic palette matching Maello identity
    vec3 deepGold = vec3(0.56, 0.40, 0.12);
    vec3 warmGold = vec3(0.87, 0.71, 0.33);
    vec3 brightChampagne = vec3(1.0, 0.92, 0.68);
    vec3 emerald = vec3(0.09, 0.66, 0.40);
    vec3 darkChrome = vec3(0.11, 0.16, 0.14);

    // Base metallic tint transitions smoothly Gold -> Emerald -> Dark Chrome on scroll
    vec3 goldTone = mix(deepGold, warmGold, vElevation);
    vec3 baseMetal = uMaterialBlend < 0.5
      ? mix(goldTone, emerald, uMaterialBlend * 1.45)
      : mix(mix(goldTone, emerald, 0.725), darkChrome, (uMaterialBlend - 0.5) * 1.6);

    // Multi-point studio key, rim, and overhead strip reflections
    vec3 keyDir = normalize(vec3(0.65, 0.72, 0.55));
    vec3 fillDir = normalize(vec3(-0.7, -0.35, 0.45));
    vec3 topDir = normalize(vec3(0.0, 1.0, -0.25));

    float diffKey = max(dot(N, keyDir), 0.0);
    float diffFill = max(dot(N, fillDir), 0.0);

    vec3 HKey = normalize(keyDir + V);
    vec3 HTop = normalize(topDir + V);
    vec3 HFill = normalize(fillDir + V);

    // Anisotropic-like tight + broad metallic specular lobes
    float specSharp = pow(max(dot(N, HKey), 0.0), 48.0);
    float specBroad = pow(max(dot(N, HKey), 0.0), 10.0);
    float specTop = pow(max(dot(N, HTop), 0.0), 26.0);
    float specFill = pow(max(dot(N, HFill), 0.0), 18.0);

    // Pseudo-environment horizon reflection band for authentic molten chrome depth
    vec3 R = reflect(-V, N);
    float horizonBand = smoothstep(-0.15, 0.35, R.y) * smoothstep(0.95, 0.2, R.y);
    vec3 envRefl = mix(vec3(0.04, 0.06, 0.05), brightChampagne, horizonBand * 0.78);

    // Emerald Fresnel rim lighting
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.85);
    vec3 emeraldRim = emerald * fresnel * (1.25 + uEmeraldBoost * 0.9);
    vec3 goldRim = brightChampagne * pow(1.0 - max(dot(N, V), 0.0), 5.0) * 0.55;

    vec3 color = baseMetal * (0.28 + diffKey * 0.82 + diffFill * 0.25);
    color += envRefl * baseMetal * 0.65;
    color += brightChampagne * (specSharp * 1.15 + specBroad * 0.35 + specTop * 0.45);
    color += emerald * specFill * 0.45;
    color += emeraldRim + goldRim;
    color += baseMetal * uEmissiveIntensity * (0.65 + 0.35 * sin(uTime * 1.1 + vRipple * 8.0));

    gl_FragColor = vec4(color, 1.0);
  }
`;

export interface LiquidGoldUniforms {
  [uniform: string]: THREE.IUniform<number>;
  uTime: THREE.IUniform<number>;
  uMorph: THREE.IUniform<number>;
  uMotionScale: THREE.IUniform<number>;
  uMaterialBlend: THREE.IUniform<number>;
  uEmeraldBoost: THREE.IUniform<number>;
  uEmissiveIntensity: THREE.IUniform<number>;
}

/**
 * Creates a fresh uniform dictionary for the custom Liquid Gold GLSL shader.
 */
export function createLiquidGoldUniforms(): LiquidGoldUniforms {
  return {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uMotionScale: { value: 1 },
    uMaterialBlend: { value: 0 },
    uEmeraldBoost: { value: 0.45 },
    uEmissiveIntensity: { value: 0.24 },
  };
}

/**
 * Creates a custom GLSL molten-gold & emerald-Fresnel ShaderMaterial.
 */
export function createLiquidGoldMaterial(): {
  material: THREE.ShaderMaterial;
  uniforms: LiquidGoldUniforms;
} {
  const uniforms = createLiquidGoldUniforms();

  const material = new THREE.ShaderMaterial({
    vertexShader: LIQUID_GOLD_VERTEX,
    fragmentShader: LIQUID_GOLD_FRAGMENT,
    uniforms,
  });

  return { material, uniforms };
}
