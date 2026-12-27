import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  cartAnchors,
  characterAnchors,
  pencilAnchors,
  setWebGLStageActive,
} from '../animations/storyStageStore';
import type { CartCargoVariant, CharacterStageMode } from '../animations/storyStageStore';

interface ArticulatedCharacter3D {
  root: THREE.Group;
  head: THREE.Group;
  halo: THREE.Mesh;
  eyeL: THREE.Mesh;
  eyeR: THREE.Mesh;
  armL: THREE.Group;
  armR: THREE.Group;
  thrusterRing: THREE.Mesh;
}

interface CartRig3D {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  cargoPivot: THREE.Group;
  driver: ArticulatedCharacter3D;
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

interface CharacterMediaRig3D {
  root: THREE.Group;
  character: ArticulatedCharacter3D;
  mediaFrame: THREE.Group;
  shardsGroup: THREE.Group;
  shards: Array<{
    mesh: THREE.Mesh;
    targetPos: THREE.Vector3;
    spinAxis: THREE.Vector3;
    phase: number;
  }>;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
  modeGroup: THREE.Group;
  modeChildren: THREE.Object3D[];
  particles: THREE.Points;
  particleSeeds: Float32Array;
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
    envMapIntensity: 1.7,
  });

  const goldDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8e6416'),
    metalness: 0.88,
    roughness: 0.34,
    envMapIntensity: 1.2,
  });

  const obsidian = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#131b16'),
    metalness: 0.58,
    roughness: 0.3,
    envMapIntensity: 1.2,
  });

  const visorGlass = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#07120c'),
    metalness: 0.92,
    roughness: 0.08,
    envMapIntensity: 1.85,
  });

  const holoGlass = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#11402b'),
    emissive: new THREE.Color('#0e5936'),
    emissiveIntensity: 0.65,
    metalness: 0.45,
    roughness: 0.18,
    transparent: true,
    opacity: 0.88,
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
    color: new THREE.Color('#3af29c'),
    emissive: new THREE.Color('#17a967'),
    emissiveIntensity: 2.1,
    metalness: 0.2,
    roughness: 0.18,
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
    visorGlass,
    holoGlass,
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
 * Builds the articulated 3D PBR Maello Creative Director Character:
 * Sleek brushed champagne-gold & matte-obsidian sculpted chassis, glossy visor with
 * expressive blinking glowing emerald LED eyes, hovering golden halo crown,
 * articulated arms/hands, and glowing anti-gravity emerald hover ring.
 */
