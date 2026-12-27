import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Html, RoundedBox, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  GALLERY_ITEMS,
  PERFORMANCE_CALLOUTS,
  SERVICE_SCULPTURE_ANCHORS,
} from '../data/galleryData';
import type { GalleryMediaItem } from '../data/galleryData';
import { setHoveredService, scrollStore } from '../hooks/useScrollProgress';
import {
  BrandEventsModel,
  GraphicDesignModel,
  PerformanceMarketingModel,
  SocialMediaModel,
  UgcVideosModel,
  WebsiteDevModel,
} from './ServiceModels';
import {
  AURA_FRAGMENT,
  AURA_VERTEX,
  CONDUIT_FRAGMENT,
  CONDUIT_VERTEX,
  createAuraUniforms,
  createConduitUniforms,
  createEtchedSlabUniforms,
  createPortalUniforms,
  createStageGlowUniforms,
  ETCHED_SLAB_FRAGMENT,
  ETCHED_SLAB_VERTEX,
  PORTAL_FRAGMENT,
  PORTAL_VERTEX,
  STAGE_GLOW_FRAGMENT,
  STAGE_GLOW_VERTEX,
} from '../shaders/sceneShaders';
import { getPbrTextures } from '../utils/pbrTextures';

const SERVICE_SHORT_LABELS = [
  '01 · Performance',
  '02 · Social Media',
  '03 · UGC Videos',
  '04 · Websites',
  '05 · Brand Events',
  '06 · Graphic Design',
] as const;

const PROCESS_SHORT_LABELS = [
  '01 · Discovery',
  '02 · Strategy',
  '03 · Create',
  '04 · Launch',
  '05 · Scale',
] as const;

/**
 * Reusable invisible-glass studio caustic reflection disc placed under each 3D
 * showcase so models look physically grounded like a Cinema4D studio render.
 */
