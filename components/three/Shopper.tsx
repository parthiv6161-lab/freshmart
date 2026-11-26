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
    if (leftArm.current) leftArm.current.rotation.x = -0.5 - swing * 0.14;
    if (rightArm.current) rightArm.current.rotation.x = -0.5 + swing * 0.14;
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
          <capsuleGeometry args={[0.27, 0.46, 8, 16]} />
          <meshStandardMaterial color="#2E7740" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.13, 0.255]} castShadow>
          <boxGeometry args={[0.22, 0.34, 0.03]} />
          <meshStandardMaterial color="#BEF04A" roughness={0.55} />
        </mesh>
        <group ref={leftArm} position={[-0.31, 0.4, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.34, 6, 12]} />
            <meshStandardMaterial color="#2E7740" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.44, 0.02]} castShadow>
            <sphereGeometry args={[0.075, 12, 10]} />
            <meshStandardMaterial color="#D8B08A" roughness={0.75} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.31, 0.4, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.34, 6, 12]} />
            <meshStandardMaterial color="#2E7740" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.44, 0.02]} castShadow>
            <sphereGeometry args={[0.075, 12, 10]} />
            <meshStandardMaterial color="#D8B08A" roughness={0.75} />
          </mesh>
        </group>
        <mesh position={[0, 0.77, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.13, 12]} />
          <meshStandardMaterial color="#D8B08A" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.01, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.235, 22, 18]} />
          <meshStandardMaterial color="#E5BC96" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.1, -0.035]} scale={[1.02, 0.7, 1.02]} castShadow>
          <sphereGeometry args={[0.238, 20, 16]} />
          <meshStandardMaterial color="#3B2C23" roughness={0.9} />
        </mesh>
        {[-0.08, 0.08].map((x) => (
          <mesh key={`eye-${x}`} position={[x, 1.03, 0.215]}>
            <sphereGeometry args={[0.022, 10, 8]} />
            <meshStandardMaterial color="#263B2D" roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 1.17, 0.2]} castShadow>
          <boxGeometry args={[0.34, 0.07, 0.12]} />
          <meshStandardMaterial color="#194A29" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.13, 0.3]} castShadow>
          <boxGeometry args={[0.3, 0.035, 0.18]} />
          <meshStandardMaterial color="#BEF04A" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
