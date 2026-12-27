import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SERVICE_SCULPTURE_ANCHORS } from '../data/galleryData';
import { scrollStore } from '../hooks/useScrollProgress';

/**
 * Scroll-driven continuous 3D camera journey along an exact 8-waypoint CatmullRom
 * spline (indexed directly via getPoint(t)) so Scenes 01–06 frame their alternating
 * Left/Right 3D showcases squarely, Scene 07 flies straight through the 5 centered
 * wormhole portals (z = -76..-88), and Scene 08 frames the centered Grand Convergence
 * emblem high above the Reviews & Contact finale at (0, 1.05, -98.5).
 */
export function CameraRig() {
  const smoothedProgress = useRef(0);
  const currentPos = useRef(new THREE.Vector3(0.25, 0.16, 6.4));
  const currentLook = useRef(new THREE.Vector3(0.35, 0, 0));
  const tempPos = useRef(new THREE.Vector3());
  const tempLook = useRef(new THREE.Vector3());

  const { posCurve, lookCurve } = useMemo(() => {
    // 8 exact chapter waypoints (u = k / 7 hits waypoint k with zero drift):
    // 0: Hero (3D Right, z=0)
    // 1: Who We Are (3D Left, z=-14)
    // 2: Services 6-Model Gallery (3D Right, z=-28)
    // 3: Performance Attribution Network (3D Left, z=-42)
    // 4: Content & UGC Media Gallery (3D Right, z=-56)
    // 5: Build & Create Atelier (3D Left, z=-70)
    // 6: How We Work — fly straight through 5 centered wormhole portals (z = -76..-88)
    // 7: Contact Finale — frame reconstructed emblem high above CTA at (0, 1.05, -98.5)
    const positionPoints = [
      new THREE.Vector3(0.25, 0.16, 6.4),
      new THREE.Vector3(-0.25, 0.14, -7.6),
      new THREE.Vector3(0.25, 0.12, -21.2),
      new THREE.Vector3(-0.25, 0.22, -35.6),
      new THREE.Vector3(0.25, 0.1, -49.4),
      new THREE.Vector3(-0.25, 0.22, -63.6),
      new THREE.Vector3(0.08, -0.02, -79.5),
      new THREE.Vector3(0.0, 0.45, -91.5),
    ];

    const lookAtPoints = [
      new THREE.Vector3(0.35, 0.0, 0.0),
      new THREE.Vector3(-0.35, 0.0, -14.0),
      new THREE.Vector3(0.45, 0.0, -28.0),
      new THREE.Vector3(-0.4, 0.0, -42.0),
      new THREE.Vector3(0.4, 0.0, -56.0),
      new THREE.Vector3(-0.4, 0.0, -70.0),
      new THREE.Vector3(0.0, 0.0, -87.5),
      new THREE.Vector3(0.0, 0.72, -98.5),
    ];

    return {
      posCurve: new THREE.CatmullRomCurve3(positionPoints, false, 'catmullrom', 0.35),
      lookCurve: new THREE.CatmullRomCurve3(lookAtPoints, false, 'catmullrom', 0.35),
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { cinema, pointer, velocity, reducedMotion, focusedService } = scrollStore;
    const cam = state.camera;
    const isMobile = state.size.width < 768;

    const dampRate = reducedMotion ? 14 : 5.4;
    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      cinema.progress,
      dampRate,
      dt
    );

    const targetPos = tempPos.current;
    const targetLook = tempLook.current;
    const isFocusingService =
      focusedService >= 0 && focusedService < SERVICE_SCULPTURE_ANCHORS.length;

    if (isFocusingService) {
      const anchor = SERVICE_SCULPTURE_ANCHORS[focusedService];
      const ax = isMobile ? (focusedService % 2 === 0 ? -0.68 : 0.68) : anchor.pos[0];
      const ay = anchor.pos[1];
      const az = anchor.pos[2];

      targetLook.set(ax, ay, az);
      targetPos.set(
        isMobile ? ax : ax - 0.85,
        ay + (isMobile ? 0.38 : 0.14),
        az + (isMobile ? 4.2 : 3.55)
      );
    } else {
      const t = THREE.MathUtils.clamp(smoothedProgress.current, 0, 1);
      posCurve.getPoint(t, targetPos);
      lookCurve.getPoint(t, targetLook);

      if (isMobile) {
        targetPos.x *= 0.15;
        targetLook.x *= 0.15;
      }
    }

    if (!reducedMotion) {
      const time = state.clock.elapsedTime;
      const parallaxScale = isFocusingService ? 0.18 : isMobile ? 0.1 : 0.32;
      targetPos.x += pointer.x * parallaxScale + Math.sin(time * 0.45) * 0.05;
      targetPos.y += pointer.y * parallaxScale * 0.55 + Math.cos(time * 0.35) * 0.035;
    }

    const followAlpha = 1 - Math.exp(-(reducedMotion ? 14 : isFocusingService ? 4.6 : 6.2) * dt);
    currentPos.current.lerp(targetPos, followAlpha);
    currentLook.current.lerp(targetLook, followAlpha);

    cam.position.copy(currentPos.current);
    cam.lookAt(currentLook.current);

    const targetRoll =
      reducedMotion || isFocusingService
        ? 0
        : THREE.MathUtils.clamp(-velocity * 0.00003 - pointer.x * 0.025, -0.065, 0.065);
    cam.rotation.z = THREE.MathUtils.damp(cam.rotation.z, targetRoll, 5.5, dt);

    if (cam instanceof THREE.PerspectiveCamera) {
      const baseFov = isFocusingService ? (isMobile ? 46 : 36) : isMobile ? 50 : 42;
      const targetFov = baseFov + (reducedMotion || isFocusingService ? 0 : cinema.fovOffset);
      if (Math.abs(cam.fov - targetFov) > 0.02) {
        cam.fov = THREE.MathUtils.damp(cam.fov, targetFov, 4.5, dt);
        cam.updateProjectionMatrix();
      }
    }
  });

  return null;
}
