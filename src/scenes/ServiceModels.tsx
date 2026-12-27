import { useEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollStore } from '../hooks/useScrollProgress';

/**
 * Generates crisp procedural screen CanvasTextures for the Smartphone (Social Media),
 * Creator Reel Phone (UGC Videos), and Ultrabook Browser (Website Development).
 */
function createSocialFeedTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 720;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090c0a';
    ctx.fillRect(0, 0, 360, 720);

    // Subtle status bar
    ctx.fillStyle = 'rgba(245,245,240,0.6)';
    ctx.font = '600 13px sans-serif';
    ctx.fillText('9:41', 28, 28);
    ctx.fillStyle = '#050706';
    ctx.beginPath();
    ctx.roundRect(132, 14, 96, 20, 10);
    ctx.fill();

    // App header
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(36, 66, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('maello_growth', 52, 73);

    // Stories row
    for (let i = 0; i < 5; i++) {
      const cx = 44 + i * 68;
      ctx.strokeStyle = i % 2 === 0 ? '#ddb653' : '#17a967';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, 128, 23, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? '#113b29' : '#181e1a';
      ctx.beginPath();
      ctx.arc(cx, 128, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main feed post
    const grad = ctx.createLinearGradient(22, 172, 338, 452);
    grad.addColorStop(0, '#113b29');
    grad.addColorStop(1, '#0b100d');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(22, 172, 316, 284, 16);
    ctx.fill();

    ctx.strokeStyle = 'rgba(221,182,83,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(248, 258, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(248, 258, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('Beyond', 44, 348);
    ctx.fillStyle = '#ddb653';
    ctx.font = 'italic bold 30px Georgia, serif';
    ctx.fillText('ordinary.', 44, 386);

    // Engagement row
    ctx.fillStyle = '#17a967';
    ctx.beginPath();
    ctx.arc(40, 482, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(72, 482, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245,245,240,0.4)';
    ctx.fillRect(24, 508, 200, 9);
    ctx.fillRect(24, 526, 140, 7);

    // Bottom 3-column grid preview
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 1 ? '#113b29' : '#141916';
      ctx.beginPath();
      ctx.roundRect(22 + i * 107, 560, 98, 126, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(221,182,83,0.28)';
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createUgcReelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 640;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 360, 640);
    grad.addColorStop(0, '#0f2d1f');
    grad.addColorStop(0.55, '#121814');
    grad.addColorStop(1, '#070908');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 360, 640);

    // Viewfinder corner guides
    ctx.strokeStyle = 'rgba(221,182,83,0.75)';
    ctx.lineWidth = 2.5;
    const m = 24;
    const b = 26;
    ctx.beginPath();
    ctx.moveTo(m, m + b);
    ctx.lineTo(m, m);
    ctx.lineTo(m + b, m);
    ctx.moveTo(360 - m - b, m);
    ctx.lineTo(360 - m, m);
    ctx.lineTo(360 - m, m + b);
    ctx.moveTo(m, 640 - m - b);
    ctx.lineTo(m, 640 - m);
    ctx.lineTo(m + b, 640 - m);
    ctx.moveTo(360 - m - b, 640 - m);
    ctx.lineTo(360 - m, 640 - m);
    ctx.lineTo(360 - m, 640 - m - b);
    ctx.stroke();

    // REC badge
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(54, 60, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('REC  9:16 REEL', 70, 66);

    // Center play/hook reticle
    ctx.strokeStyle = '#ddb653';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(180, 290, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#17a967';
    ctx.beginPath();
    ctx.moveTo(166, 268);
    ctx.lineTo(204, 290);
    ctx.lineTo(166, 312);
    ctx.closePath();
    ctx.fill();

    // Right sidebar reel action dots
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 0 ? '#ddb653' : 'rgba(245,245,240,0.7)';
      ctx.beginPath();
      ctx.arc(316, 395 + i * 52, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Audio waveform & hook caption bar
    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('SCROLL-STOPPING HOOK', 36, 515);
    for (let i = 0; i < 16; i++) {
      const h = 10 + ((i * 19) % 28);
      ctx.fillStyle = i % 2 === 0 ? '#17a967' : '#ddb653';
      ctx.fillRect(36 + i * 16, 568 - h, 7, h);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createWebsiteScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090b09';
    ctx.fillRect(0, 0, 640, 400);

    // Browser top chrome bar
    ctx.fillStyle = '#141915';
    ctx.fillRect(0, 0, 640, 36);
    ['#ddb653', '#17a967', '#3b4a41'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(24 + i * 18, 18, 4.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#0b0e0c';
    ctx.beginPath();
    ctx.roundRect(100, 9, 440, 18, 9);
    ctx.fill();

    // Hero web layout inside viewport
    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('MOBILE-FIRST · BUILT TO CONVERT', 44, 92);

    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('Maello Web', 44, 146);

    ctx.fillStyle = '#17a967';
    ctx.beginPath();
    ctx.roundRect(44, 174, 138, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#080a08';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('LAUNCH SITE →', 60, 196);

    // Right side visual preview card
    const g = ctx.createLinearGradient(350, 64, 596, 250);
    g.addColorStop(0, '#113b29');
    g.addColorStop(1, '#0d1410');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(350, 64, 246, 172, 14);
    ctx.fill();
    ctx.strokeStyle = '#ddb653';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(473, 150, 50, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(473, 150, 18, 0, Math.PI * 2);
    ctx.fill();

    // Bottom 3 feature UI cards
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#131815';
      ctx.beginPath();
      ctx.roundRect(44 + i * 190, 266, 172, 98, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(221,182,83,0.32)';
      ctx.stroke();
      ctx.fillStyle = i === 0 ? '#17a967' : '#ddb653';
      ctx.fillRect(60 + i * 190, 286, 42, 5);
      ctx.fillStyle = 'rgba(245,245,240,0.42)';
      ctx.fillRect(60 + i * 190, 308, 128, 7);
      ctx.fillRect(60 + i * 190, 326, 98, 7);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * 01 · PERFORMANCE MARKETING
 * Bevelled obsidian-glass analytics pedestal + 5 RoundedBox columns + satin gold trend curve + reticle.
 */
export function PerformanceMarketingModel() {
  const reticleRef = useRef<THREE.Group>(null);
  const barsRef = useRef<(THREE.Mesh | null)[]>([]);

  const { curveGeo, arrowPos } = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.62, -0.32, 0.14),
      new THREE.Vector3(-0.3, -0.18, 0.16),
      new THREE.Vector3(0.02, 0.04, 0.18),
      new THREE.Vector3(0.32, 0.22, 0.16),
      new THREE.Vector3(0.62, 0.56, 0.14),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return {
      curveGeo: new THREE.TubeGeometry(curve, 48, 0.022, 10, false),
      arrowPos: pts[pts.length - 1],
    };
  }, []);

  useEffect(() => {
    return () => {
      curveGeo.dispose();
    };
  }, [curveGeo]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (reticleRef.current) {
      reticleRef.current.rotation.z += delta * 0.45 * motion;
    }
    barsRef.current.forEach((bar, i) => {
      if (!bar) return;
      const baseH = 0.28 + i * 0.22;
      const pulse = Math.sin(t * 1.6 * motion - i * 0.55) * 0.032;
      bar.scale.y = baseH + pulse;
      bar.position.y = -0.52 + (baseH + pulse) * 0.5;
    });
  });

  return (
    <group>
      {/* Bevelled anodized aluminum base */}
      <RoundedBox args={[1.6, 0.085, 0.74]} radius={0.03} smoothness={4} position={[0, -0.58, 0]}>
        <meshPhysicalMaterial
          color="#111613"
          metalness={0.88}
          roughness={0.22}
          clearcoat={0.75}
          clearcoatRoughness={0.14}
        />
      </RoundedBox>
      <RoundedBox
        args={[1.62, 0.015, 0.76]}
        radius={0.006}
        smoothness={2}
        position={[0, -0.535, 0]}
      >
        <meshPhysicalMaterial color="#ddb653" metalness={0.95} roughness={0.16} clearcoat={0.6} />
      </RoundedBox>

      {/* Smoked architectural glass chart plate */}
      <RoundedBox
        args={[1.54, 1.18, 0.036]}
        radius={0.016}
        smoothness={3}
        position={[0, 0.08, -0.18]}
      >
        <meshPhysicalMaterial
          color="#0a1c14"
          metalness={0.35}
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.06}
          transparent
          opacity={0.78}
        />
      </RoundedBox>

      {/* 5 Bevelled Performance Columns */}
      {[0, 1, 2, 3, 4].map((i) => (
        <RoundedBox
          key={i}
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          args={[0.17, 1, 0.17]}
          radius={0.028}
          smoothness={3}
          position={[-0.56 + i * 0.28, -0.3, 0]}
        >
          <meshPhysicalMaterial
            color={i === 4 ? '#ddb653' : '#17a967'}
            metalness={0.82}
            roughness={0.18}
            clearcoat={0.9}
            clearcoatRoughness={0.1}
            emissive={i === 4 ? '#ddb653' : '#17a967'}
            emissiveIntensity={i === 4 ? 0.24 : 0.14}
          />
        </RoundedBox>
      ))}

      {/* Satin Gold Upward Trend Curve + Arrowhead */}
      <mesh geometry={curveGeo}>
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.14}
          clearcoat={0.8}
          emissive="#ddb653"
          emissiveIntensity={0.35}
        />
      </mesh>
      <mesh position={[arrowPos.x + 0.03, arrowPos.y + 0.03, arrowPos.z]} rotation={[0, 0, -0.68]}>
        <coneGeometry args={[0.064, 0.15, 16]} />
        <meshPhysicalMaterial
          color="#f2d685"
          emissive="#ddb653"
          emissiveIntensity={0.38}
          metalness={0.94}
          roughness={0.14}
        />
      </mesh>

      {/* Precision Ad-Targeting Bullseye Reticle */}
      <group ref={reticleRef} position={[-0.45, 0.44, 0.22]}>
        <mesh>
          <torusGeometry args={[0.23, 0.013, 16, 48]} />
          <meshPhysicalMaterial
            color="#ddb653"
            emissive="#ddb653"
            emissiveIntensity={0.28}
            metalness={0.96}
            roughness={0.14}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[0.125, 0.01, 16, 36]} />
          <meshPhysicalMaterial
            color="#17a967"
            emissive="#17a967"
            emissiveIntensity={0.3}
            metalness={0.9}
            roughness={0.18}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.036, 16, 16]} />
          <meshStandardMaterial color="#f5dc93" emissive="#ddb653" emissiveIntensity={0.45} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 02 · SOCIAL MEDIA MANAGEMENT
 * Industrial-grade rounded titanium smartphone with glossy clearcoat screen, triple camera island,
 * smooth extruded 3D emerald heart, and bevelled floating post card.
 */
export function SocialMediaModel() {
  const orbitRef = useRef<THREE.Group>(null);
  const screenTex = useMemo(() => createSocialFeedTexture(), []);

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.14);
    s.bezierCurveTo(0.18, 0.02, 0.22, 0.18, 0.09, 0.22);
    s.bezierCurveTo(0.02, 0.24, 0, 0.16, 0, 0.12);
    s.bezierCurveTo(0, 0.16, -0.02, 0.24, -0.09, 0.22);
    s.bezierCurveTo(-0.22, 0.18, -0.18, 0.02, 0, -0.14);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.016,
      bevelSegments: 5,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      screenTex.dispose();
      heartGeo.dispose();
    };
  }, [screenTex, heartGeo]);

  useFrame((_, delta) => {
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (orbitRef.current) {
      orbitRef.current.rotation.y += delta * 0.4 * motion;
    }
  });

  return (
    <group>
      {/* Bevelled Brushed Titanium Smartphone Chassis */}
      <RoundedBox args={[0.76, 1.48, 0.085]} radius={0.075} smoothness={4}>
        <meshPhysicalMaterial
          color="#131815"
          metalness={0.92}
          roughness={0.18}
          clearcoat={0.9}
          clearcoatRoughness={0.08}
        />
      </RoundedBox>
      {/* Brushed Gold Side Band */}
      <RoundedBox args={[0.778, 1.498, 0.052]} radius={0.078} smoothness={4}>
        <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.16} clearcoat={0.75} />
      </RoundedBox>

      {/* Live Social Feed Screen */}
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[0.69, 1.38]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>
      {/* Subtle Clearcoat Screen Glass Reflection Layer */}
      <mesh position={[0, 0, 0.047]}>
        <planeGeometry args={[0.69, 1.38]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.06}
          roughness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>

      {/* Rear Triple-Lens Camera Module */}
      <group position={[-0.17, 0.48, -0.05]}>
        <RoundedBox args={[0.29, 0.29, 0.032]} radius={0.05} smoothness={3}>
          <meshPhysicalMaterial
            color="#0b0e0c"
            metalness={0.85}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </RoundedBox>
        {[
          [-0.062, 0.062],
          [-0.062, -0.062],
          [0.062, 0.0],
        ].map(([cx, cy], idx) => (
          <group key={idx} position={[cx, cy, -0.02]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.046, 0.046, 0.022, 24]} />
              <meshPhysicalMaterial color="#ddb653" metalness={0.95} roughness={0.14} />
            </mesh>
            <mesh position={[0, 0, -0.012]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.008, 20]} />
              <meshPhysicalMaterial
                color="#061610"
                metalness={0.4}
                roughness={0.04}
                clearcoat={1}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Orbiting Social Engagement Elements */}
      <group ref={orbitRef}>
        <mesh geometry={heartGeo} position={[0.68, 0.34, 0.24]} rotation={[0, -0.4, 0]}>
          <meshPhysicalMaterial
            color="#17a967"
            metalness={0.62}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissive="#17a967"
            emissiveIntensity={0.28}
          />
        </mesh>

        <group position={[-0.7, -0.18, 0.22]} rotation={[0.1, 0.4, 0.08]}>
          <RoundedBox args={[0.42, 0.52, 0.026]} radius={0.04} smoothness={3}>
            <meshPhysicalMaterial
              color="#113b29"
              metalness={0.55}
              roughness={0.16}
              clearcoat={0.95}
              clearcoatRoughness={0.08}
            />
          </RoundedBox>
          <mesh position={[0, 0.06, 0.016]}>
            <circleGeometry args={[0.1, 24]} />
            <meshBasicMaterial color="#ddb653" />
          </mesh>
        </group>

        <mesh position={[0.55, -0.42, -0.25]}>
          <sphereGeometry args={[0.11, 24, 24]} />
          <meshPhysicalMaterial
            color="#ddb653"
            metalness={0.94}
            roughness={0.14}
            clearcoat={0.8}
            emissive="#ddb653"
            emissiveIntensity={0.25}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 03 · UGC VIDEOS
 * Satin Studio LED Ring Light + Bevelled 9:16 Creator Smartphone + Rounded Clapperboard.
 */
export function UgcVideosModel() {
  const clapperRef = useRef<THREE.Group>(null);
  const reelTex = useMemo(() => createUgcReelTexture(), []);

  useEffect(() => {
    return () => {
      reelTex.dispose();
    };
  }, [reelTex]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (clapperRef.current) {
      clapperRef.current.rotation.z = -0.22 + Math.abs(Math.sin(t * 1.3 * motion)) * 0.26;
    }
  });

  return (
    <group>
      {/* Warm Frosted Studio LED Diffuser Ring */}
      <mesh>
        <torusGeometry args={[0.78, 0.048, 24, 80]} />
        <meshStandardMaterial
          color="#fff3d4"
          emissive="#e8c468"
          emissiveIntensity={0.68}
          roughness={0.24}
          metalness={0.15}
        />
      </mesh>
      {/* Matte Anodized Outer Ring Casing */}
      <mesh position={[0, 0, -0.036]}>
        <torusGeometry args={[0.79, 0.056, 18, 72]} />
        <meshPhysicalMaterial color="#131815" metalness={0.86} roughness={0.28} clearcoat={0.5} />
      </mesh>

      {/* Studio Stand Mount Stem & Collar */}
      <mesh position={[0, -0.96, -0.02]}>
        <cylinderGeometry args={[0.03, 0.04, 0.42, 20]} />
        <meshPhysicalMaterial color="#18201c" metalness={0.92} roughness={0.2} clearcoat={0.6} />
      </mesh>

      {/* Bevelled 9:16 Creator Smartphone inside Ring Light */}
      <group position={[0, 0, 0.14]} rotation={[0, -0.14, 0]}>
        <RoundedBox args={[0.56, 1.0, 0.068]} radius={0.055} smoothness={4}>
          <meshPhysicalMaterial
            color="#111613"
            metalness={0.92}
            roughness={0.16}
            clearcoat={0.9}
            clearcoatRoughness={0.08}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.037]}>
          <planeGeometry args={[0.5, 0.93]} />
          <meshBasicMaterial map={reelTex} />
        </mesh>
      </group>

      {/* Bevelled Studio Clapperboard */}
      <group position={[0.74, -0.34, 0.24]} rotation={[0.1, -0.45, 0.12]}>
        <RoundedBox args={[0.48, 0.36, 0.04]} radius={0.022} smoothness={3}>
          <meshPhysicalMaterial color="#121714" metalness={0.65} roughness={0.24} clearcoat={0.7} />
        </RoundedBox>
        <group ref={clapperRef} position={[-0.24, 0.2, 0]}>
          <RoundedBox
            args={[0.48, 0.072, 0.042]}
            radius={0.015}
            smoothness={3}
            position={[0.24, 0.04, 0]}
          >
            <meshPhysicalMaterial
              color="#ddb653"
              metalness={0.92}
              roughness={0.18}
              clearcoat={0.7}
            />
          </RoundedBox>
        </group>
      </group>
    </group>
  );
}

