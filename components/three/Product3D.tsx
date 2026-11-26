"use client";

import { useEffect, useRef, useState } from "react";
import { RoundedBox } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { inputState } from "@/lib/inputState";
import { getProductImage } from "@/lib/productImages";
import type { Vec3 } from "@/lib/categories";
import type { Product } from "@/lib/products";
import { ProductImage } from "@/components/three/ProductImage";

interface Product3DProps {
  product: Product;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  selected?: boolean;
  interactive?: boolean;
  onSelect?: (product: Product, position: Vec3) => void;
}

function FallbackProduct({ product }: { product: Product }) {
  return (
    <group position={[0, 0.32, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.58, 0.14]} />
        <meshStandardMaterial color={product.color} roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.14, 0.075]}>
        <boxGeometry args={[0.42, 0.12, 0.012]} />
        <meshStandardMaterial color={product.accent} roughness={0.65} />
      </mesh>
    </group>
  );
}

export function Product3D({
  product,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  selected = false,
  interactive = false,
  onSelect,
}: Product3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lastTap = useRef(0);
  const [hovered, setHovered] = useState(false);
  const image = getProductImage(product.id);

  useEffect(() => {
    if (!hovered || !interactive) return;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, interactive]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const target = scale * (hovered ? 1.12 : selected ? 1.07 : 1);
    groupRef.current.scale.setScalar(
      THREE.MathUtils.damp(groupRef.current.scale.x, target, 9, delta),
    );
    if (selected) {
      groupRef.current.position.y =
        position[1] + 0.06 + Math.sin(state.clock.elapsedTime * 3.4) * 0.02;
      groupRef.current.rotation.y =
        rotation[1] + Math.sin(state.clock.elapsedTime * 2.1) * 0.12;
    } else {
      groupRef.current.position.y = position[1];
      groupRef.current.rotation.y = rotation[1];
    }
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (!interactive || !onSelect) return;
    const now = performance.now();
    if (now < inputState.suppressProductClickUntil || now - lastTap.current < 320) {
      return;
    }
    lastTap.current = now;
    inputState.pointerOverProduct = false;
    event.stopPropagation();
    onSelect(product, position);
  };

  return (
    <group
      ref={groupRef}
      userData={{ productClick: true }}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={handleClick}
      onPointerOver={(event) => {
        if (!interactive) return;
        event.stopPropagation();
        inputState.pointerOverProduct = true;
        setHovered(true);
      }}
      onPointerOut={() => {
        inputState.pointerOverProduct = false;
        setHovered(false);
      }}
    >
      <RoundedBox
        args={[0.56, 0.64, 0.14]}
        radius={0.035}
        smoothness={3}
        position={[0, 0.32, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#F7F3EA" roughness={0.68} metalness={0.03} />
      </RoundedBox>
      <mesh position={[0, 0.61, 0.073]}>
        <boxGeometry args={[0.44, 0.035, 0.012]} />
        <meshStandardMaterial color={product.color} roughness={0.55} />
      </mesh>
      {image ? <ProductImage src={image} /> : <FallbackProduct product={product} />}
      {(selected || hovered) && interactive && (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.29, 0.37, 28]} />
          <meshBasicMaterial
            color={selected ? "#BEF04A" : "#FFFFFF"}
            transparent
            opacity={selected ? 0.72 : 0.38}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}