function buildMaelloCharacter3D(mats: MaterialLibrary): ArticulatedCharacter3D {
  const root = new THREE.Group();

  // Articulated Head Group (tracks cursor & reacts to scroll transformations)
  const head = new THREE.Group();
  head.position.set(0, 0.74, 0);
  root.add(head);

  // Rounded Helmet Shell (Brushed Gold + Obsidian Side Pods)
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), mats.goldBright);
  helmet.scale.set(1.06, 0.94, 0.96);
  head.add(helmet);

  // Glossy Dark Studio Visor Faceplate
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.365, 22, 18), mats.visorGlass);
  visor.scale.set(1.02, 0.72, 0.68);
  visor.position.set(0, -0.02, 0.21);
  head.add(visor);

  // Expressive Glowing Emerald LED Pill-Eyes (Blink periodically!)
  const eyeGeo = new THREE.CapsuleGeometry(0.048, 0.07, 8, 12);
  const eyeL = new THREE.Mesh(eyeGeo, mats.emeraldGlow);
  eyeL.position.set(-0.14, 0.01, 0.44);
  head.add(eyeL);

  const eyeR = new THREE.Mesh(eyeGeo, mats.emeraldGlow);
  eyeR.position.set(0.14, 0.01, 0.44);
  head.add(eyeR);

  // Sleek Studio Earphone Pods on Both Sides of Helmet
  const earGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16).rotateZ(Math.PI / 2);
  [-0.45, 0.45].forEach((x) => {
    const ear = new THREE.Mesh(earGeo, mats.obsidian);
    ear.position.set(x, 0, 0);
    head.add(ear);
    const earRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.022, 8, 18).rotateY(Math.PI / 2),
      mats.emeraldGlow
    );
    earRing.position.set(x > 0 ? x + 0.05 : x - 0.05, 0, 0);
    head.add(earRing);
  });

  // Hovering Brushed-Gold Crown Halo Ring Above Helmet
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.028, 10, 28), mats.goldBright);
  halo.rotation.x = Math.PI / 2 - 0.18;
  halo.position.set(0, 0.52, 0);
  head.add(halo);

  // Neck Joint Ring
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.16, 14), mats.obsidian);
  neck.position.set(0, 0.34, 0);
  root.add(neck);

  // Sculpted Torso (Matte Obsidian Core + Brushed-Gold Collar + Glowing Emerald Emblem)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.42, 12, 20), mats.obsidian);
  torso.scale.set(1.04, 1, 0.84);
  torso.position.set(0, -0.04, 0);
  root.add(torso);

  const chestArmor = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 10, 24), mats.gold);
  chestArmor.rotation.x = Math.PI / 2;
  chestArmor.position.set(0, 0.2, 0);
  root.add(chestArmor);

  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.emeraldGlow);
  chestCore.position.set(0, 0.02, 0.28);
  root.add(chestCore);

  // Articulated Left Arm & Hand (Pivot at Shoulder!)
  const armL = new THREE.Group();
  armL.position.set(-0.44, 0.18, 0.02);
  const shoulderGeo = new THREE.SphereGeometry(0.11, 14, 14);
  const armTubeGeo = new THREE.CapsuleGeometry(0.075, 0.36, 8, 12);
  const handGeo = new THREE.SphereGeometry(0.115, 14, 14);

  armL.add(new THREE.Mesh(shoulderGeo, mats.gold));
  const armLTube = new THREE.Mesh(armTubeGeo, mats.obsidian);
  armLTube.position.set(-0.04, -0.24, 0.12);
  armLTube.rotation.x = -0.45;
  armL.add(armLTube);
  const handL = new THREE.Mesh(handGeo, mats.goldBright);
  handL.position.set(-0.06, -0.42, 0.28);
  armL.add(handL);
  root.add(armL);

  // Articulated Right Arm & Hand (Pivot at Shoulder!)
  const armR = new THREE.Group();
  armR.position.set(0.44, 0.18, 0.02);
  armR.add(new THREE.Mesh(shoulderGeo, mats.gold));
  const armRTube = new THREE.Mesh(armTubeGeo, mats.obsidian);
  armRTube.position.set(0.04, -0.24, 0.12);
  armRTube.rotation.x = -0.45;
  armR.add(armRTube);
  const handR = new THREE.Mesh(handGeo, mats.goldBright);
  handR.position.set(0.06, -0.42, 0.28);
  armR.add(handR);
  root.add(armR);

  // Sleek Lower Hover Pod + Glowing Emerald Anti-Gravity Thruster Ring
  const lowerBelt = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.042, 10, 20), mats.goldBright);
  lowerBelt.rotation.x = Math.PI / 2;
  lowerBelt.position.set(0, -0.44, 0);
  root.add(lowerBelt);

  const hoverCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 18), mats.obsidian);
  hoverCone.rotation.x = Math.PI;
  hoverCone.position.set(0, -0.62, 0);
  root.add(hoverCone);

  const thrusterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.032, 10, 24),
    mats.emeraldGlow
  );
  thrusterRing.rotation.x = Math.PI / 2;
  thrusterRing.position.set(0, -0.84, 0);
  root.add(thrusterRing);

  return { root, head, halo, eyeL, eyeR, armL, armR, thrusterRing };
}

/**
 * Builds the 3D Character Media-to-Effects Transform Stage:
 * - At morph = 0: Character calmly holds a glossy 3D holographic Media Frame in both hands.
 * - On scroll down (morph = 0 -> 1): Character raises arms, splits the media frame into
 *   8 orbiting 3D glass/gold shards, deploys gyroscopic energy rings, raises mode-specific
 *   3D agency sculptures, and ignites 72 swirling 3D gold & emerald particles!
 */