/**
 * 04 · WEBSITE DEVELOPMENT
 * Unibody Bevelled Aluminum Ultrabook + Glossy Responsive Companion Smartphone + UI Glass Tile.
 */
export function WebsiteDevModel() {
  const mobileRef = useRef<THREE.Group>(null);
  const webTex = useMemo(() => createWebsiteScreenTexture(), []);

  useEffect(() => {
    return () => {
      webTex.dispose();
    };
  }, [webTex]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (mobileRef.current) {
      mobileRef.current.position.y = 0.06 + Math.sin(t * 1.4 * motion) * 0.065;
    }
  });

  return (
    <group>
      {/* Unibody Bevelled Aluminum Laptop Base */}
      <RoundedBox
        args={[1.44, 0.052, 0.94]}
        radius={0.022}
        smoothness={4}
        position={[0, -0.38, 0.18]}
        rotation={[0.06, 0, 0]}
      >
        <meshPhysicalMaterial
          color="#171e1a"
          metalness={0.92}
          roughness={0.2}
          clearcoat={0.65}
          clearcoatRoughness={0.15}
        />
      </RoundedBox>
      {/* Subtle Backlit Keyboard Well */}
      <mesh position={[0, -0.351, 0.14]} rotation={[-Math.PI / 2 + 0.06, 0, 0]}>
        <planeGeometry args={[1.18, 0.48]} />
        <meshStandardMaterial
          color="#0a120e"
          emissive="#17a967"
          emissiveIntensity={0.14}
          roughness={0.38}
        />
      </mesh>

      {/* Slim Bevelled Aluminum Display Lid */}
      <group position={[0, 0.14, -0.26]} rotation={[-0.18, 0, 0]}>
        <RoundedBox args={[1.44, 0.92, 0.036]} radius={0.016} smoothness={4}>
          <meshPhysicalMaterial color="#131916" metalness={0.94} roughness={0.16} clearcoat={0.8} />
        </RoundedBox>
        <mesh position={[0, 0.464, 0]}>
          <boxGeometry args={[1.38, 0.01, 0.038]} />
          <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.14} />
        </mesh>
        <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[1.34, 0.84]} />
          <meshBasicMaterial map={webTex} />
        </mesh>
        <mesh position={[0, 0, 0.023]}>
          <planeGeometry args={[1.34, 0.84]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.05}
            roughness={0.04}
            clearcoat={1}
          />
        </mesh>
      </group>

      {/* Bevelled Companion Mobile Viewport */}
      <group ref={mobileRef} position={[0.78, 0.06, 0.34]} rotation={[0, -0.45, 0]}>
        <RoundedBox args={[0.36, 0.68, 0.042]} radius={0.036} smoothness={4}>
          <meshPhysicalMaterial color="#101512" metalness={0.92} roughness={0.16} clearcoat={0.9} />
        </RoundedBox>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.31, 0.61]} />
          <meshStandardMaterial
            color="#113b29"
            emissive="#17a967"
            emissiveIntensity={0.2}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 0.15, 0.028]}>
          <planeGeometry args={[0.21, 0.13]} />
          <meshBasicMaterial color="#ddb653" />
        </mesh>
      </group>

      {/* Bevelled Satin Gold UI Card */}
      <RoundedBox
        args={[0.36, 0.24, 0.026]}
        radius={0.022}
        smoothness={3}
        position={[-0.78, 0.34, 0.28]}
        rotation={[0.1, 0.35, 0]}
      >
        <meshPhysicalMaterial color="#ddb653" metalness={0.92} roughness={0.18} clearcoat={0.8} />
      </RoundedBox>
    </group>
  );
}

