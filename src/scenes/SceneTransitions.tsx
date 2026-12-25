import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Html, useGLTF } from '@react-three/drei';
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
  AURA_FRAGMENT,
  AURA_VERTEX,
  CONDUIT_FRAGMENT,
  CONDUIT_VERTEX,
  createAuraUniforms,
  createConduitUniforms,
  createEtchedSlabUniforms,
  createPortalUniforms,
  ETCHED_SLAB_FRAGMENT,
  ETCHED_SLAB_VERTEX,
  PORTAL_FRAGMENT,
  PORTAL_VERTEX,
} from '../shaders/sceneShaders';

/**
 * Scene 02 — Structural brand constellation core positioned left-of-center opposite
 * the right-aligned Introduction panel, dynamically centered on narrow mobile screens.
 */
function IntroConstellationCore() {
  const groupRef = useRef<THREE.Group>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { cinema, pointer, reducedMotion } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const isMobile = state.size.width < 768;

    if (groupRef.current) {
      const targetX = isMobile ? 0.0 : -1.2;
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        targetX,
        5,
        dt
      );

      const targetScale = (0.15 + cinema.introConstellation * 0.9) * (isMobile ? 0.78 : 1.0);
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 4.5, dt)
      );
      groupRef.current.rotation.y = t * 0.16 * motionMult + (reducedMotion ? 0 : pointer.x * 0.25);
      groupRef.current.rotation.x = reducedMotion ? 0 : pointer.y * 0.18;
    }
    if (wireRef.current) {
      wireRef.current.rotation.z -= delta * 0.22 * motionMult;
      wireRef.current.rotation.y += delta * 0.18 * motionMult;
    }
    if (ringARef.current) {
      ringARef.current.rotation.x = Math.PI / 3 + t * 0.28 * motionMult;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y = -Math.PI / 4 - t * 0.24 * motionMult;
    }
  });

  return (
    <group ref={groupRef} position={[-1.2, 0, -15.2]} scale={0.15}>
      <mesh ref={wireRef}>
        <icosahedronGeometry args={[1.4, 1]} />
        <meshStandardMaterial
          color="#ddb653"
          wireframe
          emissive="#ddb653"
          emissiveIntensity={0.45}
        />
      </mesh>
      <mesh ref={ringARef}>
        <torusGeometry args={[2.0, 0.015, 16, 100]} />
        <meshStandardMaterial
          color="#17a967"
          metalness={0.85}
          roughness={0.2}
          emissive="#17a967"
          emissiveIntensity={0.35}
        />
      </mesh>
      <mesh ref={ringBRef}>
        <torusGeometry args={[2.45, 0.011, 16, 100]} />
        <meshStandardMaterial color="#ddb653" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

interface ServicesSculpturesProps {
  onSelectService?: (index: number) => void;
}

/**
 * Scene 03 — Six interactive dimensional service artifacts wrapped in Fresnel
 * energy auras. Supports hover lift, click-to-focus camera zoom, and drag-to-spin.
 */
function ServicesSculptures({ onSelectService }: ServicesSculpturesProps) {
  const itemRefs = useRef<(THREE.Group | null)[]>([]);
  const focusRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const auraMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);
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

      const enter = focusedService === i ? 1 : THREE.MathUtils.clamp(prog - i * 0.85, 0, 1);
      const isFocused = focusedService === i;
      const someoneElseFocused = focusedService !== -1 && !isFocused;
      const isHovered = hovered === i;

      const responsiveScale = isMobile ? 0.72 : 0.94;
      const focusBoost = isFocused ? 1.32 : someoneElseFocused ? 0.72 : isHovered ? 1.2 : 1.0;
      const targetScale = enter * responsiveScale * focusBoost;
      grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, Math.max(0.001, targetScale), 6, dt));

      const targetX = isMobile ? (i % 2 === 0 ? 0.65 : -0.65) : cfg.pos[0];
      const targetY =
        cfg.pos[1] +
        (1 - enter) * -1.3 +
        Math.sin(t * 0.9 + i) * (isFocused ? 0.06 : 0.11) * motionMult;
      grp.position.x = THREE.MathUtils.damp(grp.position.x, targetX, 5, dt);
      grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 5, dt);

      const spinRate = (isFocused ? 0.45 : isHovered ? 1.15 : 0.34) * motionMult;
      grp.rotation.y +=
        delta * spinRate * (i % 2 === 0 ? 1 : -1) + (isFocused ? dragOrbit.x * dt * 2.2 : 0);
      grp.rotation.x = THREE.MathUtils.damp(
        grp.rotation.x,
        Math.sin(t * 0.5 + i) * 0.2 * motionMult +
          (isHovered || isFocused ? 0.25 : 0) +
          (isFocused ? dragOrbit.y * 0.8 : 0),
        5,
        dt
      );

      if (halo) {
        const haloScale = isFocused ? 1.25 : 0.001;
        halo.scale.setScalar(THREE.MathUtils.damp(halo.scale.x, haloScale, 6, dt));
        halo.rotation.z += delta * 0.65 * motionMult;
      }

      if (auraMat) {
        auraMat.uniforms.uTime.value = t;
        const targetAura = isFocused ? 0.78 : isHovered ? 0.55 : someoneElseFocused ? 0.08 : 0.22;
        auraMat.uniforms.uIntensity.value = THREE.MathUtils.damp(
          auraMat.uniforms.uIntensity.value as number,
          targetAura,
          6,
          dt
        );
      }
    });

    if (focusLightRef.current) {
      if (focusedService >= 0 && focusedService < SERVICE_SCULPTURE_ANCHORS.length) {
        const anchor = SERVICE_SCULPTURE_ANCHORS[focusedService];
        const fx = isMobile ? (focusedService % 2 === 0 ? 0.65 : -0.65) : anchor.pos[0];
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
          {/* Dimensional Fresnel containment aura around each service artifact */}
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

          {/* Dedicated gold focus ring shown when sculpture is selected */}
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

          {i === 0 && (
            <>
              <mesh>
                <octahedronGeometry args={[0.7, 0]} />
                <meshStandardMaterial
                  color={cfg.color}
                  metalness={0.85}
                  roughness={0.18}
                  emissive={cfg.color}
                  emissiveIntensity={0.28}
                />
              </mesh>
              <mesh rotation={[Math.PI / 3, 0.3, 0]}>
                <torusGeometry args={[1.0, 0.022, 18, 72]} />
                <meshStandardMaterial color={cfg.accent} metalness={0.95} roughness={0.15} />
              </mesh>
            </>
          )}

          {i === 1 && (
            <>
              <mesh rotation={[0.4, 0, 0]}>
                <torusGeometry args={[0.65, 0.075, 20, 72]} />
                <meshStandardMaterial color="#ddb653" metalness={0.92} roughness={0.16} />
              </mesh>
              <mesh rotation={[-0.4, Math.PI / 2, 0]}>
                <torusGeometry args={[0.65, 0.055, 20, 72]} />
                <meshStandardMaterial
                  color="#17a967"
                  metalness={0.85}
                  roughness={0.22}
                  emissive="#17a967"
                  emissiveIntensity={0.22}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.25, 24, 24]} />
                <meshStandardMaterial color="#18201c" metalness={0.95} roughness={0.12} />
              </mesh>
            </>
          )}

          {i === 2 && (
            <>
              <mesh>
                <boxGeometry args={[0.88, 1.32, 0.14]} />
                <meshStandardMaterial color="#171d19" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0, 0.1]}>
                <torusGeometry args={[0.36, 0.038, 18, 48]} />
                <meshStandardMaterial
                  color="#ddb653"
                  metalness={0.95}
                  roughness={0.15}
                  emissive="#ddb653"
                  emissiveIntensity={0.3}
                />
              </mesh>
              <mesh position={[0, 0, 0.12]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.16, 0.26, 3]} />
                <meshStandardMaterial
                  color="#17a967"
                  metalness={0.8}
                  roughness={0.2}
                  emissive="#17a967"
                  emissiveIntensity={0.4}
                />
              </mesh>
            </>
          )}

          {i === 3 && (
            <>
              <mesh>
                <boxGeometry args={[1.0, 1.0, 1.0]} />
                <meshStandardMaterial
                  color="#ddb653"
                  wireframe
                  emissive="#ddb653"
                  emissiveIntensity={0.35}
                />
              </mesh>
              <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
                <boxGeometry args={[0.6, 0.6, 0.6]} />
                <meshStandardMaterial color="#17a967" metalness={0.88} roughness={0.16} />
              </mesh>
            </>
          )}

          {i === 4 && (
            <>
              <mesh>
                <dodecahedronGeometry args={[0.65, 0]} />
                <meshStandardMaterial
                  color="#ddb653"
                  metalness={0.92}
                  roughness={0.15}
                  emissive="#ddb653"
                  emissiveIntensity={0.22}
                />
              </mesh>
              {[0, 1, 2].map((sat) => {
                const a = (sat / 3) * Math.PI * 2;
                return (
                  <mesh
                    key={sat}
                    position={[Math.cos(a) * 1.0, Math.sin(a) * 0.42, Math.sin(a) * 0.78]}
                  >
                    <sphereGeometry args={[0.11, 16, 16]} />
                    <meshStandardMaterial
                      color="#17a967"
                      emissive="#17a967"
                      emissiveIntensity={0.5}
                    />
                  </mesh>
                );
              })}
            </>
          )}

          {i === 5 && (
            <mesh>
              <torusKnotGeometry args={[0.52, 0.17, 128, 24]} />
              <meshStandardMaterial
                color="#ddb653"
                metalness={0.94}
                roughness={0.14}
                emissive="#113b29"
                emissiveIntensity={0.35}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/**
 * Scene 04 — Performance Marketing 3D Attribution Network at (1.55, 0.1, -42.0).
 * Upgrades static 1px lines into volumetric instanced 3D pulsing energy conduits,
 * live streaming data packets, rising ROI pillars, and glass 3D metric/platform labels.
 */
function PerformanceNetwork() {
  const groupRef = useRef<THREE.Group>(null);
  const conduitsRef = useRef<THREE.InstancedMesh>(null);
  const conduitMatRef = useRef<THREE.ShaderMaterial>(null);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);
  const barsRef = useRef<(THREE.Mesh | null)[]>([]);
  const calloutElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const dummy = useRef(new THREE.Object3D());

  const conduitUniforms = useMemo(() => createConduitUniforms(), []);

  const { nodes, edges } = useMemo(() => {
    const nodePositions: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 22; i++) {
      const y = 1 - (i / 21) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i * 1.8;
      const radius = 1.55 + (i % 3) * 0.6;
      nodePositions.push(
        new THREE.Vector3(Math.cos(theta) * r * radius, y * 1.38, Math.sin(theta) * r * radius)
      );
    }

    const edgePairs: [THREE.Vector3, THREE.Vector3][] = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 2.2 && edgePairs.length < 44) {
          edgePairs.push([nodePositions[i], nodePositions[j]]);
        }
      }
    }

    return { nodes: nodePositions, edges: edgePairs };
  }, []);

  // Orient all 44 volumetric 3D cylinder conduits once between connected node pairs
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
      const targetX = isMobile ? 0.0 : 1.55;
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        targetX,
        5,
        dt
      );
      groupRef.current.rotation.y =
        t * 0.14 * motionMult + build * 0.72 + (reducedMotion ? 0 : pointer.x * 0.18);
      const targetScale = (0.25 + build * 0.8) * (isMobile ? 0.76 : 1.0);
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5, dt)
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
      const targetHeight = (0.45 + i * 0.3) * Math.max(0.05, build);
      bar.scale.y = THREE.MathUtils.damp(bar.scale.y, targetHeight, 5, dt);
      bar.position.y = -2.1 + bar.scale.y * 0.5;
    });

    const labelVisibility =
      THREE.MathUtils.smoothstep(p, 0.39, 0.44) * (1 - THREE.MathUtils.smoothstep(p, 0.54, 0.59));
    calloutElsRef.current.forEach((el) => {
      if (!el) return;
      el.style.opacity = labelVisibility.toFixed(3);
      el.style.visibility = labelVisibility > 0.02 ? 'visible' : 'hidden';
    });
  });

  return (
    <group ref={groupRef} position={[1.55, 0.1, -42.0]} scale={0.25}>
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
          <meshStandardMaterial
            color={i % 3 === 0 ? '#ddb653' : '#17a967'}
            metalness={0.9}
            roughness={0.18}
            emissive={i % 3 === 0 ? '#ddb653' : '#17a967'}
            emissiveIntensity={0.48}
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

      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          position={[(i - 2) * 0.52, -2.0, 0]}
        >
          <boxGeometry args={[0.24, 1, 0.24]} />
          <meshStandardMaterial
            color={i === 4 ? '#ddb653' : '#17a967'}
            metalness={0.88}
            roughness={0.2}
            emissive={i === 4 ? '#ddb653' : '#113b29'}
            emissiveIntensity={0.32}
          />
        </mesh>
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
      <mesh>
        <planeGeometry args={[1.2, 1.6]} />
        <meshStandardMaterial
          map={activeMap}
          metalness={0.25}
          roughness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[1.24, 1.64, 0.025]} />
        <meshStandardMaterial color="#ddb653" metalness={0.9} roughness={0.22} />
      </mesh>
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

