"use client";

import { useEffect } from "react";
import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

interface ProductImageProps {
  src: string;
}

export function ProductImage({ src }: ProductImageProps) {
  const texture = useTexture(src) as THREE.Texture;
  const { gl } = useThree();

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
  }, [texture, gl]);

  return (
    <mesh position={[0, 0.32, 0.078]} renderOrder={2}>
      <planeGeometry args={[0.5, 0.5]} />
      <meshStandardMaterial
        map={texture}
        color="#FFFFFF"
        alphaTest={0.2}
        roughness={0.5}
        metalness={0.02}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}
