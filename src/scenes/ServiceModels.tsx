import { useEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollStore } from '../hooks/useScrollProgress';
import { getPbrTextures } from '../utils/pbrTextures';

/* ============================================================================
 * HIGH-DPI PROCEDURAL STUDIO TEXTURES (ZERO EXTERNAL BROKEN ASSETS)
 * ============================================================================ */

function makeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createAnalyticsDisplayTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#070b09';
    ctx.fillRect(0, 0, 640, 420);

    // Subtle analytics grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = 80; y <= 340; y += 52) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(600, y);
      ctx.stroke();
    }

    // Header bar
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(48, 38, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('MAELLO ADS STUDIO · PERFORMANCE TRACKING', 66, 44);

    // Platform category pills (no invented numbers)
    ['META ADS', 'GOOGLE ADS', 'YOUTUBE', 'ROAS', 'CPA', 'CTR'].forEach((tag, i) => {
      const tx = 40 + i * 94;
      ctx.fillStyle = i < 3 ? 'rgba(23,169,103,0.18)' : 'rgba(221,182,83,0.16)';
      ctx.beginPath();
      ctx.roundRect(tx, 62, 86, 24, 12);
      ctx.fill();
      ctx.fillStyle = i < 3 ? '#4ee69f' : '#ddb653';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText(tag, tx + 12, 78);
    });

    // Smooth translucent area fill under trend curve
    const grad = ctx.createLinearGradient(0, 120, 0, 355);
    grad.addColorStop(0, 'rgba(23,169,103,0.36)');
    grad.addColorStop(1, 'rgba(23,169,103,0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(48, 350);
    ctx.lineTo(48, 305);
    ctx.bezierCurveTo(180, 290, 260, 245, 360, 210);
    ctx.bezierCurveTo(450, 178, 510, 145, 588, 118);
    ctx.lineTo(588, 350);
    ctx.closePath();
    ctx.fill();

    // Glowing trend stroke
    ctx.strokeStyle = '#ddb653';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(48, 305);
    ctx.bezierCurveTo(180, 290, 260, 245, 360, 210);
    ctx.bezierCurveTo(450, 178, 510, 145, 588, 118);
    ctx.stroke();

    // Bottom axis caption
    ctx.fillStyle = 'rgba(245,245,240,0.45)';
    ctx.font = '11px sans-serif';
    ctx.fillText('AUDIT', 48, 382);
    ctx.fillText('BUILD', 208, 382);
    ctx.fillText('TEST & OPTIMISE', 350, 382);
    ctx.fillText('SCALE', 540, 382);
  }
  return makeTexture(c);
}

function createSocialFeedTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 400;
  c.height = 800;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#070908';
    ctx.fillRect(0, 0, 400, 800);

    // Status bar + Dynamic Island pill
    ctx.fillStyle = 'rgba(245,245,240,0.7)';
    ctx.font = '600 14px sans-serif';
    ctx.fillText('9:41', 30, 34);
    ctx.fillStyle = '#020302';
    ctx.beginPath();
    ctx.roundRect(145, 16, 110, 26, 13);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.stroke();

    // App bar
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(38, 76, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 23px Georgia, serif';
    ctx.fillText('maello_growth', 56, 84);

    // Story ring highlights
    for (let i = 0; i < 5; i++) {
      const cx = 48 + i * 76;
      ctx.strokeStyle = i % 2 === 0 ? '#ddb653' : '#17a967';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, 146, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? '#113b29' : '#171d19';
      ctx.beginPath();
      ctx.arc(cx, 146, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main high-contrast editorial post
    const grad = ctx.createLinearGradient(24, 196, 376, 510);
    grad.addColorStop(0, '#123e2b');
    grad.addColorStop(1, '#090e0b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(24, 196, 352, 316, 18);
    ctx.fill();

    ctx.strokeStyle = 'rgba(221,182,83,0.48)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(280, 290, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(280, 290, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('Beyond', 46, 392);
    ctx.fillStyle = '#ddb653';
    ctx.font = 'italic bold 34px Georgia, serif';
    ctx.fillText('ordinary.', 46, 434);

    // Engagement row
    ctx.fillStyle = '#17a967';
    ctx.beginPath();
    ctx.arc(44, 542, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(80, 542, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245,245,240,0.45)';
    ctx.fillRect(24, 570, 230, 9);
    ctx.fillRect(24, 588, 160, 7);

    // Bottom 3-column Instagram grid
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 1 ? '#113b29' : '#141916';
      ctx.beginPath();
      ctx.roundRect(24 + i * 119, 622, 110, 146, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(221,182,83,0.28)';
      ctx.stroke();
    }
  }
  return makeTexture(c);
}

function createSocialCardMiniTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 320);
    grad.addColorStop(0, '#123e2b');
    grad.addColorStop(1, '#090c0a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = 'rgba(221,182,83,0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 300);

    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('MONTHLY CONTENT', 24, 44);
    ctx.strokeStyle = '#17a967';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(128, 148, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ddb653';
    ctx.beginPath();
    ctx.arc(128, 148, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('Reels & Posts', 24, 266);
  }
  return makeTexture(c);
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

    // Viewfinder brackets
    ctx.strokeStyle = 'rgba(221,182,83,0.8)';
    ctx.lineWidth = 2.5;
    const m = 22;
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

    // REC indicator
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(52, 58, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('REC  9:16 REEL', 68, 64);

    // Play hook circle
    ctx.strokeStyle = '#ddb653';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(180, 290, 50, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#17a967';
    ctx.beginPath();
    ctx.moveTo(166, 268);
    ctx.lineTo(204, 290);
    ctx.lineTo(166, 312);
    ctx.closePath();
    ctx.fill();

    // Audio waveform bars
    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('SCROLL-STOPPING HOOK', 36, 515);
    for (let i = 0; i < 16; i++) {
      const h = 10 + ((i * 19) % 28);
      ctx.fillStyle = i % 2 === 0 ? '#17a967' : '#ddb653';
      ctx.fillRect(36 + i * 16, 568 - h, 7, h);
    }
  }
  return makeTexture(c);
}

function createClapperTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 240;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0c100e';
    ctx.fillRect(0, 0, 320, 240);
    ctx.strokeStyle = 'rgba(221,182,83,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 304, 224);

    // Slate horizontal rule lines
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(22, 84);
    ctx.lineTo(298, 84);
    ctx.moveTo(22, 152);
    ctx.lineTo(298, 152);
    ctx.stroke();

    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('MAELLO STUDIO', 26, 54);

    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('PROD: UGC REELS', 26, 118);
    ctx.fillText('SCENE 03   ·   TAKE 01', 26, 190);
  }
  return makeTexture(c);
}

function createClapperStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 60;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0c100e';
    ctx.fillRect(0, 0, 320, 60);
    ctx.fillStyle = '#ddb653';
    for (let x = -40; x < 340; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.lineTo(x + 28, 0);
      ctx.lineTo(x + 56, 0);
      ctx.lineTo(x + 28, 60);
      ctx.closePath();
      ctx.fill();
    }
  }
  return makeTexture(c);
}

function createWebsiteScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#080b09';
    ctx.fillRect(0, 0, 640, 400);

    // Browser chrome
    ctx.fillStyle = '#131916';
    ctx.fillRect(0, 0, 640, 36);
    ['#ddb653', '#17a967', '#3b4a41'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(24 + i * 18, 18, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#090c0a';
    ctx.beginPath();
    ctx.roundRect(100, 9, 440, 18, 9);
    ctx.fill();

    // Hero web layout
    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('FAST · MOBILE-FIRST · BUILT TO CONVERT', 44, 90);
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('Maello Web', 44, 144);
    ctx.fillStyle = '#17a967';
    ctx.beginPath();
    ctx.roundRect(44, 174, 142, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#080a08';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('EXPLORE BUILD →', 58, 196);

    const g = ctx.createLinearGradient(350, 64, 596, 240);
    g.addColorStop(0, '#113b29');
    g.addColorStop(1, '#0b110d');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(350, 64, 246, 174, 14);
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

    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#121714';
      ctx.beginPath();
      ctx.roundRect(44 + i * 190, 266, 172, 98, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(221,182,83,0.3)';
      ctx.stroke();
      ctx.fillStyle = i === 0 ? '#17a967' : '#ddb653';
      ctx.fillRect(60 + i * 190, 286, 42, 5);
      ctx.fillStyle = 'rgba(245,245,240,0.42)';
      ctx.fillRect(60 + i * 190, 308, 128, 7);
      ctx.fillRect(60 + i * 190, 326, 98, 7);
    }
  }
  return makeTexture(c);
}

function createKeyboardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0e1310';
    ctx.fillRect(0, 0, 512, 256);

    // Individual backlit keycap grid
    const rows = 5;
    const cols = 14;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const kw = r === 4 && col === 5 ? 116 : 28;
        if (r === 4 && col > 5 && col < 9) continue;
        const kx = 18 + col * 34;
        const ky = 16 + r * 30;
        ctx.fillStyle = '#18201c';
        ctx.beginPath();
        ctx.roundRect(kx, ky, kw, 22, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(221,182,83,0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Glass trackpad below keyboard
    ctx.fillStyle = '#131916';
    ctx.beginPath();
    ctx.roundRect(166, 174, 180, 68, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.stroke();
  }
  return makeTexture(c);
}

function createStageLedWallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 280;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(320, 140, 20, 320, 140, 320);
    grad.addColorStop(0, '#14442f');
    grad.addColorStop(1, '#070a08');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 280);

    ctx.strokeStyle = 'rgba(221,182,83,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(320, 140, 98, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(23,169,103,0.45)';
    ctx.beginPath();
    ctx.arc(320, 140, 128, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ddb653';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BRAND LAUNCH & ACTIVATION', 320, 94);
    ctx.fillStyle = '#f5f5f0';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText('MAELLO LIVE', 320, 156);
    ctx.fillStyle = '#ddb653';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Beyond the ordinary.', 320, 198);
  }
  return makeTexture(c);
}

function createVipPassTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 340;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 240, 340);
    grad.addColorStop(0, '#efd788');
    grad.addColorStop(0.55, '#ddb653');
    grad.addColorStop(1, '#be902e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 240, 340);

    // Lanyard slot hole
    ctx.fillStyle = '#080a08';
    ctx.beginPath();
    ctx.roundRect(88, 18, 64, 12, 6);
    ctx.fill();

    ctx.strokeStyle = 'rgba(8,10,8,0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 46, 208, 278);

    ctx.fillStyle = '#080a08';
    ctx.textAlign = 'center';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('ALL ACCESS', 120, 86);
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('VIP', 120, 168);
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('● Maello Events', 120, 248);
    ctx.font = '12px sans-serif';
    ctx.fillText('BRAND LAUNCH PASS', 120, 286);
  }
  return makeTexture(c);
}

function createSwatchCardTexture(
  colorHex: string,
  name: string,
  darkInk: boolean
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 200;
  c.height = 460;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Upper color chip
    ctx.fillStyle = colorHex;
    ctx.fillRect(0, 0, 200, 330);

    // Printed Pantone-style bottom footer
    ctx.fillStyle = '#f5f5f0';
    ctx.fillRect(0, 330, 200, 130);
    ctx.fillStyle = '#0b0c0b';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(name, 16, 372);
    ctx.fillStyle = '#47504a';
    ctx.font = '600 15px monospace';
    ctx.fillText(colorHex, 16, 404);
    ctx.fillStyle = darkInk ? '#0b0c0b' : '#ddb653';
    ctx.fillRect(16, 424, 52, 4);
  }
  return makeTexture(c);
}

/* ============================================================================
 * 01 · PERFORMANCE MARKETING
 * Machined Aluminum & Glass Ads Studio Display + 3D Pop-Out Growth Bars + Gold Trend Curve
 * ============================================================================ */
