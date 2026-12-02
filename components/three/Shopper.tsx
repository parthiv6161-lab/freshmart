"use client";

import { useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ShopperProps {
  walkingRef: MutableRefObject<boolean>;
}

export function Shopper({ walkingRef }: ShopperProps) {
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const upperBody = useRef<THREE.Group>(null);
  const time = useRef(0);

  useFrame((_, delta) => {
    time.current += delta * (walkingRef.current ? 9 : 1.6);
    const swing = walkingRef.current
      ? Math.sin(time.current) * 0.48
      : Math.sin(time.current) * 0.035;
    if (leftLeg.current) leftLeg.current.rotation.x = swing;
    if (rightLeg.current) rightLeg.current.rotation.x = -swing;
    if (leftArm.current) leftArm.current.rotation.x = -0.78 - swing * 0.08;
    if (rightArm.current) rightArm.current.rotation.x = -0.78 + swing * 0.08;
    if (upperBody.current) {
      upperBody.current.position.y =
        1.04 + (walkingRef.current ? Math.abs(Math.sin(time.current)) * 0.022 : 0);
      upperBody.current.rotation.z = walkingRef.current
        ? Math.sin(time.current) * 0.025
        : 0;
    }
  });

  return (
    <group position={[0, 0, -1.18]}>
      {[-0.17, 0.17].map((x) => (
        <mesh key={`shoe-${x}`} position={[x, 0.07, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[0.19, 0.13, 0.34]} />
          <meshStandardMaterial color="#2F3A34" roughness={0.85} />
        </mesh>
      ))}
      <group ref={leftLeg} position={[-0.17, 0.78, 0]}>
        <mesh position={[0, -0.31, 0]} castShadow>
          <capsuleGeometry args={[0.095, 0.42, 6, 12]} />
          <meshStandardMaterial color="#D8B08A" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.31, 0.075]}>
          <boxGeometry args={[0.16, 0.36, 0.05]} />
          <meshStandardMaterial color="#3C4C64" roughness={0.8} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.17, 0.78, 0]}>
        <mesh position={[0, -0.31, 0]} castShadow>
          <capsuleGeometry args={[0.095, 0.42, 6, 12]} />
          <meshStandardMaterial color="#D8B08A" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.31, 0.075]}>
          <boxGeometry args={[0.16, 0.36, 0.05]} />
          <meshStandardMaterial color="#3C4C64" roughness={0.8} />
        </mesh>
      </group>

      <group ref={upperBody} position={[0, 1.04, 0]}>
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.25, 0.46, 8, 14]} />
          <meshStandardMaterial color="#1F4D32" roughness={0.74} />
        </mesh>
        <mesh position={[0, 0.36, 0.02]}>
          <cylinderGeometry args={[0.14, 0.16, 0.08, 12]} />
          <meshStandardMaterial color="#163924" roughness={0.7} />
        </mesh>
        <group ref={leftArm} position={[-0.29, 0.4, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.34, 6, 12]} />
            <meshStandardMaterial color="#1F4D32" roughness={0.74} />
          </mesh>
          <mesh position={[0, -0.44, 0.02]} castShadow>
            <sphereGeometry args={[0.072, 12, 10]} />
            <meshStandardMaterial color="#D8B08A" roughness={0.75} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.29, 0.4, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.34, 6, 12]} />
            <meshStandardMaterial color="#1F4D32" roughness={0.74} />
          </mesh>
          <mesh position={[0, -0.44, 0.02]} castShadow>
            <sphereGeometry args={[0.072, 12, 10]} />
            <meshStandardMaterial color="#D8B08A" roughness={0.75} />
          </mesh>
        </group>
        <mesh position={[0, 0.77, 0]} castShadow>
          <cylinderGeometry args={[0.088, 0.088, 0.13, 12]} />
          <meshStandardMaterial color="#D8B08A" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.225, 20, 16]} />
          <meshStandardMaterial color="#E5BC96" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.09, -0.035]} scale={[1.03, 0.72, 1.03]} castShadow>
          <sphereGeometry args={[0.228, 18, 14]} />
          <meshStandardMaterial color="#2D221B" roughness={0.88} />
        </mesh>
        {[-0.075, 0.075].map((x) => (
          <mesh key={`eye-${x}`} position={[x, 1.02, 0.205]}>
            <sphereGeometry args={[0.02, 10, 8]} />
            <meshStandardMaterial color="#233329" roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
