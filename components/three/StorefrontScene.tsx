"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useCatalog } from "@/lib/catalog";
import { Product3D } from "@/components/three/Product3D";

function FloatingProduct({ id, position }: { id: string; position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const { getProductById } = useCatalog();
  const product = getProductById(id);
  const offset = position[0] + position[2];

  useFrame((state) => {
    if (!group.current) return;
    group.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.5 + offset) * 0.16;
    group.current.rotation.y = state.clock.elapsedTime * 0.55 + offset;
  });

  if (!product) return null;
  return (
    <group ref={group} position={position} scale={1.25}>
      <Product3D product={product} />
    </group>
  );
}

function StoreModel() {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = -0.28 + Math.sin(state.clock.elapsedTime * 0.25) * 0.12;
  });

  return (
    <group ref={group} position={[0, -0.4, 0]}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[5.2, 5.2, 0.16, 48]} />
        <meshStandardMaterial color="#E5D9BF" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 3, 3.5]} />
        <meshStandardMaterial color="#FFF9EC" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.2, 0]} castShadow>
        <boxGeometry args={[5.8, 0.4, 3.9]} />
        <meshStandardMaterial color="#194A29" roughness={0.65} />
      </mesh>
      <mesh position={[0, 3.65, 0]} castShadow>
        <boxGeometry args={[5.1, 0.65, 0.25]} />
        <meshStandardMaterial color="#225E33" roughness={0.6} />
      </mesh>
      <Html
        transform
        distanceFactor={9}
        position={[0, 3.68, 0.16]}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div className="whitespace-nowrap text-[19px] font-black uppercase tracking-[0.22em] text-[#BEF04A]">
          Freshmart
        </div>
      </Html>

      {[-1.75, 1.75].map((x) => (
        <mesh key={x} position={[x, 1.45, 1.78]}>
          <boxGeometry args={[1.5, 1.9, 0.06]} />
          <meshStandardMaterial color="#BBD9D2" transparent opacity={0.62} roughness={0.15} metalness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 0.95, 1.79]} castShadow>
        <boxGeometry args={[1.25, 1.9, 0.08]} />
        <meshStandardMaterial color="#225E33" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.85, 1.85]}>
        <boxGeometry args={[0.04, 1.7, 0.05]} />
        <meshStandardMaterial color="#BEF04A" />
      </mesh>

      {Array.from({ length: 8 }).map((_, index) => {
        const x = -2.6 + index * 0.75;
        return (
          <mesh key={index} position={[x, 2.75, 1.95]} rotation={[0.3, 0, 0]} castShadow>
            <boxGeometry args={[0.75, 0.42, 0.7]} />
            <meshStandardMaterial color={index % 2 ? "#BEF04A" : "#FFFDF7"} roughness={0.7} />
          </mesh>
        );
      })}

      {[-2.2, 2.2].map((x) => (
        <mesh key={`post-${x}`} position={[x, 1.7, 2.0]} castShadow>
          <boxGeometry args={[0.16, 3.4, 0.16]} />
          <meshStandardMaterial color="#8F6137" roughness={0.8} />
        </mesh>
      ))}

      <FloatingProduct id="apple" position={[-3.6, 1.7, 1.6]} />
      <FloatingProduct id="cola" position={[3.5, 1.9, 0.8]} />
      <FloatingProduct id="carrot" position={[-3.1, 3.0, -1.2]} />
      <FloatingProduct id="bread" position={[3.1, 3.05, -1.6]} />
    </group>
  );
}

export default function StorefrontScene() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.6]}
      camera={{ position: [7.5, 4.6, 10], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.9} />
      <hemisphereLight args={["#FFF8E6", "#9A8E73", 0.8]} />
      <directionalLight position={[6, 10, 8]} intensity={1.6} castShadow />
      <pointLight position={[-5, 4, 2]} intensity={16} distance={14} color="#BEF04A" />
      <StoreModel />
    </Canvas>
  );
}
