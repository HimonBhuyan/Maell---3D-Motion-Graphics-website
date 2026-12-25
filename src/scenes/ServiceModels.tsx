import { useEffect, useMemo, useRef } from 'react';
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

    // Top app header
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(36, 46, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('maello_growth', 54, 54);

    // Stories row (5 circular story rings)
    for (let i = 0; i < 5; i++) {
      const cx = 44 + i * 68;
      ctx.strokeStyle = i % 2 === 0 ? '#ddb653' : '#17a967';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, 114, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? '#113b29' : '#181e1a';
      ctx.beginPath();
      ctx.arc(cx, 114, 19, 0, Math.PI * 2);
      ctx.fill();
    }

    // Featured main post card
    const grad = ctx.createLinearGradient(24, 162, 336, 442);
    grad.addColorStop(0, '#113b29');
    grad.addColorStop(1, '#0c120f');
    ctx.fillStyle = grad;
    ctx.fillRect(24, 162, 312, 286);

    // Concentric motif inside post
    ctx.strokeStyle = 'rgba(221,182,83,0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(245, 250, 72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(245, 250, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('Beyond', 44, 340);
    ctx.fillStyle = '#ddb653';
    ctx.font = 'italic bold 30px Georgia, serif';
    ctx.fillText('ordinary.', 44, 378);

    // Action icons row (heart, comment, share)
    ctx.fillStyle = '#17a967';
    ctx.beginPath();
    ctx.arc(42, 474, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(76, 474, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245,245,240,0.45)';
    ctx.fillRect(24, 502, 210, 10);
    ctx.fillRect(24, 522, 150, 8);

    // Bottom 3-column grid preview
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 1 ? '#113b29' : '#161b17';
      ctx.fillRect(24 + i * 106, 558, 98, 126);
      ctx.strokeStyle = 'rgba(221,182,83,0.3)';
      ctx.strokeRect(24 + i * 106, 558, 98, 126);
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

    // Camera viewfinder corner brackets
    ctx.strokeStyle = 'rgba(221,182,83,0.75)';
    ctx.lineWidth = 3;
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
    ctx.arc(54, 60, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('REC  9:16 REEL', 70, 66);

    // Center play/hook ring
    ctx.strokeStyle = '#ddb653';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(180, 290, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#17a967';
    ctx.beginPath();
    ctx.moveTo(166, 266);
    ctx.lineTo(206, 290);
    ctx.lineTo(166, 314);
    ctx.closePath();
    ctx.fill();

    // Right sidebar reel action dots
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 0 ? '#ddb653' : 'rgba(245,245,240,0.75)';
      ctx.beginPath();
      ctx.arc(316, 395 + i * 52, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    // Audio waveform & hook caption bar
    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('SCROLL-STOPPING HOOK', 36, 515);
    for (let i = 0; i < 16; i++) {
      const h = 10 + ((i * 19) % 28);
      ctx.fillStyle = i % 2 === 0 ? '#17a967' : '#ddb653';
      ctx.fillRect(36 + i * 16, 568 - h, 8, h);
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
    ctx.fillRect(0, 0, 640, 38);
    ['#ddb653', '#17a967', '#3b4a41'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(24 + i * 18, 19, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#0b0e0c';
    ctx.fillRect(100, 9, 440, 20);

    // Hero web layout inside viewport
    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('MOBILE-FIRST · BUILT TO CONVERT', 44, 92);

    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('Maello Web', 44, 146);

    ctx.fillStyle = '#17a967';
    ctx.fillRect(44, 174, 138, 34);
    ctx.fillStyle = '#080a08';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('LAUNCH SITE →', 60, 196);

    // Right side visual preview card inside browser
    const g = ctx.createLinearGradient(350, 64, 596, 250);
    g.addColorStop(0, '#113b29');
    g.addColorStop(1, '#0d1410');
    ctx.fillStyle = g;
    ctx.fillRect(350, 64, 246, 172);
    ctx.strokeStyle = '#ddb653';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(473, 150, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(473, 150, 20, 0, Math.PI * 2);
    ctx.fill();

    // Bottom 3 feature UI cards
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#131815';
      ctx.fillRect(44 + i * 190, 266, 172, 98);
      ctx.strokeStyle = 'rgba(221,182,83,0.35)';
      ctx.strokeRect(44 + i * 190, 266, 172, 98);
      ctx.fillStyle = i === 0 ? '#17a967' : '#ddb653';
      ctx.fillRect(60 + i * 190, 286, 42, 6);
      ctx.fillStyle = 'rgba(245,245,240,0.45)';
      ctx.fillRect(60 + i * 190, 308, 128, 8);
      ctx.fillRect(60 + i * 190, 326, 98, 8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * 01 · PERFORMANCE MARKETING
 * 3D Ascending Growth Bar Chart + Sweeping Gold ROAS Curve + Precision Target Reticle.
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
      curveGeo: new THREE.TubeGeometry(curve, 48, 0.024, 10, false),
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
      reticleRef.current.rotation.z += delta * 0.55 * motion;
    }
    barsRef.current.forEach((bar, i) => {
      if (!bar) return;
      const baseH = 0.28 + i * 0.22;
      const pulse = Math.sin(t * 1.8 * motion - i * 0.55) * 0.04;
      bar.scale.y = baseH + pulse;
      bar.position.y = -0.52 + (baseH + pulse) * 0.5;
    });
  });

  return (
    <group>
      {/* Sleek angled obsidian base platform */}
      <mesh position={[0, -0.58, 0]}>
        <boxGeometry args={[1.58, 0.08, 0.72]} />
        <meshStandardMaterial color="#101512" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.535, 0]}>
        <boxGeometry args={[1.6, 0.014, 0.74]} />
        <meshStandardMaterial
          color="#ddb653"
          metalness={0.95}
          roughness={0.15}
          emissive="#ddb653"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Translucent glass chart backdrop */}
      <mesh position={[0, 0.08, -0.18]}>
        <boxGeometry args={[1.52, 1.18, 0.03]} />
        <meshStandardMaterial
          color="#0a1f16"
          metalness={0.6}
          roughness={0.18}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* 5 Ascending Performance Columns */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          position={[-0.56 + i * 0.28, -0.3, 0]}
        >
          <boxGeometry args={[0.17, 1, 0.17]} />
          <meshStandardMaterial
            color={i === 4 ? '#ddb653' : '#17a967'}
            metalness={0.86}
            roughness={0.16}
            emissive={i === 4 ? '#ddb653' : '#17a967'}
            emissiveIntensity={i === 4 ? 0.45 : 0.28}
          />
        </mesh>
      ))}

      {/* Glowing Golden Upward Trend Curve + Arrowhead */}
      <mesh geometry={curveGeo}>
        <meshStandardMaterial
          color="#ddb653"
          metalness={0.95}
          roughness={0.14}
          emissive="#ddb653"
          emissiveIntensity={0.65}
        />
      </mesh>
      <mesh position={[arrowPos.x + 0.03, arrowPos.y + 0.03, arrowPos.z]} rotation={[0, 0, -0.68]}>
        <coneGeometry args={[0.068, 0.16, 12]} />
        <meshStandardMaterial
          color="#f7de90"
          emissive="#ddb653"
          emissiveIntensity={0.75}
          metalness={0.9}
          roughness={0.12}
        />
      </mesh>

      {/* Precision Ad-Targeting Bullseye Reticle floating top-left */}
      <group ref={reticleRef} position={[-0.45, 0.44, 0.22]}>
        <mesh>
          <torusGeometry args={[0.24, 0.015, 16, 48]} />
          <meshStandardMaterial
            color="#ddb653"
            emissive="#ddb653"
            emissiveIntensity={0.55}
            metalness={0.95}
            roughness={0.15}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[0.13, 0.012, 16, 36]} />
          <meshStandardMaterial
            color="#17a967"
            emissive="#17a967"
            emissiveIntensity={0.6}
            metalness={0.9}
            roughness={0.18}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial color="#f8e39e" emissive="#ddb653" emissiveIntensity={0.9} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 02 · SOCIAL MEDIA MANAGEMENT
 * 3D Obsidian Smartphone with Live Social Feed Screen + Orbiting 3D Heart, Post Cards & Notification Dot.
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
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 4,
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
      orbitRef.current.rotation.y += delta * 0.45 * motion;
    }
  });

  return (
    <group>
      {/* Titanium Smartphone Body */}
      <mesh>
        <boxGeometry args={[0.76, 1.48, 0.085]} />
        <meshStandardMaterial color="#121714" metalness={0.94} roughness={0.18} />
      </mesh>
      {/* Gold Chamfer Rim */}
      <mesh>
        <boxGeometry args={[0.785, 1.505, 0.055]} />
        <meshStandardMaterial
          color="#ddb653"
          metalness={0.95}
          roughness={0.16}
          emissive="#ddb653"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Crisp Live Social Media Feed Screen */}
      <mesh position={[0, 0, 0.046]}>
        <planeGeometry args={[0.7, 1.4]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>

      {/* Realistic Rear Camera Array on Back of Smartphone */}
      <group position={[-0.17, 0.48, -0.055]}>
        <mesh>
          <boxGeometry args={[0.28, 0.28, 0.03]} />
          <meshStandardMaterial color="#0b0e0c" metalness={0.95} roughness={0.12} />
        </mesh>
        {[
          [-0.06, 0.06],
          [-0.06, -0.06],
          [0.06, 0.0],
        ].map(([cx, cy], idx) => (
          <mesh key={idx} position={[cx, cy, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.02, 20]} />
            <meshStandardMaterial color="#ddb653" metalness={0.95} roughness={0.15} />
          </mesh>
        ))}
      </group>

      {/* Orbiting Engagement Elements: 3D Heart, Story Cards & Notification Pulse */}
      <group ref={orbitRef}>
        <mesh geometry={heartGeo} position={[0.68, 0.34, 0.24]} rotation={[0, -0.4, 0]}>
          <meshStandardMaterial
            color="#17a967"
            metalness={0.7}
            roughness={0.2}
            emissive="#17a967"
            emissiveIntensity={0.6}
          />
        </mesh>

        {/* Floating Social Post Card 1 */}
        <group position={[-0.7, -0.18, 0.22]} rotation={[0.1, 0.4, 0.08]}>
          <mesh>
            <boxGeometry args={[0.42, 0.52, 0.022]} />
            <meshStandardMaterial
              color="#113b29"
              metalness={0.75}
              roughness={0.22}
              emissive="#17a967"
              emissiveIntensity={0.25}
            />
          </mesh>
          <mesh position={[0, 0.06, 0.015]}>
            <circleGeometry args={[0.11, 24]} />
            <meshBasicMaterial color="#ddb653" />
          </mesh>
        </group>

        {/* Floating Notification Bubble */}
        <mesh position={[0.55, -0.42, -0.25]}>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial
            color="#ddb653"
            metalness={0.9}
            roughness={0.15}
            emissive="#ddb653"
            emissiveIntensity={0.55}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 03 · UGC VIDEOS
 * Glowing Creator Studio Ring Light + Vertical 9:16 Reel Recording Phone + Floating Clapperboard.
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
      clapperRef.current.rotation.z = -0.22 + Math.abs(Math.sin(t * 1.4 * motion)) * 0.28;
    }
  });

  return (
    <group>
      {/* Illuminated Creator Ring Light */}
      <mesh>
        <torusGeometry args={[0.78, 0.055, 24, 80]} />
        <meshStandardMaterial
          color="#fff4d2"
          emissive="#ddb653"
          emissiveIntensity={1.1}
          roughness={0.15}
          metalness={0.2}
        />
      </mesh>
      {/* Dark Matte Outer Ring Housing */}
      <mesh position={[0, 0, -0.04]}>
        <torusGeometry args={[0.79, 0.062, 16, 72]} />
        <meshStandardMaterial color="#121614" metalness={0.9} roughness={0.28} />
      </mesh>

      {/* Studio Stand Mount Stem */}
      <mesh position={[0, -0.96, -0.02]}>
        <cylinderGeometry args={[0.032, 0.042, 0.42, 16]} />
        <meshStandardMaterial color="#18201c" metalness={0.94} roughness={0.2} />
      </mesh>

      {/* Vertical 9:16 Creator Smartphone Centered in Ring Light */}
      <group position={[0, 0, 0.14]} rotation={[0, -0.14, 0]}>
        <mesh>
          <boxGeometry args={[0.56, 1.0, 0.065]} />
          <meshStandardMaterial color="#111613" metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[0.51, 0.94]} />
          <meshBasicMaterial map={reelTex} />
        </mesh>
      </group>

      {/* Floating Miniature Studio Clapperboard */}
      <group position={[0.74, -0.34, 0.24]} rotation={[0.1, -0.45, 0.12]}>
        <mesh>
          <boxGeometry args={[0.48, 0.36, 0.04]} />
          <meshStandardMaterial color="#111512" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Articulated Clapper Arm */}
        <group ref={clapperRef} position={[-0.24, 0.2, 0]}>
          <mesh position={[0.24, 0.04, 0]}>
            <boxGeometry args={[0.48, 0.075, 0.042]} />
            <meshStandardMaterial
              color="#ddb653"
              metalness={0.9}
              roughness={0.2}
              emissive="#ddb653"
              emissiveIntensity={0.35}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * 04 · WEBSITE DEVELOPMENT
 * Sculpted 3D Ultrabook Laptop displaying Responsive Maello UI + Floating Mobile Viewport & UI Blocks.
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
      mobileRef.current.position.y = 0.06 + Math.sin(t * 1.6 * motion) * 0.08;
    }
  });

  return (
    <group>
      {/* Ultrabook Anodized Base Deck */}
      <mesh position={[0, -0.38, 0.18]} rotation={[0.06, 0, 0]}>
        <boxGeometry args={[1.42, 0.055, 0.94]} />
        <meshStandardMaterial color="#161d19" metalness={0.94} roughness={0.18} />
      </mesh>
      {/* Subtle Illuminated Keyboard Recess */}
      <mesh position={[0, -0.348, 0.14]} rotation={[-Math.PI / 2 + 0.06, 0, 0]}>
        <planeGeometry args={[1.18, 0.48]} />
        <meshStandardMaterial
          color="#0a120e"
          emissive="#17a967"
          emissiveIntensity={0.22}
          roughness={0.4}
        />
      </mesh>

      {/* Angled Laptop Display Lid */}
      <group position={[0, 0.14, -0.26]} rotation={[-0.18, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.42, 0.92, 0.042]} />
          <meshStandardMaterial color="#131916" metalness={0.95} roughness={0.16} />
        </mesh>
        {/* Gold Top Hairline Trim */}
        <mesh position={[0, 0.465, 0]}>
          <boxGeometry args={[1.42, 0.012, 0.044]} />
          <meshStandardMaterial color="#ddb653" metalness={0.95} roughness={0.14} />
        </mesh>
        {/* Crisp Browser UI Viewport */}
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[1.34, 0.84]} />
          <meshBasicMaterial map={webTex} />
        </mesh>
      </group>

      {/* Floating Responsive Mobile Companion Viewport */}
      <group ref={mobileRef} position={[0.78, 0.06, 0.34]} rotation={[0, -0.45, 0]}>
        <mesh>
          <boxGeometry args={[0.36, 0.68, 0.04]} />
          <meshStandardMaterial color="#101512" metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0, 0.023]}>
          <planeGeometry args={[0.31, 0.62]} />
          <meshStandardMaterial
            color="#113b29"
            emissive="#17a967"
            emissiveIntensity={0.35}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0.16, 0.028]}>
          <planeGeometry args={[0.22, 0.14]} />
          <meshBasicMaterial color="#ddb653" />
        </mesh>
      </group>

      {/* Floating Translucent UI Component Glass Cards */}
      <mesh position={[-0.78, 0.34, 0.28]} rotation={[0.1, 0.35, 0]}>
        <boxGeometry args={[0.36, 0.24, 0.025]} />
        <meshStandardMaterial
          color="#ddb653"
          metalness={0.9}
          roughness={0.18}
          emissive="#ddb653"
          emissiveIntensity={0.35}
        />
      </mesh>
    </group>
  );
}

