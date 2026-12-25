import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SERVICE_SCULPTURE_ANCHORS } from '../data/galleryData';
import { scrollStore } from '../hooks/useScrollProgress';

/**
 * Scroll-driven continuous 3D camera journey along calibrated CatmullRom curves,
 * seamlessly blending into an interactive close-up vantage whenever a Scene 03
 * service sculpture is clicked and returning smoothly on dismiss or scroll.
 */
export function CameraRig() {
  const smoothedProgress = useRef(0);
  const currentPos = useRef(new THREE.Vector3(0.35, 0.2, 6.4));
  const currentLook = useRef(new THREE.Vector3(0.65, 0, 0));
  const tempPos = useRef(new THREE.Vector3());
  const tempLook = useRef(new THREE.Vector3());

  const { posCurve, lookCurve } = useMemo(() => {
    const positionPoints = [
      // Scene 01 — Hero (p 0.00 -> 0.14): frame emblem then dive cleanly through rings (z = 0)
      new THREE.Vector3(0.35, 0.2, 6.4),
      new THREE.Vector3(0.12, 0.08, 1.8),
      new THREE.Vector3(0.0, -0.05, -3.5),
      // Scene 02 — Who We Are (p 0.14 -> 0.27): observe particle constellation at (-1.2, 0, -15.2)
      new THREE.Vector3(-0.3, 0.35, -8.5),
      new THREE.Vector3(0.25, 0.2, -11.5),
      // Scene 03 — Services (p 0.27 -> 0.42): glide past 6 sculptures along z = -23..-31
      new THREE.Vector3(0.55, 0.45, -18.2),
      new THREE.Vector3(0.35, 0.2, -23.5),
      new THREE.Vector3(0.2, -0.1, -28.0),
      // Scene 04 — Performance Marketing (p 0.42 -> 0.56): frame live network at (1.55, 0, -42)
      new THREE.Vector3(0.2, 0.9, -34.8),
      new THREE.Vector3(0.9, 0.45, -37.2),
      // Scene 05 — Content & UGC (p 0.56 -> 0.70): sweep before curved gallery at (-1.1, 0, -56.2)
      new THREE.Vector3(0.2, 0.2, -47.8),
      new THREE.Vector3(-0.5, -0.1, -50.6),
      // Scene 06 — Build & Design (p 0.70 -> 0.82): circle unfolding pavilion at (1.4, 0, -69)
      new THREE.Vector3(0.6, 0.9, -61.8),
      new THREE.Vector3(0.2, 0.45, -63.6),
      // Scene 07 — How We Work (p 0.82 -> 0.93): fly cleanly through 5 portals (z = -76..-88)
      new THREE.Vector3(0.0, 0.08, -72.5),
      new THREE.Vector3(0.18, -0.06, -79.5),
      new THREE.Vector3(-0.15, 0.08, -86.2),
      // Scene 08 — Contact (p 0.93 -> 1.00): frame reconstructed emblem high above CTA at (0, 1.05, -98.5)
      new THREE.Vector3(0.0, 0.45, -91.5),
    ];

    const lookAtPoints = [
      new THREE.Vector3(0.65, 0.0, 0.0),
      new THREE.Vector3(0.05, 0.0, -2.5),
      new THREE.Vector3(-0.6, 0.0, -14.5),
      new THREE.Vector3(-1.1, 0.0, -15.2),
      new THREE.Vector3(-0.5, 0.0, -17.0),
      new THREE.Vector3(1.1, 0.0, -24.0),
      new THREE.Vector3(1.1, 0.0, -28.0),
      new THREE.Vector3(1.1, 0.0, -33.0),
      new THREE.Vector3(1.4, 0.0, -42.0),
      new THREE.Vector3(1.3, 0.0, -42.5),
      new THREE.Vector3(-1.0, 0.0, -56.0),
      new THREE.Vector3(-0.9, 0.0, -56.5),
      new THREE.Vector3(1.2, 0.0, -69.0),
      new THREE.Vector3(1.0, 0.0, -69.2),
      new THREE.Vector3(0.0, 0.0, -79.0),
      new THREE.Vector3(0.0, 0.0, -86.0),
      new THREE.Vector3(0.0, 0.45, -94.0),
      new THREE.Vector3(0.0, 0.72, -98.5),
    ];

    return {
      posCurve: new THREE.CatmullRomCurve3(positionPoints, false, 'catmullrom', 0.45),
      lookCurve: new THREE.CatmullRomCurve3(lookAtPoints, false, 'catmullrom', 0.45),
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { cinema, pointer, velocity, reducedMotion, focusedService } = scrollStore;
    const cam = state.camera;
    const isMobile = state.size.width < 768;

    const dampRate = reducedMotion ? 14 : 4.8;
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
      // Intimate macro focus on the clicked Scene 03 service sculpture
      const anchor = SERVICE_SCULPTURE_ANCHORS[focusedService];
      const ax = isMobile ? (focusedService % 2 === 0 ? 0.65 : -0.65) : anchor.pos[0];
      const ay = anchor.pos[1];
      const az = anchor.pos[2];

      targetLook.set(ax, ay, az);
      targetPos.set(
        isMobile ? ax : ax - 0.95,
        ay + (isMobile ? 0.45 : 0.16),
        az + (isMobile ? 4.35 : 3.85)
      );
    } else {
      const t = THREE.MathUtils.clamp(smoothedProgress.current, 0, 1);
      posCurve.getPointAt(t, targetPos);
      lookCurve.getPointAt(t, targetLook);

      if (isMobile) {
        targetPos.x *= 0.25;
        targetLook.x *= 0.25;
      }
    }

    if (!reducedMotion) {
      const time = state.clock.elapsedTime;
      const parallaxScale = isFocusingService ? 0.22 : isMobile ? 0.12 : 0.4;
      targetPos.x += pointer.x * parallaxScale + Math.sin(time * 0.45) * 0.06;
      targetPos.y += pointer.y * parallaxScale * 0.6 + Math.cos(time * 0.35) * 0.04;
    }

    const followAlpha = 1 - Math.exp(-(reducedMotion ? 14 : isFocusingService ? 4.4 : 5.8) * dt);
    currentPos.current.lerp(targetPos, followAlpha);
    currentLook.current.lerp(targetLook, followAlpha);

    cam.position.copy(currentPos.current);
    cam.lookAt(currentLook.current);

    const targetRoll =
      reducedMotion || isFocusingService
        ? 0
        : THREE.MathUtils.clamp(-velocity * 0.000035 - pointer.x * 0.03, -0.075, 0.075);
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
