import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollStore } from '../hooks/useScrollProgress';
import {
  ACCRETION_DISK_FRAGMENT,
  ACCRETION_DISK_VERTEX,
  createAccretionUniforms,
  createNebulaUniforms,
  createPocketRealmUniforms,
  createSingularityUniforms,
  createTimelineUniforms,
  NEBULA_FRAGMENT,
  NEBULA_VERTEX,
  POCKET_REALM_FRAGMENT,
  POCKET_REALM_VERTEX,
  SINGULARITY_FRAGMENT,
  SINGULARITY_VERTEX,
  TIMELINE_FRAGMENT,
  TIMELINE_VERTEX,
} from '../shaders/multiverseShaders';
import { getPbrTextures } from '../utils/pbrTextures';

interface PocketRealmConfig {
  orbitRadius: number;
  orbitSpeed: number;
  inclination: number;
  phase: number;
  size: number;
  primary: string;
  secondary: string;
  atmosphere: string;
  hasRing: boolean;
}

const POCKET_REALMS: ReadonlyArray<PocketRealmConfig> = [
  {
    orbitRadius: 1.72,
    orbitSpeed: 0.26,
    inclination: 0.34,
    phase: 0.25,
    size: 0.135,
    primary: '#ddb653',
    secondary: '#3a2709',
    atmosphere: '#f5d98a',
    hasRing: true,
  },
  {
    orbitRadius: 2.18,
    orbitSpeed: -0.2,
    inclination: -0.42,
    phase: 1.55,
    size: 0.15,
    primary: '#17a967',
    secondary: '#082417',
    atmosphere: '#4ee69f',
    hasRing: true,
  },
  {
    orbitRadius: 2.55,
    orbitSpeed: 0.17,
    inclination: 0.55,
    phase: 2.85,
    size: 0.11,
    primary: '#e5c97a',
    secondary: '#1d160c',
    atmosphere: '#ddb653',
    hasRing: false,
  },
  {
    orbitRadius: 1.92,
    orbitSpeed: -0.24,
    inclination: -0.24,
    phase: 4.15,
    size: 0.115,
    primary: '#147d4e',
    secondary: '#06150f',
    atmosphere: '#17a967',
    hasRing: false,
  },
  {
    orbitRadius: 2.75,
    orbitSpeed: 0.14,
    inclination: -0.5,
    phase: 5.3,
    size: 0.145,
    primary: '#c99738',
    secondary: '#17281e',
    atmosphere: '#ddb653',
    hasRing: true,
  },
  {
    orbitRadius: 2.38,
    orbitSpeed: 0.19,
    inclination: 0.22,
    phase: 0.85,
    size: 0.1,
    primary: '#23c27a',
    secondary: '#0b2217',
    atmosphere: '#ddb653',
    hasRing: false,
  },
];

/**
 * Generates six delicately curling 3D sacred-timeline filaments orbiting
 * organically around the nexus without harshly crossing the hero typography.
 */
function createTimelineBranches(): THREE.TubeGeometry[] {
  const curves = [
    [
      new THREE.Vector3(0.65, 0.1, 0.1),
      new THREE.Vector3(1.35, 0.45, 0.55),
      new THREE.Vector3(1.95, 0.65, -0.15),
      new THREE.Vector3(2.35, 0.25, -0.85),
    ],
    [
      new THREE.Vector3(-0.6, -0.15, 0.1),
      new THREE.Vector3(-1.25, -0.45, 0.55),
      new THREE.Vector3(-1.85, -0.6, -0.2),
      new THREE.Vector3(-2.15, -0.15, -0.9),
    ],
    [
      new THREE.Vector3(0.2, 0.65, -0.1),
      new THREE.Vector3(0.85, 1.35, -0.45),
      new THREE.Vector3(1.45, 1.65, 0.25),
      new THREE.Vector3(1.85, 1.25, 0.9),
    ],
    [
      new THREE.Vector3(-0.2, -0.65, -0.1),
      new THREE.Vector3(-0.8, -1.3, -0.5),
      new THREE.Vector3(-1.4, -1.55, 0.25),
      new THREE.Vector3(-1.75, -1.1, 0.85),
    ],
    [
      new THREE.Vector3(0.45, -0.45, 0.25),
      new THREE.Vector3(1.25, -0.85, 0.75),
      new THREE.Vector3(1.95, -0.75, 0.2),
      new THREE.Vector3(2.25, -0.2, -0.6),
    ],
    [
      new THREE.Vector3(-0.45, 0.45, 0.25),
      new THREE.Vector3(-1.2, 0.85, 0.7),
      new THREE.Vector3(-1.85, 0.75, 0.1),
      new THREE.Vector3(-2.1, 0.2, -0.65),
    ],
  ];

  return curves.map((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 56, 0.0065, 8, false);
  });
}