export function PerformanceMarketingModel() {
  const reticleRef = useRef<THREE.Group>(null);
  const barsRef = useRef<(THREE.Mesh | null)[]>([]);
  const displayTex = useMemo(() => createAnalyticsDisplayTexture(), []);
  const pbr = useMemo(() => getPbrTextures(), []);

  const { curveGeo, arrowPos } = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.62, -0.26, 0.19),
      new THREE.Vector3(-0.3, -0.14, 0.21),
      new THREE.Vector3(0.02, 0.04, 0.22),
      new THREE.Vector3(0.32, 0.2, 0.21),
      new THREE.Vector3(0.62, 0.5, 0.19),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return {
      curveGeo: new THREE.TubeGeometry(curve, 48, 0.02, 10, false),
      arrowPos: pts[pts.length - 1],
    };
  }, []);

  useEffect(() => {
    return () => {
      displayTex.dispose();
      curveGeo.dispose();
    };
  }, [displayTex, curveGeo]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (reticleRef.current) {
      reticleRef.current.rotation.z += delta * 0.42 * motion;
    }
    barsRef.current.forEach((bar, i) => {
      if (!bar) return;
      const baseH = 0.24 + i * 0.19;
      const pulse = Math.sin(t * 1.5 * motion - i * 0.55) * 0.028;
      bar.scale.y = baseH + pulse;
      bar.position.y = -0.45 + (baseH + pulse) * 0.5;
    });
  });

  return (
    <group>
      {/* Machined Anodized Display Stand Base + Pro Cantilever Neck */}
      <RoundedBox args={[1.64, 0.075, 0.72]} radius={0.028} smoothness={4} position={[0, -0.56, 0]}>
        <meshPhysicalMaterial
          color="#111613"
          metalness={0.9}
          roughness={0.24}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          clearcoat={0.75}
          clearcoatRoughness={0.14}
        />
      </RoundedBox>
      <RoundedBox args={[1.66, 0.012, 0.74]} radius={0.005} smoothness={2} position={[0, -0.52, 0]}>
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.18}
          bumpMap={pbr.brushedBump}
          bumpScale={0.006}
          roughnessMap={pbr.brushedRoughness}
          clearcoat={0.7}
        />
      </RoundedBox>
      {/* Apple Pro Display-style Cantilever Aluminum Stand Arm + Rear VESA Hub */}
      <RoundedBox
        args={[0.26, 0.62, 0.045]}
        radius={0.014}
        smoothness={3}
        position={[0, -0.24, -0.22]}
        rotation={[0.14, 0, 0]}
      >
        <meshPhysicalMaterial
          color="#181f1b"
          metalness={0.94}
          roughness={0.22}
          bumpMap={pbr.brushedBump}
          bumpScale={0.006}
          roughnessMap={pbr.brushedRoughness}
          clearcoat={0.6}
        />
      </RoundedBox>
      <mesh position={[0, 0.04, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.05, 24]} />
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.16}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
        />
      </mesh>

      {/* Bevelled Studio Analytics Display Bezel + Laminated Glass OLED Screen */}
      <RoundedBox
        args={[1.6, 1.12, 0.052]}
        radius={0.036}
        smoothness={4}
        position={[0, 0.06, -0.14]}
      >
        <meshPhysicalMaterial
          color="#0f1411"
          metalness={0.92}
          roughness={0.2}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
          clearcoat={0.9}
        />
      </RoundedBox>
      <mesh position={[0, 0.06, -0.111]}>
        <planeGeometry args={[1.5, 1.02]} />
        <meshPhysicalMaterial
          map={displayTex}
          emissiveMap={displayTex}
          emissive="#ffffff"
          emissiveIntensity={0.82}
          roughness={0.06}
          metalness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* 5 Pop-Out 3D Sculpted Frosted-Glass & Metallic Growth Bars */}
      {[0, 1, 2, 3, 4].map((i) => (
        <RoundedBox
          key={i}
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          args={[0.15, 1, 0.15]}
          radius={0.025}
          smoothness={3}
          position={[-0.56 + i * 0.28, -0.25, 0.06]}
        >
          <meshPhysicalMaterial
            color={i === 4 ? '#ddb653' : '#17a967'}
            metalness={i === 4 ? 0.88 : 0.62}
            roughness={0.14}
            bumpMap={pbr.brushedBump}
            bumpScale={0.004}
            clearcoat={1}
            clearcoatRoughness={0.06}
            emissive={i === 4 ? '#ddb653' : '#17a967'}
            emissiveIntensity={i === 4 ? 0.22 : 0.14}
          />
        </RoundedBox>
      ))}

      {/* Brushed Gold 3D Trend Spline + Arrow */}
      <mesh geometry={curveGeo}>
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.14}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
          clearcoat={0.85}
          emissive="#ddb653"
          emissiveIntensity={0.28}
        />
      </mesh>
      <mesh position={[arrowPos.x + 0.03, arrowPos.y + 0.03, arrowPos.z]} rotation={[0, 0, -0.68]}>
        <coneGeometry args={[0.06, 0.14, 16]} />
        <meshPhysicalMaterial color="#f2d685" metalness={0.95} roughness={0.12} clearcoat={0.9} />
      </mesh>

      {/* Precision Ad-Targeting Bullseye Reticle */}
      <group ref={reticleRef} position={[-0.48, 0.42, 0.26]}>
        <mesh>
          <torusGeometry args={[0.21, 0.011, 16, 48]} />
          <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.14} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.115, 0.009, 16, 36]} />
          <meshPhysicalMaterial color="#17a967" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.032, 16, 16]} />
          <meshStandardMaterial color="#f5dc93" emissive="#ddb653" emissiveIntensity={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
 * 02 · SOCIAL MEDIA MANAGEMENT
 * Photorealistic Flagship Titanium Smartphone (Buttons, Dynamic Island, Optical Lenses)
 * + Floating High-DPI Social Post Cards + Smooth 3D Extruded Heart
 * ============================================================================ */
export function SocialMediaModel() {
  const orbitRef = useRef<THREE.Group>(null);
  const screenTex = useMemo(() => createSocialFeedTexture(), []);
  const cardTex = useMemo(() => createSocialCardMiniTexture(), []);
  const pbr = useMemo(() => getPbrTextures(), []);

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
      cardTex.dispose();
      heartGeo.dispose();
    };
  }, [screenTex, cardTex, heartGeo]);

  useFrame((_, delta) => {
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (orbitRef.current) {
      orbitRef.current.rotation.y += delta * 0.36 * motion;
    }
  });

  return (
    <group>
      {/* Flagship Titanium Chassis + Brushed Gold Rail + Hardware Buttons + Ports */}
      <RoundedBox args={[0.78, 1.54, 0.085]} radius={0.085} smoothness={5}>
        <meshPhysicalMaterial
          color="#131815"
          metalness={0.9}
          roughness={0.24}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          clearcoat={0.82}
          clearcoatRoughness={0.12}
        />
      </RoundedBox>
      <RoundedBox args={[0.796, 1.556, 0.05]} radius={0.088} smoothness={5}>
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.18}
          bumpMap={pbr.brushedBump}
          bumpScale={0.007}
          roughnessMap={pbr.brushedRoughness}
          clearcoat={0.78}
        />
      </RoundedBox>
      {/* Side power & volume tactile buttons */}
      <RoundedBox args={[0.02, 0.18, 0.025]} radius={0.008} position={[0.402, 0.22, 0]}>
        <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.16} />
      </RoundedBox>
      <RoundedBox args={[0.02, 0.12, 0.025]} radius={0.008} position={[-0.402, 0.28, 0]}>
        <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.16} />
      </RoundedBox>
      <RoundedBox args={[0.02, 0.12, 0.025]} radius={0.008} position={[-0.402, 0.12, 0]}>
        <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.16} />
      </RoundedBox>
      {/* Top micro speaker ear-slit + bottom machined USB-C port recess */}
      <RoundedBox args={[0.13, 0.012, 0.01]} radius={0.004} position={[0, 0.742, 0.044]}>
        <meshStandardMaterial color="#050706" roughness={0.8} metalness={0.2} />
      </RoundedBox>
      <RoundedBox args={[0.12, 0.018, 0.026]} radius={0.006} position={[0, -0.774, 0]}>
        <meshStandardMaterial color="#040504" roughness={0.6} metalness={0.5} />
      </RoundedBox>

      {/* Laminated Reflective OLED Social Feed Screen */}
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[0.7, 1.43]} />
        <meshPhysicalMaterial
          map={screenTex}
          emissiveMap={screenTex}
          emissive="#ffffff"
          emissiveIntensity={0.84}
          roughness={0.05}
          metalness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.03}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Recessed Sapphire Triple-Lens Camera Module + True Tone LED Flash + LiDAR */}
      <group position={[-0.17, 0.49, -0.05]}>
        <RoundedBox args={[0.3, 0.3, 0.034]} radius={0.058} smoothness={4}>
          <meshPhysicalMaterial
            color="#0b0e0c"
            metalness={0.85}
            roughness={0.14}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.003}
            clearcoat={1}
          />
        </RoundedBox>
        {/* True Tone LED Flash & LiDAR Scanner */}
        <mesh position={[0.065, 0.088, -0.019]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.008, 16]} />
          <meshStandardMaterial
            color="#fff4d2"
            emissive="#f5dc93"
            emissiveIntensity={0.35}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0.065, -0.088, -0.019]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.008, 16]} />
          <meshPhysicalMaterial color="#050806" roughness={0.04} metalness={0.6} clearcoat={1} />
        </mesh>
        {[
          [-0.065, 0.065],
          [-0.065, -0.065],
          [0.065, 0.0],
        ].map(([cx, cy], idx) => (
          <group key={idx} position={[cx, cy, -0.02]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.048, 0.048, 0.024, 24]} />
              <meshPhysicalMaterial
                color="#ddb653"
                metalness={0.96}
                roughness={0.14}
                bumpMap={pbr.brushedBump}
                bumpScale={0.004}
              />
            </mesh>
            <mesh position={[0, 0, -0.013]}>
              <sphereGeometry args={[0.032, 20, 20]} />
              <meshPhysicalMaterial
                color="#07211a"
                metalness={0.35}
                roughness={0.02}
                clearcoat={1}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Orbiting Social Elements: Extruded Emerald Heart & Real Glossy Branded Post Card */}
      <group ref={orbitRef}>
        <mesh geometry={heartGeo} position={[0.7, 0.34, 0.24]} rotation={[0, -0.4, 0]}>
          <meshPhysicalMaterial
            color="#17a967"
            metalness={0.55}
            roughness={0.14}
            clearcoat={1}
            emissive="#17a967"
            emissiveIntensity={0.22}
          />
        </mesh>

        <group position={[-0.74, -0.14, 0.24]} rotation={[0.08, 0.42, 0.06]}>
          <RoundedBox args={[0.44, 0.54, 0.026]} radius={0.032} smoothness={3}>
            <meshPhysicalMaterial
              color="#141916"
              metalness={0.88}
              roughness={0.2}
              bumpMap={pbr.anodizedBump}
              bumpScale={0.004}
              clearcoat={0.8}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.015]}>
            <planeGeometry args={[0.4, 0.5]} />
            <meshPhysicalMaterial
              map={cardTex}
              emissiveMap={cardTex}
              emissive="#ffffff"
              emissiveIntensity={0.72}
              roughness={0.09}
              metalness={0.1}
              clearcoat={0.95}
              envMapIntensity={1.3}
            />
          </mesh>
        </group>

        <mesh position={[0.56, -0.44, -0.24]}>
          <sphereGeometry args={[0.1, 24, 24]} />
          <meshPhysicalMaterial
            color="#ddb653"
            metalness={0.95}
            roughness={0.14}
            clearcoat={0.85}
          />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
 * 03 · UGC VIDEOS
 * Studio LED Ring Light + Gimbal-Clamped 9:16 Phone + Mirrorless Cinema Camera + Striped Clapperboard
 * ============================================================================ */
