import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { cartAnchors, pencilAnchors, setWebGLStageActive } from '../animations/storyStageStore';
import type { CartCargoVariant } from '../animations/storyStageStore';

interface CartRig3D {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  cargoPivot: THREE.Group;
  wheels: THREE.Group[];
  sparks: THREE.Points;
  sparkSeed: Float32Array;
  sparkBasePos: Float32Array;
  headlightCone: THREE.Mesh;
}

interface PencilRig3D {
  root: THREE.Group;
  barrel: THREE.Group;
  sparks: THREE.Points;
  sparkSeed: Float32Array;
}

function createSharedMaterials() {
  const gold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e6c05e'),
    metalness: 0.92,
    roughness: 0.22,
    envMapIntensity: 1.45,
  });

  const goldBright = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fae49e'),
    metalness: 0.95,
    roughness: 0.14,
    envMapIntensity: 1.65,
  });

  const goldDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8e6416'),
    metalness: 0.88,
    roughness: 0.34,
    envMapIntensity: 1.2,
  });

  const obsidian = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#131b16'),
    metalness: 0.55,
    roughness: 0.36,
    envMapIntensity: 1.1,
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#191f1c'),
    metalness: 0.12,
    roughness: 0.86,
  });

  const emerald = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#18b36d'),
    emissive: new THREE.Color('#0c5e38'),
    emissiveIntensity: 0.55,
    metalness: 0.68,
    roughness: 0.25,
    envMapIntensity: 1.3,
  });

  const emeraldGlow = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#34eb95'),
    emissive: new THREE.Color('#17a967'),
    emissiveIntensity: 1.85,
    metalness: 0.2,
    roughness: 0.2,
  });

  const headlampMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fff6d2'),
    emissive: new THREE.Color('#ffde82'),
    emissiveIntensity: 2.2,
    roughness: 0.1,
  });

  const beamMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#f7df91'),
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const wood = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d8a872'),
    metalness: 0.05,
    roughness: 0.72,
  });

  const graphite = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#222824'),
    metalness: 0.62,
    roughness: 0.35,
  });

  const shadowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#000000'),
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  return {
    gold,
    goldBright,
    goldDark,
    obsidian,
    rubber,
    emerald,
    emeraldGlow,
    headlampMat,
    beamMat,
    wood,
    graphite,
    shadowMat,
  };
}

type MaterialLibrary = ReturnType<typeof createSharedMaterials>;

/**
 * Builds a chunky 3D rubber wheel with 12 physical tread lugs, brushed-gold machined rim,
 * 6 real cylindrical spokes, and an emerald center hub cap.
 */
function buildWheel3D(mats: MaterialLibrary): THREE.Group {
  const wheel = new THREE.Group();

  // Main rubber tire torus
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.115, 14, 28), mats.rubber);
  wheel.add(tire);

  // 12 sculpted 3D tread lugs around the outer perimeter so spin is unmistakably visible
  const lugGeo = new THREE.BoxGeometry(0.085, 0.065, 0.22);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.rubber);
    lug.position.set(Math.cos(a) * 0.455, Math.sin(a) * 0.455, 0);
    lug.rotation.z = a;
    wheel.add(lug);
  }

  // Brushed-gold machined alloy inner rim ring
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.042, 12, 24), mats.goldBright);
  wheel.add(rim);

  // 6 metallic spokes
  const spokeGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.48, 8);
  for (let i = 0; i < 3; i++) {
    const spoke = new THREE.Mesh(spokeGeo, mats.gold);
    spoke.rotation.z = (i * Math.PI) / 3;
    wheel.add(spoke);
  }

  // Emerald glowing center hub cap
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.19, 16), mats.emerald);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.215, 12), mats.goldBright);
  cap.rotation.x = Math.PI / 2;
  wheel.add(cap);

  return wheel;
}

/**
 * Builds distinct, tactile 3D social media agency props stacked inside the cart basket.
 */