/**
 * Scene 01 — Photorealistic Cosmic Multiverse Nexus.
 * Dark Event Horizon singularity + razor-sharp honey-gold photon ring, silky
 * Simplex FBM Keplerian accretion disk, relativistic top/bottom lensing arch,
 * 6 swirled atmospheric parallel pocket realms, curling timeline filaments,
 * hairline dimensional rings, and seamless Simplex nebula backdrop.
 */
export function OrbitalEmblem() {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const singularityMatRef = useRef<THREE.ShaderMaterial>(null);
  const mainDiskRef = useRef<THREE.Mesh>(null);
  const mainDiskMatRef = useRef<THREE.ShaderMaterial>(null);
  const lensDiskRef = useRef<THREE.Mesh>(null);
  const lensDiskMatRef = useRef<THREE.ShaderMaterial>(null);
  const nebulaMatRef = useRef<THREE.ShaderMaterial>(null);
  const timelineGroupRef = useRef<THREE.Group>(null);
  const timelineMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const realmRefs = useRef<(THREE.Group | null)[]>([]);
  const realmMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  const singularityUniforms = useMemo(() => createSingularityUniforms(), []);
  const mainDiskUniforms = useMemo(() => createAccretionUniforms(0.8, 3.05, 0), []);
  const lensDiskUniforms = useMemo(() => createAccretionUniforms(0.82, 1.92, 1), []);
  const nebulaUniforms = useMemo(() => createNebulaUniforms(0.24), []);
  const pbr = useMemo(() => getPbrTextures(), []);

  const realmUniforms = useMemo(
    () =>
      POCKET_REALMS.map((r, idx) =>
        createPocketRealmUniforms(r.primary, r.secondary, r.atmosphere, idx + 1.3, [1.55, 0.0, 0.0])
      ),
    []
  );

  const branchGeometries = useMemo(() => createTimelineBranches(), []);
  const branchUniforms = useMemo(
    () =>
      branchGeometries.map((_, idx) =>
        createTimelineUniforms(
          idx % 2 === 0 ? '#ddb653' : '#17a967',
          idx % 2 === 0 ? '#17a967' : '#f4dfa0',
          idx * 1.15
        )
      ),
    [branchGeometries]
  );

  useEffect(() => {
    return () => {
      branchGeometries.forEach((geo) => geo.dispose());
    };
  }, [branchGeometries]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, pointer, reducedMotion } = scrollStore;
    const isMobile = state.size.width < 768;
    const motionMult = reducedMotion ? 0.08 : 1;

    const expand = cinema.heroExpand;
    const pass = cinema.ringPassThrough;
    const morph = cinema.sphereMorph;

    if (singularityMatRef.current) {
      const u = singularityMatRef.current.uniforms;
      u.uTime.value = t;
      u.uMorph.value = THREE.MathUtils.damp(u.uMorph.value as number, morph, 5, dt);
      u.uMotionScale.value = THREE.MathUtils.damp(
        u.uMotionScale.value as number,
        motionMult,
        5,
        dt
      );
      u.uEnergy.value = THREE.MathUtils.damp(
        u.uEnergy.value as number,
        0.38 + expand * 0.75,
        4.5,
        dt
      );
    }

    if (mainDiskMatRef.current) {
      mainDiskMatRef.current.uniforms.uTime.value = t;
      mainDiskMatRef.current.uniforms.uMotionScale.value = motionMult;
      mainDiskMatRef.current.uniforms.uIntensity.value = 0.8 + expand * 0.25;
    }
    if (lensDiskMatRef.current) {
      lensDiskMatRef.current.uniforms.uTime.value = t * 0.85;
      lensDiskMatRef.current.uniforms.uMotionScale.value = motionMult;
      lensDiskMatRef.current.uniforms.uIntensity.value = 0.44 + expand * 0.22;
    }
    if (nebulaMatRef.current) {
      nebulaMatRef.current.uniforms.uTime.value = t;
      nebulaMatRef.current.uniforms.uMotionScale.value = motionMult;
    }

    timelineMatsRef.current.forEach((mat) => {
      if (!mat) return;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uMotionScale.value = motionMult;
    });

    realmMatsRef.current.forEach((mat) => {
      if (!mat) return;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uMotionScale.value = motionMult;
    });

    if (groupRef.current) {
      // Positioned cleanly right of hero typography on desktop so headline breathes effortlessly
      const startX = isMobile ? 0.0 : 1.55;
      const startY = isMobile ? -0.58 : 0.0;
      const targetX = THREE.MathUtils.lerp(startX, 0.0, Math.min(1, expand * 1.4));
      const targetY =
        THREE.MathUtils.lerp(startY, pass * 0.25, Math.min(1, expand * 1.2)) +
        Math.sin(t * 0.55) * 0.05 * motionMult;
      const targetZ = -pass * 2.1;

      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        targetX,
        5,
        dt
      );
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        targetY,
        5,
        dt
      );
      groupRef.current.position.z = THREE.MathUtils.damp(
        groupRef.current.position.z,
        targetZ,
        5,
        dt
      );

      const baseScale = isMobile ? 0.72 : 0.94;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, baseScale, 5, dt)
      );

      if (!scrollStore.isDragging) {
        scrollStore.dragOrbit.x = THREE.MathUtils.damp(scrollStore.dragOrbit.x, 0, 3.0, dt);
        scrollStore.dragOrbit.y = THREE.MathUtils.damp(scrollStore.dragOrbit.y, 0, 3.0, dt);
      }

      const tiltX = reducedMotion
        ? expand * 0.12
        : pointer.y * 0.22 + expand * 0.22 + scrollStore.dragOrbit.y;
      const tiltY = reducedMotion ? 0 : pointer.x * 0.28 + scrollStore.dragOrbit.x;
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        tiltX,
        4.5,
        dt
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        tiltY,
        4.5,
        dt
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.18 * motionMult;
      const coreScale = THREE.MathUtils.lerp(1.0, 1.18, morph) * (1 - pass * 0.45);
      coreRef.current.scale.setScalar(
        THREE.MathUtils.damp(coreRef.current.scale.x, Math.max(0.05, coreScale), 5, dt)
      );
      coreRef.current.position.y = THREE.MathUtils.damp(
        coreRef.current.position.y,
        pass * 2.6,
        4.5,
        dt
      );
    }

    if (mainDiskRef.current) {
      mainDiskRef.current.rotation.x = THREE.MathUtils.damp(
        mainDiskRef.current.rotation.x,
        Math.PI * 0.4 - expand * 0.78,
        4.5,
        dt
      );
      mainDiskRef.current.rotation.y = THREE.MathUtils.damp(
        mainDiskRef.current.rotation.y,
        -0.22 + expand * 0.32,
        4.5,
        dt
      );
      const diskScale = 1 + expand * 0.55 + pass * 1.15;
      mainDiskRef.current.scale.setScalar(
        THREE.MathUtils.damp(mainDiskRef.current.scale.x, diskScale, 4.5, dt)
      );
    }

    if (lensDiskRef.current) {
      lensDiskRef.current.rotation.y = THREE.MathUtils.damp(
        lensDiskRef.current.rotation.y,
        -0.16 + pointer.x * 0.2,
        4.5,
        dt
      );
      const lensScale = 1 + expand * 0.5 + pass * 1.1;
      lensDiskRef.current.scale.setScalar(
        THREE.MathUtils.damp(lensDiskRef.current.scale.x, lensScale, 4.5, dt)
      );
    }

    if (timelineGroupRef.current) {
      timelineGroupRef.current.rotation.y += delta * 0.08 * motionMult;
      const branchScale = 1 + expand * 0.45 + pass * 0.85;
      timelineGroupRef.current.scale.setScalar(
        THREE.MathUtils.damp(timelineGroupRef.current.scale.x, branchScale, 4.5, dt)
      );
    }

    POCKET_REALMS.forEach((realm, i) => {
      const grp = realmRefs.current[i];
      if (!grp) return;

      const angle = realm.phase + t * realm.orbitSpeed * motionMult + expand * 1.2;
      const rad = realm.orbitRadius * (1 + expand * 0.45 + pass * 0.75);
      const x = Math.cos(angle) * rad;
      const z = Math.sin(angle) * rad;
      const y = Math.sin(angle + realm.phase) * rad * Math.sin(realm.inclination);

      grp.position.set(x, y, z);
      grp.rotation.y += delta * 0.35 * motionMult;
    });

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.2 * motionMult;
      ring1Ref.current.rotation.x = THREE.MathUtils.damp(
        ring1Ref.current.rotation.x,
        Math.PI * 0.36 - expand * 0.92,
        4.5,
        dt
      );
      ring1Ref.current.position.z = THREE.MathUtils.damp(
        ring1Ref.current.position.z,
        pass * 2.0,
        4.5,
        dt
      );
      const s1 = 1 + expand * 0.5 + pass * 1.0;
      ring1Ref.current.scale.setScalar(THREE.MathUtils.damp(ring1Ref.current.scale.x, s1, 4.5, dt));
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.15 * motionMult;
      ring2Ref.current.rotation.x = THREE.MathUtils.damp(
        ring2Ref.current.rotation.x,
        -Math.PI * 0.28 + expand * 0.75,
        4.5,
        dt
      );
      ring2Ref.current.position.z = THREE.MathUtils.damp(
        ring2Ref.current.position.z,
        -pass * 1.1,
        4.5,
        dt
      );
      const s2 = 1 + expand * 0.42 + pass * 1.15;
      ring2Ref.current.scale.setScalar(THREE.MathUtils.damp(ring2Ref.current.scale.x, s2, 4.5, dt));
    }

    if (ring3Ref.current) {
      ring3Ref.current.rotation.z += delta * 0.09 * motionMult;
      ring3Ref.current.rotation.x = THREE.MathUtils.damp(
        ring3Ref.current.rotation.x,
        Math.PI * 0.45 - expand * 1.15,
        4.5,
        dt
      );
      ring3Ref.current.position.z = THREE.MathUtils.damp(
        ring3Ref.current.position.z,
        -pass * 3.0,
        4.5,
        dt
      );
      const s3 = 1 + expand * 0.35 + pass * 1.2;
      ring3Ref.current.scale.setScalar(THREE.MathUtils.damp(ring3Ref.current.scale.x, s3, 4.5, dt));
    }
  });

  return (
    <group ref={groupRef} position={[1.55, 0, 0]}>
      {/* Seamless Simplex FBM cosmic nebula veil */}
      <mesh position={[0, 0, -3.2]}>
        <planeGeometry args={[16, 16]} />
        <shaderMaterial
          ref={nebulaMatRef}
          vertexShader={NEBULA_VERTEX}
          fragmentShader={NEBULA_FRAGMENT}
          uniforms={nebulaUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Central Gravitational Singularity / Event Horizon Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.78, 5]} />
        <shaderMaterial
          ref={singularityMatRef}
          vertexShader={SINGULARITY_VERTEX}
          fragmentShader={SINGULARITY_FRAGMENT}
          uniforms={singularityUniforms}
        />
      </mesh>

      {/* Delicate Astrophysical Relativistic Polar Plasma Jets (North & South Poles) */}
      <group rotation={[-0.14, 0, -0.22]}>
        <mesh position={[0, 2.05, 0]}>
          <coneGeometry args={[0.42, 3.1, 24, 1, true]} />
          <meshBasicMaterial
            color="#35c985"
            transparent
            opacity={0.045}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <coneGeometry args={[0.14, 2.4, 18, 1, true]} />
          <meshBasicMaterial
            color="#f5d98a"
            transparent
            opacity={0.075}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[0, -2.05, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.42, 3.1, 24, 1, true]} />
          <meshBasicMaterial
            color="#35c985"
            transparent
            opacity={0.045}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[0, -1.75, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.14, 2.4, 18, 1, true]} />
          <meshBasicMaterial
            color="#f5d98a"
            transparent
            opacity={0.075}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Main Relativistic Silky Accretion Disk */}
      <mesh ref={mainDiskRef} rotation={[Math.PI * 0.4, -0.22, 0]}>
        <ringGeometry args={[0.8, 3.05, 160, 4]} />
        <shaderMaterial
          ref={mainDiskMatRef}
          vertexShader={ACCRETION_DISK_VERTEX}
          fragmentShader={ACCRETION_DISK_FRAGMENT}
          uniforms={mainDiskUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Perpendicular Relativistic Over/Under Lensing Arch */}
      <mesh ref={lensDiskRef} rotation={[0.06, -0.16, 0.14]}>
        <ringGeometry args={[0.82, 1.92, 128, 2]} />
        <shaderMaterial
          ref={lensDiskMatRef}
          vertexShader={ACCRETION_DISK_VERTEX}
          fragmentShader={ACCRETION_DISK_FRAGMENT}
          uniforms={lensDiskUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Six Gracefully Curling 3D Sacred-Timeline Filaments */}
      <group ref={timelineGroupRef}>
        {branchGeometries.map((geo, idx) => (
          <mesh key={idx} geometry={geo}>
            <shaderMaterial
              ref={(el) => {
                timelineMatsRef.current[idx] = el;
              }}
              vertexShader={TIMELINE_VERTEX}
              fragmentShader={TIMELINE_FRAGMENT}
              uniforms={branchUniforms[idx]}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* Six Orbiting Procedural Atmospheric Pocket-Universes */}
      {POCKET_REALMS.map((realm, i) => (
        <group
          key={i}
          ref={(el) => {
            realmRefs.current[i] = el;
          }}
        >
          <mesh>
            <sphereGeometry args={[realm.size, 32, 32]} />
            <shaderMaterial
              ref={(el) => {
                realmMatsRef.current[i] = el;
              }}
              vertexShader={POCKET_REALM_VERTEX}
              fragmentShader={POCKET_REALM_FRAGMENT}
              uniforms={realmUniforms[i]}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[realm.size * 1.32, 20, 20]} />
            <meshBasicMaterial
              color={realm.atmosphere}
              transparent
              opacity={0.14}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          {realm.hasRing && (
            <mesh rotation={[Math.PI / 2.35, 0.3, 0]}>
              <ringGeometry args={[realm.size * 1.32, realm.size * 2.75, 64]} />
              <meshStandardMaterial
                map={pbr.cassiniRingMap}
                emissiveMap={pbr.cassiniRingMap}
                emissive="#e8c668"
                emissiveIntensity={0.48}
                transparent
                opacity={0.92}
                roughness={0.6}
                metalness={0.22}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Subtle whisper-thin dimensional astrolabe hairline rings (keeps cosmic gas & worlds primary) */}
      <mesh ref={ring1Ref} rotation={[Math.PI * 0.36, 0.25, 0]}>
        <torusGeometry args={[1.66, 0.0045, 16, 160]} />
        <meshStandardMaterial
          color="#ddb653"
          metalness={0.95}
          roughness={0.18}
          transparent
          opacity={0.34}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-Math.PI * 0.28, Math.PI * 0.22, 0]}>
        <torusGeometry args={[2.24, 0.0038, 16, 160]} />
        <meshStandardMaterial
          color="#17a967"
          metalness={0.9}
          roughness={0.22}
          transparent
          opacity={0.22}
        />
      </mesh>

      <mesh ref={ring3Ref} rotation={[Math.PI * 0.45, -0.32, 0]}>
        <torusGeometry args={[2.82, 0.0035, 16, 180]} />
        <meshStandardMaterial
          color="#ddb653"
          metalness={0.92}
          roughness={0.2}
          transparent
          opacity={0.2}
        />
      </mesh>
    </group>
  );
}

/**
 * Scene 08 — Grand Multiverse Convergence Finale.
 * Reconstructs the Cosmic Multiverse Nexus cleanly above the bottom Contact CTA.
 */
export function FinaleOrbitalEmblem() {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const singularityMatRef = useRef<THREE.ShaderMaterial>(null);
  const diskRef = useRef<THREE.Mesh>(null);
  const diskMatRef = useRef<THREE.ShaderMaterial>(null);
  const lensRef = useRef<THREE.Mesh>(null);
  const lensMatRef = useRef<THREE.ShaderMaterial>(null);
  const arcsRef = useRef<(THREE.Mesh | null)[]>([]);
  const realmsRef = useRef<(THREE.Group | null)[]>([]);
  const realmMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);

  const singularityUniforms = useMemo(() => createSingularityUniforms(), []);
  const diskUniforms = useMemo(() => createAccretionUniforms(0.75, 2.75, 0), []);
  const lensUniforms = useMemo(() => createAccretionUniforms(0.78, 1.8, 1), []);
  const pbr = useMemo(() => getPbrTextures(), []);
  const realmUniforms = useMemo(
    () =>
      POCKET_REALMS.map((r, idx) =>
        createPocketRealmUniforms(
          r.primary,
          r.secondary,
          r.atmosphere,
          idx + 4.2,
          [1.85, 0.15, -112.0]
        )
      ),
    []
  );

  const arcConfigs = useMemo(
    () => [
      {
        radius: 1.52,
        tube: 0.008,
        arc: Math.PI * 0.48,
        angle: 0,
        color: '#ddb653',
        ring: 0,
        scatter: [3.6, 2.2, 4.5],
      },
      {
        radius: 1.52,
        tube: 0.008,
        arc: Math.PI * 0.48,
        angle: Math.PI * 0.5,
        color: '#ddb653',
        ring: 0,
        scatter: [-3.8, 1.9, 3.2],
      },
      {
        radius: 1.52,
        tube: 0.008,
        arc: Math.PI * 0.48,
        angle: Math.PI,
        color: '#ddb653',
        ring: 0,
        scatter: [-3.2, -2.5, 5.1],
      },
      {
        radius: 1.52,
        tube: 0.008,
        arc: Math.PI * 0.48,
        angle: Math.PI * 1.5,
        color: '#ddb653',
        ring: 0,
        scatter: [3.9, -2.1, 2.9],
      },
      {
        radius: 2.12,
        tube: 0.009,
        arc: Math.PI * 0.48,
        angle: 0.2,
        color: '#17a967',
        ring: 1,
        scatter: [4.8, -1.6, 5.5],
      },
      {
        radius: 2.12,
        tube: 0.009,
        arc: Math.PI * 0.48,
        angle: Math.PI * 0.5 + 0.2,
        color: '#17a967',
        ring: 1,
        scatter: [-4.4, 3.1, 4.0],
      },
      {
        radius: 2.12,
        tube: 0.009,
        arc: Math.PI * 0.48,
        angle: Math.PI + 0.2,
        color: '#17a967',
        ring: 1,
        scatter: [-4.9, -2.8, 3.6],
      },
      {
        radius: 2.12,
        tube: 0.009,
        arc: Math.PI * 0.48,
        angle: Math.PI * 1.5 + 0.2,
        color: '#17a967',
        ring: 1,
        scatter: [4.2, 3.3, 5.8],
      },
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, pointer, reducedMotion } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const isMobile = state.size.width < 768;

    const converge = cinema.finaleConverge;
    const inv = 1 - converge;

    if (singularityMatRef.current) {
      const u = singularityMatRef.current.uniforms;
      u.uTime.value = t;
      u.uMorph.value = THREE.MathUtils.damp(u.uMorph.value as number, inv * 0.7, 5, dt);
      u.uMotionScale.value = motionMult;
      u.uEnergy.value = 0.35 + converge * 0.55;
    }

    if (diskMatRef.current) {
      diskMatRef.current.uniforms.uTime.value = t;
      diskMatRef.current.uniforms.uMotionScale.value = motionMult;
      diskMatRef.current.uniforms.uIntensity.value = converge * 0.82;
    }

    if (lensMatRef.current) {
      lensMatRef.current.uniforms.uTime.value = t * 0.85;
      lensMatRef.current.uniforms.uMotionScale.value = motionMult;
      lensMatRef.current.uniforms.uIntensity.value = converge * 0.46;
    }

    realmMatsRef.current.forEach((mat) => {
      if (!mat) return;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uMotionScale.value = motionMult;
    });

    if (groupRef.current) {
      const targetX = isMobile ? 0.0 : 1.85;
      const targetY = isMobile ? 0.65 : 0.15;
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        targetX,
        5,
        dt
      );
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        targetY,
        5,
        dt
      );
      const targetRotY =
        Math.sin(t * 0.3) * 0.18 * motionMult +
        (reducedMotion ? 0 : pointer.x * 0.22 + scrollStore.dragOrbit.x);
      const targetRotX = reducedMotion ? 0 : pointer.y * 0.14 + scrollStore.dragOrbit.y;
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        targetRotY,
        5,
        dt
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        targetRotX,
        5,
        dt
      );
      const targetScale = isMobile ? 0.72 : 0.9;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5, dt)
      );
    }

    if (coreRef.current) {
      const targetScale = 0.2 + converge * 0.8;
      coreRef.current.scale.setScalar(
        THREE.MathUtils.damp(coreRef.current.scale.x, targetScale, 5, dt)
      );
      coreRef.current.rotation.y += delta * 0.24 * motionMult;
      coreRef.current.position.z = THREE.MathUtils.damp(
        coreRef.current.position.z,
        inv * 3.5,
        4.5,
        dt
      );
    }

    if (diskRef.current) {
      const s = 0.25 + converge * 0.75;
      diskRef.current.scale.setScalar(THREE.MathUtils.damp(diskRef.current.scale.x, s, 5, dt));
    }

    if (lensRef.current) {
      const s = 0.25 + converge * 0.75;
      lensRef.current.scale.setScalar(THREE.MathUtils.damp(lensRef.current.scale.x, s, 5, dt));
    }

    POCKET_REALMS.forEach((realm, i) => {
      const grp = realmsRef.current[i];
      if (!grp) return;
      const angle = realm.phase + t * realm.orbitSpeed * motionMult;
      const rad = realm.orbitRadius * (0.95 + inv * 1.45);
      grp.position.set(
        Math.cos(angle) * rad,
        Math.sin(angle + realm.phase) * rad * Math.sin(realm.inclination),
        Math.sin(angle) * rad + inv * 2.5
      );
      grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, 0.3 + converge * 0.7, 5, dt));
    });

    arcConfigs.forEach((cfg, i) => {
      const mesh = arcsRef.current[i];
      if (!mesh) return;

      const swirl = inv * (reducedMotion ? 0.4 : 2.1);
      const sx = cfg.scatter[0] * inv * Math.cos(swirl) - cfg.scatter[1] * inv * Math.sin(swirl);
      const sy = cfg.scatter[0] * inv * Math.sin(swirl) + cfg.scatter[1] * inv * Math.cos(swirl);
      const sz = cfg.scatter[2] * inv;

      mesh.position.x = THREE.MathUtils.damp(mesh.position.x, sx, 5, dt);
      mesh.position.y = THREE.MathUtils.damp(mesh.position.y, sy, 5, dt);
      mesh.position.z = THREE.MathUtils.damp(mesh.position.z, sz, 5, dt);

      const baseTiltX = cfg.ring === 0 ? Math.PI * 0.36 : -Math.PI * 0.28;
      const baseTiltY = cfg.ring === 0 ? 0.25 : Math.PI * 0.22;
      const spin = t * (cfg.ring === 1 ? -0.2 : 0.26) * motionMult;

      mesh.rotation.x = THREE.MathUtils.damp(mesh.rotation.x, baseTiltX + inv * 1.2, 5, dt);
      mesh.rotation.y = THREE.MathUtils.damp(mesh.rotation.y, baseTiltY + inv * 1.0, 5, dt);
      mesh.rotation.z = cfg.angle + spin;
    });
  });

  return (
    <group ref={groupRef} position={[1.85, 0.15, -112.0]}>
      <mesh ref={coreRef} scale={0.2}>
        <icosahedronGeometry args={[0.74, 4]} />
        <shaderMaterial
          ref={singularityMatRef}
          vertexShader={SINGULARITY_VERTEX}
          fragmentShader={SINGULARITY_FRAGMENT}
          uniforms={singularityUniforms}
        />
      </mesh>

      <mesh ref={diskRef} rotation={[Math.PI * 0.4, -0.2, 0]} scale={0.25}>
        <ringGeometry args={[0.75, 2.75, 128, 3]} />
        <shaderMaterial
          ref={diskMatRef}
          vertexShader={ACCRETION_DISK_VERTEX}
          fragmentShader={ACCRETION_DISK_FRAGMENT}
          uniforms={diskUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh ref={lensRef} rotation={[0.06, -0.15, 0.14]} scale={0.25}>
        <ringGeometry args={[0.78, 1.8, 96, 2]} />
        <shaderMaterial
          ref={lensMatRef}
          vertexShader={ACCRETION_DISK_VERTEX}
          fragmentShader={ACCRETION_DISK_FRAGMENT}
          uniforms={lensUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {POCKET_REALMS.map((realm, i) => (
        <group
          key={i}
          ref={(el) => {
            realmsRef.current[i] = el;
          }}
          scale={0.3}
        >
          <mesh>
            <sphereGeometry args={[realm.size * 0.9, 28, 28]} />
            <shaderMaterial
              ref={(el) => {
                realmMatsRef.current[i] = el;
              }}
              vertexShader={POCKET_REALM_VERTEX}
              fragmentShader={POCKET_REALM_FRAGMENT}
              uniforms={realmUniforms[i]}
            />
          </mesh>
          {realm.hasRing && (
            <mesh rotation={[Math.PI / 2.35, 0.3, 0]}>
              <ringGeometry args={[realm.size * 1.2, realm.size * 2.48, 56]} />
              <meshStandardMaterial
                map={pbr.cassiniRingMap}
                emissiveMap={pbr.cassiniRingMap}
                emissive="#e8c668"
                emissiveIntensity={0.45}
                transparent
                opacity={0.9}
                roughness={0.6}
                metalness={0.22}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      ))}

      {arcConfigs.map((cfg, i) => (
        <mesh
          key={i}
          ref={(el) => {
            arcsRef.current[i] = el;
          }}
        >
          <torusGeometry args={[cfg.radius, cfg.tube, 16, 56, cfg.arc]} />
          <meshStandardMaterial
            color={cfg.color}
            metalness={0.94}
            roughness={0.16}
            emissive={cfg.color}
            emissiveIntensity={0.42}
          />
        </mesh>
      ))}
    </group>
  );
}