export function UgcVideosModel() {
  const clapperRef = useRef<THREE.Group>(null);
  const reelTex = useMemo(() => createUgcReelTexture(), []);
  const slateTex = useMemo(() => createClapperTexture(), []);
  const stripeTex = useMemo(() => createClapperStripeTexture(), []);
  const pbr = useMemo(() => getPbrTextures(), []);

  useEffect(() => {
    return () => {
      reelTex.dispose();
      slateTex.dispose();
      stripeTex.dispose();
    };
  }, [reelTex, slateTex, stripeTex]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (clapperRef.current) {
      clapperRef.current.rotation.z = -0.22 + Math.abs(Math.sin(t * 1.25 * motion)) * 0.26;
    }
  });

  return (
    <group>
      {/* Frosted Studio LED Ring Light + Matte Rear Casing + Tilt Mount */}
      <mesh>
        <torusGeometry args={[0.78, 0.048, 24, 80]} />
        <meshStandardMaterial
          color="#fff4d6"
          emissive="#e6c062"
          emissiveIntensity={0.62}
          roughness={0.22}
          metalness={0.15}
        />
      </mesh>
      <mesh position={[0, 0, -0.036]}>
        <torusGeometry args={[0.79, 0.056, 18, 72]} />
        <meshPhysicalMaterial
          color="#131815"
          metalness={0.88}
          roughness={0.28}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.005}
          clearcoat={0.5}
        />
      </mesh>
      {/* Studio Stand Stem + Clamp Bracket + Gooseneck Bridge */}
      <mesh position={[0, -0.96, -0.02]}>
        <cylinderGeometry args={[0.03, 0.04, 0.42, 20]} />
        <meshPhysicalMaterial
          color="#18201c"
          metalness={0.92}
          roughness={0.22}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          clearcoat={0.65}
        />
      </mesh>
      <RoundedBox args={[0.14, 0.14, 0.1]} radius={0.02} position={[0, -0.78, 0.01]}>
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.94}
          roughness={0.18}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
        />
      </RoundedBox>
      <mesh position={[0, -0.36, 0.04]} rotation={[0.25, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.02, 0.68, 12]} />
        <meshPhysicalMaterial
          color="#161d19"
          metalness={0.9}
          roughness={0.25}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
        />
      </mesh>

      {/* Vertical 9:16 Creator Smartphone Clamped in Spring-Loaded Gimbal Jaws */}
      <group position={[0, 0, 0.14]} rotation={[0, -0.14, 0]}>
        <RoundedBox args={[0.56, 1.0, 0.068]} radius={0.055} smoothness={4}>
          <meshPhysicalMaterial
            color="#111613"
            metalness={0.92}
            roughness={0.18}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.003}
            clearcoat={0.92}
          />
        </RoundedBox>
        {/* Spring-loaded side clamp jaws gripping the smartphone */}
        <RoundedBox args={[0.64, 0.13, 0.034]} radius={0.014} position={[0, -0.04, -0.036]}>
          <meshPhysicalMaterial color="#18201c" metalness={0.88} roughness={0.26} />
        </RoundedBox>
        {[-0.305, 0.305].map((cx, idx) => (
          <RoundedBox
            key={idx}
            args={[0.042, 0.16, 0.092]}
            radius={0.012}
            position={[cx, -0.04, 0]}
          >
            <meshPhysicalMaterial
              color="#ddb653"
              metalness={0.95}
              roughness={0.18}
              bumpMap={pbr.brushedBump}
              bumpScale={0.005}
            />
          </RoundedBox>
        ))}
        <mesh position={[0, 0, 0.037]}>
          <planeGeometry args={[0.5, 0.93]} />
          <meshPhysicalMaterial
            map={reelTex}
            emissiveMap={reelTex}
            emissive="#ffffff"
            emissiveIntensity={0.84}
            roughness={0.05}
            metalness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.03}
            envMapIntensity={1.5}
          />
        </mesh>
      </group>

      {/* Detailed Mirrorless Creator Camera Body + Hot-Shoe + Ribbed Telephoto Lens */}
      <group position={[-0.78, -0.26, 0.22]} rotation={[0.08, 0.48, -0.06]}>
        <RoundedBox args={[0.42, 0.28, 0.22]} radius={0.032} smoothness={3}>
          <meshPhysicalMaterial
            color="#141916"
            metalness={0.82}
            roughness={0.32}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.007}
            clearcoat={0.45}
          />
        </RoundedBox>
        {/* Viewfinder hump + metal hot-shoe mount + knurled gold shutter dial */}
        <RoundedBox args={[0.16, 0.08, 0.16]} radius={0.02} position={[0, 0.17, 0]}>
          <meshPhysicalMaterial
            color="#141916"
            metalness={0.88}
            roughness={0.24}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.004}
          />
        </RoundedBox>
        <RoundedBox args={[0.09, 0.016, 0.085]} radius={0.004} position={[0, 0.214, 0]}>
          <meshPhysicalMaterial color="#b7c2bc" metalness={0.96} roughness={0.2} />
        </RoundedBox>
        <mesh position={[0.13, 0.15, 0.04]}>
          <cylinderGeometry args={[0.028, 0.028, 0.025, 16]} />
          <meshPhysicalMaterial
            color="#ddb653"
            metalness={0.96}
            roughness={0.16}
            bumpMap={pbr.brushedBump}
            bumpScale={0.005}
          />
        </mesh>
        {/* Telephoto lens barrel + knurled rubber grip rings + gold focus ring + optical glass */}
        <mesh position={[0, -0.01, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.115, 0.2, 24]} />
          <meshPhysicalMaterial
            color="#0f1411"
            metalness={0.9}
            roughness={0.24}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.005}
          />
        </mesh>
        {[0.14, 0.165, 0.19].map((lz, idx) => (
          <mesh key={idx} position={[0, -0.01, lz]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.114, 0.005, 8, 32]} />
            <meshStandardMaterial color="#090c0a" roughness={0.78} metalness={0.25} />
          </mesh>
        ))}
        <mesh position={[0, -0.01, 0.225]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.112, 0.008, 12, 32]} />
          <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.14} />
        </mesh>
        <mesh position={[0, -0.01, 0.27]}>
          <sphereGeometry args={[0.088, 20, 20]} />
          <meshPhysicalMaterial
            color="#0b3628"
            metalness={0.4}
            roughness={0.02}
            clearcoat={1}
            envMapIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Authentic Striped Cinema Clapperboard with Brushed Matte Acrylic + Hinge Rivet */}
      <group position={[0.76, -0.32, 0.24]} rotation={[0.08, -0.42, 0.1]}>
        <RoundedBox args={[0.5, 0.36, 0.038]} radius={0.018} smoothness={3}>
          <meshPhysicalMaterial
            color="#111613"
            metalness={0.68}
            roughness={0.3}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.004}
            clearcoat={0.55}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[0.47, 0.33]} />
          <meshStandardMaterial
            map={slateTex}
            emissiveMap={slateTex}
            emissive="#ffffff"
            emissiveIntensity={0.28}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.003}
            roughness={0.38}
            metalness={0.14}
          />
        </mesh>
        <mesh position={[-0.22, 0.18, 0.023]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.012, 16]} />
          <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.16} />
        </mesh>
        <group ref={clapperRef} position={[-0.25, 0.19, 0]}>
          <RoundedBox
            args={[0.5, 0.075, 0.04]}
            radius={0.012}
            smoothness={2}
            position={[0.25, 0.04, 0]}
          >
            <meshStandardMaterial
              map={stripeTex}
              emissiveMap={stripeTex}
              emissive="#ffffff"
              emissiveIntensity={0.25}
              roughness={0.36}
              metalness={0.12}
            />
          </RoundedBox>
        </group>
      </group>
    </group>
  );
}