function buildCharacterMediaRig(
  mode: CharacterStageMode,
  mats: MaterialLibrary
): CharacterMediaRig3D {
  const root = new THREE.Group();

  // Articulated 3D Maello Character positioned at center-back of stage
  const character = buildMaelloCharacter3D(mats);
  character.root.position.set(0, -0.06, -0.25);
  root.add(character.root);

  // Soft Ground Shadow beneath Hovering Character
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), mats.shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -1.16, -0.25);
  root.add(shadow);

  // 1. INITIAL STATE: Glossy 3D Holographic Media Frame Held Directly in Character's Hands
  const mediaFrame = new THREE.Group();
  mediaFrame.position.set(0, -0.24, 0.56);

  const frameBorder = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.84, 0.07), mats.goldBright);
  mediaFrame.add(frameBorder);

  const frameGlass = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.72, 0.09), mats.holoGlass);
  mediaFrame.add(frameGlass);

  // Embossed Media Play / Creative Icon on the Held Card
  const cardPlay = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 3), mats.goldBright);
  cardPlay.rotation.z = -Math.PI / 2;
  cardPlay.position.set(0.02, 0.02, 0.08);
  mediaFrame.add(cardPlay);

  const cardAccentBar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.055, 0.1), mats.emeraldGlow);
  cardAccentBar.position.set(0, -0.24, 0.06);
  mediaFrame.add(cardAccentBar);
  root.add(mediaFrame);

  // 2. MORPHED SHARDS: 8 Floating 3D Metallic/Glass Mosaic Tiles Exploding Outward on Scroll!
  const shardsGroup = new THREE.Group();
  root.add(shardsGroup);
  const shards: CharacterMediaRig3D['shards'] = [];
  const shardGeo = new THREE.BoxGeometry(0.32, 0.24, 0.055);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const mat = i % 3 === 0 ? mats.goldBright : i % 3 === 1 ? mats.emerald : mats.obsidian;
    const mesh = new THREE.Mesh(shardGeo, mat);
    shardsGroup.add(mesh);
    shards.push({
      mesh,
      targetPos: new THREE.Vector3(
        Math.cos(angle) * (1.28 + (i % 2) * 0.28),
        Math.sin(angle) * 0.82 + 0.08,
        Math.sin(angle * 2) * 0.65
      ),
      spinAxis: new THREE.Vector3(
        Math.cos(angle + 1),
        Math.sin(angle + 0.5),
        Math.cos(angle * 1.7)
      ).normalize(),
      phase: i * 0.78,
    });
  }

  // 3. GYROSCOPIC ENERGY RINGS Expanding Around the Character on Scroll Down
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.026, 12, 48), mats.goldBright);
  ringA.position.set(0, 0.06, -0.1);
  root.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.022, 12, 44), mats.emeraldGlow);
  ringB.position.set(0, 0.06, -0.1);
  root.add(ringB);

  // 4. MODE-SPECIFIC 3D AGENCY EFFECT SCULPTURES Materializing From the Transformed Frame
  const modeGroup = new THREE.Group();
  root.add(modeGroup);
  const modeChildren: THREE.Object3D[] = [];

  if (mode === 'performance') {
    // 5 Rising Metallic Growth Pillars + Spinning Golden Target Ring
    const barHeights = [0.45, 0.72, 1.02, 1.28, 1.56];
    barHeights.forEach((h, idx) => {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, h, 0.2),
        idx % 2 === 0 ? mats.emerald : mats.goldBright
      );
      pillar.position.set(-1.12 + idx * 0.56, -0.9 + h * 0.5, 0.35 - Math.abs(idx - 2) * 0.14);
      modeGroup.add(pillar);
      modeChildren.push(pillar);
    });
  } else if (mode === 'pipeline') {
    // 3 Orbiting Unified Agency Orbs (Strategy · Creative · Growth)
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const orbGroup = new THREE.Group();
      orbGroup.position.set(Math.cos(a) * 1.25, Math.sin(a) * 0.55 + 0.1, Math.sin(a) * 0.65);
      orbGroup.add(
        new THREE.Mesh(
          new THREE.OctahedronGeometry(0.24, 1),
          i === 1 ? mats.goldBright : mats.emerald
        )
      );
      orbGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 8, 22), mats.goldBright));
      modeGroup.add(orbGroup);
      modeChildren.push(orbGroup);
    }
  } else if (mode === 'reels') {
    // Floating 9:16 Vertical Hologram Reel + Glowing Ring-Light Halo
    const reelPhone = new THREE.Group();
    reelPhone.position.set(0.98, 0.24, 0.38);
    reelPhone.add(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.96, 0.08), mats.obsidian));
    reelPhone.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.04), mats.goldBright));
    const tri = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 3), mats.emeraldGlow);
    tri.rotation.z = -Math.PI / 2;
    tri.position.z = 0.08;
    reelPhone.add(tri);
    modeGroup.add(reelPhone);
    modeChildren.push(reelPhone);

    const studioHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.04, 12, 28),
      mats.headlampMat
    );
    studioHalo.position.set(-1.02, 0.3, 0.32);
    modeGroup.add(studioHalo);
    modeChildren.push(studioHalo);
  } else {
    // 'hero': Twin Floating Golden Diamond Prisms + Vertical Mini-Reel Satellites
    [-1.18, 1.18].forEach((x, idx) => {
      const sat = new THREE.Group();
      sat.position.set(x, idx === 0 ? 0.35 : -0.1, 0.32);
      sat.add(
        new THREE.Mesh(
          new THREE.OctahedronGeometry(0.24, 0),
          idx === 0 ? mats.goldBright : mats.emeraldGlow
        )
      );
      sat.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.02, 8, 24), mats.gold));
      modeGroup.add(sat);
      modeChildren.push(sat);
    });
  }

  // 5. SWIRLING 3D GOLD & EMERALD PARTICLE VORTEX (72 Particles Bursting Out on Scroll!)
  const pCount = 72;
  const pPos = new Float32Array(pCount * 3);
  const particleSeeds = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const radius = 0.65 + Math.random() * 1.15;
    const yOff = (Math.random() - 0.5) * 1.5;
    particleSeeds[i * 3] = theta;
    particleSeeds[i * 3 + 1] = radius;
    particleSeeds[i * 3 + 2] = yOff;
    pPos[i * 3] = 0;
    pPos[i * 3 + 1] = -0.2;
    pPos[i * 3 + 2] = 0.4;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: new THREE.Color('#fae49e'),
    size: 0.085,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(pGeo, pMat);
  root.add(particles);

  return {
    root,
    character,
    mediaFrame,
    shardsGroup,
    shards,
    ringA,
    ringB,
    modeGroup,
    modeChildren,
    particles,
    particleSeeds,
  };
}