function buildCargo3D(variant: CartCargoVariant, mats: MaterialLibrary): THREE.Group {
  const cargo = new THREE.Group();

  if (variant === 'performance') {
    // 3 Ascending 3D Metallic Bar-Chart Pillars + Concentric Target Bullseye
    const heights = [0.62, 0.92, 1.24];
    heights.forEach((h, i) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, h, 0.32),
        i === 1 ? mats.goldBright : mats.emerald
      );
      bar.position.set(-0.72 + i * 0.42, h * 0.5 + 0.04, (i - 1) * 0.14);
      cargo.add(bar);
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.048, 12, 28), mats.goldBright);
    outerRing.position.set(0.68, 0.62, 0.06);
    outerRing.rotation.y = -0.28;
    cargo.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.042, 12, 24), mats.emeraldGlow);
    innerRing.position.set(0.68, 0.62, 0.08);
    innerRing.rotation.y = -0.28;
    cargo.add(innerRing);

    const bullseye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), mats.goldBright);
    bullseye.position.set(0.68, 0.62, 0.1);
    cargo.add(bullseye);
    return cargo;
  }

  if (variant === 'reels') {
    // 3D 9:16 Vertical Reel Phone Frame + Play Triangle + 3D Studio Ring-Light + Clapperboard
    const phone = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.08, 0.09), mats.obsidian);
    phone.position.set(-0.56, 0.62, 0.12);
    phone.rotation.set(0, 0.22, 0.1);
    cargo.add(phone);

    const phoneBezel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.12, 0.05), mats.goldBright);
    phoneBezel.position.set(-0.56, 0.62, 0.09);
    phoneBezel.rotation.set(0, 0.22, 0.1);
    cargo.add(phoneBezel);

    const playCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 3), mats.goldBright);
    playCone.position.set(-0.54, 0.66, 0.2);
    playCone.rotation.set(0, 0.22, -Math.PI / 2 + 0.1);
    cargo.add(playCone);

    // 3D Cinema Clapperboard
    const clapper = new THREE.Group();
    clapper.position.set(0.42, 0.52, -0.05);
    clapper.rotation.set(0, -0.22, -0.08);
    const slate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.1), mats.obsidian);
    clapper.add(slate);
    const slateRim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.72, 0.06), mats.gold);
    slateRim.position.z = -0.03;
    clapper.add(slateRim);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.15, 0.12), mats.goldBright);
    topBar.position.set(0, 0.44, 0);
    topBar.rotation.z = 0.18;
    clapper.add(topBar);
    cargo.add(clapper);

    // Glowing Studio Ring Light
    const ringLight = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.038, 12, 24),
      mats.headlampMat
    );
    ringLight.position.set(0.84, 0.92, 0.22);
    ringLight.rotation.y = -0.4;
    cargo.add(ringLight);
    return cargo;
  }

  if (variant === 'build') {
    // 3D Sleek Laptop / Web Architecture Sculpture + Stacked Brand Swatch Blocks
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.07, 0.68), mats.gold);
    laptopBase.position.set(-0.35, 0.12, 0);
    laptopBase.rotation.y = 0.16;
    cargo.add(laptopBase);

    const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 0.06), mats.obsidian);
    laptopScreen.position.set(-0.4, 0.48, -0.28);
    laptopScreen.rotation.set(-0.22, 0.16, 0);
    cargo.add(laptopScreen);

    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(1.09, 0.76, 0.04), mats.goldBright);
    screenFrame.position.set(-0.4, 0.48, -0.31);
    screenFrame.rotation.set(-0.22, 0.16, 0);
    cargo.add(screenFrame);

    const uiBar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.07), mats.emerald);
    uiBar.position.set(-0.38, 0.52, -0.25);
    uiBar.rotation.set(-0.22, 0.16, 0);
    cargo.add(uiBar);

    // Stacked 3D Brand Color Swatch Tiles
    [mats.goldBright, mats.emerald, mats.obsidian].forEach((m, idx) => {
      const tile = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.76, 0.08), m);
      tile.position.set(0.56 + idx * 0.12, 0.46 + idx * 0.06, 0.14 - idx * 0.14);
      tile.rotation.set(0, -0.3, -0.14 + idx * 0.12);
      cargo.add(tile);
    });
    return cargo;
  }

  if (variant === 'contact') {
    // Oversized 3D Brushed-Gold Maello Campaign Brief Envelope + Raised Emerald Wax Seal
    const envGroup = new THREE.Group();
    envGroup.position.set(0, 0.56, 0);
    envGroup.rotation.set(0, -0.16, 0.05);

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.96, 0.14), mats.goldBright);
    envGroup.add(body);

    const flap = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.56, 4), mats.goldDark);
    flap.rotation.y = Math.PI / 4;
    flap.rotation.z = Math.PI;
    flap.scale.set(1.36, 0.9, 0.14);
    flap.position.set(0, 0.2, 0.08);
    envGroup.add(flap);

    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.09, 20), mats.emeraldGlow);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0.02, 0.11);
    envGroup.add(seal);

    const sealRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 10, 20), mats.goldBright);
    sealRim.position.set(0, 0.02, 0.15);
    envGroup.add(sealRim);

    cargo.add(envGroup);
    return cargo;
  }

  // Default: 'services' — Stacked 3D Social Strategy Boards, Glowing Media Cube & Gold Diamond
  const boardA = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.92, 0.09), mats.emerald);
  boardA.position.set(-0.62, 0.54, 0.14);
  boardA.rotation.set(0, 0.24, 0.12);
  cargo.add(boardA);

  const boardB = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.04, 0.1), mats.obsidian);
  boardB.position.set(0.06, 0.62, -0.06);
  boardB.rotation.set(0, -0.08, -0.04);
  cargo.add(boardB);

  const boardBFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.08, 0.06), mats.goldBright);
  boardBFrame.position.set(0.06, 0.62, -0.09);
  boardBFrame.rotation.set(0, -0.08, -0.04);
  cargo.add(boardBFrame);

  const accentTile = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.09), mats.goldBright);
  accentTile.position.set(0.68, 0.48, 0.16);
  accentTile.rotation.set(0, -0.32, -0.14);
  cargo.add(accentTile);

  const floatingGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), mats.emeraldGlow);
  floatingGem.position.set(0.06, 0.72, 0.16);
  cargo.add(floatingGem);

  return cargo;
}

