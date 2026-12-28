import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  cartAnchors,
  characterAnchors,
  companionFlightState,
  pencilAnchors,
  setWebGLStageActive,
} from '../animations/storyStageStore';
import type { CartCargoVariant, CharacterStageMode } from '../animations/storyStageStore';

interface ArticulatedCharacter3D {
  root: THREE.Group;
  head: THREE.Group;
  haloInner: THREE.Mesh;
  haloOuter: THREE.Mesh;
  eyeL: THREE.Mesh;
  eyeR: THREE.Mesh;
  happyEyeL: THREE.Mesh;
  happyEyeR: THREE.Mesh;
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

/** Generates a fine procedural brushed champagne-metal texture in memory (zero network assets). */
function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 112 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
      for (let s = 0; s < 5; s++) {
        const x = Math.random() * 256;
        const w = 22 + Math.random() * 68;
        const streak = 96 + Math.floor(Math.random() * 64);
        ctx.fillStyle = `rgba(${streak},${streak},${streak},0.35)`;
        ctx.fillRect(x, y, w, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/** Generates a genuinely soft feathered Gaussian radial contact shadow texture. */
function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.56)');
    grad.addColorStop(0.42, 'rgba(0, 0, 0, 0.28)');
    grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Custom GLSL Fresnel rim-glow shader producing an ethereal emerald-champagne edge aura. */
function createFresnelAuraMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorGold: { value: new THREE.Color('#fae49e') },
      uColorEmerald: { value: new THREE.Color('#2de08b') },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorGold;
      uniform vec3 uColorEmerald;
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPos);
        float fresnel = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.7);
        float shift = 0.5 + 0.5 * sin(uTime * 1.4 + n.y * 3.0);
        vec3 col = mix(uColorEmerald, uColorGold, shift);
        gl_FragColor = vec4(col, fresnel * 0.62);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

function createSharedMaterials() {
  const brushedTex = createBrushedMetalTexture();
  const softShadowTex = createSoftShadowTexture();

  const gold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e6c05e'),
    metalness: 0.94,
    roughness: 0.24,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.008,
    envMapIntensity: 1.55,
  });

  const goldBright = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fae49e'),
    metalness: 0.96,
    roughness: 0.16,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.006,
    envMapIntensity: 1.8,
  });

  const goldDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8e6416'),
    metalness: 0.88,
    roughness: 0.34,
    bumpMap: brushedTex,
    bumpScale: 0.008,
    envMapIntensity: 1.25,
  });

  const obsidian = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#121a15'),
    metalness: 0.62,
    roughness: 0.26,
    envMapIntensity: 1.35,
  });

  const visorGlass = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#06110b'),
    metalness: 0.94,
    roughness: 0.06,
    envMapIntensity: 2.0,
  });

  const holoGlass = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#10402b'),
    emissive: new THREE.Color('#0d5935'),
    emissiveIntensity: 0.68,
    metalness: 0.48,
    roughness: 0.16,
    transparent: true,
    opacity: 0.9,
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#181f1b'),
    metalness: 0.14,
    roughness: 0.85,
  });

  const emerald = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#18b36d'),
    emissive: new THREE.Color('#0c5e38'),
    emissiveIntensity: 0.58,
    metalness: 0.72,
    roughness: 0.22,
    envMapIntensity: 1.38,
  });

  const emeraldGlow = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#42f5a2'),
    emissive: new THREE.Color('#17a967'),
    emissiveIntensity: 2.25,
    metalness: 0.2,
    roughness: 0.16,
  });

  const eyeHighlight = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff') });

  const headlampMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fff6d2'),
    emissive: new THREE.Color('#ffde82'),
    emissiveIntensity: 2.3,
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
    map: softShadowTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });

  const fresnelAura = createFresnelAuraMaterial();

  return {
    brushedTex,
    softShadowTex,
    gold,
    goldBright,
    goldDark,
    obsidian,
    visorGlass,
    holoGlass,
    rubber,
    emerald,
    emeraldGlow,
    eyeHighlight,
    headlampMat,
    beamMat,
    wood,
    graphite,
    shadowMat,
    fresnelAura,
  };
}

type MaterialLibrary = ReturnType<typeof createSharedMaterials>;

/**
 * Builds the sculpted 3D PBR Maello Creative Director Character:
 * Contoured LatheGeometry obsidian torso & hover-pod, brushed-gold chamfered helmet
 * with custom GLSL Fresnel emerald-gold rim aura, glossy visor with blinking LED eyes
 * & specular glints, dual concentric crown halos, and sculpted articulated arms.
 */