/* ============================================================================
 * 04 · WEBSITE DEVELOPMENT
 * Unibody MacBook-Grade Ultrabook (Detailed Keycap Grid + Trackpad + Crisp Web Screen)
 * + Floating Responsive Smartphone with Real Mobile UI
 * ============================================================================ */
export function WebsiteDevModel() {
  const mobileRef = useRef<THREE.Group>(null);
  const webTex = useMemo(() => createWebsiteScreenTexture(), []);
  const keyboardTex = useMemo(() => createKeyboardTexture(), []);
  const mobileTex = useMemo(() => createSocialFeedTexture(), []);
  const pbr = useMemo(() => getPbrTextures(), []);

  useEffect(() => {
    return () => {
      webTex.dispose();
      keyboardTex.dispose();
      mobileTex.dispose();
    };
  }, [webTex, keyboardTex, mobileTex]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (mobileRef.current) {
      mobileRef.current.position.y = 0.08 + Math.sin(t * 1.4 * motion) * 0.06;
    }
  });

  return (
    <group>
      {/* Sculpted Bead-Blasted Aluminum Unibody Base Deck + Thumb Notch + Speaker Grilles */}
      <RoundedBox
        args={[1.48, 0.052, 0.96]}
        radius={0.022}
        smoothness={4}
        position={[0, -0.38, 0.18]}
        rotation={[0.06, 0, 0]}
      >
        <meshPhysicalMaterial
          color="#171e1a"
          metalness={0.92}
          roughness={0.24}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          clearcoat={0.65}
        />
      </RoundedBox>
      {/* Front machined palm-rest thumb-open notch */}
      <RoundedBox args={[0.24, 0.024, 0.022]} radius={0.008} position={[0, -0.34, 0.655]}>
        <meshStandardMaterial color="#080b09" roughness={0.6} metalness={0.5} />
      </RoundedBox>
      {/* Flanking precision speaker grille strips */}
      {[-0.68, 0.68].map((sx, idx) => (
        <mesh key={idx} position={[sx, -0.351, 0.09]} rotation={[-Math.PI / 2 + 0.06, 0, 0]}>
          <planeGeometry args={[0.055, 0.44]} />
          <meshStandardMaterial
            color="#0b0f0d"
            bumpMap={pbr.anodizedBump}
            bumpScale={0.008}
            roughness={0.7}
            metalness={0.4}
          />
        </mesh>
      ))}
      {/* Detailed Backlit Keycap Grid & Glass Trackpad */}
      <mesh position={[0, -0.351, 0.18]} rotation={[-Math.PI / 2 + 0.06, 0, 0]}>
        <planeGeometry args={[1.26, 0.82]} />
        <meshStandardMaterial
          map={keyboardTex}
          emissiveMap={keyboardTex}
          emissive="#ffffff"
          emissiveIntensity={0.28}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          roughness={0.42}
          metalness={0.35}
        />
      </mesh>

      {/* Precision Brushed Gold Hinge + Slim Bevelled Display Lid + Webcam Dot */}
      <mesh position={[0, -0.34, -0.26]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 1.12, 16]} />
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.16}
          bumpMap={pbr.brushedBump}
          bumpScale={0.005}
        />
      </mesh>
      <group position={[0, 0.14, -0.26]} rotation={[-0.18, 0, 0]}>
        <RoundedBox args={[1.48, 0.94, 0.034]} radius={0.018} smoothness={4}>
          <meshPhysicalMaterial
            color="#131916"
            metalness={0.94}
            roughness={0.2}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.003}
            clearcoat={0.85}
          />
        </RoundedBox>
        {/* Top bezel HD webcam optical lens dot */}
        <mesh position={[0, 0.448, 0.019]}>
          <circleGeometry args={[0.012, 16]} />
          <meshPhysicalMaterial color="#0b3628" roughness={0.05} metalness={0.6} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.38, 0.86]} />
          <meshPhysicalMaterial
            map={webTex}
            emissiveMap={webTex}
            emissive="#ffffff"
            emissiveIntensity={0.84}
            roughness={0.05}
            metalness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.03}
            envMapIntensity={1.5}
          />
        </mesh>
      </group>

      {/* Companion Responsive Flagship Smartphone with Glossy OLED Screen */}
      <group ref={mobileRef} position={[0.82, 0.08, 0.34]} rotation={[0, -0.45, 0]}>
        <RoundedBox args={[0.38, 0.74, 0.044]} radius={0.04} smoothness={4}>
          <meshPhysicalMaterial
            color="#101512"
            metalness={0.92}
            roughness={0.18}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.003}
            clearcoat={0.92}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.33, 0.67]} />
          <meshPhysicalMaterial
            map={mobileTex}
            emissiveMap={mobileTex}
            emissive="#ffffff"
            emissiveIntensity={0.82}
            roughness={0.05}
            metalness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.03}
            envMapIntensity={1.45}
          />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
 * 05 · BRAND EVENTS
 * Architectural Launch Stage + Curved Panoramic LED Wall ("MAELLO LIVE")
 * + Lighting Truss Fixtures + Sweeping Spotlights + Printed VIP Pass
 * ============================================================================ */