/**
 * Scene 05 — Content & UGC Video-Ready 3D Media Gallery at (-1.1, 0, -56.2).
 */
function ContentGallery3D({ onSelectMedia }: ContentGallery3DProps) {
  const planesRef = useRef<(THREE.Group | null)[]>([]);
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

    GALLERY_ITEMS.forEach((_, i) => {
      const grp = planesRef.current[i];
      if (!grp) return;

      const norm = (i / (GALLERY_ITEMS.length - 1)) * 2 - 1;
      const arcAngle = norm * 1.05 * unfold + Math.sin(t * 0.25) * 0.05 * motionMult;
      const radius = 0.4 + unfold * (isMobile ? 2.4 : 3.4);
      const centerX = isMobile ? 0.0 : -1.1;
      const isHovered = hoveredCard.current === i;

      const targetX = centerX + Math.sin(arcAngle) * radius;
      const targetY =
        (i % 2 === 0 ? 0.55 : -0.55) * unfold + Math.sin(t * 0.7 + i) * 0.09 * motionMult;
      const targetZ =
        -56.2 + (Math.cos(arcAngle) - 1) * 1.9 + norm * unfold * 1.25 + (isHovered ? 0.35 : 0);

      grp.position.x = THREE.MathUtils.damp(grp.position.x, targetX, 4.8, dt);
      grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 4.8, dt);
      grp.position.z = THREE.MathUtils.damp(grp.position.z, targetZ, 4.8, dt);

      const targetRotY = -arcAngle * 0.7 + (reducedMotion ? 0 : pointer.x * 0.18);
      const targetRotX =
        (reducedMotion ? 0 : pointer.y * 0.12) + Math.cos(t * 0.5 + i) * 0.04 * motionMult;
      grp.rotation.y = THREE.MathUtils.damp(grp.rotation.y, targetRotY, 5, dt);
      grp.rotation.x = THREE.MathUtils.damp(grp.rotation.x, targetRotX, 5, dt);

      const s = (0.25 + unfold * 0.72) * (isMobile ? 0.72 : 1.0) * (isHovered ? 1.08 : 1.0);
      grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, s, 5, dt));
    });
  });

  return (
    <group>
      {GALLERY_ITEMS.map((item, i) => (
        <group
          key={item.id}
          ref={(el) => {
            planesRef.current[i] = el;
          }}
          position={[-1.1, 0, -56.2]}
          scale={0.25}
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

/**
 * Scene 06 — Web, Events & Design Architectural Unfolding Composition at (1.4, 0, -69.0).
 * Uses custom Etched Dark-Chrome & Sacred Geometry GLSL shader on all 6 unfolding slabs.
 */
function ArchitecturalUnfold() {
  const rootRef = useRef<THREE.Group>(null);
  const slabsRef = useRef<(THREE.Group | null)[]>([]);
  const slabMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const innerCoreRef = useRef<THREE.Mesh>(null);

  const slabConfigs = useMemo(
    () => [
      { dir: [1, 0, 0], rotAxis: 'y', sign: -1 },
      { dir: [-1, 0, 0], rotAxis: 'y', sign: 1 },
      { dir: [0, 1, 0], rotAxis: 'x', sign: 1 },
      { dir: [0, -1, 0], rotAxis: 'x', sign: -1 },
      { dir: [0, 0, 1], rotAxis: 'x', sign: 1 },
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
    const { cinema, pointer, reducedMotion } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const isMobile = state.size.width < 768;
    const unfold = cinema.archUnfold;

    if (rootRef.current) {
      const targetX = isMobile ? 0.0 : 1.4;
      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, targetX, 5, dt);
      rootRef.current.rotation.y =
        t * 0.14 * motionMult + unfold * 1.15 + (reducedMotion ? 0 : pointer.x * 0.22);
      rootRef.current.rotation.x =
        Math.sin(t * 0.3) * 0.1 * motionMult + (reducedMotion ? 0 : pointer.y * 0.14);
      rootRef.current.scale.setScalar(
        THREE.MathUtils.damp(rootRef.current.scale.x, isMobile ? 0.72 : 0.94, 5, dt)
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

      const dist = 0.7 + unfold * 1.38;
      slab.position.x = THREE.MathUtils.damp(slab.position.x, cfg.dir[0] * dist, 5, dt);
      slab.position.y = THREE.MathUtils.damp(slab.position.y, cfg.dir[1] * dist, 5, dt);
      slab.position.z = THREE.MathUtils.damp(slab.position.z, cfg.dir[2] * dist, 5, dt);

      const angle = unfold * Math.PI * 0.36 * cfg.sign;
      if (cfg.rotAxis === 'y') {
        slab.rotation.y = THREE.MathUtils.damp(slab.rotation.y, angle, 5, dt);
      } else {
        slab.rotation.x = THREE.MathUtils.damp(slab.rotation.x, angle, 5, dt);
      }
    });

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= delta * 0.52 * motionMult;
      innerCoreRef.current.rotation.x += delta * 0.32 * motionMult;
      const coreScale = 0.35 + unfold * 0.8;
      innerCoreRef.current.scale.setScalar(
        THREE.MathUtils.damp(innerCoreRef.current.scale.x, coreScale, 5, dt)
      );
    }
  });

  return (
    <group ref={rootRef} position={[1.4, 0.0, -69.0]}>
      <mesh ref={innerCoreRef} scale={0.35}>
        <octahedronGeometry args={[0.82, 1]} />
        <meshStandardMaterial
          color="#17a967"
          metalness={0.88}
          roughness={0.14}
          emissive="#ddb653"
          emissiveIntensity={0.34}
        />
      </mesh>

      <mesh>
        <boxGeometry args={[2.2, 2.2, 2.2]} />
        <meshStandardMaterial color="#ddb653" wireframe transparent opacity={0.45} />
      </mesh>

      {slabConfigs.map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            slabsRef.current[i] = el;
          }}
        >
          <mesh>
            <boxGeometry args={[1.34, 1.34, 0.075]} />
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

/**
 * Scene 07 — How We Work: Five Sequential 3D Wormhole Stargate Portals along z = -76..-88.
 * Each ring houses a swirling Simplex wormhole energy membrane that opens its
 * central iris cleanly as the camera flies straight through.
 */
function ProcessCorridor() {
  const portalRefs = useRef<(THREE.Group | null)[]>([]);
  const innerRingsRef = useRef<(THREE.Mesh | null)[]>([]);
  const ringMatsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const membraneMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);

  const stages = useMemo(
    () => [
      { z: -76.0, x: 0.0, y: 0.05, color: '#ddb653' },
      { z: -79.0, x: 0.16, y: -0.04, color: '#17a967' },
      { z: -82.0, x: 0.1, y: -0.06, color: '#ddb653' },
      { z: -85.0, x: -0.1, y: 0.02, color: '#17a967' },
      { z: -88.0, x: -0.14, y: 0.06, color: '#ddb653' },
    ],
    []
  );

  const portalUniforms = useMemo(
    () => stages.map((st) => createPortalUniforms(st.color)),
    [stages]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const camZ = state.camera.position.z;
    const { cinema, reducedMotion } = scrollStore;
    const motionMult = reducedMotion ? 0.08 : 1;
    const stageProg = cinema.processStage;

    stages.forEach((st, i) => {
      const grp = portalRefs.current[i];
      const inner = innerRingsRef.current[i];
      const mat = ringMatsRef.current[i];
      const memMat = membraneMatsRef.current[i];

      const activation = THREE.MathUtils.clamp(stageProg - i * 0.9, 0, 1);
      // Open portal center iris cleanly as camera approaches within 4.5 units of portal Z
      const distToCam = camZ - st.z;
      const openIris = THREE.MathUtils.clamp(1 - (distToCam - 0.8) / 4.2, 0, 1);

      if (grp) {
        const s = 0.88 + activation * 0.3;
        grp.scale.setScalar(THREE.MathUtils.damp(grp.scale.x, s, 5, dt));
        grp.rotation.z = t * 0.08 * motionMult * (i % 2 === 0 ? 1 : -1) + activation * 0.5;
      }

      if (inner) {
        inner.rotation.z -= delta * (0.24 + activation * 0.8) * motionMult;
      }

      if (mat) {
        const targetIntensity = 0.12 + activation * 0.88;
        mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, targetIntensity, 6, dt);
      }

      if (memMat) {
        memMat.uniforms.uTime.value = t;
        memMat.uniforms.uMotionScale.value = motionMult;
        memMat.uniforms.uActivation.value = THREE.MathUtils.damp(
          memMat.uniforms.uActivation.value as number,
          activation,
          6,
          dt
        );
        memMat.uniforms.uOpenIris.value = THREE.MathUtils.damp(
          memMat.uniforms.uOpenIris.value as number,
          openIris,
          6,
          dt
        );
      }
    });
  });

  return (
    <group>
      {stages.map((st, i) => (
        <group
          key={i}
          ref={(el) => {
            portalRefs.current[i] = el;
          }}
          position={[st.x, st.y, st.z]}
        >
          {/* Swirling Wormhole Energy Membrane with dynamic center iris */}
          <mesh>
            <circleGeometry args={[1.8, 56]} />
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

          <mesh>
            <torusGeometry args={[2.25, 0.042, 8, 6]} />
            <meshStandardMaterial color="#18221d" metalness={0.92} roughness={0.18} />
          </mesh>

          <mesh
            ref={(el) => {
              innerRingsRef.current[i] = el;
            }}
          >
            <torusGeometry args={[1.82, 0.022, 20, 84]} />
            <meshStandardMaterial
              ref={(el) => {
                ringMatsRef.current[i] = el;
              }}
              color={st.color}
              metalness={0.94}
              roughness={0.15}
              emissive={st.color}
              emissiveIntensity={0.12}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export interface SceneTransitionsProps {
  onSelectService?: (index: number) => void;
  onSelectMedia?: (item: GalleryMediaItem) => void;
}

/**
 * Coordinates all intermediate 3D scenes (Scenes 02 through 07) along the Z-corridor.
 */
export function SceneTransitions({ onSelectService, onSelectMedia }: SceneTransitionsProps) {
  return (
    <group>
      <IntroConstellationCore />
      <ServicesSculptures onSelectService={onSelectService} />
      <PerformanceNetwork />
      <ContentGallery3D onSelectMedia={onSelectMedia} />
      <ArchitecturalUnfold />
      <ProcessCorridor />
    </group>
  );
}