/**
 * 05 · BRAND EVENTS
 * Architectural Satin-Stone Launch Stage + Soft Volumetric Spotlights + Gold Arch + Bevelled VIP Pass.
 */
export function BrandEventsModel() {
  const spotLeftRef = useRef<THREE.Mesh>(null);
  const spotRightRef = useRef<THREE.Mesh>(null);
  const vipRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (spotLeftRef.current) {
      spotLeftRef.current.rotation.z = -0.36 + Math.sin(t * 0.95 * motion) * 0.15;
    }
    if (spotRightRef.current) {
      spotRightRef.current.rotation.z = 0.36 - Math.cos(t * 0.95 * motion) * 0.15;
    }
    if (vipRef.current) {
      vipRef.current.position.y = 0.42 + Math.sin(t * 1.25 * motion) * 0.06;
      vipRef.current.rotation.y = Math.sin(t * 0.8 * motion) * 0.3;
    }
  });

  return (
    <group>
      <mesh position={[0, -0.56, 0]}>
        <cylinderGeometry args={[0.96, 1.04, 0.12, 48]} />
        <meshPhysicalMaterial color="#101512" metalness={0.86} roughness={0.22} clearcoat={0.7} />
      </mesh>
      <mesh position={[0, -0.48, 0]}>
        <cylinderGeometry args={[0.74, 0.78, 0.07, 48]} />
        <meshPhysicalMaterial color="#17201b" metalness={0.9} roughness={0.18} clearcoat={0.85} />
      </mesh>
      <mesh position={[0, -0.495, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.96, 0.014, 14, 64]} />
        <meshPhysicalMaterial
          color="#17a967"
          emissive="#17a967"
          emissiveIntensity={0.45}
          metalness={0.9}
          roughness={0.15}
        />
      </mesh>

      <mesh position={[0, -0.44, -0.34]}>
        <torusGeometry args={[0.88, 0.028, 16, 64, Math.PI]} />
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.14}
          clearcoat={0.85}
          emissive="#ddb653"
          emissiveIntensity={0.22}
        />
      </mesh>
      <mesh position={[0, -0.44, -0.34]}>
        <torusGeometry args={[0.68, 0.018, 16, 64, Math.PI]} />
        <meshPhysicalMaterial
          color="#17a967"
          metalness={0.9}
          roughness={0.18}
          emissive="#17a967"
          emissiveIntensity={0.28}
        />
      </mesh>

      {/* Soft Realistic Stage Spotlights */}
      <mesh ref={spotLeftRef} position={[-0.45, 0.16, -0.05]} rotation={[0, 0, -0.36]}>
        <coneGeometry args={[0.42, 1.35, 24, 1, true]} />
        <meshBasicMaterial
          color="#ddb653"
          transparent
          opacity={0.11}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={spotRightRef} position={[0.45, 0.16, -0.05]} rotation={[0, 0, 0.36]}>
        <coneGeometry args={[0.42, 1.35, 24, 1, true]} />
        <meshBasicMaterial
          color="#17a967"
          transparent
          opacity={0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Bevelled Brushed-Gold VIP Event Pass */}
      <group ref={vipRef} position={[0, 0.42, 0.1]}>
        <RoundedBox args={[0.38, 0.52, 0.028]} radius={0.036} smoothness={4}>
          <meshPhysicalMaterial color="#ddb653" metalness={0.95} roughness={0.15} clearcoat={0.9} />
        </RoundedBox>
        <mesh position={[0, 0.06, 0.016]}>
          <circleGeometry args={[0.088, 24]} />
          <meshBasicMaterial color="#0b0c0b" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 06 · GRAPHIC DESIGNING
 * Bevelled Pantone-Style Brand Swatch Fan + Clearcoat Brushed-Gold Pen Nib + Sleek Vector Bezier Curve.
 */