function buildMaelloCharacter3D(mats: MaterialLibrary): ArticulatedCharacter3D {
  const root = new THREE.Group();

  const head = new THREE.Group();
  head.position.set(0, 0.75, 0);
  root.add(head);

  // Sculpted Helmet Shell + Ethereal Fresnel Rim-Glow Shell
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.41, 28, 22), mats.goldBright);
  helmet.scale.set(1.07, 0.94, 0.96);
  head.add(helmet);

  const helmetAura = new THREE.Mesh(new THREE.SphereGeometry(0.432, 24, 18), mats.fresnelAura);
  helmetAura.scale.set(1.07, 0.94, 0.96);
  head.add(helmetAura);

  // Glossy Recessed Studio Visor Faceplate
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.365, 24, 18), mats.visorGlass);
  visor.scale.set(1.03, 0.72, 0.68);
  visor.position.set(0, -0.02, 0.21);
  head.add(visor);

  // Expressive Glowing Emerald LED Pill-Eyes + Crisp White Specular Glints
  const eyeGeo = new THREE.CapsuleGeometry(0.048, 0.072, 8, 14);
  const glintGeo = new THREE.SphereGeometry(0.014, 8, 8);

  const eyeL = new THREE.Mesh(eyeGeo, mats.emeraldGlow);
  eyeL.position.set(-0.14, 0.01, 0.44);
  const glintL = new THREE.Mesh(glintGeo, mats.eyeHighlight);
  glintL.position.set(0.018, 0.032, 0.045);
  eyeL.add(glintL);
  head.add(eyeL);

  const eyeR = new THREE.Mesh(eyeGeo, mats.emeraldGlow);
  eyeR.position.set(0.14, 0.01, 0.44);
  const glintR = new THREE.Mesh(glintGeo, mats.eyeHighlight);
  glintR.position.set(0.018, 0.032, 0.045);
  eyeR.add(glintR);
  head.add(eyeR);

  // Expressive Happy Curved ^ ^ LED Eyes (Shown During Click-to-Celebrate!)
  const happyGeo = new THREE.TorusGeometry(0.064, 0.02, 8, 18, Math.PI);
  const happyEyeL = new THREE.Mesh(happyGeo, mats.emeraldGlow);
  happyEyeL.position.set(-0.14, -0.015, 0.445);
  happyEyeL.visible = false;
  head.add(happyEyeL);

  const happyEyeR = new THREE.Mesh(happyGeo, mats.emeraldGlow);
  happyEyeR.position.set(0.14, -0.015, 0.445);
  happyEyeR.visible = false;
  head.add(happyEyeR);

  // Sculpted Studio Earphone Pods
  const earGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.095, 20).rotateZ(Math.PI / 2);
  [-0.45, 0.45].forEach((x) => {
    const ear = new THREE.Mesh(earGeo, mats.obsidian);
    ear.position.set(x, 0, 0);
    head.add(ear);
    const earRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.022, 10, 22).rotateY(Math.PI / 2),
      mats.emeraldGlow
    );
    earRing.position.set(x > 0 ? x + 0.05 : x - 0.05, 0, 0);
    head.add(earRing);
  });

  // Dual Thin Concentric Floating Brushed-Gold Crown Halos
  const haloInner = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 10, 32), mats.goldBright);
  haloInner.rotation.x = Math.PI / 2 - 0.18;
  haloInner.position.set(0, 0.51, 0);
  head.add(haloInner);

  const haloOuter = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.012, 10, 36), mats.emeraldGlow);
  haloOuter.rotation.x = Math.PI / 2 + 0.14;
  haloOuter.position.set(0, 0.55, 0);
  head.add(haloOuter);

  // Sculpted Contoured Torso & Tapered Hover-Pod via LatheGeometry (Smooth Studio Curves!)
  const torsoProfile = [
    new THREE.Vector2(0.001, -0.78),
    new THREE.Vector2(0.14, -0.7),
    new THREE.Vector2(0.23, -0.46),
    new THREE.Vector2(0.21, -0.34),
    new THREE.Vector2(0.32, -0.06),
    new THREE.Vector2(0.35, 0.16),
    new THREE.Vector2(0.24, 0.28),
    new THREE.Vector2(0.14, 0.34),
    new THREE.Vector2(0.001, 0.36),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 28);
  const torso = new THREE.Mesh(torsoGeo, mats.obsidian);
  torso.scale.set(1.04, 1, 0.88);
  root.add(torso);

  const torsoAura = new THREE.Mesh(torsoGeo, mats.fresnelAura);
  torsoAura.scale.set(1.08, 1.02, 0.92);
  root.add(torsoAura);

  // Brushed-Gold Collar & Waist Accent Rings
  const chestCollar = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.044, 12, 28), mats.goldBright);
  chestCollar.rotation.x = Math.PI / 2;
  chestCollar.position.set(0, 0.23, 0);
  root.add(chestCollar);

  const waistRing = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.032, 10, 26), mats.gold);
  waistRing.rotation.x = Math.PI / 2;
  waistRing.position.set(0, -0.4, 0);
  root.add(waistRing);

  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), mats.emeraldGlow);
  chestCore.position.set(0, 0.04, 0.29);
  root.add(chestCore);

  // Sculpted Articulated Arms with Layered Brushed-Gold Shoulder Pauldrons
  const pauldronGeo = new THREE.SphereGeometry(0.125, 16, 14);
  const armTubeGeo = new THREE.CapsuleGeometry(0.072, 0.36, 10, 14);
  const cuffGeo = new THREE.TorusGeometry(0.078, 0.02, 8, 18);
  const handGeo = new THREE.SphereGeometry(0.11, 16, 14);

  const armL = new THREE.Group();
  armL.position.set(-0.45, 0.19, 0.02);
  const pauldronL = new THREE.Mesh(pauldronGeo, mats.goldBright);
  pauldronL.scale.set(1.15, 0.88, 1);
  armL.add(pauldronL);
  const armLTube = new THREE.Mesh(armTubeGeo, mats.obsidian);
  armLTube.position.set(-0.04, -0.24, 0.12);
  armLTube.rotation.x = -0.45;
  armL.add(armLTube);
  const cuffL = new THREE.Mesh(cuffGeo, mats.gold);
  cuffL.position.set(-0.055, -0.35, 0.22);
  cuffL.rotation.x = Math.PI / 2 - 0.45;
  armL.add(cuffL);
  const handL = new THREE.Mesh(handGeo, mats.goldBright);
  handL.position.set(-0.06, -0.43, 0.29);
  armL.add(handL);
  root.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.45, 0.19, 0.02);
  const pauldronR = new THREE.Mesh(pauldronGeo, mats.goldBright);
  pauldronR.scale.set(1.15, 0.88, 1);
  armR.add(pauldronR);
  const armRTube = new THREE.Mesh(armTubeGeo, mats.obsidian);
  armRTube.position.set(0.04, -0.24, 0.12);
  armRTube.rotation.x = -0.45;
  armR.add(armRTube);
  const cuffR = new THREE.Mesh(cuffGeo, mats.gold);
  cuffR.position.set(0.055, -0.35, 0.22);
  cuffR.rotation.x = Math.PI / 2 - 0.45;
  armR.add(cuffR);
  const handR = new THREE.Mesh(handGeo, mats.goldBright);
  handR.position.set(0.06, -0.43, 0.29);
  armR.add(handR);
  root.add(armR);

  // Glowing Emerald Anti-Gravity Hover Thruster Ring
  const thrusterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.03, 12, 28),
    mats.emeraldGlow
  );
  thrusterRing.rotation.x = Math.PI / 2;
  thrusterRing.position.set(0, -0.84, 0);
  root.add(thrusterRing);

  return {
    root,
    head,
    haloInner,
    haloOuter,
    eyeL,
    eyeR,
    happyEyeL,
    happyEyeR,
    armL,
    armR,
    thrusterRing,
  };
}