function StudioReflectionStage({
  accent = '#17a967',
  y = -1.78,
  radius = 2.4,
  opacity = 0.8,
}: {
  accent?: string;
  y?: number;
  radius?: number;
  opacity?: number;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => createStageGlowUniforms(accent, opacity), [accent, opacity]);

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uMotionScale.value = scrollStore.reducedMotion ? 0.08 : 1;
  });

  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[radius * 2, radius * 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={STAGE_GLOW_VERTEX}
        fragmentShader={STAGE_GLOW_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/* ============================================================================
 * SCENE 02 — WHO WE ARE ("One agency. Everything your brand needs.")
 * Unified 6-in-1 Full-Stack Agency Command Core on the LEFT (-1.65, 0, -14.0):
 * Central brushed-gold & obsidian agency nucleus tethered to 6 recognizable
 * orbiting discipline satellites (Performance, Social, UGC, Web, Events, Design).
 * ============================================================================ */
function AgencyEcosystemCore() {
  const groupRef = useRef<THREE.Group>(null);
  const coreShellRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const orbitRingRef = useRef<THREE.Group>(null);
  const satRefs = useRef<(THREE.Group | null)[]>([]);
  const pbr = useMemo(() => getPbrTextures(), []);

  const satellites = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2;
        return {
          angle,
          radius: 1.56,
          yOffset: Math.sin(angle * 2) * 0.24,
        };
      }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, pointer, reducedMotion, dragOrbit, hoveredService } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const isMobile = state.size.width < 768;

    if (groupRef.current) {
      const targetX = isMobile ? 0.0 : -1.65;
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        targetX,
        5,
        dt
      );
      const targetScale = (0.35 + cinema.introConstellation * 0.65) * (isMobile ? 0.72 : 1.04);
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5.5, dt)
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        Math.sin(t * 0.22) * 0.2 * motionMult +
          (reducedMotion ? 0 : pointer.x * 0.24 + dragOrbit.x * 1.45),
        5,
        dt
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        0.16 + (reducedMotion ? 0 : pointer.y * 0.16 + dragOrbit.y * 0.7),
        5,
        dt
      );
    }

    if (coreShellRef.current) {
      coreShellRef.current.rotation.y += delta * 0.22 * motionMult;
      coreShellRef.current.rotation.z -= delta * 0.14 * motionMult;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += delta * 0.28 * motionMult;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= delta * 0.24 * motionMult;
    }
    if (orbitRingRef.current) {
      orbitRingRef.current.rotation.y += delta * 0.2 * motionMult;
    }

    satRefs.current.forEach((sat, idx) => {
      if (!sat) return;
      const isHighlighted = hoveredService === idx;
      sat.rotation.y -= delta * (isHighlighted ? 1.15 : 0.45) * motionMult;
      sat.position.y =
        satellites[idx].yOffset +
        Math.sin(t * 1.3 * motionMult + idx) * 0.06 +
        (isHighlighted ? 0.16 : 0);
      sat.scale.setScalar(THREE.MathUtils.damp(sat.scale.x, isHighlighted ? 1.42 : 1.0, 6.5, dt));
    });
  });

  return (
    <group ref={groupRef} position={[-1.65, 0, -14.0]} scale={0.35}>
      <StudioReflectionStage accent="#17a967" y={-1.55} radius={2.35} opacity={0.85} />
      {/* Central Unified Maello Agency Core */}
      <mesh>
        <sphereGeometry args={[0.52, 32, 32]} />
        <meshPhysicalMaterial
          color="#101814"
          metalness={0.94}
          roughness={0.18}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          clearcoat={0.95}
          emissive="#113b29"
          emissiveIntensity={0.55}
        />
      </mesh>
      {/* Brushed Gold Geometric Lattice Shell */}
      <mesh ref={coreShellRef}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshPhysicalMaterial
          color="#ddb653"
          wireframe
          metalness={0.96}
          roughness={0.14}
          emissive="#ddb653"
          emissiveIntensity={0.42}
        />
      </mesh>
      {/* Twin Precision Gyroscopic Astrolabe Rings */}
      <mesh ref={ringARef} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[1.08, 0.022, 18, 96]} />
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.16}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
          clearcoat={0.8}
        />
      </mesh>
      <mesh ref={ringBRef} rotation={[-Math.PI / 3.2, 0.3, 0.4]}>
        <torusGeometry args={[1.34, 0.016, 16, 96]} />
        <meshPhysicalMaterial
          color="#17a967"
          metalness={0.9}
          roughness={0.18}
          emissive="#17a967"
          emissiveIntensity={0.38}
        />
      </mesh>

      {/* Outer Equator Track + 6 Tethered Full-Stack Agency Satellites */}
      <group ref={orbitRingRef} rotation={[0.22, 0, -0.1]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.56, 0.009, 12, 120]} />
          <meshStandardMaterial
            color="#ddb653"
            metalness={0.94}
            roughness={0.18}
            transparent
            opacity={0.55}
          />
        </mesh>

        {satellites.map((sat, idx) => {
          const sx = Math.cos(sat.angle) * sat.radius;
          const sz = Math.sin(sat.angle) * sat.radius;
          return (
            <group key={idx}>
              {/* Luminous Golden Tether Connecting Discipline Satellite to Central Hub */}
              <mesh
                position={[sx * 0.5, sat.yOffset * 0.5, sz * 0.5]}
                rotation={[0, -sat.angle, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.005, 0.005, sat.radius - 0.65, 8]} />
                <meshBasicMaterial
                  color={idx % 2 === 0 ? '#ddb653' : '#17a967'}
                  transparent
                  opacity={0.45}
                />
              </mesh>

              {/* Satellite Pod + Miniature Agency Discipline Object */}
              <group
                ref={(el) => {
                  satRefs.current[idx] = el;
                }}
                position={[sx, sat.yOffset, sz]}
              >
                <mesh position={[0, -0.22, 0]}>
                  <cylinderGeometry args={[0.24, 0.27, 0.04, 24]} />
                  <meshPhysicalMaterial
                    color="#121815"
                    metalness={0.92}
                    roughness={0.22}
                    bumpMap={pbr.anodizedBump}
                    bumpScale={0.004}
                  />
                </mesh>
                <mesh position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.25, 0.009, 10, 32]} />
                  <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.14} />
                </mesh>

                {/* 0: Performance Growth Bars */}
                {idx === 0 && (
                  <group position={[0, -0.02, 0]}>
                    {[-0.08, 0, 0.08].map((bx, bi) => (
                      <RoundedBox
                        key={bi}
                        args={[0.055, 0.1 + bi * 0.09, 0.055]}
                        radius={0.01}
                        position={[bx, -0.1 + (0.1 + bi * 0.09) * 0.5, 0]}
                      >
                        <meshPhysicalMaterial
                          color={bi === 2 ? '#ddb653' : '#17a967'}
                          metalness={0.85}
                          roughness={0.16}
                          emissive={bi === 2 ? '#ddb653' : '#17a967'}
                          emissiveIntensity={0.35}
                        />
                      </RoundedBox>
                    ))}
                  </group>
                )}

                {/* 1: Social Media Smartphone */}
                {idx === 1 && (
                  <group position={[0, 0.02, 0]}>
                    <RoundedBox args={[0.18, 0.32, 0.03]} radius={0.022}>
                      <meshPhysicalMaterial color="#121815" metalness={0.94} roughness={0.18} />
                    </RoundedBox>
                    <mesh position={[0, 0, 0.017]}>
                      <planeGeometry args={[0.14, 0.27]} />
                      <meshStandardMaterial
                        color="#17a967"
                        emissive="#17a967"
                        emissiveIntensity={0.65}
                        roughness={0.1}
                      />
                    </mesh>
                  </group>
                )}

                {/* 2: UGC Creator Ring Light + Lens */}
                {idx === 2 && (
                  <group position={[0, 0.04, 0]}>
                    <mesh>
                      <torusGeometry args={[0.16, 0.022, 14, 36]} />
                      <meshStandardMaterial
                        color="#fff3d1"
                        emissive="#ddb653"
                        emissiveIntensity={0.9}
                        roughness={0.2}
                      />
                    </mesh>
                    <mesh>
                      <sphereGeometry args={[0.06, 16, 16]} />
                      <meshPhysicalMaterial color="#0b3628" roughness={0.04} clearcoat={1} />
                    </mesh>
                  </group>
                )}

                {/* 3: Website Development Ultrabook */}
                {idx === 3 && (
                  <group position={[0, -0.04, 0]}>
                    <RoundedBox args={[0.3, 0.02, 0.2]} radius={0.006} position={[0, -0.08, 0.04]}>
                      <meshPhysicalMaterial color="#19211d" metalness={0.94} roughness={0.2} />
                    </RoundedBox>
                    <RoundedBox
                      args={[0.3, 0.2, 0.016]}
                      radius={0.006}
                      position={[0, 0.02, -0.05]}
                      rotation={[-0.22, 0, 0]}
                    >
                      <meshPhysicalMaterial color="#131916" metalness={0.92} roughness={0.18} />
                    </RoundedBox>
                    <mesh position={[0, 0.02, -0.04]} rotation={[-0.22, 0, 0]}>
                      <planeGeometry args={[0.26, 0.16]} />
                      <meshStandardMaterial
                        color="#ddb653"
                        emissive="#ddb653"
                        emissiveIntensity={0.55}
                        roughness={0.1}
                      />
                    </mesh>
                  </group>
                )}

                {/* 4: Brand Events Spotlight Stage */}
                {idx === 4 && (
                  <group position={[0, 0.0, 0]}>
                    <mesh position={[0, -0.1, 0]}>
                      <cylinderGeometry args={[0.16, 0.18, 0.06, 20]} />
                      <meshPhysicalMaterial color="#17a967" metalness={0.85} roughness={0.2} />
                    </mesh>
                    <mesh position={[0, 0.06, 0]}>
                      <coneGeometry args={[0.14, 0.28, 16, 1, true]} />
                      <meshBasicMaterial
                        color="#ddb653"
                        transparent
                        opacity={0.35}
                        side={THREE.DoubleSide}
                        depthWrite={false}
                      />
                    </mesh>
                  </group>
                )}

                {/* 5: Graphic Design Swatch Fan */}
                {idx === 5 && (
                  <group position={[0, -0.02, 0]}>
                    {[-0.32, 0, 0.32].map((rot, si) => (
                      <RoundedBox
                        key={si}
                        args={[0.09, 0.24, 0.014]}
                        radius={0.006}
                        position={[si * 0.01 - 0.01, 0.02, si * 0.015]}
                        rotation={[0, 0, rot]}
                      >
                        <meshPhysicalMaterial
                          color={si === 0 ? '#113b29' : si === 1 ? '#17a967' : '#ddb653'}
                          metalness={0.5}
                          roughness={0.28}
                        />
                      </RoundedBox>
                    ))}
                  </group>
                )}
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

interface ServicesSculpturesProps {
  onSelectService?: (index: number) => void;
}

/* ============================================================================
 * SCENE 03 — SIX DISCIPLINES IN MOTION
 * All 6 photorealistic agency hardware models displayed together in a tight,
 * balanced 3×2 showcase on the RIGHT half beside the Services card; clicking
 * any card or 3D model smoothly macro-zooms into 360° close-up inspection.
 * ============================================================================ */
function ServicesSculptures({ onSelectService }: ServicesSculpturesProps) {
  const itemRefs = useRef<(THREE.Group | null)[]>([]);
  const focusRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const auraMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const tagElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const focusLightRef = useRef<THREE.PointLight>(null);
  const localHovered = useRef(-1);

  const auraUniforms = useMemo(
    () => SERVICE_SCULPTURE_ANCHORS.map((cfg) => createAuraUniforms(cfg.accent)),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, reducedMotion, focusedService, dragOrbit } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const isMobile = state.size.width < 768;

    const prog = cinema.servicesProgress;
    const hovered = localHovered.current !== -1 ? localHovered.current : scrollStore.hoveredService;

    SERVICE_SCULPTURE_ANCHORS.forEach((cfg, i) => {
      const grp = itemRefs.current[i];
      const halo = focusRingRefs.current[i];
      const auraMat = auraMatsRef.current[i];
      if (!grp) return;

      // Rapid staggered arrival so all 6 are already at full scale by the time Scene 03 centers
      const enter = focusedService === i ? 1 : THREE.MathUtils.clamp(prog - i * 0.62, 0, 1);
      const isFocused = focusedService === i;
      const someoneElseFocused = focusedService !== -1 && !isFocused;
      const isHovered = hovered === i;

      const baseScale = isMobile ? 0.44 : 0.56;
      const focusBoost = isFocused ? 1.98 : someoneElseFocused ? 0.62 : isHovered ? 1.24 : 1.0;
      const targetScale = enter * baseScale * focusBoost;
      grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, Math.max(0.001, targetScale), 6, dt));

      const targetX = isMobile ? (i % 2 === 0 ? -0.68 : 0.68) : cfg.pos[0];
      const targetY =
        cfg.pos[1] +
        (1 - enter) * -1.0 +
        Math.sin(t * 0.9 + i) * (isFocused ? 0.04 : 0.08) * motionMult;
      grp.position.x = THREE.MathUtils.damp(grp.position.x, targetX, 5, dt);
      grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 5, dt);

      const spinRate = (isHovered ? 0.62 : 0.22) * motionMult;
      if (isFocused) {
        const targetFocusY = Math.sin(t * 0.55) * 0.2 * motionMult + dragOrbit.x * 2.4;
        grp.rotation.y = THREE.MathUtils.damp(grp.rotation.y, targetFocusY, 5.5, dt);
      } else {
        grp.rotation.y += delta * spinRate * (i % 2 === 0 ? 1 : -1);
      }
      grp.rotation.x = THREE.MathUtils.damp(
        grp.rotation.x,
        (isFocused ? 0.08 : Math.sin(t * 0.5 + i) * 0.1 * motionMult) +
          (isFocused ? dragOrbit.y * 0.85 : 0),
        5,
        dt
      );

      if (halo) {
        const haloScale = isFocused ? 1.2 : 0.001;
        halo.scale.setScalar(THREE.MathUtils.damp(halo.scale.x, haloScale, 6, dt));
        halo.rotation.z += delta * 0.65 * motionMult;
      }

      if (auraMat) {
        auraMat.uniforms.uTime.value = t;
        const targetAura = isFocused ? 0.44 : isHovered ? 0.34 : someoneElseFocused ? 0.04 : 0.1;
        auraMat.uniforms.uIntensity.value = THREE.MathUtils.damp(
          auraMat.uniforms.uIntensity.value as number,
          targetAura,
          6,
          dt
        );
      }

      const tagEl = tagElsRef.current[i];
      if (tagEl) {
        const p = cinema.progress;
        const sceneVis =
          focusedService !== -1 || isMobile
            ? 0
            : THREE.MathUtils.smoothstep(p, 0.19, 0.23) *
              (1 - THREE.MathUtils.smoothstep(p, 0.28, 0.32));
        tagEl.style.opacity = (sceneVis * (isHovered ? 1 : 0.82)).toFixed(3);
        tagEl.style.visibility = sceneVis > 0.02 ? 'visible' : 'hidden';
      }
    });

    if (focusLightRef.current) {
      if (focusedService >= 0 && focusedService < SERVICE_SCULPTURE_ANCHORS.length) {
        const anchor = SERVICE_SCULPTURE_ANCHORS[focusedService];
        const fx = isMobile ? (focusedService % 2 === 0 ? -0.68 : 0.68) : anchor.pos[0];
        focusLightRef.current.position.set(fx, anchor.pos[1] + 0.8, anchor.pos[2] + 1.8);
        focusLightRef.current.intensity = THREE.MathUtils.damp(
          focusLightRef.current.intensity,
          26,
          6,
          dt
        );
      } else {
        focusLightRef.current.intensity = THREE.MathUtils.damp(
          focusLightRef.current.intensity,
          0,
          6,
          dt
        );
      }
    }
  });

  return (
    <group>
      <pointLight ref={focusLightRef} color="#ffe299" distance={10} decay={2} intensity={0} />

      {SERVICE_SCULPTURE_ANCHORS.map((cfg, i) => (
        <group
          key={i}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          position={cfg.pos}
          scale={0.001}
          onClick={(e) => {
            e.stopPropagation();
            onSelectService?.(i);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            localHovered.current = i;
            setHoveredService(i);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            localHovered.current = -1;
            setHoveredService(-1);
            document.body.style.cursor = '';
          }}
        >
          <mesh>
            <sphereGeometry args={[1.08, 24, 24]} />
            <shaderMaterial
              ref={(el) => {
                auraMatsRef.current[i] = el;
              }}
              vertexShader={AURA_VERTEX}
              fragmentShader={AURA_FRAGMENT}
              uniforms={auraUniforms[i]}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          <mesh
            ref={(el) => {
              focusRingRefs.current[i] = el;
            }}
            scale={0.001}
            rotation={[Math.PI / 2.6, 0.2, 0]}
          >
            <torusGeometry args={[1.2, 0.016, 16, 72]} />
            <meshStandardMaterial
              color="#ddb653"
              emissive="#ddb653"
              emissiveIntensity={0.85}
              metalness={0.95}
              roughness={0.15}
            />
          </mesh>

          {i === 0 && <PerformanceMarketingModel />}
          {i === 1 && <SocialMediaModel />}
          {i === 2 && <UgcVideosModel />}
          {i === 3 && <WebsiteDevModel />}
          {i === 4 && <BrandEventsModel />}
          {i === 5 && <GraphicDesignModel />}

          <Html
            position={[0, -1.06, 0.12]}
            center
            distanceFactor={9.5}
            style={{ pointerEvents: 'none' }}
          >
            <div
              ref={(el) => {
                tagElsRef.current[i] = el;
              }}
              style={{ opacity: 0, visibility: 'hidden' }}
              className="rounded-full border border-[#ddb653]/40 bg-[#080e0b]/88 px-2.5 py-0.5 text-[9px] font-bold tracking-[0.14em] whitespace-nowrap text-[#f5f5f0] uppercase shadow-[0_6px_18px_rgba(0,0,0,0.65)] backdrop-blur-md"
            >
              {SERVICE_SHORT_LABELS[i]}
            </div>
          </Html>

          <Html position={[0, -1.06, 0.12]} center distanceFactor={9.5} style={{ pointerEvents: 'none' }}>
            <div
              ref={(el) => {
                tagElsRef.current[i] = el;
              }}
              style={{ opacity: 0, visibility: 'hidden' }}
              className="rounded-full border border-[#ddb653]/40 bg-[#080e0b]/88 px-2.5 py-0.5 text-[9px] font-bold tracking-[0.14em] whitespace-nowrap text-[#f5f5f0] uppercase shadow-[0_6px_18px_rgba(0,0,0,0.65)] backdrop-blur-md"
            >
              {SERVICE_SHORT_LABELS[i]}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

/* ============================================================================
 * SCENE 04 — PERFORMANCE MARKETING
 * 3D Paid-Media Attribution Network on the LEFT (-1.75, 0.05, -42.0) opposite
 * the right-aligned Performance Marketing panel: volumetric instanced energy
 * conduits, live packets, brushed-gold hub, sculpted PBR ROI columns, and 6
 * verified metric/platform labels (ROAS, CPA, CTR, Meta, Google, YouTube).
 * ============================================================================ */
function PerformanceNetwork() {
  const groupRef = useRef<THREE.Group>(null);
  const conduitsRef = useRef<THREE.InstancedMesh>(null);
  const conduitMatRef = useRef<THREE.ShaderMaterial>(null);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);
  const barsRef = useRef<(THREE.Mesh | null)[]>([]);
  const calloutElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const dummy = useRef(new THREE.Object3D());
  const pbr = useMemo(() => getPbrTextures(), []);

  const conduitUniforms = useMemo(() => createConduitUniforms(), []);

  const { nodes, edges } = useMemo(() => {
    const nodePositions: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 22; i++) {
      const y = 1 - (i / 21) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i * 1.8;
      const radius = 1.48 + (i % 3) * 0.48;
      nodePositions.push(
        new THREE.Vector3(Math.cos(theta) * r * radius, y * 1.28, Math.sin(theta) * r * radius)
      );
    }

    const edgePairs: [THREE.Vector3, THREE.Vector3][] = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 2.1 && edgePairs.length < 44) {
          edgePairs.push([nodePositions[i], nodePositions[j]]);
        }
      }
    }

    return { nodes: nodePositions, edges: edgePairs };
  }, []);

  useEffect(() => {
    const mesh = conduitsRef.current;
    if (!mesh) return;

    const up = new THREE.Vector3(0, 1, 0);
    const dir = new THREE.Vector3();
    const mid = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const mat = new THREE.Matrix4();
    const scale = new THREE.Vector3();

    edges.forEach(([a, b], i) => {
      dir.subVectors(b, a);
      const len = dir.length();
      mid.addVectors(a, b).multiplyScalar(0.5);
      quat.setFromUnitVectors(up, dir.normalize());
      scale.set(1, len, 1);
      mat.compose(mid, quat, scale);
      mesh.setMatrixAt(i, mat);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [edges]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, pointer, reducedMotion } = scrollStore;
    const motionMult = reducedMotion ? 0.1 : 1;
    const isMobile = state.size.width < 768;
    const build = cinema.networkBuild;
    const p = cinema.progress;

    if (conduitMatRef.current) {
      conduitMatRef.current.uniforms.uTime.value = t;
      conduitMatRef.current.uniforms.uMotionScale.value = motionMult;
      conduitMatRef.current.uniforms.uBuild.value = build;
    }

    if (groupRef.current) {
      const targetX = isMobile ? 0.0 : -1.75;
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        targetX,
        5,
        dt
      );
      groupRef.current.rotation.y =
        t * 0.14 * motionMult +
        build * 0.65 +
        (reducedMotion ? 0 : pointer.x * 0.18 + scrollStore.dragOrbit.x * 1.4);
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        reducedMotion ? 0 : pointer.y * 0.1 + scrollStore.dragOrbit.y * 0.65,
        5,
        dt
      );
      const targetScale = (0.3 + build * 0.72) * (isMobile ? 0.74 : 0.98);
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5.5, dt)
      );
    }

    if (pulsesRef.current) {
      const obj = dummy.current;
      edges.forEach(([a, b], i) => {
        const travel = (t * (0.34 + (i % 5) * 0.08) * motionMult + i * 0.17) % 1;
        obj.position.lerpVectors(a, b, travel);
        const pulseScale = (0.048 + Math.sin(travel * Math.PI) * 0.048) * (0.2 + build * 0.8);
        obj.scale.setScalar(pulseScale);
        obj.updateMatrix();
        pulsesRef.current?.setMatrixAt(i, obj.matrix);
      });
      pulsesRef.current.instanceMatrix.needsUpdate = true;
    }

    barsRef.current.forEach((bar, i) => {
      if (!bar) return;
      const targetHeight = (0.45 + i * 0.28) * Math.max(0.05, build);
      bar.scale.y = THREE.MathUtils.damp(bar.scale.y, targetHeight, 5, dt);
      bar.position.y = -2.0 + bar.scale.y * 0.5;
    });

    // Centered cleanly around Scene 04 progress (p = 0.375)
    const labelVisibility =
      THREE.MathUtils.smoothstep(p, 0.31, 0.35) * (1 - THREE.MathUtils.smoothstep(p, 0.41, 0.45));
    calloutElsRef.current.forEach((el) => {
      if (!el) return;
      el.style.opacity = labelVisibility.toFixed(3);
      el.style.visibility = labelVisibility > 0.02 ? 'visible' : 'hidden';
    });
  });

  return (
    <group ref={groupRef} position={[-1.75, 0.05, -42.0]} scale={0.3}>
      <StudioReflectionStage accent="#17a967" y={-2.05} radius={2.45} opacity={0.9} />
      {/* Machined Brushed-Gold & Obsidian Central Ad Attribution Hub */}
      <mesh>
        <octahedronGeometry args={[0.42, 1]} />
        <meshPhysicalMaterial
          color="#101814"
          metalness={0.94}
          roughness={0.18}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          clearcoat={0.92}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[0.68, 0.016, 14, 64]} />
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.14}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
        />
      </mesh>

      {/* Volumetric instanced 3D pulsing energy conduits */}
      <instancedMesh ref={conduitsRef} args={[undefined, undefined, edges.length]}>
        <cylinderGeometry args={[0.011, 0.011, 1, 6, 1, true]} />
        <shaderMaterial
          ref={conduitMatRef}
          vertexShader={CONDUIT_VERTEX}
          fragmentShader={CONDUIT_FRAGMENT}
          uniforms={conduitUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>

      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[i % 4 === 0 ? 0.13 : 0.08, 16, 16]} />
          <meshPhysicalMaterial
            color={i % 3 === 0 ? '#ddb653' : '#17a967'}
            metalness={0.92}
            roughness={0.16}
            clearcoat={0.8}
            emissive={i % 3 === 0 ? '#ddb653' : '#17a967'}
            emissiveIntensity={0.45}
          />
        </mesh>
      ))}

      {PERFORMANCE_CALLOUTS.map((callout, idx) => {
        const nodePos = nodes[callout.nodeIndex];
        if (!nodePos) return null;
        return (
          <Html
            key={callout.label}
            position={[nodePos.x, nodePos.y + 0.24, nodePos.z]}
            center
            distanceFactor={8.5}
            style={{ pointerEvents: 'none' }}
          >
            <div
              ref={(el) => {
                calloutElsRef.current[idx] = el;
              }}
              style={{ opacity: 0, visibility: 'hidden' }}
              className="flex items-center gap-1.5 rounded-full border border-[#ddb653]/45 bg-[#081710]/85 px-2.5 py-1 whitespace-nowrap shadow-[0_0_18px_rgba(23,169,103,0.28)] backdrop-blur-md"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  callout.kind === 'Metric' ? 'bg-[#ddb653]' : 'bg-[#17a967]'
                }`}
              />
              <span className="text-[10px] font-bold tracking-[0.16em] text-[#f5f5f0] uppercase">
                {callout.label}
              </span>
            </div>
          </Html>
        );
      })}

      <instancedMesh ref={pulsesRef} args={[undefined, undefined, edges.length]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial color="#f6d878" />
      </instancedMesh>

      {/* Sculpted Bevelled PBR Metallic Growth Pillars */}
      {[0, 1, 2, 3, 4].map((i) => (
        <RoundedBox
          key={i}
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          args={[0.24, 1, 0.24]}
          radius={0.032}
          smoothness={3}
          position={[(i - 2) * 0.48, -1.9, 0]}
        >
          <meshPhysicalMaterial
            color={i === 4 ? '#ddb653' : '#17a967'}
            metalness={0.86}
            roughness={0.16}
            bumpMap={pbr.brushedBump}
            bumpScale={0.004}
            clearcoat={0.95}
            emissive={i === 4 ? '#ddb653' : '#113b29'}
            emissiveIntensity={0.28}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

/**
 * Generates crisp editorial CanvasTextures for Scene 05 studio format placeholder cards.
 */
function createEditorialCardTexture(item: GalleryMediaItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const isEmerald = item.index % 3 === 0;
    const isGold = item.index % 3 === 1;

    const grad = ctx.createLinearGradient(0, 0, 512, 680);
    grad.addColorStop(0, isEmerald ? '#113b29' : '#141714');
    grad.addColorStop(1, '#090b09');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 680);

    ctx.strokeStyle = isGold ? 'rgba(221, 182, 83, 0.35)' : 'rgba(23, 169, 103, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(380, 155, 145, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(380, 155, 92, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = isGold ? '#ddb653' : '#17a967';
    ctx.beginPath();
    ctx.arc(380, 155, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(221, 182, 83, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 476, 644);

    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(`0${item.index + 1} · FORMAT PREVIEW`, 44, 72);

    ctx.fillStyle = 'rgba(245, 245, 240, 0.55)';
    ctx.font = '18px sans-serif';
    ctx.fillText('CLICK TO EXPAND', 44, 106);

    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 50px Georgia, serif';
    ctx.fillText(item.label, 44, 470);

    ctx.fillStyle = '#ddb653';
    ctx.font = '24px sans-serif';
    ctx.fillText(item.sub, 44, 522);

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '18px sans-serif';
    ctx.fillText(item.formatSpec, 44, 560);

    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(44, 594, 424, 4);
    ctx.fillStyle = isGold ? '#ddb653' : '#17a967';
    ctx.fillRect(44, 594, 160 + (item.index % 4) * 65, 4);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function GltfGalleryAsset({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} scale={0.55} position={[0, 0, 0.18]} />;
}

function GalleryMediaPlane({
  item,
  fallbackTexture,
}: {
  item: GalleryMediaItem;
  fallbackTexture: THREE.CanvasTexture;
}) {
  const [liveTexture, setLiveTexture] = useState<THREE.Texture | null>(null);
  const pbr = useMemo(() => getPbrTextures(), []);

  useEffect(() => {
    if (!item.src) return;

    if (item.mediaType === 'image') {
      let active = true;
      const loader = new THREE.TextureLoader();
      loader.load(item.src, (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        setLiveTexture(tex);
      });
      return () => {
        active = false;
      };
    }

    if (item.mediaType === 'video') {
      let active = true;
      let videoTex: THREE.VideoTexture | null = null;
      const video = document.createElement('video');
      video.src = item.src;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.crossOrigin = 'anonymous';

      const onLoadedData = () => {
        if (!active) return;
        const tex = new THREE.VideoTexture(video);
        tex.colorSpace = THREE.SRGBColorSpace;
        videoTex = tex;
        setLiveTexture(tex);
      };

      video.addEventListener('loadeddata', onLoadedData, { once: true });
      void video.play().catch(() => {
        // Ignore autoplay rejection gracefully
      });

      return () => {
        active = false;
        video.removeEventListener('loadeddata', onLoadedData);
        video.pause();
        video.removeAttribute('src');
        video.load();
        videoTex?.dispose();
      };
    }

    return undefined;
  }, [item.mediaType, item.src]);

  useEffect(() => {
    return () => {
      liveTexture?.dispose();
    };
  }, [liveTexture]);

  const activeMap = liveTexture ?? fallbackTexture;

  return (
    <>
      {/* Laminated Reflective OLED Glass Display Card */}
      <mesh>
        <planeGeometry args={[1.08, 1.44]} />
        <meshPhysicalMaterial
          map={activeMap}
          emissiveMap={activeMap}
          emissive="#ffffff"
          emissiveIntensity={0.62}
          roughness={0.07}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      <RoundedBox args={[1.14, 1.5, 0.032]} radius={0.03} smoothness={3} position={[0, 0, -0.02]}>
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.95}
          roughness={0.18}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
          clearcoat={0.8}
        />
      </RoundedBox>
      {item.mediaType === 'gltf' && item.src && (
        <Suspense fallback={null}>
          <GltfGalleryAsset url={item.src} />
        </Suspense>
      )}
    </>
  );
}

interface ContentGallery3DProps {
  onSelectMedia?: (item: GalleryMediaItem) => void;
}

/* ============================================================================
 * SCENE 05 — CONTENT & CREATORS
 * Curved 2-Tier 3D Creator Reels & Social Studio Gallery on the RIGHT (+1.85, 0, -56.0)
 * opposite the left-aligned Content & Creators panel, framed by a luminous creator halo.
 * ============================================================================ */
function ContentGallery3D({ onSelectMedia }: ContentGallery3DProps) {
  const planesRef = useRef<(THREE.Group | null)[]>([]);
  const haloRef = useRef<THREE.Mesh>(null);
  const hoveredCard = useRef(-1);

  const fallbackTextures = useMemo(
    () => GALLERY_ITEMS.map((item) => createEditorialCardTexture(item)),
    []
  );

  useEffect(() => {
    return () => {
      fallbackTextures.forEach((tex) => tex.dispose());
    };
  }, [fallbackTextures]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, pointer, reducedMotion } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const isMobile = state.size.width < 768;
    const unfold = cinema.galleryUnfold;

    if (haloRef.current) {
      haloRef.current.position.x = THREE.MathUtils.damp(
        haloRef.current.position.x,
        isMobile ? 0.0 : 1.85,
        5,
        dt
      );
      haloRef.current.rotation.z += delta * 0.14 * motionMult;
      const hs = (0.35 + unfold * 0.65) * (isMobile ? 0.72 : 1.0);
      haloRef.current.scale.setScalar(THREE.MathUtils.damp(haloRef.current.scale.x, hs, 5, dt));
    }

    GALLERY_ITEMS.forEach((_, i) => {
      const grp = planesRef.current[i];
      if (!grp) return;

      const col = i % 4;
      const row = Math.floor(i / 4);
      const colNorm = (col / 3) * 2 - 1; // -1 .. +1 across 4 columns
      const arcAngle = colNorm * 0.62 * unfold + Math.sin(t * 0.28) * 0.04 * motionMult;
      const radius = 0.4 + unfold * (isMobile ? 1.55 : 2.15);
      const centerX = isMobile ? 0.0 : 1.85;
      const isHovered = hoveredCard.current === i;

      const targetX = centerX + Math.sin(arcAngle) * radius;
      const targetY =
        (row === 0 ? 0.78 : -0.78) * unfold + Math.sin(t * 0.75 + i) * 0.07 * motionMult;
      const targetZ = -56.0 + (Math.cos(arcAngle) - 1) * 1.45 + (isHovered ? 0.35 : 0);

      grp.position.x = THREE.MathUtils.damp(grp.position.x, targetX, 5.2, dt);
      grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 5.2, dt);
      grp.position.z = THREE.MathUtils.damp(grp.position.z, targetZ, 5.2, dt);

      const targetRotY =
        -arcAngle * 0.65 -
        0.16 +
        (reducedMotion ? 0 : pointer.x * 0.16 + scrollStore.dragOrbit.x * 0.6);
      const targetRotX =
        (reducedMotion ? 0 : pointer.y * 0.1 + scrollStore.dragOrbit.y * 0.35) +
        Math.cos(t * 0.5 + i) * 0.035 * motionMult;
      grp.rotation.y = THREE.MathUtils.damp(grp.rotation.y, targetRotY, 5, dt);
      grp.rotation.x = THREE.MathUtils.damp(grp.rotation.x, targetRotX, 5, dt);

      const s = (0.3 + unfold * 0.58) * (isMobile ? 0.66 : 0.88) * (isHovered ? 1.1 : 1.0);
      grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, s, 5.2, dt));
    });
  });

  return (
    <group>
      <group position={[1.85, 0, -56.0]}>
        <StudioReflectionStage accent="#ddb653" y={-1.88} radius={2.6} opacity={0.78} />
      </group>
      {/* Subtle Illuminated Creator Studio Halo Framing the Gallery Wall */}
      <mesh ref={haloRef} position={[1.85, 0, -57.3]} scale={0.35}>
        <torusGeometry args={[2.18, 0.022, 16, 96]} />
        <meshStandardMaterial
          color="#fff4d6"
          emissive="#ddb653"
          emissiveIntensity={0.55}
          roughness={0.22}
          transparent
          opacity={0.75}
        />
      </mesh>

      {GALLERY_ITEMS.map((item, i) => (
        <group
          key={item.id}
          ref={(el) => {
            planesRef.current[i] = el;
          }}
          position={[1.85, 0, -56.0]}
          scale={0.3}
          onClick={(e) => {
            e.stopPropagation();
            onSelectMedia?.(item);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            hoveredCard.current = i;
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            hoveredCard.current = -1;
            document.body.style.cursor = '';
          }}
        >
          <GalleryMediaPlane item={item} fallbackTexture={fallbackTextures[i]} />
        </group>
      ))}
    </group>
  );
}

/* ============================================================================
 * SCENE 06 — BUILD & CREATE (Web, Events, Design)
 * Interactive Architectural Pavilion on the LEFT (-1.75, 0, -70.0) opposite
 * the right-aligned Build & Create panel. Unfolds 6 etched dark-chrome panels
 * around a studio turntable showcasing the live selected 3D model:
 * Tab 0 = WebsiteDevModel | Tab 1 = BrandEventsModel | Tab 2 = GraphicDesignModel
 * ============================================================================ */
function ArchitecturalUnfold() {
  const rootRef = useRef<THREE.Group>(null);
  const slabsRef = useRef<(THREE.Group | null)[]>([]);
  const slabMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const showcaseModelsRef = useRef<(THREE.Group | null)[]>([]);
  const pedestalRef = useRef<THREE.Mesh>(null);
  const pbr = useMemo(() => getPbrTextures(), []);

  const slabConfigs = useMemo(
    () => [
      { dir: [1, 0, 0], rotAxis: 'y', sign: -1 },
      { dir: [-1, 0, 0], rotAxis: 'y', sign: 1 },
      { dir: [0, 1, 0], rotAxis: 'x', sign: 1 },
      { dir: [0, -1, 0], rotAxis: 'x', sign: -1 },
      { dir: [0, 0, -1], rotAxis: 'y', sign: -1 },
    ],
    []
  );

  const slabUniforms = useMemo(
    () => slabConfigs.map(() => createEtchedSlabUniforms()),
    [slabConfigs]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, pointer, reducedMotion, activeBuildTab } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const isMobile = state.size.width < 768;
    const unfold = cinema.archUnfold;

    if (rootRef.current) {
      const targetX = isMobile ? 0.0 : -1.75;
      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, targetX, 5, dt);
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        Math.sin(t * 0.25) * 0.28 * motionMult +
          (reducedMotion ? 0 : pointer.x * 0.22 + scrollStore.dragOrbit.x * 1.45),
        5,
        dt
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        Math.sin(t * 0.3) * 0.08 * motionMult +
          (reducedMotion ? 0 : pointer.y * 0.14 + scrollStore.dragOrbit.y * 0.65),
        5,
        dt
      );
      const targetScale = (0.4 + unfold * 0.6) * (isMobile ? 0.72 : 1.0);
      rootRef.current.scale.setScalar(
        THREE.MathUtils.damp(rootRef.current.scale.x, targetScale, 5.5, dt)
      );
    }

    slabConfigs.forEach((cfg, i) => {
      const slab = slabsRef.current[i];
      const mat = slabMatsRef.current[i];

      if (mat) {
        mat.uniforms.uTime.value = t;
        mat.uniforms.uUnfold.value = unfold;
        mat.uniforms.uMotionScale.value = motionMult;
      }

      if (!slab) return;

      const dist = 0.72 + unfold * 1.18;
      slab.position.x = THREE.MathUtils.damp(slab.position.x, cfg.dir[0] * dist, 5, dt);
      slab.position.y = THREE.MathUtils.damp(slab.position.y, cfg.dir[1] * dist, 5, dt);
      slab.position.z = THREE.MathUtils.damp(slab.position.z, cfg.dir[2] * dist, 5, dt);

      const angle = unfold * Math.PI * 0.34 * cfg.sign;
      if (cfg.rotAxis === 'y') {
        slab.rotation.y = THREE.MathUtils.damp(slab.rotation.y, angle, 5, dt);
      } else {
        slab.rotation.x = THREE.MathUtils.damp(slab.rotation.x, angle, 5, dt);
      }
    });

    if (pedestalRef.current) {
      pedestalRef.current.rotation.y += delta * 0.22 * motionMult;
    }

    // Smoothly morph between Website, Brand Events, and Graphic Design 3D models inside the pavilion
    showcaseModelsRef.current.forEach((grp, idx) => {
      if (!grp) return;
      const isSelected = activeBuildTab === idx;
      const targetS = isSelected ? 0.96 * Math.max(0.2, unfold) : 0.001;
      grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, targetS, 6.5, dt));
      grp.rotation.y += delta * 0.26 * motionMult;
      grp.visible = grp.scale.x > 0.015;
    });
  });

  return (
    <group ref={rootRef} position={[-1.75, 0.0, -70.0]} scale={0.4}>
      <StudioReflectionStage accent="#17a967" y={-1.08} radius={2.35} opacity={0.88} />
      {/* Circular Brushed-Gold Architectural Showcase Turntable */}
      <mesh ref={pedestalRef} position={[0, -0.92, 0]}>
        <cylinderGeometry args={[1.15, 1.24, 0.08, 48]} />
        <meshPhysicalMaterial
          color="#131916"
          metalness={0.92}
          roughness={0.22}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          clearcoat={0.85}
        />
      </mesh>
      <mesh position={[0, -0.875, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.16, 0.014, 14, 64]} />
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.14}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
        />
      </mesh>

      {/* Active Build & Create 3D Showcase Models (Web / Events / Design) */}
      <group
        ref={(el) => {
          showcaseModelsRef.current[0] = el;
        }}
        position={[0, 0.04, 0.1]}
      >
        <WebsiteDevModel />
      </group>
      <group
        ref={(el) => {
          showcaseModelsRef.current[1] = el;
        }}
        position={[0, 0.04, 0.1]}
        scale={0.001}
      >
        <BrandEventsModel />
      </group>
      <group
        ref={(el) => {
          showcaseModelsRef.current[2] = el;
        }}
        position={[0, 0.04, 0.1]}
        scale={0.001}
      >
        <GraphicDesignModel />
      </group>

      {/* Unfolding Etched Dark-Chrome Architectural Frame Panels */}
      {slabConfigs.map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            slabsRef.current[i] = el;
          }}
        >
          <mesh>
            <boxGeometry args={[1.22, 1.22, 0.068]} />
            <shaderMaterial
              ref={(el) => {
                slabMatsRef.current[i] = el;
              }}
              vertexShader={ETCHED_SLAB_VERTEX}
              fragmentShader={ETCHED_SLAB_FRAGMENT}
              uniforms={slabUniforms[i]}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ============================================================================
 * SCENE 07 — HOW WE WORK ("Simple process. Clear results.")
 * 5-Stage Illuminated Process Portal Pipeline on the RIGHT (+1.78, 0, -84.0)
 * opposite the left-aligned 5-step process card: five sequential stargate
 * portals connected by a luminous brushed-gold spline rail & stage orbs.
 * ============================================================================ */
function ProcessCorridor() {
  const rootRef = useRef<THREE.Group>(null);
  const portalRefs = useRef<(THREE.Group | null)[]>([]);
  const innerRingsRef = useRef<(THREE.Mesh | null)[]>([]);
  const ringMatsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const orbMatsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const membraneMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const stageTagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pbr = useMemo(() => getPbrTextures(), []);

  const stages = useMemo(
    () => [
      { z: 2.3, x: -0.45, y: 0.92, color: '#ddb653' },
      { z: 1.15, x: 0.15, y: 0.46, color: '#17a967' },
      { z: 0.0, x: 0.35, y: 0.0, color: '#ddb653' },
      { z: -1.15, x: 0.05, y: -0.46, color: '#17a967' },
      { z: -2.3, x: -0.35, y: -0.92, color: '#ddb653' },
    ],
    []
  );

  const railGeo = useMemo(() => {
    const pts = stages.map((st) => new THREE.Vector3(st.x, st.y, st.z));
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 64, 0.024, 12, false);
  }, [stages]);

  useEffect(() => {
    return () => {
      railGeo.dispose();
    };
  }, [railGeo]);

  const portalUniforms = useMemo(
    () => stages.map((st) => createPortalUniforms(st.color)),
    [stages]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, pointer, reducedMotion, hoveredProcessStep } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const isMobile = state.size.width < 768;
    const stageProg = cinema.processStage;

    if (rootRef.current) {
      const targetX = isMobile ? 0.0 : 1.78;
      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, targetX, 5, dt);
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        -0.38 +
          Math.sin(t * 0.25) * 0.1 * motionMult +
          (reducedMotion ? 0 : pointer.x * 0.18 + scrollStore.dragOrbit.x * 1.15),
        5,
        dt
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        reducedMotion ? 0 : pointer.y * 0.12 + scrollStore.dragOrbit.y * 0.5,
        5,
        dt
      );
      rootRef.current.scale.setScalar(
        THREE.MathUtils.damp(rootRef.current.scale.x, isMobile ? 0.72 : 1.0, 5, dt)
      );
    }

    stages.forEach((_, i) => {
      const grp = portalRefs.current[i];
      const inner = innerRingsRef.current[i];
      const mat = ringMatsRef.current[i];
      const orbMat = orbMatsRef.current[i];
      const memMat = membraneMatsRef.current[i];

      const scrollAct = THREE.MathUtils.clamp(stageProg - i * 0.72, 0.22, 1);
      const isHoveredStep = hoveredProcessStep === i;
      const activation = isHoveredStep ? 1.25 : scrollAct;

      if (grp) {
        const s = 0.72 + Math.min(1, activation) * 0.26 + (isHoveredStep ? 0.1 : 0);
        grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, s, 5.5, dt));
        grp.rotation.z = t * 0.1 * motionMult * (i % 2 === 0 ? 1 : -1) + activation * 0.35;
      }

      if (inner) {
        inner.rotation.z -= delta * (0.28 + activation * 0.75) * motionMult;
      }

      if (mat) {
        const targetIntensity = 0.22 + activation * 0.85;
        mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, targetIntensity, 6, dt);
      }

      if (orbMat) {
        orbMat.emissiveIntensity = THREE.MathUtils.damp(
          orbMat.emissiveIntensity,
          isHoveredStep ? 1.5 : 0.4 + activation * 0.55,
          6,
          dt
        );
      }

      if (memMat) {
        memMat.uniforms.uTime.value = t;
        memMat.uniforms.uMotionScale.value = motionMult;
        memMat.uniforms.uActivation.value = THREE.MathUtils.damp(
          memMat.uniforms.uActivation.value as number,
          Math.min(1, activation),
          6,
          dt
        );
        memMat.uniforms.uOpenIris.value = THREE.MathUtils.damp(
          memMat.uniforms.uOpenIris.value as number,
          isHoveredStep ? 0.55 : 0.25,
          6,
          dt
        );
      }

      const tagEl = stageTagRefs.current[i];
      if (tagEl) {
        const p = cinema.progress;
        const vis = isMobile
          ? 0
          : THREE.MathUtils.smoothstep(p, 0.69, 0.73) *
            (1 - THREE.MathUtils.smoothstep(p, 0.78, 0.82));
        tagEl.style.opacity = (vis * (isHoveredStep ? 1 : 0.82)).toFixed(3);
        tagEl.style.visibility = vis > 0.02 ? 'visible' : 'hidden';
      }
    });
  });

  return (
    <group ref={rootRef} position={[1.78, 0.0, -84.0]} rotation={[0, -0.38, 0]}>
      <StudioReflectionStage accent="#ddb653" y={-1.92} radius={2.4} opacity={0.78} />
      {/* Luminous Brushed-Gold Process Trajectory Rail Connecting Stages 01 -> 05 */}
      <mesh geometry={railGeo}>
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.16}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
          emissive="#ddb653"
          emissiveIntensity={0.35}
        />
      </mesh>

      {stages.map((st, i) => (
        <group
          key={i}
          ref={(el) => {
            portalRefs.current[i] = el;
          }}
          position={[st.x, st.y, st.z]}
        >
          {/* Swirling Wormhole Stage Membrane */}
          <mesh>
            <circleGeometry args={[0.92, 48]} />
            <shaderMaterial
              ref={(el) => {
                membraneMatsRef.current[i] = el;
              }}
              vertexShader={PORTAL_VERTEX}
              fragmentShader={PORTAL_FRAGMENT}
              uniforms={portalUniforms[i]}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Outer Hexagonal Obsidian Frame */}
          <mesh>
            <torusGeometry args={[1.14, 0.036, 10, 6]} />
            <meshPhysicalMaterial
              color="#151d18"
              metalness={0.92}
              roughness={0.22}
              bumpMap={pbr.anodizedBump}
              bumpScale={0.004}
              clearcoat={0.7}
            />
          </mesh>

          {/* Inner Glowing Stage Ring */}
          <mesh
            ref={(el) => {
              innerRingsRef.current[i] = el;
            }}
          >
            <torusGeometry args={[0.94, 0.02, 18, 72]} />
            <meshStandardMaterial
              ref={(el) => {
                ringMatsRef.current[i] = el;
              }}
              color={st.color}
              metalness={0.94}
              roughness={0.15}
              emissive={st.color}
              emissiveIntensity={0.3}
            />
          </mesh>

          {/* Central Stage Milestone Beacon Orb */}
          <mesh>
            <sphereGeometry args={[0.12, 20, 20]} />
            <meshStandardMaterial
              ref={(el) => {
                orbMatsRef.current[i] = el;
              }}
              color={st.color}
              metalness={0.9}
              roughness={0.14}
              emissive={st.color}
              emissiveIntensity={0.55}
            />
          </mesh>

          <Html
            position={[1.22, 0.14, 0]}
            center
            distanceFactor={9.0}
            style={{ pointerEvents: 'none' }}
          >
            <div
              ref={(el) => {
                stageTagRefs.current[i] = el;
              }}
              style={{ opacity: 0, visibility: 'hidden' }}
              className="rounded-full border border-[#ddb653]/40 bg-[#080e0b]/85 px-2.5 py-0.5 text-[9px] font-bold tracking-[0.14em] whitespace-nowrap text-[#ddb653] uppercase shadow-[0_6px_16px_rgba(0,0,0,0.65)] backdrop-blur-md"
            >
              {PROCESS_SHORT_LABELS[i]}
            </div>
          </Html>

          <Html position={[1.22, 0.14, 0]} center distanceFactor={9.0} style={{ pointerEvents: 'none' }}>
            <div
              ref={(el) => {
                stageTagRefs.current[i] = el;
              }}
              style={{ opacity: 0, visibility: 'hidden' }}
              className="rounded-full border border-[#ddb653]/40 bg-[#080e0b]/85 px-2.5 py-0.5 text-[9px] font-bold tracking-[0.14em] whitespace-nowrap text-[#ddb653] uppercase shadow-[0_6px_16px_rgba(0,0,0,0.65)] backdrop-blur-md"
            >
              {PROCESS_SHORT_LABELS[i]}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

/* ============================================================================
 * SCENE 08 — CLIENT REVIEWS ("Words from brands we grow.")
 * Photorealistic 3D Five-Star Brushed-Gold Reputation & Laurel Sculpture on the
 * LEFT (-1.85, 0.05, -98.0) opposite the right-aligned Client Reviews panel.
 * ============================================================================ */
function ReviewsTrophySculpture() {
  const groupRef = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const cardsRef = useRef<THREE.Group>(null);
  const pbr = useMemo(() => getPbrTextures(), []);

  const starGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const spikes = 5;
    const outerR = 0.23;
    const innerR = 0.095;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / spikes + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.015,
      bevelSegments: 4,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
    };
  }, [starGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, pointer, reducedMotion } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const isMobile = state.size.width < 768;
    const reveal = cinema.reviewsReveal;

    if (groupRef.current) {
      const targetX = isMobile ? 0.0 : -1.85;
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        targetX,
        5,
        dt
      );
      const targetScale = (0.35 + reveal * 0.65) * (isMobile ? 0.72 : 1.02);
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5.5, dt)
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        Math.sin(t * 0.28) * 0.25 * motionMult +
          (reducedMotion ? 0 : pointer.x * 0.24 + scrollStore.dragOrbit.x * 1.45),
        5,
        dt
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        reducedMotion ? 0 : pointer.y * 0.14 + scrollStore.dragOrbit.y * 0.65,
        5,
        dt
      );
    }

    if (crownRef.current) {
      crownRef.current.position.y = 0.08 + Math.sin(t * 1.1 * motionMult) * 0.05;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.35 * motionMult;
    }
    if (cardsRef.current) {
      cardsRef.current.rotation.y -= delta * 0.18 * motionMult;
    }
  });

  const starPositions: ReadonlyArray<[number, number, number, number]> = [
    [-1.08, 0.84, 0.12, 0.28],
    [-0.56, 1.12, 0.24, 0.14],
    [0.0, 1.24, 0.3, 0.0],
    [0.56, 1.12, 0.24, -0.14],
    [1.08, 0.84, 0.12, -0.28],
  ];

  return (
    <group ref={groupRef} position={[-1.85, 0.05, -98.0]} scale={0.35}>
      <StudioReflectionStage accent="#ddb653" y={-1.18} radius={2.3} opacity={0.9} />
      {/* Five Extruded Brushed-Gold 3D Stars Forming a Regal Crown Arc */}
      <group ref={crownRef}>
        {starPositions.map(([sx, sy, sz, rz], idx) => (
          <mesh key={idx} geometry={starGeo} position={[sx, sy, sz]} rotation={[0.08, 0, rz]}>
            <meshPhysicalMaterial
              color="#e6c15c"
              metalness={0.97}
              roughness={0.14}
              bumpMap={pbr.brushedBump}
              bumpScale={0.005}
              roughnessMap={pbr.brushedRoughness}
              clearcoat={0.9}
              emissive="#ddb653"
              emissiveIntensity={idx === 2 ? 0.35 : 0.22}
            />
          </mesh>
        ))}
      </group>

      {/* Central Faceted Emerald Brand Crest Gem */}
      <mesh ref={coreRef} position={[0, -0.05, 0]}>
        <octahedronGeometry args={[0.62, 0]} />
        <meshPhysicalMaterial
          color="#17a967"
          metalness={0.45}
          roughness={0.06}
          clearcoat={1}
          clearcoatRoughness={0.04}
          emissive="#113b29"
          emissiveIntensity={0.65}
        />
      </mesh>

      {/* Dual Intersecting Brushed-Gold Laurel & Astrolabe Rings */}
      <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2.4, 0.22, 0]}>
        <torusGeometry args={[1.18, 0.026, 18, 96]} />
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.15}
          bumpMap={pbr.brushedBump}
          bumpScale={0.006}
          clearcoat={0.85}
        />
      </mesh>
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 3.0, -0.35, 0.25]}>
        <torusGeometry args={[1.48, 0.014, 14, 96]} />
        <meshPhysicalMaterial
          color="#17a967"
          metalness={0.9}
          roughness={0.18}
          emissive="#17a967"
          emissiveIntensity={0.32}
        />
      </mesh>

      {/* Sculpted Obsidian & Gold Trophy Pedestal */}
      <mesh position={[0, -1.08, 0]}>
        <cylinderGeometry args={[0.88, 1.02, 0.14, 48]} />
        <meshPhysicalMaterial
          color="#111613"
          metalness={0.9}
          roughness={0.22}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          clearcoat={0.8}
        />
      </mesh>
      <mesh position={[0, -1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.89, 0.014, 14, 64]} />
        <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.14} />
      </mesh>

      {/* Three Floating Translucent Glass Editorial Review Plaques */}
      <group ref={cardsRef} position={[0, -0.25, 0]}>
        {[0, 1, 2].map((ci) => {
          const ang = (ci / 3) * Math.PI * 2 + 0.4;
          const rad = 1.42;
          return (
            <group
              key={ci}
              position={[Math.cos(ang) * rad, (ci - 1) * 0.22, Math.sin(ang) * rad]}
              rotation={[0, -ang + Math.PI / 2, 0]}
            >
              <RoundedBox args={[0.68, 0.42, 0.024]} radius={0.03} smoothness={3}>
                <meshPhysicalMaterial
                  color="#0f1813"
                  metalness={0.75}
                  roughness={0.14}
                  clearcoat={1}
                  transparent
                  opacity={0.86}
                />
              </RoundedBox>
              {/* Five Gold Star Pips + Minimal Editorial Quote Bars */}
              {[-0.2, -0.1, 0, 0.1, 0.2].map((px, pi) => (
                <mesh key={pi} position={[px, 0.1, 0.016]}>
                  <sphereGeometry args={[0.022, 10, 10]} />
                  <meshStandardMaterial
                    color="#ddb653"
                    emissive="#ddb653"
                    emissiveIntensity={0.65}
                  />
                </mesh>
              ))}
              <mesh position={[0, -0.02, 0.016]}>
                <boxGeometry args={[0.46, 0.024, 0.004]} />
                <meshStandardMaterial color="#f5f5f0" transparent opacity={0.65} />
              </mesh>
              <mesh position={[-0.08, -0.09, 0.016]}>
                <boxGeometry args={[0.3, 0.02, 0.004]} />
                <meshStandardMaterial color="#17a967" emissive="#17a967" emissiveIntensity={0.4} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export interface SceneTransitionsProps {
  onSelectService?: (index: number) => void;
  onSelectMedia?: (item: GalleryMediaItem) => void;
}

/**
 * Coordinates all intermediate 3D scenes (Scenes 02 through 08 Reviews) along the Z-corridor.
 */
export function SceneTransitions({ onSelectService, onSelectMedia }: SceneTransitionsProps) {
  return (
    <group>
      <AgencyEcosystemCore />
      <ServicesSculptures onSelectService={onSelectService} />
      <PerformanceNetwork />
      <ContentGallery3D onSelectMedia={onSelectMedia} />
      <ArchitecturalUnfold />
      <ProcessCorridor />
      <ReviewsTrophySculpture />
    </group>
  );
}