export function BrandEventsModel() {
  const spotLeftRef = useRef<THREE.Mesh>(null);
  const spotRightRef = useRef<THREE.Mesh>(null);
  const vipRef = useRef<THREE.Group>(null);
  const ledTex = useMemo(() => createStageLedWallTexture(), []);
  const vipTex = useMemo(() => createVipPassTexture(), []);
  const pbr = useMemo(() => getPbrTextures(), []);

  useEffect(() => {
    return () => {
      ledTex.dispose();
      vipTex.dispose();
    };
  }, [ledTex, vipTex]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (spotLeftRef.current) {
      spotLeftRef.current.rotation.z = -0.34 + Math.sin(t * 0.95 * motion) * 0.14;
    }
    if (spotRightRef.current) {
      spotRightRef.current.rotation.z = 0.34 - Math.cos(t * 0.95 * motion) * 0.14;
    }
    if (vipRef.current) {
      vipRef.current.position.y = -0.05 + Math.sin(t * 1.3 * motion) * 0.055;
      vipRef.current.rotation.y = -0.25 + Math.sin(t * 0.8 * motion) * 0.25;
    }
  });

  return (
    <group>
      {/* Tiered Satin-Obsidian Event Stage with Bead-Blasted Slate Surface */}
      <mesh position={[0, -0.58, 0]}>
        <cylinderGeometry args={[1.0, 1.08, 0.12, 48]} />
        <meshPhysicalMaterial
          color="#101512"
          metalness={0.86}
          roughness={0.28}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.005}
          clearcoat={0.65}
        />
      </mesh>
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.78, 0.82, 0.07, 48]} />
        <meshPhysicalMaterial
          color="#17201b"
          metalness={0.9}
          roughness={0.22}
          bumpMap={pbr.anodizedBump}
          bumpScale={0.004}
          clearcoat={0.85}
        />
      </mesh>
      <mesh position={[0, -0.51, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.0, 0.013, 14, 64]} />
        <meshPhysicalMaterial
          color="#17a967"
          emissive="#17a967"
          emissiveIntensity={0.4}
          metalness={0.9}
          roughness={0.16}
        />
      </mesh>

      {/* Panoramic Branded Stage LED Backdrop Screen */}
      <group position={[0, 0.06, -0.44]}>
        <RoundedBox args={[1.64, 0.78, 0.05]} radius={0.03} smoothness={3}>
          <meshPhysicalMaterial
            color="#101512"
            metalness={0.92}
            roughness={0.22}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.004}
            clearcoat={0.7}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.028]}>
          <planeGeometry args={[1.56, 0.7]} />
          <meshPhysicalMaterial
            map={ledTex}
            emissiveMap={ledTex}
            emissive="#ffffff"
            emissiveIntensity={0.88}
            roughness={0.14}
            metalness={0.12}
            clearcoat={0.8}
          />
        </mesh>
      </group>

      {/* Architectural Gold Overhead Truss Bar + Dual Side Vertical Truss Towers */}
      <RoundedBox args={[1.76, 0.045, 0.045]} radius={0.01} position={[0, 0.54, -0.28]}>
        <meshPhysicalMaterial
          color="#ddb653"
          metalness={0.96}
          roughness={0.18}
          bumpMap={pbr.brushedBump}
          bumpScale={0.006}
          roughnessMap={pbr.brushedRoughness}
          clearcoat={0.8}
        />
      </RoundedBox>
      {[-0.86, 0.86].map((tx, idx) => (
        <group key={idx} position={[tx, 0.01, -0.32]}>
          <mesh position={[-0.025, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.1, 10]} />
            <meshPhysicalMaterial
              color="#222a25"
              metalness={0.94}
              roughness={0.22}
              bumpMap={pbr.brushedBump}
              bumpScale={0.004}
            />
          </mesh>
          <mesh position={[0.025, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.1, 10]} />
            <meshPhysicalMaterial
              color="#222a25"
              metalness={0.94}
              roughness={0.22}
              bumpMap={pbr.brushedBump}
              bumpScale={0.004}
            />
          </mesh>
          {[-0.36, -0.12, 0.12, 0.36].map((ry, rIdx) => (
            <mesh key={rIdx} position={[0, ry, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.008, 0.008, 0.055, 8]} />
              <meshPhysicalMaterial color="#ddb653" metalness={0.95} roughness={0.18} />
            </mesh>
          ))}
        </group>
      ))}
      {[-0.56, 0.56].map((x, idx) => (
        <group key={idx} position={[x, 0.49, -0.22]} rotation={[0.3, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.045, 0.055, 0.1, 16]} />
            <meshPhysicalMaterial
              color="#171f1b"
              metalness={0.92}
              roughness={0.22}
              bumpMap={pbr.anodizedBump}
              bumpScale={0.004}
            />
          </mesh>
          {/* Glowing Fresnel stage spotlight lens cap */}
          <mesh position={[0, -0.052, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.044, 16]} />
            <meshStandardMaterial
              color="#fff6d6"
              emissive={idx === 0 ? '#ddb653' : '#17a967'}
              emissiveIntensity={1.2}
              roughness={0.1}
            />
          </mesh>
        </group>
      ))}

      {/* Soft Volumetric Stage Spotlights */}
      <mesh ref={spotLeftRef} position={[-0.4, 0.02, -0.06]} rotation={[0, 0, -0.34]}>
        <coneGeometry args={[0.38, 1.15, 24, 1, true]} />
        <meshBasicMaterial
          color="#ddb653"
          transparent
          opacity={0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={spotRightRef} position={[0.4, 0.02, -0.06]} rotation={[0, 0, 0.34]}>
        <coneGeometry args={[0.38, 1.15, 24, 1, true]} />
        <meshBasicMaterial
          color="#17a967"
          transparent
          opacity={0.09}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Printed Brushed Metallic-Foil VIP Access Pass + Top Metal Clip Ring */}
      <group ref={vipRef} position={[0.74, -0.05, 0.36]}>
        <RoundedBox args={[0.36, 0.52, 0.024]} radius={0.026} smoothness={3}>
          <meshPhysicalMaterial
            color="#ddb653"
            metalness={0.94}
            roughness={0.18}
            bumpMap={pbr.brushedBump}
            bumpScale={0.005}
            clearcoat={0.9}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.014]}>
          <planeGeometry args={[0.33, 0.48]} />
          <meshPhysicalMaterial
            map={vipTex}
            emissiveMap={vipTex}
            emissive="#ffffff"
            emissiveIntensity={0.28}
            bumpMap={pbr.brushedBump}
            bumpScale={0.004}
            roughness={0.22}
            metalness={0.68}
            clearcoat={0.9}
          />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <torusGeometry args={[0.032, 0.007, 10, 24]} />
          <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.14} />
        </mesh>
      </group>
    </group>
  );
}

