"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Vec3 } from "@/lib/categories";
import { suppressProductClicks } from "@/lib/inputState";
import {
  CAMERA_MODE_PRESETS,
  clamp,
  dampAngle,
  dampNumber,
  getCameraPosition,
  getForwardVector,
  isCameraSegmentClear,
  orbitCamera,
  resolveCameraBoom,
  resolveCameraFocus,
  updateCameraOrbit,
  zoomCamera,
  type StoreControls,
} from "@/lib/storeNavigation";

interface CameraRigProps {
  controlsRef: MutableRefObject<StoreControls>;
}

export function CameraRig({ controlsRef }: CameraRigProps) {
  const gl = useThree((state) => state.gl);
  const currentFocus = useRef(new THREE.Vector3(...controlsRef.current.camera.focus));
  const desiredFocus = useRef(new THREE.Vector3());
  const desiredPosition = useRef(new THREE.Vector3());
  const currentYaw = useRef(controlsRef.current.camera.yaw);
  const currentPitch = useRef(controlsRef.current.camera.pitch);
  const currentDistance = useRef(controlsRef.current.camera.distance);

  useEffect(() => {
    const canvas = gl.domElement;
    let dragPointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let dragged = false;

    const releasePointer = (pointerId: number) => {
      try {
        if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
      } catch {
        return;
      }
    };

    const endDrag = (pointerId: number) => {
      if (dragPointerId !== pointerId) return;
      releasePointer(pointerId);
      dragPointerId = null;
      dragged = false;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 2 || event.pointerType === "touch" || dragPointerId !== null) return;
      event.preventDefault();
      dragPointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      dragged = false;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        dragPointerId = null;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (dragPointerId !== event.pointerId || (event.buttons & 2) === 0) return;
      event.preventDefault();
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      if (dx === 0 && dy === 0) return;
      if (!dragged && Math.hypot(dx, dy) > 2) {
        dragged = true;
        suppressProductClicks(500);
      }
      orbitCamera(controlsRef.current.camera, dx, dy);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (dragPointerId !== event.pointerId) return;
      if (event.button === 2 || (event.buttons & 2) === 0) endDrag(event.pointerId);
    };

    const onPointerCancel = (event: PointerEvent) => endDrag(event.pointerId);
    const onLostPointerCapture = (event: PointerEvent) => endDrag(event.pointerId);
    const onWindowBlur = () => {
      if (dragPointerId !== null) endDrag(dragPointerId);
    };
    const onContextMenu = (event: MouseEvent) => event.preventDefault();

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (event.deltaY === 0) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      zoomCamera(controlsRef.current.camera, event.deltaY * unit);
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("lostpointercapture", onLostPointerCapture);
    canvas.addEventListener("contextmenu", onContextMenu);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("blur", onWindowBlur);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("lostpointercapture", onLostPointerCapture);
      canvas.removeEventListener("contextmenu", onContextMenu);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("blur", onWindowBlur);
      if (dragPointerId !== null) releasePointer(dragPointerId);
      dragPointerId = null;
      dragged = false;
    };
  }, [controlsRef, gl]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    const goal = controls.camera;
    const preset = CAMERA_MODE_PRESETS[goal.mode];
    updateCameraOrbit(goal, delta);

    const [forwardX, forwardZ] = getForwardVector(controls.yaw);
    const rawFocus: Vec3 = [
      controls.position[0] + forwardX * preset.focusAhead,
      preset.focusHeight,
      controls.position[2] + forwardZ * preset.focusAhead,
    ];
    const focus = resolveCameraFocus(rawFocus);
    desiredFocus.current.set(focus[0], focus[1], focus[2]);
    currentFocus.current.lerp(desiredFocus.current, 1 - Math.exp(-5.5 * delta));
    goal.focus = [
      currentFocus.current.x,
      currentFocus.current.y,
      currentFocus.current.z,
    ];

    const followYaw = controls.yaw + Math.PI + preset.yawOffset + goal.orbitYaw;
    currentYaw.current = dampAngle(currentYaw.current, followYaw, 4.2, delta);
    currentPitch.current = dampNumber(
      currentPitch.current,
      clamp(goal.pitch + goal.orbitPitch, preset.minPitch, preset.maxPitch),
      4.8,
      delta,
    );
    currentDistance.current = dampNumber(
      currentDistance.current,
      goal.distance,
      4.2,
      delta,
    );

    const perspectiveCamera = state.camera as THREE.PerspectiveCamera;
    const nextFov = dampNumber(perspectiveCamera.fov, preset.fov, 3.4, delta);
    if (Math.abs(nextFov - perspectiveCamera.fov) > 0.01) {
      perspectiveCamera.fov = nextFov;
      perspectiveCamera.updateProjectionMatrix();
    }

    const focusArray: Vec3 = [
      currentFocus.current.x,
      currentFocus.current.y,
      currentFocus.current.z,
    ];
    const yawOptions = [0, 0.3, -0.3, 0.65, -0.65, 1.05, -1.05];
    const pitchOptions = [0, 0.16, 0.34];
    let safeBasis = resolveCameraBoom(
      focusArray,
      getCameraPosition(
        currentYaw.current,
        currentPitch.current,
        currentDistance.current,
        focusArray,
      ),
    );

    for (const pitchOffset of pitchOptions) {
      const candidatePitch = clamp(
        currentPitch.current + pitchOffset,
        preset.minPitch,
        preset.maxPitch,
      );
      for (const yawOffset of yawOptions) {
        const candidate = resolveCameraBoom(
          focusArray,
          getCameraPosition(
            currentYaw.current + yawOffset,
            candidatePitch,
            currentDistance.current,
            focusArray,
          ),
        );
        if (!isCameraSegmentClear(focusArray, candidate)) continue;
        safeBasis = candidate;
        break;
      }
      if (isCameraSegmentClear(focusArray, safeBasis)) break;
    }

    desiredPosition.current.set(safeBasis.x, safeBasis.y, safeBasis.z);
    state.camera.position.lerp(desiredPosition.current, 1 - Math.exp(-7 * delta));

    const safePosition = resolveCameraBoom(focusArray, {
      x: state.camera.position.x,
      y: state.camera.position.y,
      z: state.camera.position.z,
    });
    state.camera.position.set(safePosition.x, safePosition.y, safePosition.z);
    state.camera.lookAt(currentFocus.current);
  });

  return null;
}