/**
 * Constructs a complete real-time 3D PBR Maello Studio Tow-Cart facing +X (Right).
 * Rotating root.rotation.y by Math.PI cleanly faces -X (Left) with true stereo depth.
 */
function buildCart3DRig(variant: CartCargoVariant, mats: MaterialLibrary): CartRig3D {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  // Soft Ground Contact Shadow directly beneath tires
  const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(1.75, 28), mats.shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.scale.set(1.12, 0.44, 1);
  shadowPlane.position.set(0, -0.84, 0);
  root.add(shadowPlane);

  // Armored Matte-Obsidian Lower Chassis Flatbed
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.34, 1.18), mats.obsidian);
  chassis.position.set(0.05, -0.26, 0);
  bodyTilt.add(chassis);

  // Brushed-Gold Top & Bottom Trim Bumper Rails
  const trimTop = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.075, 1.24), mats.goldBright);
  trimTop.position.set(0.05, -0.08, 0);
  bodyTilt.add(trimTop);

  const trimBot = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.065, 1.12), mats.goldDark);
  trimBot.position.set(0.05, -0.44, 0);
  bodyTilt.add(trimBot);

  // Glowing Emerald Underglow LED Strip along both sides
  const underglowGeo = new THREE.BoxGeometry(2.05, 0.055, 1.22);
  const underglow = new THREE.Mesh(underglowGeo, mats.emeraldGlow);
  underglow.position.set(0.05, -0.36, 0);
  bodyTilt.add(underglow);

  // Embossed Champagne-Gold Side Badge Plate (both sides visible when facing left or right)
  const badgePlate = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.17, 1.25), mats.goldBright);
  badgePlate.position.set(0.05, -0.23, 0);
  bodyTilt.add(badgePlate);

  // 3D Brushed-Gold Tubular Roll-Cage & Cargo Basket Frame
  const postGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.92, 10);
  const corners: Array<[number, number]> = [
    [-1.18, 0.52],
    [-1.18, -0.52],
    [1.18, 0.52],
    [1.18, -0.52],
  ];
  corners.forEach(([x, z]) => {
    const post = new THREE.Mesh(postGeo, mats.gold);
    post.position.set(x, 0.36, z);
    post.rotation.z = x > 0 ? -0.18 : 0.1;
    bodyTilt.add(post);
  });

  // Top & Mid Horizontal Side Guard Rails
  const sideRailGeo = new THREE.CylinderGeometry(0.038, 0.038, 2.52, 10);
  sideRailGeo.rotateZ(Math.PI / 2);
  [0.78, 0.36].forEach((y) => {
    [0.52, -0.52].forEach((z) => {
      const rail = new THREE.Mesh(sideRailGeo, y > 0.5 ? mats.goldBright : mats.gold);
      rail.position.set(0.04, y, z);
      bodyTilt.add(rail);
    });
  });

  // Front & Rear Cross-Bars
  const crossGeo = new THREE.CylinderGeometry(0.038, 0.038, 1.08, 10);
  crossGeo.rotateX(Math.PI / 2);
  [1.26, -1.22].forEach((x) => {
    const bar = new THREE.Mesh(crossGeo, mats.goldBright);
    bar.position.set(x, 0.78, 0);
    bodyTilt.add(bar);
  });

  // Angled Rear Ergonomic Push-Bar + Emerald Grip
  const handlePostGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.55, 10);
  [-0.48, 0.48].forEach((z) => {
    const hPost = new THREE.Mesh(handlePostGeo, mats.gold);
    hPost.position.set(-1.38, 0.96, z);
    hPost.rotation.z = 0.55;
    bodyTilt.add(hPost);
  });
  const handleGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 1.06, 12).rotateX(Math.PI / 2),
    mats.emerald
  );
  handleGrip.position.set(-1.54, 1.15, 0);
  bodyTilt.add(handleGrip);

  // Front Warm-Gold LED Headlamp Bar + Volumetric Translucent Beam Cone
  const headlamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.86), mats.headlampMat);
  headlamp.position.set(1.48, -0.2, 0);
  bodyTilt.add(headlamp);

  const headlightCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.68, 1.45, 18, 1, true).rotateZ(Math.PI / 2),
    mats.beamMat
  );
  headlightCone.position.set(2.24, -0.24, 0);
  bodyTilt.add(headlightCone);

  // Heavy Metallic Rear Tow-Hitch Shackle Ring (at local x = -1.56, y = -0.24)
  const hitchBlock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), mats.gold);
  hitchBlock.position.set(-1.42, -0.24, 0);
  bodyTilt.add(hitchBlock);

  const hitchRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 10, 20), mats.goldBright);
  hitchRing.position.set(-1.58, -0.24, 0);
  bodyTilt.add(hitchRing);

  // Tailored 3D Agency Cargo Pivot Inside Basket (sways dynamically with live scroll velocity!)
  const cargoPivot = new THREE.Group();
  cargoPivot.position.set(0, -0.05, 0);
  cargoPivot.add(buildCargo3D(variant, mats));
  bodyTilt.add(cargoPivot);

  // 4 Real 3D Chunky Rotating Wheels (Front-Near, Front-Far, Rear-Near, Rear-Far)
  const wheels: THREE.Group[] = [];
  const wheelCoords: Array<[number, number]> = [
    [-0.86, 0.62],
    [-0.86, -0.62],
    [0.92, 0.62],
    [0.92, -0.62],
  ];
  wheelCoords.forEach(([x, z]) => {
    const w = buildWheel3D(mats);
    w.position.set(x, -0.44, z);
    bodyTilt.add(w);
    wheels.push(w);
  });

  // Real 3D Metallic Axle Shafts Connecting Near & Far Wheels
  const axleGeo = new THREE.CylinderGeometry(0.048, 0.048, 1.32, 10).rotateX(Math.PI / 2);
  [-0.86, 0.92].forEach((x) => {
    const axle = new THREE.Mesh(axleGeo, mats.goldDark);
    axle.position.set(x, -0.44, 0);
    bodyTilt.add(axle);
  });

  // 3D Golden Tire Spark Particles trailing off the spinning rear wheels during fast scroll!
  const sparkCount = 26;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkBasePos = new Float32Array(sparkCount * 3);
  const sparkSeed = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) {
    const bx = -1.15 - Math.random() * 1.1;
    const by = -0.8 + Math.random() * 0.42;
    const bz = (Math.random() - 0.5) * 1.15;
    sparkPos[i * 3] = bx;
    sparkPos[i * 3 + 1] = by;
    sparkPos[i * 3 + 2] = bz;
    sparkBasePos[i * 3] = bx;
    sparkBasePos[i * 3 + 1] = by;
    sparkBasePos[i * 3 + 2] = bz;
    sparkSeed[i] = Math.random() * Math.PI * 2;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: new THREE.Color('#ffe89c'),
    size: 0.11,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  root.add(sparks);

  return { root, bodyTilt, cargoPivot, wheels, sparks, sparkSeed, sparkBasePos, headlightCone };
}