function buildCharacterMediaRig(
  mode: CharacterStageMode,
  mats: MaterialLibrary
): CharacterMediaRig3D {
  const root = new THREE.Group();

  const character = buildMaelloCharacter3D(mats);
  character.root.position.set(0, -0.06, -0.22);
  root.add(character.root);

  // Soft Feathered Radial Contact Shadow Beneath Hovering Character
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.9), mats.shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -1.16, -0.22);
  root.add(shadow);

  // Held 3D Holographic Media Frame (Glossy Glass + Brushed Gold Chamfer Bezel)
  const mediaFrame = new THREE.Group();
  mediaFrame.position.set(0, -0.24, 0.56);
  mediaFrame.add(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.84, 0.07), mats.goldBright));
  mediaFrame.add(new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.72, 0.09), mats.holoGlass));
  const cardPlay = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 3), mats.goldBright);
  cardPlay.rotation.z = -Math.PI / 2;
  cardPlay.position.set(0.02, 0.02, 0.08);
  mediaFrame.add(cardPlay);
  const cardAccentBar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.055, 0.1), mats.emeraldGlow);
  cardAccentBar.position.set(0, -0.24, 0.06);
  mediaFrame.add(cardAccentBar);
  root.add(mediaFrame);

  // 8 Exploding 3D Metallic/Glass Shards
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

  // Twin Gyroscopic Energy Rings
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.024, 12, 48), mats.goldBright);
  ringA.position.set(0, 0.06, -0.1);
  root.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.02, 12, 44), mats.emeraldGlow);
  ringB.position.set(0, 0.06, -0.1);
  root.add(ringB);

  const modeGroup = new THREE.Group();
  root.add(modeGroup);
  const modeChildren: THREE.Object3D[] = [];

  if (mode === 'performance') {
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
  } else if (mode === 'pipeline' || mode === 'hero') {
    // 3 Orbiting Unified Agency Orbs (Strategy · Creative · Growth) materializing as Character lands in About!
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const orbGroup = new THREE.Group();
      orbGroup.position.set(Math.cos(a) * 1.25, Math.sin(a) * 0.52 + 0.1, Math.sin(a) * 0.65);
      orbGroup.add(
        new THREE.Mesh(
          new THREE.OctahedronGeometry(0.23, 1),
          i === 1 ? mats.goldBright : mats.emerald
        )
      );
      orbGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.02, 10, 24), mats.goldBright));
      modeGroup.add(orbGroup);
      modeChildren.push(orbGroup);
    }
  } else {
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
      new THREE.TorusGeometry(0.46, 0.038, 12, 28),
      mats.headlampMat
    );
    studioHalo.position.set(-1.02, 0.3, 0.32);
    modeGroup.add(studioHalo);
    modeChildren.push(studioHalo);
  }

  // 72 Swirling 3D Gold & Emerald Vortex Particles
  const pCount = 72;
  const pPos = new Float32Array(pCount * 3);
  const particleSeeds = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    particleSeeds[i * 3] = Math.random() * Math.PI * 2;
    particleSeeds[i * 3 + 1] = 0.65 + Math.random() * 1.15;
    particleSeeds[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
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

function buildWheel3D(mats: MaterialLibrary): THREE.Group {
  const wheel = new THREE.Group();
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.115, 14, 28), mats.rubber));

  const lugGeo = new THREE.BoxGeometry(0.085, 0.065, 0.22);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.rubber);
    lug.position.set(Math.cos(a) * 0.455, Math.sin(a) * 0.455, 0);
    lug.rotation.z = a;
    wheel.add(lug);
  }

  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.042, 12, 24), mats.goldBright));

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