/* ============================================================================
 * 06 · GRAPHIC DESIGNING
 * Printed Pantone-Labelled Brand Swatch Fan + Precision Machined Gold Fountain/Vector Pen
 * + 3D Bezier Curve with Handles
 * ============================================================================ */
export function GraphicDesignModel() {
  const penRef = useRef<THREE.Group>(null);
  const pbr = useMemo(() => getPbrTextures(), []);

  const swatchSpecs = useMemo(
    () => [
      { color: '#0B0C0B', name: 'Obsidian', darkInk: true, rot: -0.44, z: -0.08 },
      { color: '#113B29', name: 'Forest', darkInk: true, rot: -0.22, z: -0.04 },
      { color: '#17A967', name: 'Emerald', darkInk: true, rot: 0.0, z: 0.0 },
      { color: '#DDB653', name: 'Gold', darkInk: true, rot: 0.22, z: 0.04 },
      { color: '#F5F5F0', name: 'Ivory', darkInk: false, rot: 0.44, z: 0.08 },
    ],
    []
  );

  const swatchTextures = useMemo(
    () => swatchSpecs.map((sw) => createSwatchCardTexture(sw.color, sw.name, sw.darkInk)),
    [swatchSpecs]
  );

  const bezierGeo = useMemo(() => {
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(-0.78, -0.25, 0.28),
      new THREE.Vector3(-0.35, 0.65, 0.36),
      new THREE.Vector3(0.35, -0.55, 0.28),
      new THREE.Vector3(0.78, 0.38, 0.18)
    );
    return new THREE.TubeGeometry(curve, 48, 0.016, 10, false);
  }, []);

  useEffect(() => {
    return () => {
      swatchTextures.forEach((t) => t.dispose());
      bezierGeo.dispose();
    };
  }, [swatchTextures, bezierGeo]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const motion = scrollStore.reducedMotion ? 0.08 : 1;
    if (penRef.current) {
      penRef.current.position.y = 0.24 + Math.sin(t * 1.35 * motion) * 0.055;
    }
  });

  return (
    <group>
      {/* Fanned Uncoated-Cardstock Pantone-Printed Brand Swatch Deck */}
      <group position={[-0.14, -0.26, -0.18]}>
        {swatchSpecs.map((sw, idx) => (
          <group key={sw.name} rotation={[0, 0, sw.rot]} position={[0, 0, sw.z]}>
            <RoundedBox
              args={[0.36, 0.88, 0.022]}
              radius={0.022}
              smoothness={3}
              position={[0, 0.36, 0]}
            >
              <meshPhysicalMaterial
                color="#141815"
                metalness={0.35}
                roughness={0.36}
                bumpMap={pbr.paperBump}
                bumpScale={0.005}
                clearcoat={0.4}
              />
            </RoundedBox>
            <mesh position={[0, 0.36, 0.013]}>
              <planeGeometry args={[0.33, 0.84]} />
              <meshStandardMaterial
                map={swatchTextures[idx]}
                emissiveMap={swatchTextures[idx]}
                emissive="#ffffff"
                emissiveIntensity={0.22}
                bumpMap={pbr.paperBump}
                bumpScale={0.005}
                roughness={0.76}
                metalness={0.04}
              />
            </mesh>
          </group>
        ))}
        {/* Brushed Gold Brass Binding Screw with Slotted Head */}
        <mesh position={[0, -0.02, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.048, 0.048, 0.04, 20]} />
          <meshPhysicalMaterial
            color="#ddb653"
            metalness={0.96}
            roughness={0.14}
            bumpMap={pbr.brushedBump}
            bumpScale={0.005}
            clearcoat={0.85}
          />
        </mesh>
        <mesh position={[0, -0.02, 0.132]}>
          <boxGeometry args={[0.062, 0.009, 0.004]} />
          <meshStandardMaterial color="#0b0d0c" roughness={0.6} metalness={0.6} />
        </mesh>
      </group>

      {/* Precision Machined Gold & Lacquer Obsidian Fountain/Vector Pen with Split Nib */}
      <group ref={penRef} position={[0.48, 0.24, 0.26]} rotation={[0.14, -0.25, -0.58]}>
        <mesh position={[0, -0.26, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.14, 0.42, 4]} />
          <meshPhysicalMaterial
            color="#ddb653"
            metalness={0.97}
            roughness={0.12}
            bumpMap={pbr.brushedBump}
            bumpScale={0.005}
            roughnessMap={pbr.brushedRoughness}
            clearcoat={0.92}
          />
        </mesh>
        {/* Engraved fountain nib breather hole & center slit */}
        <mesh position={[0, -0.24, 0.068]}>
          <sphereGeometry args={[0.018, 12, 12]} />
          <meshStandardMaterial color="#0a0d0b" roughness={0.5} metalness={0.7} />
        </mesh>
        <mesh position={[0, -0.35, 0.036]} rotation={[0.31, 0, 0]}>
          <boxGeometry args={[0.008, 0.22, 0.008]} />
          <meshStandardMaterial color="#0a0d0b" roughness={0.5} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.095, 0.115, 0.64, 24]} />
          <meshPhysicalMaterial
            color="#0f1411"
            metalness={0.9}
            roughness={0.14}
            bumpMap={pbr.anodizedBump}
            bumpScale={0.002}
            clearcoat={0.98}
            clearcoatRoughness={0.04}
          />
        </mesh>
        {/* Knurled brushed gold grip collar bands */}
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.132, 0.132, 0.055, 24]} />
          <meshPhysicalMaterial
            color="#ddb653"
            metalness={0.96}
            roughness={0.16}
            bumpMap={pbr.brushedBump}
            bumpScale={0.007}
            clearcoat={0.85}
          />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.118, 0.118, 0.022, 24]} />
          <meshPhysicalMaterial color="#ddb653" metalness={0.96} roughness={0.16} />
        </mesh>
        {/* Pocket Clip */}
        <RoundedBox args={[0.025, 0.38, 0.024]} radius={0.008} position={[0.115, 0.26, 0]}>
          <meshPhysicalMaterial
            color="#ddb653"
            metalness={0.96}
            roughness={0.14}
            bumpMap={pbr.brushedBump}
            bumpScale={0.005}
          />
        </RoundedBox>
      </group>

      {/* Glowing 3D Vector Bezier Curve + Anchor Handles */}
      <mesh geometry={bezierGeo}>
        <meshPhysicalMaterial
          color="#17a967"
          emissive="#17a967"
          emissiveIntensity={0.32}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>
      {[
        [-0.78, -0.25, 0.28],
        [0.78, 0.38, 0.18],
      ].map(([x, y, z], idx) => (
        <RoundedBox
          key={idx}
          args={[0.084, 0.084, 0.084]}
          radius={0.016}
          smoothness={2}
          position={[x, y, z]}
        >
          <meshPhysicalMaterial
            color="#ddb653"
            emissive="#ddb653"
            emissiveIntensity={0.3}
            metalness={0.95}
            roughness={0.15}
          />
        </RoundedBox>
      ))}
    </group>
  );
}