export function GraphicDesignModel() {
  const penRef = useRef<THREE.Group>(null);

  const bezierGeo = useMemo(() => {
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(-0.78, -0.25, 0.25),
      new THREE.Vector3(-0.35, 0.65, 0.35),
      new THREE.Vector3(0.35, -0.55, 0.25),
      new THREE.Vector3(0.78, 0.38, 0.15)
    );
    return new THREE.TubeGeometry(curve, 48, 0.018, 10, false);
  }, []);

  useEffect(() => {
    return () => {
      bezierGeo.dispose();
    };
  }, [bezierGeo]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (penRef.current) {
      penRef.current.position.y = 0.24 + Math.sin(t * 1.35 * motion) * 0.06;
    }
  });

  const swatches = [
    { color: '#0c0f0d', rot: -0.44, z: -0.08 },
    { color: '#113b29', rot: -0.22, z: -0.04 },
    { color: '#17a967', rot: 0.0, z: 0.0 },
    { color: '#ddb653', rot: 0.22, z: 0.04 },
    { color: '#f5f5f0', rot: 0.44, z: 0.08 },
  ];

  return (
    <group>
      <group position={[-0.12, -0.25, -0.18]}>
        {swatches.map((sw, idx) => (
          <group key={idx} rotation={[0, 0, sw.rot]} position={[0, 0, sw.z]}>
            <RoundedBox
              args={[0.34, 0.86, 0.024]}
              radius={0.026}
              smoothness={3}
              position={[0, 0.36, 0]}
            >
              <meshPhysicalMaterial
                color={sw.color}
                metalness={sw.color === '#ddb653' ? 0.92 : 0.32}
                roughness={0.22}
                clearcoat={0.75}
                clearcoatRoughness={0.14}
              />
            </RoundedBox>
          </group>
        ))}
        <mesh position={[0, -0.02, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.048, 0.048, 0.04, 20]} />
          <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.12} clearcoat={0.8} />
        </mesh>
      </group>

      <group ref={penRef} position={[0.44, 0.24, 0.24]} rotation={[0.15, -0.25, -0.58]}>
        <mesh position={[0, -0.26, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.165, 0.44, 4]} />
          <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.12} clearcoat={0.9} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.105, 0.125, 0.62, 24]} />
          <meshPhysicalMaterial
            color="#111613"
            metalness={0.9}
            roughness={0.16}
            clearcoat={0.95}
            clearcoatRoughness={0.08}
          />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.056, 24]} />
          <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.14} clearcoat={0.8} />
        </mesh>
      </group>

      <mesh geometry={bezierGeo}>
        <meshPhysicalMaterial
          color="#17a967"
          emissive="#17a967"
          emissiveIntensity={0.35}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>
      {[
        [-0.78, -0.25, 0.25],
        [0.78, 0.38, 0.15],
      ].map(([x, y, z], idx) => (
        <RoundedBox
          key={idx}
          args={[0.088, 0.088, 0.088]}
          radius={0.018}
          smoothness={2}
          position={[x, y, z]}
        >
          <meshPhysicalMaterial
            color="#ddb653"
            emissive="#ddb653"
            emissiveIntensity={0.35}
            metalness={0.95}
            roughness={0.15}
          />
        </RoundedBox>
      ))}
    </group>
  );
}