function buildCart3DRig(variant: CartCargoVariant, mats: MaterialLibrary): CartRig3D {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  // Soft Feathered Radial Ground Contact Shadow Beneath Cart Tires
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.9), mats.shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, -0.86, 0);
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
  [
    [-1.18, 0.52],
    [-1.18, -0.52],
    [1.18, 0.52],
    [1.18, -0.52],
  ].forEach(([x, z]) => {
    const post = new THREE.Mesh(postGeo, mats.gold);
    post.position.set(x, 0.36, z);
    post.rotation.z = x > 0 ? -0.18 : 0.1;
    bodyTilt.add(post);
  });

  const sideRailGeo = new THREE.CylinderGeometry(0.038, 0.038, 2.52, 10).rotateZ(Math.PI / 2);
  [0.78, 0.36].forEach((y) => {
    [0.52, -0.52].forEach((z) => {
      const rail = new THREE.Mesh(sideRailGeo, y > 0.5 ? mats.goldBright : mats.gold);
      rail.position.set(0.04, y, z);
      bodyTilt.add(rail);
    });
  });

  const crossGeo = new THREE.CylinderGeometry(0.038, 0.038, 1.08, 10).rotateX(Math.PI / 2);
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
  [
    [-0.86, 0.62],
    [-0.86, -0.62],
    [0.92, 0.62],
    [0.92, -0.62],
  ].forEach(([x, z]) => {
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

/** Shared helper animating CharacterMediaRig with anticipation, happy eyes, drag-to-spin & 3D FX */
function updateCharacterMediaRig(
  rig: CharacterMediaRig3D,
  m: number,
  mouseX: number,
  mouseY: number,
  t: number,
  eyeScaleY: number,
  mode: CharacterStageMode,
  flightBankZ = 0,
  extraYaw = 0,
  isCelebrating = false
): void {
  const anticipation = m < 0.14 ? Math.sin((m / 0.14) * Math.PI) * 0.14 : 0;
  const fxEase = 1 - Math.pow(1 - Math.max(0, (m - 0.06) / 0.94), 2.15);
  const celebrateBoost = isCelebrating ? 1 : 0;
  const hoverY = Math.sin(t * 2.3) * 0.065 + celebrateBoost * Math.abs(Math.sin(t * 8)) * 0.09;

  rig.root.position.set(0, hoverY - anticipation * 0.18, 0);
  rig.root.rotation.z = flightBankZ;

  const c = rig.character;
  c.root.rotation.y = mouseX * 0.3 + Math.sin(m * Math.PI) * 0.42 + extraYaw;
  c.head.rotation.y = mouseX * 0.42;
  c.head.rotation.x = mouseY * 0.22 - fxEase * 0.16 + anticipation * 0.35 - celebrateBoost * 0.14;
  c.haloInner.rotation.z = t * (0.9 + fxEase * 2.6 + celebrateBoost * 4.5);
  c.haloOuter.rotation.z = -t * (0.65 + fxEase * 2.1 + celebrateBoost * 3.8);

  c.eyeL.visible = !isCelebrating;
  c.eyeR.visible = !isCelebrating;
  c.happyEyeL.visible = isCelebrating;
  c.happyEyeR.visible = isCelebrating;
  c.eyeL.scale.y = eyeScaleY;
  c.eyeR.scale.y = eyeScaleY;
  c.thrusterRing.scale.setScalar(
    1 + Math.sin(t * 6) * 0.06 + fxEase * 0.15 + celebrateBoost * 0.18
  );

  const cheerWave = celebrateBoost * (0.85 + Math.sin(t * 14) * 0.2);
  c.armL.rotation.set(
    -0.2 + anticipation * 0.5 - fxEase * 0.88 - cheerWave * 0.4,
    0,
    0.18 - anticipation * 0.28 + fxEase * 1.22 + cheerWave
  );
  c.armR.rotation.set(
    -0.2 + anticipation * 0.5 - fxEase * 0.88 - cheerWave * 0.4,
    0,
    -0.18 + anticipation * 0.28 - fxEase * 1.22 - cheerWave
  );

  const frameStay = Math.max(0, 1 - m * 2.35);
  rig.mediaFrame.visible = frameStay > 0.02;
  rig.mediaFrame.scale.setScalar(Math.max(0.01, frameStay * (1 - anticipation * 0.2)));
  rig.mediaFrame.rotation.set(
    mouseY * 0.18 + m * 1.2,
    mouseX * 0.25 + m * Math.PI * 1.6 + extraYaw,
    m * 0.5
  );
  rig.mediaFrame.position.set(0, -0.22 + m * 0.45, 0.56);

  const activeFx = Math.max(fxEase, celebrateBoost * 0.55);
  const shardVis = Math.min(1, Math.max(0, (m - 0.08) / 0.34));
  rig.shardsGroup.visible = shardVis > 0.02;
  for (const s of rig.shards) {
    const orbitAng = t * 0.85 + s.phase + extraYaw * 0.5;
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
      s.spinAxis.z * 1.2
    );
    s.mesh.scale.setScalar(Math.max(0.01, shardVis * (0.75 + 0.35 * fxEase)));
  }

  const ringScale = Math.max(0.01, activeFx);
  rig.ringA.visible = activeFx > 0.03;
  rig.ringB.visible = activeFx > 0.03;
  rig.ringA.scale.setScalar(ringScale);
  rig.ringB.scale.setScalar(ringScale);
  rig.ringA.rotation.set(0.65 + t * 0.4, t * 0.65 + extraYaw, 0.3);
  rig.ringB.rotation.set(-0.55 - t * 0.35, -t * 0.8 - extraYaw, 0.7);

  const modeScale = Math.max(0.01, Math.min(1, (m - 0.15) / 0.55));
  rig.modeGroup.visible = modeScale > 0.02;
  rig.modeGroup.scale.setScalar(modeScale);
  rig.modeGroup.rotation.y =
    (mode === 'pipeline' || mode === 'hero' ? t * 0.72 : Math.sin(t * 0.9) * 0.18) + extraYaw * 0.4;
  rig.modeChildren.forEach((child, idx) => {
    if (mode === 'performance') {
      child.scale.y = Math.max(0.05, modeScale * (0.85 + Math.sin(t * 2.6 + idx) * 0.16));
    } else {
      child.rotation.y = t * (0.9 + idx * 0.25);
    }
  });

  const pMat = rig.particles.material as THREE.PointsMaterial;
  pMat.opacity = Math.min(0.95, activeFx * 1.15);
  if (activeFx > 0.03) {
    const pAttr = rig.particles.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < 72; i++) {
      const theta = rig.particleSeeds[i * 3] + t * (0.7 + (i % 5) * 0.12) + m * 2.4;
      const rad = rig.particleSeeds[i * 3 + 1] * activeFx;
      const yBase = rig.particleSeeds[i * 3 + 2] * activeFx;
      pAttr.setXYZ(
        i,
        Math.cos(theta) * rad,
        yBase + Math.sin(t * 2 + i) * 0.12,
        Math.sin(theta) * rad
      );
    }
    pAttr.needsUpdate = true;
  }
}