/**
 * Builds a chunky 3D rubber wheel with 12 physical tread lugs, brushed-gold machined rim,
 * 6 real cylindrical spokes, and an emerald center hub cap.
 */
function buildWheel3D(mats: MaterialLibrary): THREE.Group {
  const wheel = new THREE.Group();

  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.115, 14, 28), mats.rubber);
  wheel.add(tire);

  const lugGeo = new THREE.BoxGeometry(0.085, 0.065, 0.22);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.rubber);
    lug.position.set(Math.cos(a) * 0.455, Math.sin(a) * 0.455, 0);
    lug.rotation.z = a;
    wheel.add(lug);
  }

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.042, 12, 24), mats.goldBright);
  wheel.add(rim);

  const spokeGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.48, 8);
  for (let i = 0; i < 3; i++) {
    const spoke = new THREE.Mesh(spokeGeo, mats.gold);
    spoke.rotation.z = (i * Math.PI) / 3;
    wheel.add(spoke);
  }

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
    const heights = [0.62, 0.92, 1.24];
    heights.forEach((h, i) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, h, 0.32),
        i === 1 ? mats.goldBright : mats.emerald
      );
      bar.position.set(-0.56 + i * 0.4, h * 0.5 + 0.04, (i - 1) * 0.14);
      cargo.add(bar);
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.046, 12, 28), mats.goldBright);
    outerRing.position.set(0.72, 0.6, 0.06);
    outerRing.rotation.y = -0.28;
    cargo.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.04, 12, 24), mats.emeraldGlow);
    innerRing.position.set(0.72, 0.6, 0.08);
    innerRing.rotation.y = -0.28;
    cargo.add(innerRing);
    return cargo;
  }

  if (variant === 'reels') {
    const phone = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.02, 0.09), mats.obsidian);
    phone.position.set(-0.4, 0.58, 0.12);
    phone.rotation.set(0, 0.22, 0.1);
    cargo.add(phone);

    const phoneBezel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.06, 0.05), mats.goldBright);
    phoneBezel.position.set(-0.4, 0.58, 0.09);
    phoneBezel.rotation.set(0, 0.22, 0.1);
    cargo.add(phoneBezel);

    const clapper = new THREE.Group();
    clapper.position.set(0.46, 0.52, -0.05);
    clapper.rotation.set(0, -0.22, -0.08);
    clapper.add(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.64, 0.1), mats.obsidian));
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.12), mats.goldBright);
    topBar.position.set(0, 0.41, 0);
    topBar.rotation.z = 0.18;
    clapper.add(topBar);
    cargo.add(clapper);
    return cargo;
  }

  if (variant === 'build') {
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.07, 0.62), mats.gold);
    laptopBase.position.set(-0.22, 0.12, 0);
    laptopBase.rotation.y = 0.16;
    cargo.add(laptopBase);

    const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.68, 0.06), mats.obsidian);
    laptopScreen.position.set(-0.27, 0.46, -0.25);
    laptopScreen.rotation.set(-0.22, 0.16, 0);
    cargo.add(laptopScreen);

    [mats.goldBright, mats.emerald].forEach((m, idx) => {
      const tile = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 0.08), m);
      tile.position.set(0.58 + idx * 0.14, 0.44 + idx * 0.06, 0.12 - idx * 0.14);
      tile.rotation.set(0, -0.3, -0.14 + idx * 0.12);
      cargo.add(tile);
    });
    return cargo;
  }

  if (variant === 'contact') {
    const envGroup = new THREE.Group();
    envGroup.position.set(0.14, 0.54, 0);
    envGroup.rotation.set(0, -0.16, 0.05);
    envGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.9, 0.14), mats.goldBright));
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.09, 20), mats.emeraldGlow);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0.02, 0.11);
    envGroup.add(seal);
    cargo.add(envGroup);
    return cargo;
  }

  const boardA = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.86, 0.09), mats.emerald);
  boardA.position.set(-0.42, 0.52, 0.14);
  boardA.rotation.set(0, 0.24, 0.12);
  cargo.add(boardA);

  const boardB = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.98, 0.1), mats.obsidian);
  boardB.position.set(0.2, 0.58, -0.06);
  boardB.rotation.set(0, -0.08, -0.04);
  cargo.add(boardB);

  const floatingGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.emeraldGlow);
  floatingGem.position.set(0.7, 0.64, 0.16);
  cargo.add(floatingGem);

  return cargo;
}

