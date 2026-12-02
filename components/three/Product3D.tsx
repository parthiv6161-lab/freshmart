"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { inputState } from "@/lib/inputState";
import { getProductImage } from "@/lib/productImages";
import type { Vec3 } from "@/lib/categories";
import { effectivePrice, formatPrice, type Product } from "@/lib/products";
import { ProductImage } from "@/components/three/ProductImage";
import { ProductMesh3D } from "@/components/three/ProductModels3D";
import { getChalkboardTagTexture } from "@/components/three/supermarketTextures";

interface Product3DProps {
  product: Product;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  selected?: boolean;
  interactive?: boolean;
  onSelect?: (product: Product, position: Vec3) => void;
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
  const priceTagTex = useMemo(
    () =>
      interactive
        ? getChalkboardTagTexture(product.name, formatPrice(effectivePrice(product)))
        : null,
    [interactive, product],
  );

  useEffect(() => {
    if (!hovered || !interactive) return;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, interactive]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const target = scale * (hovered ? 1.1 : selected ? 1.06 : 1);
    groupRef.current.scale.setScalar(
      THREE.MathUtils.damp(groupRef.current.scale.x, target, 10, delta),
    );
    if (selected && interactive) {
      groupRef.current.position.y =
        position[1] + 0.04 + Math.sin(state.clock.elapsedTime * 3.2) * 0.014;
      groupRef.current.rotation.y =
        rotation[1] + Math.sin(state.clock.elapsedTime * 2) * 0.06;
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

  if (!interactive) {
    return (
      <group
        ref={groupRef}
        userData={{ productClick: true }}
        position={position}
        rotation={rotation}
        scale={scale}
      >
        <ProductMesh3D product={product} scale={1.18} />
      </group>
    );
  }

  return (
    <group
      ref={groupRef}
      userData={{ productClick: true }}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        inputState.pointerOverProduct = true;
        setHovered(true);
      }}
      onPointerOut={() => {
        inputState.pointerOverProduct = false;
        setHovered(false);
      }}
    >
      {/* Front & side 3D product cluster on the shelf */}
      <group position={[-0.18, 0, 0.1]}>
        <ProductMesh3D product={product} scale={1.08} />
      </group>
      <group position={[0.16, 0, 0.12]}>
        <ProductMesh3D product={product} scale={1.02} />
      </group>
      <group position={[0, 0, -0.04]}>
        <ProductMesh3D product={product} scale={1.1} />
      </group>

      {/* Compact retail visual card + Freshmart chalkboard price tag */}
      <group position={[0, 0.34, -0.13]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.56, 0.045]} />
          <meshStandardMaterial color="#F7F3EA" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.255, 0.025]}>
          <boxGeometry args={[0.48, 0.032, 0.01]} />
          <meshStandardMaterial color="#144529" roughness={0.5} />
        </mesh>
        {image ? (
          <group position={[0, -0.275, -0.039]} scale={0.86}>
            <ProductImage src={image} />
          </group>
        ) : null}
      </group>

      {/* Miniature chalkboard price tag angled at the front shelf lip */}
      {priceTagTex ? (
        <group position={[0, 0.08, 0.27]} rotation={[-0.45, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.38, 0.21, 0.018]} />
            <meshStandardMaterial color="#1D2420" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.36, 0.19]} />
            <meshBasicMaterial map={priceTagTex} toneMapped={false} />
          </mesh>
        </group>
      ) : null}

      {(selected || hovered) && (
        <mesh
          position={[0, 0.015, 0.04]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <ringGeometry args={[0.3, 0.37, 24]} />
          <meshBasicMaterial
            color={selected ? "#B4E31E" : "#FFFFFF"}
            transparent
            opacity={selected ? 0.8 : 0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}