/**
 * 05 · BRAND EVENTS
 * Architectural Luxury Launch Stage + Sweeping Volumetric Spotlights + Concentric Stage Arch + VIP Pass.
 */
export function BrandEventsModel() {
  const spotLeftRef = useRef<THREE.Mesh>(null);
  const spotRightRef = useRef<THREE.Mesh>(null);
  const vipRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (spotLeftRef.current) {
      spotLeftRef.current.rotation.z = -0.36 + Math.sin(t * 1.1 * motion) * 0.16;
    }
    if (spotRightRef.current) {
      spotRightRef.current.rotation.z = 0.36 - Math.cos(t * 1.1 * motion) * 0.16;
    }
    if (vipRef.current) {
      vipRef.current.position.y = 0.42 + Math.sin(t * 1.4 * motion) * 0.07;
      vipRef.current.rotation.y = Math.sin(t * 0.9 * motion) * 0.35;
    }
  });

  return (
    <group>
      {/* Tiered Circular Event Launch Stage */}
      <mesh position={[0, -0.56, 0]}>
        <cylinderGeometry args={[0.96, 1.05, 0.12, 48]} />
        <meshStandardMaterial color="#101512" metalness={0.92} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.48, 0]}>
        <cylinderGeometry args={[0.74, 0.78, 0.07, 48]} />
        <meshStandardMaterial color="#161f1a" metalness={0.94} roughness={0.18} />
      </mesh>
      {/* Illuminated Emerald Stage Floor Rim */}
      <mesh position={[0, -0.495, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.96, 0.016, 14, 64]} />
        <meshStandardMaterial
          color="#17a967"
          emissive="#17a967"
          emissiveIntensity={0.8}
          metalness={0.9}
          roughness={0.15}
        />
      </mesh>

      {/* Concentric Golden Brand Activation Stage Arch */}
      <mesh position={[0, -0.44, -0.34]}>
        <torusGeometry args={[0.88, 0.032, 16, 64, Math.PI]} />
        <meshStandardMaterial
          color="#ddb653"
          metalness={0.95}
          roughness={0.14}
          emissive="#ddb653"
          emissiveIntensity={0.45}
        />
      </mesh>
      <mesh position={[0, -0.44, -0.34]}>
        <torusGeometry args={[0.68, 0.02, 16, 64, Math.PI]} />
        <meshStandardMaterial
          color="#17a967"
          metalness={0.9}
          roughness={0.18}
          emissive="#17a967"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Sweeping Translucent Volumetric Stage Spotlights */}
      <mesh ref={spotLeftRef} position={[-0.45, 0.16, -0.05]} rotation={[0, 0, -0.36]}>
        <coneGeometry args={[0.42, 1.35, 24, 1, true]} />
        <meshBasicMaterial
          color="#ddb653"
          transparent
          opacity={0.16}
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
          opacity={0.15}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Floating Central Glowing Product/Launch Pedestal + VIP Invite Pass */}
      <group ref={vipRef} position={[0, 0.42, 0.1]}>
        <mesh>
          <boxGeometry args={[0.38, 0.52, 0.025]} />
          <meshStandardMaterial
            color="#ddb653"
            metalness={0.94}
            roughness={0.15}
            emissive="#ddb653"
            emissiveIntensity={0.35}
          />
        </mesh>
        <mesh position={[0, 0.06, 0.016]}>
          <circleGeometry args={[0.09, 24]} />
          <meshBasicMaterial color="#0b0c0b" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 06 · GRAPHIC DESIGNING
 * Sculpted Luxury Vector Pen Nib + Fanned Brand Palette Swatches + 3D Bezier Curve with Anchor Handles.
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
    return new THREE.TubeGeometry(curve, 48, 0.02, 10, false);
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
      penRef.current.position.y = 0.24 + Math.sin(t * 1.5 * motion) * 0.07;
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
      {/* Fanned Brand Identity Color Swatch Deck */}
      <group position={[-0.12, -0.25, -0.18]}>
        {swatches.map((sw, idx) => (
          <group key={idx} rotation={[0, 0, sw.rot]} position={[0, 0, sw.z]}>
            <mesh position={[0, 0.36, 0]}>
              <boxGeometry args={[0.34, 0.86, 0.022]} />
              <meshStandardMaterial
                color={sw.color}
                metalness={sw.color === '#ddb653' ? 0.92 : 0.4}
                roughness={0.22}
                emissive={sw.color === '#17a967' || sw.color === '#ddb653' ? sw.color : '#000000'}
                emissiveIntensity={0.22}
              />
            </mesh>
          </group>
        ))}
        {/* Brass Swatch Pivot Rivet */}
        <mesh position={[0, -0.02, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.04, 20]} />
          <meshStandardMaterial color="#ddb653" metalness={0.96} roughness={0.14} />
        </mesh>
      </group>

      {/* Sculpted Luxury Brushed-Gold Vector Pen Nib */}
      <group ref={penRef} position={[0.44, 0.24, 0.24]} rotation={[0.15, -0.25, -0.58]}>
        {/* Tapered Nib Cone */}
        <mesh position={[0, -0.26, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.17, 0.44, 4]} />
          <meshStandardMaterial
            color="#ddb653"
            metalness={0.96}
            roughness={0.12}
            emissive="#ddb653"
            emissiveIntensity={0.3}
          />
        </mesh>
        {/* Obsidian Barrel Shaft */}
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.11, 0.13, 0.62, 20]} />
          <meshStandardMaterial color="#111613" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Gold Collar Ring */}
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 0.06, 20]} />
          <meshStandardMaterial color="#ddb653" metalness={0.96} roughness={0.14} />
        </mesh>
      </group>

      {/* Floating 3D Vector Bezier Curve + Anchor Node Handles */}
      <mesh geometry={bezierGeo}>
        <meshStandardMaterial
          color="#17a967"
          emissive="#17a967"
          emissiveIntensity={0.65}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>
      {[
        [-0.78, -0.25, 0.25],
        [0.78, 0.38, 0.15],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <boxGeometry args={[0.09, 0.09, 0.09]} />
          <meshStandardMaterial
            color="#ddb653"
            emissive="#ddb653"
            emissiveIntensity={0.65}
            metalness={0.95}
            roughness={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}