/**
 * Constructs a complete real-time 3D PBR Maello Studio Tow-Cart steered by an articulated
 * 3D Maello Character Operator gripping the golden rear handle bar!
 */
function buildCart3DRig(variant: CartCargoVariant, mats: MaterialLibrary): CartRig3D {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(1.75, 28), mats.shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.scale.set(1.12, 0.44, 1);
  shadowPlane.position.set(0, -0.84, 0);
  root.add(shadowPlane);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.34, 1.18), mats.obsidian);
  chassis.position.set(0.05, -0.26, 0);
  bodyTilt.add(chassis);

  const trimTop = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.075, 1.24), mats.goldBright);
  trimTop.position.set(0.05, -0.08, 0);
  bodyTilt.add(trimTop);

  const trimBot = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.065, 1.12), mats.goldDark);
  trimBot.position.set(0.05, -0.44, 0);
  bodyTilt.add(trimBot);

  const underglow = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.055, 1.22), mats.emeraldGlow);
  underglow.position.set(0.05, -0.36, 0);
  bodyTilt.add(underglow);

  const badgePlate = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.17, 1.25), mats.goldBright);
  badgePlate.position.set(0.05, -0.23, 0);
  bodyTilt.add(badgePlate);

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

  const sideRailGeo = new THREE.CylinderGeometry(0.038, 0.038, 2.52, 10);
  sideRailGeo.rotateZ(Math.PI / 2);
  [0.78, 0.36].forEach((y) => {
    [0.52, -0.52].forEach((z) => {
      const rail = new THREE.Mesh(sideRailGeo, y > 0.5 ? mats.goldBright : mats.gold);
      rail.position.set(0.04, y, z);
      bodyTilt.add(rail);
    });
  });

  const crossGeo = new THREE.CylinderGeometry(0.038, 0.038, 1.08, 10);
  crossGeo.rotateX(Math.PI / 2);
  [1.26, -1.22].forEach((x) => {
    const bar = new THREE.Mesh(crossGeo, mats.goldBright);
    bar.position.set(x, 0.78, 0);
    bodyTilt.add(bar);
  });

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

  // 3D Maello Character Operator Riding & Steering the Studio Cart!
  const driver = buildMaelloCharacter3D(mats);
  driver.root.scale.setScalar(0.62);
  driver.root.position.set(-1.05, 0.72, 0);
  driver.root.rotation.y = Math.PI / 2;
  driver.armL.rotation.x = -0.75;
  driver.armR.rotation.x = -0.75;
  bodyTilt.add(driver.root);

  const headlamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.86), mats.headlampMat);
  headlamp.position.set(1.48, -0.2, 0);
  bodyTilt.add(headlamp);

  const headlightCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.68, 1.45, 18, 1, true).rotateZ(Math.PI / 2),
    mats.beamMat
  );
  headlightCone.position.set(2.24, -0.24, 0);
  bodyTilt.add(headlightCone);

  const hitchBlock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), mats.gold);
  hitchBlock.position.set(-1.42, -0.24, 0);
  bodyTilt.add(hitchBlock);

  const hitchRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 10, 20), mats.goldBright);
  hitchRing.position.set(-1.58, -0.24, 0);
  bodyTilt.add(hitchRing);

  const cargoPivot = new THREE.Group();
  cargoPivot.position.set(0.18, -0.05, 0);
  cargoPivot.add(buildCargo3D(variant, mats));
  bodyTilt.add(cargoPivot);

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

  const axleGeo = new THREE.CylinderGeometry(0.048, 0.048, 1.32, 10).rotateX(Math.PI / 2);
  [-0.86, 0.92].forEach((x) => {
    const axle = new THREE.Mesh(axleGeo, mats.goldDark);
    axle.position.set(x, -0.44, 0);
    bodyTilt.add(axle);
  });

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

  return {
    root,
    bodyTilt,
    cargoPivot,
    driver,
    wheels,
    sparks,
    sparkSeed,
    sparkBasePos,
    headlightCone,
  };
}