/**
 * Constructs a real-time 3D PBR Hexagonal Brushed-Gold Maello Pencil with its exact
 * graphite nib tip at local (0, 0, 0) and barrel extending along +X.
 */
function buildPencil3DRig(mats: MaterialLibrary): PencilRig3D {
  const root = new THREE.Group();
  const barrel = new THREE.Group();
  root.add(barrel);

  // Graphite Nib Tip (tip at x = 0, base at x = 0.24)
  const nib = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.24, 12).rotateZ(Math.PI / 2),
    mats.graphite
  );
  nib.position.x = 0.12;
  barrel.add(nib);

  // Tapered Cedar Wood Collar (x = 0.24 -> 0.72)
  const woodCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.215, 0.48, 16).rotateZ(Math.PI / 2),
    mats.wood
  );
  woodCone.position.x = 0.48;
  barrel.add(woodCone);

  // 3D Faceted Hexagonal Brushed-Gold Barrel (6 flat sides catch specular highlights as it spins!)
  const hexBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 2.05, 6).rotateZ(Math.PI / 2),
    mats.goldBright
  );
  hexBarrel.position.x = 1.74;
  barrel.add(hexBarrel);

  // Emerald Metallic Crimped Ferrule Collar
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.228, 0.228, 0.34, 18).rotateZ(Math.PI / 2),
    mats.emerald
  );
  ferrule.position.x = 2.93;
  barrel.add(ferrule);

  // Twin Gold Crimp Rings
  [2.84, 3.02].forEach((x) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.232, 0.022, 8, 20).rotateY(Math.PI / 2),
      mats.gold
    );
    ring.position.x = x;
    barrel.add(ring);
  });

  // Matte-Obsidian Rounded End Cap
  const capBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.24, 16).rotateZ(Math.PI / 2),
    mats.obsidian
  );
  capBody.position.x = 3.22;
  barrel.add(capBody);

  const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), mats.obsidian);
  capDome.position.x = 3.34;
  barrel.add(capDome);

  // 3D Golden Ink Dust Sparkles right around the graphite contact point (0, 0, 0)
  const sparkCount = 16;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkSeed = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.random() - 0.5) * 0.3;
    sparkPos[i * 3 + 1] = Math.random() * 0.25;
    sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
    sparkSeed[i] = Math.random() * Math.PI * 2;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: new THREE.Color('#fff0a8'),
    size: 0.095,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  root.add(sparks);

  return { root, barrel, sparks, sparkSeed };
}

