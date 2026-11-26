"use client";

import { useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Vec3 } from "@/lib/categories";
import { dampAngle, type StoreControls } from "@/lib/storeNavigation";
import type { TrolleyPlacement } from "@/lib/trolleyPacking";
import { Shopper } from "@/components/three/Shopper";
import { ShoppingCart3D } from "@/components/three/ShoppingCart3D";

interface ShopperWithTrolleyProps {
  placements: TrolleyPlacement[];
  overflow: number;
  controlsRef: MutableRefObject<StoreControls>;
}

export function ShopperWithTrolley({
  placements,
  overflow,
  controlsRef,
}: ShopperWithTrolleyProps) {
  const group = useRef<THREE.Group>(null);
  const initialPosition = useRef<Vec3>([...controlsRef.current.position]);
  const previousPosition = useRef(new THREE.Vector3(...controlsRef.current.position));
  const currentYaw = useRef(controlsRef.current.yaw);
  const speedRef = useRef(0);
  const walkingRef = useRef(false);

  useFrame((_, delta) => {
    if (!group.current) return;
    const controls: StoreControls = controlsRef.current;
    const smoothing = 1 - Math.exp(-7 * delta);

    group.current.position.x = THREE.MathUtils.lerp(
      group.current.position.x,
      controls.position[0],
      smoothing,
    );
    group.current.position.z = THREE.MathUtils.lerp(
      group.current.position.z,
      controls.position[2],
      smoothing,
    );
    currentYaw.current = dampAngle(currentYaw.current, controls.yaw, 7, delta);
    group.current.rotation.y = currentYaw.current;

    const distance = Math.hypot(
      group.current.position.x - previousPosition.current.x,
      group.current.position.z - previousPosition.current.z,
    );
    const instantSpeed = delta > 0 ? distance / delta : 0;
    speedRef.current = THREE.MathUtils.lerp(
      speedRef.current,
      instantSpeed,
      1 - Math.exp(-8 * delta),
    );
    walkingRef.current = speedRef.current > 0.08;
    previousPosition.current.set(
      group.current.position.x,
      group.current.position.y,
      group.current.position.z,
    );
  });

  return (
    <group
      ref={group}
      name="shopper-trolley"
      userData={{ ignoreFloorRaycast: true }}
      position={initialPosition.current}
      rotation={[0, currentYaw.current, 0]}
    >
      <ShoppingCart3D
        placements={placements}
        overflow={overflow}
        speedRef={speedRef}
        walkingRef={walkingRef}
      />
      <Shopper walkingRef={walkingRef} />
    </group>
  );
}
