import * as THREE from 'three';

export interface PbrTextureSet {
  brushedBump: THREE.CanvasTexture;
  brushedRoughness: THREE.CanvasTexture;
  anodizedBump: THREE.CanvasTexture;
  paperBump: THREE.CanvasTexture;
  cassiniRingMap: THREE.CanvasTexture;
}

let cachedSet: PbrTextureSet | null = null;

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function configureTiling(tex: THREE.CanvasTexture, rx: number, ry: number): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates and caches realistic procedural PBR micro-surface maps:
 * - Directional brushed metal bump & roughness maps (titanium / brushed gold)
 * - Micro bead-blasted anodized aluminum bump map
 * - Fine uncoated cardstock paper grain bump map (Pantone swatches)
 * - Multi-band Cassini-division planetary ring alpha/color map
 */
export function getPbrTextures(): PbrTextureSet {
  if (cachedSet) return cachedSet;

  const rand = seeded(771234);

  // 1. Directional brushed metal bump + roughness
  const brushCanvas = document.createElement('canvas');
  brushCanvas.width = 256;
  brushCanvas.height = 256;
  const bCtx = brushCanvas.getContext('2d');
  if (bCtx) {
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = Math.floor(110 + rand() * 38);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(0, y, 256, 1);
      // Subtle micro-scratches
      if (rand() > 0.72) {
        const s2 = Math.floor(85 + rand() * 85);
        bCtx.fillStyle = `rgba(${s2},${s2},${s2},0.45)`;
        bCtx.fillRect(rand() * 200, y, 40 + rand() * 140, 1);
      }
    }
  }
  const brushedBump = configureTiling(new THREE.CanvasTexture(brushCanvas), 2, 2);
  const brushedRoughness = configureTiling(new THREE.CanvasTexture(brushCanvas), 2, 2);

  // 2. Micro bead-blasted anodized aluminum grain
  const anodCanvas = document.createElement('canvas');
  anodCanvas.width = 256;
  anodCanvas.height = 256;
  const aCtx = anodCanvas.getContext('2d');
  if (aCtx) {
    const img = aCtx.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(116 + rand() * 28);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    aCtx.putImageData(img, 0, 0);
  }
  const anodizedBump = configureTiling(new THREE.CanvasTexture(anodCanvas), 3, 3);

  // 3. Fine tactile paper grain for Pantone swatches & printed passes
  const paperCanvas = document.createElement('canvas');
  paperCanvas.width = 256;
  paperCanvas.height = 256;
  const pCtx = paperCanvas.getContext('2d');
  if (pCtx) {
    const img = pCtx.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(108 + rand() * 44);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    pCtx.putImageData(img, 0, 0);
  }
  const paperBump = configureTiling(new THREE.CanvasTexture(paperCanvas), 2, 3);

  // 4. Multi-band Cassini-division planetary ring texture (radial concentric dust bands)
  const ringCanvas = document.createElement('canvas');
  ringCanvas.width = 512;
  ringCanvas.height = 512;
  const rCtx = ringCanvas.getContext('2d');
  if (rCtx) {
    rCtx.clearRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;
    for (let r = 115; r < 248; r += 1.5) {
      const norm = (r - 115) / (248 - 115);
      // Real Cassini dark gap around 0.62..0.71
      if (norm > 0.61 && norm < 0.71) continue;
      if (norm > 0.34 && norm < 0.38) continue;

      const bandDensity = Math.sin(norm * 28) * 0.3 + Math.cos(norm * 65) * 0.2 + 0.55;
      const edgeFade = Math.sin(norm * Math.PI);
      const alpha = Math.max(0, Math.min(0.85, bandDensity * edgeFade * 0.75));
      const isEmeraldTint = norm > 0.72;
      rCtx.strokeStyle = isEmeraldTint
        ? `rgba(74, 214, 147, ${alpha.toFixed(3)})`
        : `rgba(229, 194, 107, ${alpha.toFixed(3)})`;
      rCtx.lineWidth = 2;
      rCtx.beginPath();
      rCtx.arc(cx, cy, r, 0, Math.PI * 2);
      rCtx.stroke();
    }
  }
  const cassiniRingMap = new THREE.CanvasTexture(ringCanvas);
  cassiniRingMap.colorSpace = THREE.SRGBColorSpace;
  cassiniRingMap.anisotropy = 4;
  cassiniRingMap.needsUpdate = true;

  cachedSet = {
    brushedBump,
    brushedRoughness,
    anodizedBump,
    paperBump,
    cassiniRingMap,
  };
  return cachedSet;
}