/**
 * Constructs a real-time 3D PBR Hexagonal Brushed-Gold Maello Pencil with its exact
 * graphite nib tip at local (0, 0, 0) and barrel extending along +X.
 */
function buildPencil3DRig(mats: MaterialLibrary): PencilRig3D {
  const root = new THREE.Group();
  const barrel = new THREE.Group();
  root.add(barrel);

  const nib = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.24, 12).rotateZ(Math.PI / 2),
    mats.graphite
  );
  nib.position.x = 0.12;
  barrel.add(nib);

  const woodCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.215, 0.48, 16).rotateZ(Math.PI / 2),
    mats.wood
  );
  woodCone.position.x = 0.48;
  barrel.add(woodCone);

  const hexBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 2.05, 6).rotateZ(Math.PI / 2),
    mats.goldBright
  );
  hexBarrel.position.x = 1.74;
  barrel.add(hexBarrel);

  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.228, 0.228, 0.34, 18).rotateZ(Math.PI / 2),
    mats.emerald
  );
  ferrule.position.x = 2.93;
  barrel.add(ferrule);

  [2.84, 3.02].forEach((x) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.232, 0.022, 8, 20).rotateY(Math.PI / 2),
      mats.gold
    );
    ring.position.x = x;
    barrel.add(ring);
  });

  const capBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.24, 16).rotateZ(Math.PI / 2),
    mats.obsidian
  );
  capBody.position.x = 3.22;
  barrel.add(capBody);

  const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), mats.obsidian);
  capDome.position.x = 3.34;
  barrel.add(capDome);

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
 * Single shared, transparent, fixed WebGL PBR overlay that renders:
 * 1) All visible 3D PBR Maello Characters handling media elements & morphing them into live 3D effects on scroll down
 * 2) All visible 3D PBR Maello Studio Tow-Carts (steered by the 3D Character!)
 * 3) All visible 3D PBR Rolling Brushed-Gold Maello Pencils
 * Runs in ONE WebGL context (0% GPU work when idle, graceful fallback if WebGL is unavailable).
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
    renderer.toneMappingExposure = 1.2;
    renderer.setClearColor(0x000000, 0);

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    resize();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    pmrem.dispose();

    const scene = new THREE.Scene();
    scene.environment = envTarget.texture;

    const keyLight = new THREE.DirectionalLight('#fff2cc', 2.45);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#2ce690', 1.6);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const fillLight = new THREE.AmbientLight('#f5ebd2', 0.68);
    scene.add(fillLight);

    const mats = createSharedMaterials();

    // Pooled 3D Cart rigs (one per variant)
    const variants: CartCargoVariant[] = ['services', 'performance', 'reels', 'build', 'contact'];
    const cartRigs = new Map<CartCargoVariant, CartRig3D>();
    variants.forEach((v) => {
      const rig = buildCart3DRig(v, mats);
      rig.root.visible = false;
      scene.add(rig.root);
      cartRigs.set(v, rig);
    });

    // Pooled 3D Character Media-to-Effects rigs (one per stage mode)
    const modes: CharacterStageMode[] = ['hero', 'pipeline', 'performance', 'reels'];
    const charRigs = new Map<CharacterStageMode, CharacterMediaRig3D>();
    modes.forEach((m) => {
      const rig = buildCharacterMediaRig(m, mats);
      rig.root.visible = false;
      scene.add(rig.root);
      charRigs.set(m, rig);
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
      const blinkWave = Math.sin(t * 1.9);
      const eyeScaleY = blinkWave > 0.985 ? 0.15 : 1;

      // Gather visible 3D Character Media Stages
      const visibleChars: Array<{
        state: typeof characterAnchors extends Map<string, infer V> ? V : never;
        rect: DOMRect;
      }> = [];
      characterAnchors.forEach((ch) => {
        if (!ch.active || !ch.domEl) return;
        const rect = ch.domEl.getBoundingClientRect();
        if (rect.width < 60 || rect.height < 60) return;
        if (rect.right > 0 && rect.left < vw && rect.bottom > 0 && rect.top < vh) {
          visibleChars.push({ state: ch, rect });
        }
      });

      // Gather visible 3D Carts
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

      // Gather visible 3D Pencils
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

      if (visibleChars.length === 0 && visibleCarts.length === 0 && visiblePencils.length === 0) {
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

      let drewSomething = false;

      // 1. RENDER VISIBLE 3D CHARACTERS HANDLING MEDIA ELEMENTS → MORPHING INTO 3D EFFECTS ON SCROLL
      for (const { state: ch, rect } of visibleChars) {
        const rig = charRigs.get(ch.mode);
        if (!rig) continue;

        const scLeft = Math.max(0, Math.floor(rect.left));
        const scRight = Math.min(vw, Math.ceil(rect.right));
        const scTop = Math.max(0, Math.floor(rect.top));
        const scBottom = Math.min(vh, Math.ceil(rect.bottom));
        const scW = scRight - scLeft;
        const scH = scBottom - scTop;
        if (scW <= 4 || scH <= 4) continue;

        const m = Math.max(0, Math.min(1, ch.morphProgress));
        const fxEase = 1 - Math.pow(1 - m, 2.2);
        const hoverY = Math.sin(t * 2.4) * 0.06;

        rig.root.visible = true;
        rig.root.position.set(0, hoverY, 0);

        // Character subtle body float, cursor look-at, blinking LED eyes & dramatic arm conduct on scroll!
        const c = rig.character;
        c.root.rotation.y = ch.mouseX * 0.28 + Math.sin(m * Math.PI) * 0.35;
        c.head.rotation.y = ch.mouseX * 0.42;
        c.head.rotation.x = ch.mouseY * 0.22 - fxEase * 0.16;
        c.halo.rotation.z = t * (0.9 + fxEase * 2.8);
        c.eyeL.scale.y = eyeScaleY;
        c.eyeR.scale.y = eyeScaleY;
        c.thrusterRing.scale.setScalar(1 + Math.sin(t * 6) * 0.06 + fxEase * 0.14);

        // Arms: at m = 0 holding the 3D media frame calmly in front; as m -> 1 raising & spreading to unleash 3D FX!
        c.armL.rotation.set(-0.2 - fxEase * 0.85, 0, 0.18 + fxEase * 1.18);
        c.armR.rotation.set(-0.2 - fxEase * 0.85, 0, -0.18 - fxEase * 1.18);

        // Held Media Frame: crisp & proud at m = 0 -> shrinks, spins & dissolves as shards erupt!
        const frameStay = Math.max(0, 1 - m * 2.35);
        rig.mediaFrame.visible = frameStay > 0.02;
        rig.mediaFrame.scale.setScalar(Math.max(0.01, frameStay));
        rig.mediaFrame.rotation.set(
          ch.mouseY * 0.18 + m * 1.2,
          ch.mouseX * 0.25 + m * Math.PI * 1.6,
          m * 0.5
        );
        rig.mediaFrame.position.set(0, -0.22 + m * 0.45, 0.56);

        // Exploding 8 Orbiting 3D Mosaic Shards
        const shardVis = Math.min(1, Math.max(0, (m - 0.06) / 0.35));
        rig.shardsGroup.visible = shardVis > 0.02;
        for (const s of rig.shards) {
          const orbitAng = t * 0.85 + s.phase;
          const ox = s.targetPos.x * fxEase;
          const oy = s.targetPos.y * fxEase;
          const oz = s.targetPos.z * fxEase;
          const cosA = Math.cos(orbitAng * 0.45);
          const sinA = Math.sin(orbitAng * 0.45);
          s.mesh.position.set(
            ox * cosA - oz * sinA,
            oy + Math.sin(t * 2.1 + s.phase) * 0.12 * fxEase,
            ox * sinA + oz * cosA
          );
          s.mesh.rotation.set(
            s.spinAxis.x * (t * 1.4 + m * 3),
            s.spinAxis.y * (t * 1.4 + m * 3),
            s.spinAxis.z * (t * 1.2)
          );
          s.mesh.scale.setScalar(Math.max(0.01, shardVis * (0.75 + 0.35 * fxEase)));
        }

        // Expanding Gyroscopic Energy Rings
        const ringScale = Math.max(0.01, fxEase);
        rig.ringA.visible = fxEase > 0.03;
        rig.ringB.visible = fxEase > 0.03;
        rig.ringA.scale.setScalar(ringScale);
        rig.ringB.scale.setScalar(ringScale);
        rig.ringA.rotation.set(0.65 + t * 0.4, t * 0.65, 0.3);
        rig.ringB.rotation.set(-0.55 - t * 0.35, -t * 0.8, 0.7);

        // Mode-Specific 3D Agency Effects Materializing Around Character
        const modeScale = Math.max(0.01, Math.min(1, (m - 0.12) / 0.55));
        rig.modeGroup.visible = modeScale > 0.02;
        rig.modeGroup.scale.setScalar(modeScale);
        rig.modeGroup.rotation.y = ch.mode === 'pipeline' ? t * 0.75 : Math.sin(t * 0.9) * 0.18;
        rig.modeChildren.forEach((child, idx) => {
          if (ch.mode === 'performance') {
            child.scale.y = Math.max(0.05, modeScale * (0.85 + Math.sin(t * 2.6 + idx) * 0.16));
          } else {
            child.rotation.y = t * (0.9 + idx * 0.25);
          }
        });

        // 72 Swirling 3D Gold & Emerald Particles
        const pMat = rig.particles.material as THREE.PointsMaterial;
        pMat.opacity = Math.min(0.95, fxEase * 1.15);
        if (fxEase > 0.03) {
          const pAttr = rig.particles.geometry.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < 72; i++) {
            const theta = rig.particleSeeds[i * 3] + t * (0.7 + (i % 5) * 0.12) + m * 2.4;
            const rad = rig.particleSeeds[i * 3 + 1] * fxEase;
            const yBase = rig.particleSeeds[i * 3 + 2] * fxEase;
            pAttr.setXYZ(
              i,
              Math.cos(theta) * rad,
              yBase + Math.sin(t * 2 + i) * 0.12,
              Math.sin(theta) * rad
            );
          }
          pAttr.needsUpdate = true;
        }

        const aspect = rect.width / rect.height;
        camera.aspect = aspect;
        camera.position.set(0, 0.1, aspect < 1 ? 6.4 : 5.2);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();

        const vpBottom = vh - rect.bottom;
        const scBottomGL = vh - scBottom;
        renderer.setViewport(rect.left, vpBottom, rect.width, rect.height);
        renderer.setScissor(scLeft, scBottomGL, scW, scH);
        renderer.render(scene, camera);

        rig.root.visible = false;
        drewSomething = true;
      }

      // 2. RENDER VISIBLE 3D PBR MAELLO TOW-CARTS (STEERED BY 3D CHARACTER!)
      for (const { state: c, rect } of visibleCarts) {
        const rig = cartRigs.get(c.variant);
        if (!rig) continue;

        const padX = Math.round(rect.width * 0.28);
        const padY = Math.round(rect.height * 0.36);
        const boxLeft = rect.left - padX;
        const boxTop = rect.top - padY;
        const boxW = rect.width + padX * 2;
        const boxH = rect.height + padY * 2;

        const scLeft = Math.max(0, Math.floor(boxLeft));
        const scRight = Math.min(vw, Math.ceil(boxLeft + boxW));
        const scTop = Math.max(0, Math.floor(boxTop));
        const scBottom = Math.min(vh, Math.ceil(boxTop + boxH));
        const scW = scRight - scLeft;
        const scH = scBottom - scTop;
        if (scW <= 2 || scH <= 2) continue;

        const isLTR = c.direction === 'left-to-right';
        rig.root.visible = true;
        rig.root.rotation.set(0.06, (isLTR ? 0 : Math.PI) + c.yawRad, 0);
        rig.bodyTilt.rotation.z = c.pitchRad;
        rig.cargoPivot.rotation.z = c.cargoSwayRad;

        // Animate Cart Operator Character Leaning Forward & Blinking!
        rig.driver.halo.rotation.z = t * 1.8;
        rig.driver.eyeL.scale.y = eyeScaleY;
        rig.driver.eyeR.scale.y = eyeScaleY;
        rig.driver.head.rotation.x = -c.cargoSwayRad * 0.9;

        const scaleFactor = (rect.height / boxH) * 1.72;
        rig.root.scale.setScalar(scaleFactor);
        rig.root.position.set(0, -0.04, 0);

        const spinAngle = isLTR ? -c.wheelRad : c.wheelRad;
        for (const w of rig.wheels) {
          w.rotation.z = spinAngle;
        }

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

      // 3. RENDER VISIBLE 3D PBR ROLLING BRUSHED-GOLD MAELLO PENCILS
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