/**
 * Single shared, transparent, fixed WebGL PBR stage that renders:
 * 1) The continuous spring-damped 3D Maello Companion Character flying Hero → About
 * 2) Standalone 3D Character stages (Reels & Performance)
 * 3) Iconic 3D PBR Maello Tow-Carts (steered by the 3D Character)
 * 4) 3D PBR Rolling Hexagonal Brushed-Gold Maello Pencils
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
        powerPreference: 'default',
      });
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: 'default',
        });
      } catch {
        setWebGLStageActive(false);
        return;
      }
    }

    let lastW = 0;
    let lastH = 0;
    let lastDpr = 0;
    let contextLost = false;

    const syncCanvasSize = () => {
      const cRect = canvas.getBoundingClientRect();
      const cw = Math.max(1, Math.round(cRect.width || window.innerWidth));
      const ch = Math.max(1, Math.round(cRect.height || window.innerHeight));
      const maxDpr = cw < 768 ? 1.5 : 1.75;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      if (cw !== lastW || ch !== lastH || Math.abs(dpr - lastDpr) > 0.01) {
        lastW = cw;
        lastH = ch;
        lastDpr = dpr;
        renderer.setPixelRatio(dpr);
        renderer.setSize(cw, ch, false);
      }
      return { cRect, vw: cw, vh: ch };
    };

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.setClearColor(0x000000, 0);
    syncCanvasSize();

    const scene = new THREE.Scene();

    // Safely build PMREM studio reflections (falls back gracefully on mobile GPUs without float RT)
    let envTarget: THREE.WebGLRenderTarget | null = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmrem.dispose();
    } catch {
      envTarget = null;
    }

    const hemiLight = new THREE.HemisphereLight('#fff4d4', '#103b25', 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff2cc', 2.65);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#2de691', 1.85);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const fillLight = new THREE.AmbientLight('#f5ebd2', 0.72);
    scene.add(fillLight);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
      lastW = 0;
      lastH = 0;
      syncCanvasSize();
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    const mats = createSharedMaterials();

    const variants: CartCargoVariant[] = ['services', 'performance', 'reels', 'build', 'contact'];
    const cartRigs = new Map<CartCargoVariant, CartRig3D>();
    variants.forEach((v) => {
      const rig = buildCart3DRig(v, mats);
      rig.root.visible = false;
      scene.add(rig.root);
      cartRigs.set(v, rig);
    });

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

    // Frame-rate-independent damped springs (identical smoothness on 60Hz, 120Hz & 144Hz!)
    let springFlight = 0;
    let springFlightVel = 0;
    let springMouseX = 0;
    let springMouseY = 0;
    let springCompanionYaw = 0;
    const standaloneMorphSprings = new Map<string, number>();
    const standaloneYawSprings = new Map<string, number>();

    let springMobileHeroMorph = 0;
    let springMobileAboutMorph = 0;

    let rafId = 0;
    let lastHadDraw = true;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (contextLost) return;

      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.getElapsedTime();
      const perfNow = performance.now();
      mats.fresnelAura.uniforms.uTime.value = t;

      // Continuously keep WebGL buffer, DPR & coordinates locked to live canvas bounds
      // (fixes mobile Chrome/Safari URL-bar shifts & Chrome DevTools Mobile Mode toggling!)
      const { cRect, vw, vh } = syncCanvasSize();
      const ox = cRect.left;
      const oy = cRect.top;

      const blinkWave = Math.sin(t * 1.9);
      const eyeScaleY = blinkWave > 0.985 ? 0.15 : 1;

      const smoothAlpha = 1 - Math.exp(-10 * dt);
      const spinAlpha = 1 - Math.exp(-8.5 * dt);

      const targetFlight = companionFlightState.flightProgress;
      const stiffness = 140;
      const damping = 19;
      springFlightVel +=
        ((targetFlight - springFlight) * stiffness - springFlightVel * damping) * dt;
      springFlight = Math.max(0, Math.min(1, springFlight + springFlightVel * dt));
      springMouseX += (companionFlightState.mouseX - springMouseX) * smoothAlpha;
      springMouseY += (companionFlightState.mouseY - springMouseY) * smoothAlpha;

      const compTargetYaw = companionFlightState.dragYaw + companionFlightState.spinTarget;
      springCompanionYaw += (compTargetYaw - springCompanionYaw) * spinAlpha;

      // Desktop (>= 1024px): Continuous cross-screen 3D flight Hero -> About
      // Mobile/Tablet (< 1024px): Render Hero & About docks independently with live per-card scroll morph!
      const heroDock = companionFlightState.heroDockEl;
      const aboutDock = companionFlightState.aboutDockEl;
      const companionSlots: Array<{
        mode: CharacterStageMode;
        left: number;
        top: number;
        width: number;
        height: number;
        morph: number;
        bank: number;
        exitScale: number;
        pad: number;
      }> = [];

      if (vw < 1024) {
        if (heroDock) {
          const hR = heroDock.getBoundingClientRect();
          const hL = hR.left - ox;
          const hT = hR.top - oy;
          if (hR.width > 40 && hR.height > 40 && hT + hR.height > -20 && hT < vh + 20) {
            const centerNorm = (hT + hR.height * 0.5) / Math.max(1, vh);
            const targetM = Math.max(0, Math.min(1, (0.68 - centerNorm) / 0.58));
            springMobileHeroMorph += (targetM - springMobileHeroMorph) * smoothAlpha;
            companionSlots.push({
              mode: 'hero',
              left: hL,
              top: hT,
              width: hR.width,
              height: hR.height,
              morph: springMobileHeroMorph,
              bank: 0,
              exitScale: 1,
              pad: 24,
            });
          }
        }
        if (aboutDock) {
          const aR = aboutDock.getBoundingClientRect();
          const aL = aR.left - ox;
          const aT = aR.top - oy;
          if (aR.width > 40 && aR.height > 40 && aT + aR.height > -20 && aT < vh + 20) {
            const centerNorm = (aT + aR.height * 0.5) / Math.max(1, vh);
            const targetM = Math.max(0, Math.min(1, (0.78 - centerNorm) / 0.58));
            springMobileAboutMorph += (targetM - springMobileAboutMorph) * smoothAlpha;
            companionSlots.push({
              mode: 'pipeline',
              left: aL,
              top: aT,
              width: aR.width,
              height: aR.height,
              morph: springMobileAboutMorph,
              bank: 0,
              exitScale: 1,
              pad: 22,
            });
          }
        }
      } else if (heroDock && aboutDock && companionFlightState.exitOpacity > 0.03) {
        const hR = heroDock.getBoundingClientRect();
        const aR = aboutDock.getBoundingClientRect();
        const f = springFlight;
        const arcBumpX = Math.sin(f * Math.PI) * (-vw * 0.08);
        const arcBumpY = -Math.sin(f * Math.PI) * 34;

        const cLeft = hR.left - ox + (aR.left - hR.left) * f + arcBumpX;
        const cTop = hR.top - oy + (aR.top - hR.top) * f + arcBumpY;
        const cW = hR.width + (aR.width - hR.width) * f;
        const cH = hR.height + (aR.height - hR.height) * f;
        if (
          cW > 50 &&
          cH > 50 &&
          cLeft + cW > -60 &&
          cLeft < vw + 60 &&
          cTop + cH > -60 &&
          cTop < vh + 60
        ) {
          companionSlots.push({
            mode: 'hero',
            left: cLeft,
            top: cTop,
            width: cW,
            height: cH,
            morph: springFlight,
            bank: Math.sin(f * Math.PI) * 0.24 - springFlightVel * 0.14,
            exitScale: 0.72 + 0.28 * companionFlightState.exitOpacity,
            pad: 64,
          });
        }
      }

      // Gather standalone Character stages (Reels & Performance)
      const visibleChars: Array<{
        state: typeof characterAnchors extends Map<string, infer V> ? V : never;
        left: number;
        top: number;
        right: number;
        bottom: number;
        width: number;
        height: number;
      }> = [];
      characterAnchors.forEach((ch) => {
        if (!ch.active || !ch.domEl) return;
        const rect = ch.domEl.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 40) return;
        const left = rect.left - ox;
        const top = rect.top - oy;
        const right = rect.right - ox;
        const bottom = rect.bottom - oy;
        if (right > 0 && left < vw && bottom > 0 && top < vh) {
          visibleChars.push({
            state: ch,
            left,
            top,
            right,
            bottom,
            width: rect.width,
            height: rect.height,
          });
        }
      });

      // Gather visible 3D Carts
      const visibleCarts: Array<{
        state: typeof cartAnchors extends Map<string, infer V> ? V : never;
        left: number;
        top: number;
        width: number;
        height: number;
      }> = [];
      cartAnchors.forEach((c) => {
        if (!c.active || c.opacity <= 0.02 || !c.domEl) return;
        const rect = c.domEl.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 20) return;
        const left = rect.left - ox;
        const top = rect.top - oy;
        const pad = 110;
        if (
          left + rect.width + pad > 0 &&
          left - pad < vw &&
          top + rect.height + pad > 0 &&
          top - pad < vh
        ) {
          visibleCarts.push({ state: c, left, top, width: rect.width, height: rect.height });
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
        const nibX = rect.left - ox + rect.width * 0.5;
        const nibY = rect.top - oy + rect.height * 0.5;
        if (nibX > -240 && nibX < vw + 240 && nibY > -200 && nibY < vh + 200) {
          visiblePencils.push({ state: p, nibX, nibY });
        }
      });

      if (
        companionSlots.length === 0 &&
        visibleChars.length === 0 &&
        visibleCarts.length === 0 &&
        visiblePencils.length === 0
      ) {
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

      // 1. RENDER 3D COMPANION CHARACTER(S) (DESKTOP CROSS-SCREEN FLIGHT / MOBILE LIVE PER-STAGE MORPH)
      for (const slotItem of companionSlots) {
        const rig = charRigs.get(slotItem.mode);
        if (!rig) continue;

        const boxLeft = slotItem.left - slotItem.pad;
        const boxTop = slotItem.top - slotItem.pad;
        const boxW = slotItem.width + slotItem.pad * 2;
        const boxH = slotItem.height + slotItem.pad * 2;

        const scLeft = Math.max(0, Math.floor(boxLeft));
        const scRight = Math.min(vw, Math.ceil(boxLeft + boxW));
        const scTop = Math.max(0, Math.floor(boxTop));
        const scBottom = Math.min(vh, Math.ceil(boxTop + boxH));
        const scW = scRight - scLeft;
        const scH = scBottom - scTop;

        if (scW > 4 && scH > 4) {
          rig.root.visible = true;
          const compCelebrating = perfNow < companionFlightState.celebrateUntil;
          updateCharacterMediaRig(
            rig,
            slotItem.morph,
            springMouseX,
            springMouseY,
            t,
            eyeScaleY,
            slotItem.mode,
            slotItem.bank,
            springCompanionYaw,
            compCelebrating
          );

          const baseScale =
            (slotItem.height / boxH) * (vw < 768 ? 1.24 : 1.18) * slotItem.exitScale;
          rig.root.scale.setScalar(baseScale);

          const aspect = boxW / boxH;
          camera.aspect = aspect;
          camera.position.set(0, 0.14, aspect < 0.9 ? 5.8 : aspect > 1.45 ? 5.05 : 5.2);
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
      }

      // 2. RENDER STANDALONE 3D CHARACTER STAGES (REELS & PERFORMANCE) WITH 120HZ SPRING DAMPING
      for (const item of visibleChars) {
        const ch = item.state;
        const rig = charRigs.get(ch.mode);
        if (!rig) continue;

        const scLeft = Math.max(0, Math.floor(item.left));
        const scRight = Math.min(vw, Math.ceil(item.right));
        const scTop = Math.max(0, Math.floor(item.top));
        const scBottom = Math.min(vh, Math.ceil(item.bottom));
        const scW = scRight - scLeft;
        const scH = scBottom - scTop;
        if (scW <= 4 || scH <= 4) continue;

        const prevM = standaloneMorphSprings.get(ch.id) ?? ch.morphProgress;
        const smoothM = prevM + (ch.morphProgress - prevM) * smoothAlpha;
        standaloneMorphSprings.set(ch.id, smoothM);

        const targetYaw = ch.dragYaw + ch.spinTarget;
        const prevYaw = standaloneYawSprings.get(ch.id) ?? targetYaw;
        const smoothYaw = prevYaw + (targetYaw - prevYaw) * spinAlpha;
        standaloneYawSprings.set(ch.id, smoothYaw);

        const chCelebrating = perfNow < ch.celebrateUntil;

        rig.root.visible = true;
        rig.root.scale.setScalar(1);
        updateCharacterMediaRig(
          rig,
          smoothM,
          ch.mouseX,
          ch.mouseY,
          t,
          eyeScaleY,
          ch.mode,
          0,
          smoothYaw,
          chCelebrating
        );

        const aspect = item.width / item.height;
        camera.aspect = aspect;
        camera.position.set(0, 0.14, aspect < 0.9 ? 5.8 : aspect > 1.45 ? 5.05 : 5.2);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();

        const vpBottom = vh - item.bottom;
        const scBottomGL = vh - scBottom;
        renderer.setViewport(item.left, vpBottom, item.width, item.height);
        renderer.setScissor(scLeft, scBottomGL, scW, scH);
        renderer.render(scene, camera);

        rig.root.visible = false;
        drewSomething = true;
      }

      // 3. RENDER ICONIC 3D PBR MAELLO TOW-CARTS (STEERED BY 3D CHARACTER)
      for (const item of visibleCarts) {
        const c = item.state;
        const rig = cartRigs.get(c.variant);
        if (!rig) continue;

        const isMobile = vw < 640;
        const padX = Math.round(item.width * (isMobile ? 0.36 : 0.28));
        const padY = Math.round(item.height * (isMobile ? 0.48 : 0.36));
        const boxLeft = item.left - padX;
        const boxTop = item.top - padY;
        const boxW = item.width + padX * 2;
        const boxH = item.height + padY * 2;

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

        rig.driver.haloInner.rotation.z = t * 1.8;
        rig.driver.haloOuter.rotation.z = -t * 1.4;
        rig.driver.eyeL.scale.y = eyeScaleY;
        rig.driver.eyeR.scale.y = eyeScaleY;
        rig.driver.head.rotation.x = -c.cargoSwayRad * 0.9;

        const scaleFactor = (item.height / boxH) * (isMobile ? 2.02 : 1.72);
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

      // 4. RENDER 3D PBR ROLLING HEXAGONAL BRUSHED-GOLD MAELLO PENCILS
      for (const { state: p, nibX, nibY } of visiblePencils) {
        const isMobile = vw < 640;
        const boxW = isMobile ? 250 : 360;
        const boxH = isMobile ? 190 : 260;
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
        pencilRig.root.scale.setScalar((isMobile ? 0.52 : 0.68) * p.scale);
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

    window.addEventListener('resize', syncCanvasSize);
    window.addEventListener('orientationchange', syncCanvasSize);
    window.visualViewport?.addEventListener('resize', syncCanvasSize);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncCanvasSize);
      window.removeEventListener('orientationchange', syncCanvasSize);
      window.visualViewport?.removeEventListener('resize', syncCanvasSize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      setWebGLStageActive(false);

      envTarget?.dispose();
      mats.brushedTex.dispose();
      mats.softShadowTex.dispose();
      mats.fresnelAura.dispose();
      Object.values(mats).forEach((m) => {
        if ('dispose' in m && typeof m.dispose === 'function') {
          m.dispose();
        }
      });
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