/**
 * Single shared, transparent, fixed WebGL PBR overlay that renders all visible
 * 3D Maello Studio Tow-Carts and 3D Brushed-Gold Pencils in ONE WebGL context
 * (zero context exhaustion, 0% GPU work when idle, graceful SVG fallback if WebGL fails).
 */
export function StoryStage3DOverlay({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) {
      setWebGLStageActive(false);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebGLStageActive(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setClearColor(0x000000, 0);

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    resize();

    // Procedural Studio Environment Map for authentic metallic gold/obsidian reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    pmrem.dispose();

    const scene = new THREE.Scene();
    scene.environment = envTarget.texture;

    // Warm Champagne Key Light + Emerald Rim Accent Light
    const keyLight = new THREE.DirectionalLight('#fff2cc', 2.4);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#2ce690', 1.45);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const fillLight = new THREE.AmbientLight('#f5ebd2', 0.65);
    scene.add(fillLight);

    const mats = createSharedMaterials();

    // Build reusable pooled 3D Cart rigs (one per cargo variant) + 1 shared 3D Pencil rig
    const variants: CartCargoVariant[] = ['services', 'performance', 'reels', 'build', 'contact'];
    const cartRigs = new Map<CartCargoVariant, CartRig3D>();
    variants.forEach((v) => {
      const rig = buildCart3DRig(v, mats);
      rig.root.visible = false;
      scene.add(rig.root);
      cartRigs.set(v, rig);
    });

    const pencilRig = buildPencil3DRig(mats);
    pencilRig.root.visible = false;
    scene.add(pencilRig.root);

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    camera.position.set(0, 0.18, 6.8);
    camera.lookAt(0, 0, 0);

    setWebGLStageActive(true);

    let rafId = 0;
    let lastHadDraw = true;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      rafId = window.requestAnimationFrame(renderFrame);
      const t = clock.getElapsedTime();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let drewSomething = false;

      // Read live DOM bounding rects inside rAF so WebGL stays 100% locked with zero scroll lag
      const visibleCarts: Array<{
        state: typeof cartAnchors extends Map<string, infer V> ? V : never;
        rect: DOMRect;
      }> = [];
      cartAnchors.forEach((c) => {
        if (!c.active || c.opacity <= 0.02 || !c.domEl) return;
        const rect = c.domEl.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 20) return;
        const pad = 90;
        if (
          rect.right + pad > 0 &&
          rect.left - pad < vw &&
          rect.bottom + pad > 0 &&
          rect.top - pad < vh
        ) {
          visibleCarts.push({ state: c, rect });
        }
      });

      const visiblePencils: Array<{
        state: typeof pencilAnchors extends Map<string, infer V> ? V : never;
        nibX: number;
        nibY: number;
      }> = [];
      pencilAnchors.forEach((p) => {
        if (!p.active || p.opacity <= 0.02 || !p.nibEl) return;
        const rect = p.nibEl.getBoundingClientRect();
        const nibX = rect.left + rect.width * 0.5;
        const nibY = rect.top + rect.height * 0.5;
        if (nibX > -240 && nibX < vw + 240 && nibY > -200 && nibY < vh + 200) {
          visiblePencils.push({ state: p, nibX, nibY });
        }
      });

      if (visibleCarts.length === 0 && visiblePencils.length === 0) {
        if (lastHadDraw) {
          renderer.setScissorTest(false);
          renderer.clear(true, true, false);
          lastHadDraw = false;
        }
        return;
      }

      renderer.setScissorTest(false);
      renderer.clear(true, true, false);
      renderer.setScissorTest(true);

      // 1. Render Visible 3D PBR Maello Tow-Carts inside Scissored Screen Boxes
      for (const { state: c, rect } of visibleCarts) {
        const rig = cartRigs.get(c.variant);
        if (!rig) continue;

        const padX = Math.round(rect.width * 0.28);
        const padY = Math.round(rect.height * 0.34);
        const boxLeft = rect.left - padX;
        const boxTop = rect.top - padY;
        const boxW = rect.width + padX * 2;
        const boxH = rect.height + padY * 2;

        // Clamp scissor strictly inside canvas while keeping viewport unclamped for edge sliding
        const scLeft = Math.max(0, Math.floor(boxLeft));
        const scRight = Math.min(vw, Math.ceil(boxLeft + boxW));
        const scTop = Math.max(0, Math.floor(boxTop));
        const scBottom = Math.min(vh, Math.ceil(boxTop + boxH));
        const scW = scRight - scLeft;
        const scH = scBottom - scTop;
        if (scW <= 2 || scH <= 2) continue;

        // Flip 3D model cleanly in real 3D when driving Left vs Right, plus subtle perspective yaw!
        const isLTR = c.direction === 'left-to-right';
        rig.root.visible = true;
        rig.root.rotation.set(0.06, (isLTR ? 0 : Math.PI) + c.yawRad, 0);
        rig.bodyTilt.rotation.z = c.pitchRad;
        rig.cargoPivot.rotation.z = c.cargoSwayRad;

        // Scale cart so its visual body matches exact DOM rect inside the padded box
        const scaleFactor = (rect.height / boxH) * 1.72;
        rig.root.scale.setScalar(scaleFactor);
        rig.root.position.set(0, -0.04, 0);

        // Spin all 4 real 3D spoked wheels
        const spinAngle = isLTR ? -c.wheelRad : c.wheelRad;
        for (const w of rig.wheels) {
          w.rotation.z = spinAngle;
        }

        // Update dynamic headlamp brightness & 3D tire spark particles
        const beamM = rig.headlightCone.material as THREE.MeshBasicMaterial;
        beamM.opacity = (0.14 + c.sparkIntensity * 0.18) * c.opacity;

        const sparkMat = rig.sparks.material as THREE.PointsMaterial;
        sparkMat.opacity = c.sparkIntensity * 0.92 * c.opacity;
        if (c.sparkIntensity > 0.04) {
          const posAttr = rig.sparks.geometry.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < rig.sparkSeed.length; i++) {
            const phase = (t * 4.5 + rig.sparkSeed[i]) % 1;
            const bx = rig.sparkBasePos[i * 3];
            const by = rig.sparkBasePos[i * 3 + 1];
            const bz = rig.sparkBasePos[i * 3 + 2];
            posAttr.setXYZ(i, bx - phase * 0.85, by + Math.sin(phase * Math.PI) * 0.34, bz);
          }
          posAttr.needsUpdate = true;
        }

        camera.aspect = boxW / boxH;
        camera.position.set(0, 0.22, 6.7);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();

        const vpBottom = vh - (boxTop + boxH);
        const scBottomGL = vh - scBottom;
        renderer.setViewport(boxLeft, vpBottom, boxW, boxH);
        renderer.setScissor(scLeft, scBottomGL, scW, scH);
        renderer.render(scene, camera);

        rig.root.visible = false;
        drewSomething = true;
      }

      // 2. Render Visible 3D PBR Brushed-Gold Maello Pencils Centered Precisely on Nib Point
      for (const { state: p, nibX, nibY } of visiblePencils) {
        const boxW = 360;
        const boxH = 260;
        const boxLeft = nibX - boxW * 0.5;
        const boxTop = nibY - boxH * 0.5;

        const scLeft = Math.max(0, Math.floor(boxLeft));
        const scRight = Math.min(vw, Math.ceil(boxLeft + boxW));
        const scTop = Math.max(0, Math.floor(boxTop));
        const scBottom = Math.min(vh, Math.ceil(boxTop + boxH));
        const scW = scRight - scLeft;
        const scH = scBottom - scTop;
        if (scW <= 2 || scH <= 2) continue;

        pencilRig.root.visible = true;
        pencilRig.root.position.set(0, 0, 0);
        pencilRig.root.rotation.set(0.16, -0.22, -p.angleRad);
        pencilRig.root.scale.setScalar(0.68 * p.scale);
        // Roll the hexagonal gold barrel along its own axis as it draws!
        pencilRig.barrel.rotation.x = p.rollRad;

        const pSparkMat = pencilRig.sparks.material as THREE.PointsMaterial;
        pSparkMat.opacity = p.sparkIntensity * 0.9 * p.opacity;
        if (p.sparkIntensity > 0.04) {
          const posAttr = pencilRig.sparks.geometry.getAttribute(
            'position'
          ) as THREE.BufferAttribute;
          for (let i = 0; i < pencilRig.sparkSeed.length; i++) {
            const phase = (t * 3.8 + pencilRig.sparkSeed[i]) % 1;
            const ang = pencilRig.sparkSeed[i] * 2.5;
            const rad = 0.06 + phase * 0.38;
            posAttr.setXYZ(
              i,
              Math.cos(ang) * rad,
              Math.sin(phase * Math.PI) * 0.28,
              Math.sin(ang) * rad
            );
          }
          posAttr.needsUpdate = true;
        }

        camera.aspect = boxW / boxH;
        camera.position.set(0, 0, 5.4);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();

        const vpBottom = vh - (boxTop + boxH);
        const scBottomGL = vh - scBottom;
        renderer.setViewport(boxLeft, vpBottom, boxW, boxH);
        renderer.setScissor(scLeft, scBottomGL, scW, scH);
        renderer.render(scene, camera);

        pencilRig.root.visible = false;
        drewSomething = true;
      }

      lastHadDraw = drewSomething;
    };

    window.addEventListener('resize', resize);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      setWebGLStageActive(false);

      envTarget.dispose();
      Object.values(mats).forEach((m) => m.dispose());
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}
