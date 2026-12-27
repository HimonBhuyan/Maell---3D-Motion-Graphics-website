import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MaelloPlanetIntroProps {
  onEntered: () => void;
  onStartEntering?: () => void;
}

const ATMO_BUBBLE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMO_BUBBLE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uDive;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    // Signature Awwwards snow-globe golden rim + subtle emerald top mist
    float rim = pow(1.0 - ndotv, 2.75);
    float crispEdge = exp(-pow((ndotv - 0.14) * 9.5, 2.0));
    float innerMist = pow(1.0 - ndotv, 1.35) * 0.22;

    float topMask = smoothstep(-0.6, 0.85, N.y);
    vec3 warmGold = vec3(0.92, 0.72, 0.31);
    vec3 paleGold = vec3(1.0, 0.91, 0.66);
    vec3 emeraldTint = vec3(0.11, 0.56, 0.36);

    vec3 col = mix(warmGold, emeraldTint, topMask * 0.28);
    col += paleGold * crispEdge * (0.9 + 0.12 * sin(uTime * 1.4));
    col += warmGold * uDive * 0.8;

    float alpha = clamp(innerMist + rim * 0.78 + crispEdge * 0.42, 0.0, 0.92);
    gl_FragColor = vec4(col, alpha);
  }
`;

const BOKEH_STAR_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aSeed;
  attribute float aBokeh;

  varying float vSeed;
  varying float vBokeh;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * (0.3 + aSeed * 0.5) + aSeed * 18.0) * 0.12;
    pos.x += cos(uTime * (0.25 + aSeed * 0.4) + aSeed * 12.0) * 0.1;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float sizeFactor = aBokeh > 0.5 ? 110.0 : 18.0;
    gl_PointSize = clamp((aScale * sizeFactor * uPixelRatio) / max(1.5, -mvPos.z), 1.5, 72.0);

    vSeed = aSeed;
    vBokeh = aBokeh;
    vAlpha = aBokeh > 0.5
      ? 0.55 + 0.25 * sin(uTime * 0.9 + aSeed * 10.0)
      : 0.45 + 0.55 * sin(uTime * (1.5 + aSeed * 2.5) + aSeed * 31.4);
  }
`;

const BOKEH_STAR_FRAGMENT = /* glsl */ `
  varying float vSeed;
  varying float vBokeh;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    if (vBokeh > 0.5) {
      // Soft out-of-focus warm amber firefly bokeh orb
      float glow = smoothstep(0.5, 0.05, d);
      float core = smoothstep(0.32, 0.0, d);
      vec3 amber = vec3(0.95, 0.52, 0.14);
      vec3 gold = vec3(1.0, 0.84, 0.44);
      vec3 col = mix(amber, gold, core * 0.85);
      gl_FragColor = vec4(col, glow * glow * vAlpha * 0.72);
    } else {
      float core = pow(1.0 - d * 2.0, 3.0);
      vec3 ivory = vec3(1.0, 0.96, 0.84);
      vec3 gold = vec3(0.92, 0.75, 0.34);
      vec3 col = mix(gold, ivory, vSeed);
      gl_FragColor = vec4(col * 1.35, core * vAlpha);
    }
  }
`;

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates a rich hand-painted planetary terrain CanvasTexture featuring
 * mossy olive-emerald highlands, sunlit gold hills, a turquoise emerald lagoon,
 * and warm golden stepping-stone trails winding across the miniature world.
 */
function createPlanetSurfaceTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Rich deep olive-moss base gradient (brighter crown, velvety deep shadow equator)
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0.0, '#4f5d24');
    bg.addColorStop(0.28, '#3f4d1e');
    bg.addColorStop(0.58, '#283619');
    bg.addColorStop(1.0, '#162114');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 512);

    const rand = seeded(404991);

    // Organic grassy highland hills & dappled mossy patches
    for (let i = 0; i < 160; i++) {
      const x = rand() * 1024;
      const y = rand() * 512;
      const r = 18 + rand() * 78;
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      const isWarm = rand() > 0.45;
      grad.addColorStop(0, isWarm ? 'rgba(130, 134, 46, 0.24)' : 'rgba(20, 74, 48, 0.28)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Iconic shimmering turquoise-emerald sanctuary lagoon on upper-right hemisphere
    ctx.save();
    ctx.translate(650, 222);
    ctx.rotate(-0.22);
    const lakeGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 108);
    lakeGrad.addColorStop(0, '#1aa685');
    lakeGrad.addColorStop(0.68, '#116e5a');
    lakeGrad.addColorStop(1, '#0b4439');
    ctx.fillStyle = lakeGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 96, 62, 0.15, 0, Math.PI * 2);
    ctx.fill();
    // Sandy gold shoreline rim around lagoon
    ctx.strokeStyle = 'rgba(218, 186, 104, 0.48)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Winding warm-gold stepping-stone village pathway across northern hemisphere
    ctx.fillStyle = '#c8a65a';
    for (let i = 0; i < 42; i++) {
      const t = i / 42;
      const px = 110 + t * 820;
      const py = 128 + Math.sin(t * Math.PI * 3.2) * 34;
      ctx.beginPath();
      ctx.ellipse(px, py, 6.5, 4, t * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

interface SurfacePlacement {
  pos: [number, number, number];
  quat: [number, number, number, number];
  scale: number;
  kind: 'studio' | 'tower' | 'pavilion' | 'tree' | 'lantern';
  accent: string;
}

/**
 * Computes exact surface-normal-aligned positions along the curved horizon &
 * northern hemisphere of the miniature Maello Planet so every tiny studio cabin,
 * tree, pavilion, and warm lantern stands naturally upright on the globe.
 */
function createPlanetLandmarks(radius: number): SurfacePlacement[] {
  const rand = seeded(887712);
  const up = new THREE.Vector3(0, 1, 0);
  const items: SurfacePlacement[] = [];

  const placeAt = (
    latDeg: number,
    lonDeg: number,
    kind: SurfacePlacement['kind'],
    scale: number,
    accent: string
  ) => {
    const lat = THREE.MathUtils.degToRad(latDeg);
    const lon = THREE.MathUtils.degToRad(lonDeg);
    const dir = new THREE.Vector3(
      Math.cos(lat) * Math.sin(lon),
      Math.sin(lat),
      Math.cos(lat) * Math.cos(lon)
    ).normalize();

    const pos = dir.clone().multiplyScalar(radius - 0.015);
    const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
    // Slight random yaw around surface normal
    const yaw = new THREE.Quaternion().setFromAxisAngle(dir, rand() * Math.PI * 2);
    quat.premultiply(yaw);

    items.push({
      pos: [pos.x, pos.y, pos.z],
      quat: [quat.x, quat.y, quat.z, quat.w],
      scale,
      kind,
      accent,
    });
  };

  // Illuminated miniature Maello creative cabins & studios ringing the crown horizon
  const heroSpots: Array<[number, number, SurfacePlacement['kind'], number, string]> = [
    [54, -46, 'studio', 1.05, '#ddb653'],
    [66, -18, 'pavilion', 1.15, '#17a967'],
    [58, 12, 'studio', 1.12, '#f5d27a'],
    [48, 38, 'tower', 1.05, '#ddb653'],
    [62, 68, 'studio', 1.0, '#17a967'],
    [68, 118, 'pavilion', 1.08, '#ddb653'],
    [56, 165, 'studio', 1.04, '#f5d27a'],
    [60, -142, 'tower', 1.08, '#17a967'],
    [52, -96, 'studio', 1.0, '#ddb653'],
    [76, -55, 'studio', 0.95, '#f5d27a'],
    [74, 42, 'pavilion', 0.96, '#ddb653'],
  ];

  heroSpots.forEach(([lat, lon, kind, s, acc]) => placeAt(lat, lon, kind, s, acc));

  // Stylized miniature forest trees clustered organically around the studios
  for (let i = 0; i < 28; i++) {
    const lat = 34 + rand() * 48;
    const lon = -180 + rand() * 360;
    placeAt(lat, lon, 'tree', 0.72 + rand() * 0.55, i % 3 === 0 ? '#17a967' : '#2f5d32');
  }

  // Warm glowing golden village lanterns dotting paths across the globe
  for (let i = 0; i < 24; i++) {
    const lat = 38 + rand() * 42;
    const lon = -180 + (i / 24) * 360 + (rand() - 0.5) * 14;
    placeAt(lat, lon, 'lantern', 0.8 + rand() * 0.4, '#ffd97a');
  }

  return items;
}

function LivingMaelloPlanet({
  entering,
  reducedMotion,
}: {
  entering: boolean;
  reducedMotion: boolean;
}) {
  const planetGroupRef = useRef<THREE.Group>(null);
  const bubbleMatRef = useRef<THREE.ShaderMaterial>(null);
  const starMatRef = useRef<THREE.ShaderMaterial>(null);
  const moonRef = useRef<THREE.Group>(null);
  const diveRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, rotY: 0, rotX: 0 });

  const planetTex = useMemo(() => createPlanetSurfaceTexture(), []);
  const landmarks = useMemo(() => createPlanetLandmarks(1.58), []);

  const bubbleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDive: { value: 0 },
    }),
    []
  );

  const { starGeo, starUniforms } = useMemo(() => {
    const rand = seeded(551239);
    const total = 460;
    const positions = new Float32Array(total * 3);
    const scales = new Float32Array(total);
    const seeds = new Float32Array(total);
    const bokeh = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      const i3 = i * 3;
      const isBokeh = i < 16;
      if (isBokeh) {
        const angle = (i / 16) * Math.PI * 2 + rand() * 0.4;
        const rad = 2.6 + rand() * 2.5;
        positions[i3] = Math.cos(angle) * rad * 1.35;
        positions[i3 + 1] = Math.sin(angle) * rad * 0.85;
        positions[i3 + 2] = -1.8 - rand() * 3.5;
        scales[i] = 0.7 + rand() * 1.25;
        bokeh[i] = 1.0;
      } else {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const rad = 3.8 + rand() * 8.5;
        positions[i3] = Math.sin(phi) * Math.cos(theta) * rad;
        positions[i3 + 1] = Math.cos(phi) * rad * 0.8;
        positions[i3 + 2] = -1.2 + Math.sin(phi) * Math.sin(theta) * rad * 0.75;
        scales[i] = 0.5 + rand() * 1.35;
        bokeh[i] = 0.0;
      }
      seeds[i] = rand();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aBokeh', new THREE.BufferAttribute(bokeh, 1));

    return {
      starGeo: geo,
      starUniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
      },
    };
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
      if (dragRef.current.active) {
        const dx = (e.clientX - dragRef.current.lastX) / window.innerWidth;
        const dy = (e.clientY - dragRef.current.lastY) / window.innerHeight;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        dragRef.current.rotY += dx * 3.2;
        dragRef.current.rotX = THREE.MathUtils.clamp(dragRef.current.rotX + dy * 1.6, -0.55, 0.55);
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest('button, a')) return;
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    };
    const onUp = () => {
      dragRef.current.active = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      planetTex.dispose();
      starGeo.dispose();
    };
  }, [planetTex, starGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const motion = reducedMotion ? 0.08 : 1;

    diveRef.current = THREE.MathUtils.damp(diveRef.current, entering ? 1 : 0, 3.8, dt);

    if (bubbleMatRef.current) {
      bubbleMatRef.current.uniforms.uTime.value = t;
      bubbleMatRef.current.uniforms.uDive.value = diveRef.current;
    }
    if (starMatRef.current) {
      starMatRef.current.uniforms.uTime.value = t * motion;
    }

    if (planetGroupRef.current) {
      planetGroupRef.current.rotation.y += delta * (0.085 + diveRef.current * 0.7) * motion;
      const targetTiltX =
        0.24 + (reducedMotion ? 0 : pointerRef.current.y * 0.14) + dragRef.current.rotX;
      planetGroupRef.current.rotation.x = THREE.MathUtils.damp(
        planetGroupRef.current.rotation.x,
        targetTiltX,
        4.5,
        dt
      );
      if (dragRef.current.rotY !== 0) {
        planetGroupRef.current.rotation.y += dragRef.current.rotY * dt * 3.5;
        dragRef.current.rotY = THREE.MathUtils.damp(dragRef.current.rotY, 0, 4.5, dt);
      }
      if (!dragRef.current.active) {
        dragRef.current.rotX = THREE.MathUtils.damp(dragRef.current.rotX, 0, 2.5, dt);
      }
    }

    if (moonRef.current) {
      moonRef.current.position.y = -1.68 + Math.sin(t * 1.15 * motion) * 0.08;
      moonRef.current.rotation.y += delta * 0.55 * motion;
    }

    // Cinematic camera warp-dive straight into Maello Planet when ENTER is clicked
    const cam = state.camera;
    const targetCamX = (reducedMotion ? 0 : pointerRef.current.x * 0.35) * (1 - diveRef.current);
    const targetCamY =
      (0.18 + (reducedMotion ? 0 : pointerRef.current.y * 0.22)) * (1 - diveRef.current);
    const targetCamZ = THREE.MathUtils.lerp(6.4, 1.35, diveRef.current);

    cam.position.x = THREE.MathUtils.damp(cam.position.x, targetCamX, 4.5, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, targetCamY, 4.5, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, targetCamZ, 3.6, dt);
    cam.lookAt(0, 0.08, 0);
  });

  return (
    <>
      <ambientLight intensity={0.42} color="#e8ebd8" />
      {/* Warm golden sun key lighting the top crown of the miniature planet */}
      <directionalLight position={[1.5, 6.5, 4.2]} intensity={2.3} color="#ffe7ad" />
      <directionalLight position={[-4.5, 1.5, -3.5]} intensity={0.85} color="#45c98a" />
      <pointLight position={[0, 2.8, 2.2]} intensity={14} distance={10} color="#ffd880" />

      {/* Cosmic Starfield & Warm Golden Firefly Bokeh */}
      <points geometry={starGeo} frustumCulled={false}>
        <shaderMaterial
          ref={starMatRef}
          vertexShader={BOKEH_STAR_VERTEX}
          fragmentShader={BOKEH_STAR_FRAGMENT}
          uniforms={starUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Miniature Living Maello Planet + Perched Illuminated Studios & Forest */}
      <group ref={planetGroupRef} position={[0, 0.2, 0]} rotation={[0.24, -0.35, 0]}>
        <mesh>
          <sphereGeometry args={[1.58, 64, 64]} />
          <meshStandardMaterial map={planetTex} roughness={0.82} metalness={0.08} />
        </mesh>

        {landmarks.map((lm, idx) => (
          <group key={idx} position={lm.pos} quaternion={lm.quat} scale={lm.scale}>
            {lm.kind === 'studio' && (
              <group>
                {/* Warm-lit dark timber & gold studio cabin */}
                <mesh position={[0, 0.065, 0]}>
                  <boxGeometry args={[0.14, 0.13, 0.12]} />
                  <meshStandardMaterial color="#1a1814" roughness={0.55} metalness={0.25} />
                </mesh>
                {/* Pitched roof */}
                <mesh position={[0, 0.155, 0]} rotation={[0, Math.PI / 4, 0]}>
                  <coneGeometry args={[0.125, 0.08, 4]} />
                  <meshStandardMaterial color="#352a18" roughness={0.6} />
                </mesh>
                {/* Glowing golden studio windows */}
                <mesh position={[0, 0.065, 0.062]}>
                  <planeGeometry args={[0.075, 0.055]} />
                  <meshStandardMaterial
                    color="#fff0c4"
                    emissive="#ffca5c"
                    emissiveIntensity={2.2}
                  />
                </mesh>
                <mesh position={[0.072, 0.065, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <planeGeometry args={[0.065, 0.055]} />
                  <meshStandardMaterial
                    color="#fff0c4"
                    emissive="#ffca5c"
                    emissiveIntensity={1.8}
                  />
                </mesh>
              </group>
            )}

            {lm.kind === 'tower' && (
              <group>
                {/* Illuminated Agency Analytics Beacon Tower */}
                <mesh position={[0, 0.11, 0]}>
                  <boxGeometry args={[0.1, 0.22, 0.1]} />
                  <meshStandardMaterial color="#161c18" roughness={0.4} metalness={0.65} />
                </mesh>
                <mesh position={[0, 0.23, 0]}>
                  <torusGeometry args={[0.055, 0.012, 10, 24]} />
                  <meshStandardMaterial
                    color={lm.accent}
                    emissive={lm.accent}
                    emissiveIntensity={1.8}
                  />
                </mesh>
                <mesh position={[0, 0.12, 0.052]}>
                  <planeGeometry args={[0.055, 0.14]} />
                  <meshStandardMaterial
                    color="#ffe9a6"
                    emissive="#ddb653"
                    emissiveIntensity={1.6}
                  />
                </mesh>
              </group>
            )}

            {lm.kind === 'pavilion' && (
              <group>
                {/* Glowing Creator Dome / Brand Event Pavilion */}
                <mesh position={[0, 0.04, 0]}>
                  <cylinderGeometry args={[0.095, 0.11, 0.08, 16]} />
                  <meshStandardMaterial color="#141e18" roughness={0.45} metalness={0.5} />
                </mesh>
                <mesh position={[0, 0.09, 0]}>
                  <sphereGeometry args={[0.085, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial
                    color={lm.accent}
                    emissive={lm.accent}
                    emissiveIntensity={1.1}
                    roughness={0.25}
                  />
                </mesh>
              </group>
            )}

            {lm.kind === 'tree' && (
              <group>
                <mesh position={[0, 0.035, 0]}>
                  <cylinderGeometry args={[0.012, 0.018, 0.07, 6]} />
                  <meshStandardMaterial color="#3b2816" roughness={0.9} />
                </mesh>
                <mesh position={[0, 0.1, 0]}>
                  <coneGeometry args={[0.052, 0.12, 7]} />
                  <meshStandardMaterial color={lm.accent} roughness={0.85} />
                </mesh>
              </group>
            )}

            {lm.kind === 'lantern' && (
              <mesh position={[0, 0.03, 0]}>
                <sphereGeometry args={[0.022, 10, 10]} />
                <meshBasicMaterial color="#ffe494" />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Translucent Golden Atmospheric Snow-Globe Bubble Framing the Viewport */}
      <mesh position={[0, 0.02, 0]}>
        <sphereGeometry args={[2.72, 64, 64]} />
        <shaderMaterial
          ref={bubbleMatRef}
          vertexShader={ATMO_BUBBLE_VERTEX}
          fragmentShader={ATMO_BUBBLE_FRAGMENT}
          uniforms={bubbleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Charming Orbiting Golden Ringed Moon in Foreground Below ENTER */}
      <group ref={moonRef} position={[-0.78, -1.68, 1.45]} rotation={[0.35, 0, -0.32]}>
        <mesh>
          <sphereGeometry args={[0.17, 24, 24]} />
          <meshStandardMaterial
            color="#fff6d8"
            emissive="#ddb653"
            emissiveIntensity={1.45}
            roughness={0.22}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.2, 0.25, 0]}>
          <torusGeometry args={[0.27, 0.012, 12, 48]} />
          <meshBasicMaterial color="#fff1c4" transparent opacity={0.92} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.26, 20, 20]} />
          <meshBasicMaterial
            color="#ddb653"
            transparent
            opacity={0.24}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </>
  );
}

/**
 * Full-screen Awwwards-inspired interactive 3D "Maello Planet" welcome gateway.
 * Features a living miniature planet inside a glowing golden atmospheric dome,
 * minimal luxury serif typography, and a cinematic camera warp-dive on ENTER.
 */
export function MaelloPlanetIntro({ onEntered, onStartEntering }: MaelloPlanetIntroProps) {
  const [entering, setEntering] = useState(false);
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false
  );

  const handleEnter = useCallback(() => {
    if (entering) return;
    setEntering(true);
    onStartEntering?.();
    const duration = reducedMotion ? 220 : 1050;
    window.setTimeout(() => {
      onEntered();
    }, duration);
  }, [entering, onEntered, onStartEntering, reducedMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleEnter]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Maello Digital Marketing Agency"
      className={`fixed inset-0 z-[80] overflow-hidden bg-[#060705] transition-opacity duration-700 ease-out ${
        entering ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ transitionDelay: entering ? '380ms' : '0ms' }}
    >
      {/* Subtle ambient CSS golden fallback glow behind the WebGL stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(221,182,83,0.16)_0%,rgba(17,59,41,0.1)_38%,rgba(6,7,5,1)_74%)]"
      />

      {/* Interactive 3D Miniature Maello Planet Canvas */}
      <div className="absolute inset-0">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.18, 6.4], fov: 44, near: 0.1, far: 60 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <color attach="background" args={['#060705']} />
          <LivingMaelloPlanet entering={entering} reducedMotion={reducedMotion} />
        </Canvas>
      </div>

      {/* Centered Editorial Cinema Title & ENTER Pill */}
      <div
        className={`pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center transition-all duration-700 ease-out ${
          entering ? 'scale-110 opacity-0 blur-[6px]' : 'scale-100 opacity-100 blur-0'
        }`}
      >
        {/* Minimalist Golden Orbital Crown Mark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 64 40"
          className="mb-5 h-9 w-14 text-[#e5c46a] drop-shadow-[0_0_14px_rgba(221,182,83,0.45)]"
        >
          <ellipse
            cx="32"
            cy="22"
            rx="24"
            ry="8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeOpacity="0.85"
          />
          <circle cx="32" cy="20" r="9" fill="none" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="32" cy="20" r="2.6" fill="currentColor" />
          <circle cx="51" cy="18" r="1.8" fill="#17a967" />
        </svg>

        {/* Razor-thin horizontal gold horizon line behind main display wordmark */}
        <div className="relative flex w-full max-w-4xl items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#ddb653]/35 to-transparent"
          />
          <div className="font-serif-display relative text-4xl font-medium tracking-[0.34em] text-[#f8f6ef] uppercase drop-shadow-[0_6px_30px_rgba(0,0,0,0.85)] sm:text-6xl md:text-7xl">
            M A E L L O
          </div>
        </div>

        <p className="mt-5 text-[10px] font-medium tracking-[0.34em] text-[#e7e2d3]/90 uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:text-xs">
          Digital Marketing Agency &nbsp;·&nbsp; Beyond the Ordinary
        </p>

        {/* Iconic Hairline Gold ENTER Button */}
        <button
          type="button"
          onClick={handleEnter}
          data-cursor="EXPLORE"
          className="maello-cta-shimmer pointer-events-auto mt-10 inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-full border border-[#ddb653]/75 bg-[#0b0c09]/65 px-14 py-3.5 text-xs font-semibold tracking-[0.42em] text-[#f8f6ef] uppercase shadow-[0_0_40px_rgba(221,182,83,0.16)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#f4d986] hover:bg-[#ddb653]/18 hover:text-[#fff8e3] hover:shadow-[0_0_52px_rgba(221,182,83,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ddb653]"
        >
          Enter
        </button>
      </div>

      {/* Whisper-quiet bottom interaction hint */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-4 text-[10px] font-medium tracking-[0.26em] text-[#c7c0ac]/65 uppercase transition-opacity duration-500 ${
          entering ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span>Drag Planet to Explore</span>
        <span aria-hidden="true">·</span>
        <span>Press Enter</span>
      </div>
    </div>
  );
}

export default MaelloPlanetIntro;
