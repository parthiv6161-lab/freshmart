"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { Product, ProductShape } from "@/lib/products";

const sharedGeometries = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cylinder: new THREE.CylinderGeometry(0.5, 0.5, 1, 14),
  taperedCup: new THREE.CylinderGeometry(0.52, 0.42, 1, 14),
  sphere: new THREE.SphereGeometry(0.5, 14, 12),
  cone: new THREE.ConeGeometry(0.5, 1, 12),
};

export function ProductMesh3D({
  product,
  scale = 1,
}: {
  product: Product;
  scale?: number;
}) {
  const { shape, color, accent } = product;

  const isBottle = shape === "bottle";
  const isCan = shape === "can";
  const isCarton = shape === "carton";
  const isJar = shape === "jar";
  const isTub = shape === "tub";
  const isSpray = shape === "spray";
  const isFruit = shape === "fruit" || shape === "vegetable";
  const isGrapes = shape === "grapes";
  const isBanana = shape === "banana";
  const isCarrot = shape === "carrot";
  const isBag = shape === "bag";
  const isEgg = shape === "egg";
  const isBread = shape === "bread";
  const isCone = shape === "cone";
  const isMeat = shape === "meat";

  const labelTone = useMemo(() => {
    const c = new THREE.Color(accent || "#F7F3EA");
    return `#${c.getHexString()}`;
  }, [accent]);

  if (isBottle) {
    return (
      <group scale={scale}>
        {/* Main bottle body */}
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.16, 0]}
          scale={[0.15, 0.28, 0.15]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.28} metalness={0.08} />
        </mesh>
        {/* Shoulder taper */}
        <mesh
          geometry={sharedGeometries.taperedCup}
          position={[0, 0.32, 0]}
          scale={[0.09, 0.08, 0.09]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.28} metalness={0.08} />
        </mesh>
        {/* Brand label wrap */}
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.16, 0]}
          scale={[0.154, 0.12, 0.154]}
        >
          <meshStandardMaterial color={labelTone} roughness={0.45} />
        </mesh>
        {/* Bottle cap */}
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.38, 0]}
          scale={[0.065, 0.055, 0.065]}
          castShadow
        >
          <meshStandardMaterial color={accent} roughness={0.35} />
        </mesh>
      </group>
    );
  }

  if (isCan) {
    return (
      <group scale={scale}>
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.14, 0]}
          scale={[0.14, 0.26, 0.14]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.15, 0]}
          scale={[0.144, 0.11, 0.144]}
        >
          <meshStandardMaterial color={labelTone} roughness={0.38} metalness={0.25} />
        </mesh>
        {/* Silver top & bottom rims */}
        {[0.015, 0.27].map((y) => (
          <mesh
            key={y}
            geometry={sharedGeometries.cylinder}
            position={[0, y, 0]}
            scale={[0.135, 0.02, 0.135]}
          >
            <meshStandardMaterial color="#D8E0DC" metalness={0.82} roughness={0.22} />
          </mesh>
        ))}
      </group>
    );
  }

  if (isCarton) {
    return (
      <group scale={scale}>
        <mesh
          geometry={sharedGeometries.box}
          position={[0, 0.16, 0]}
          scale={[0.16, 0.3, 0.16]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.48} />
        </mesh>
        {/* Gable top */}
        <mesh
          geometry={sharedGeometries.box}
          position={[0, 0.32, 0]}
          rotation={[0, 0, Math.PI / 4]}
          scale={[0.11, 0.11, 0.155]}
          castShadow
        >
          <meshStandardMaterial color={accent} roughness={0.48} />
        </mesh>
        <mesh
          geometry={sharedGeometries.box}
          position={[0, 0.17, 0.082]}
          scale={[0.12, 0.15, 0.01]}
        >
          <meshStandardMaterial color="#FFFDF7" roughness={0.5} />
        </mesh>
      </group>
    );
  }

  if (isJar || isTub) {
    return (
      <group scale={scale}>
        <mesh
          geometry={isTub ? sharedGeometries.taperedCup : sharedGeometries.cylinder}
          position={[0, 0.13, 0]}
          scale={[0.19, 0.22, 0.19]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.36} metalness={0.08} />
        </mesh>
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.12, 0]}
          scale={[0.194, 0.1, 0.194]}
        >
          <meshStandardMaterial color={labelTone} roughness={0.48} />
        </mesh>
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.255, 0]}
          scale={[0.2, 0.045, 0.2]}
          castShadow
        >
          <meshStandardMaterial color={accent} roughness={0.38} />
        </mesh>
      </group>
    );
  }

  if (isSpray) {
    return (
      <group scale={scale}>
        <mesh
          geometry={sharedGeometries.taperedCup}
          position={[0, 0.14, 0]}
          scale={[0.15, 0.26, 0.13]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.38} />
        </mesh>
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.3, 0]}
          scale={[0.06, 0.08, 0.06]}
        >
          <meshStandardMaterial color={accent} roughness={0.4} />
        </mesh>
        <mesh
          geometry={sharedGeometries.box}
          position={[0.04, 0.35, 0]}
          scale={[0.14, 0.055, 0.055]}
          castShadow
        >
          <meshStandardMaterial color="#F7F3EA" roughness={0.35} />
        </mesh>
      </group>
    );
  }

  if (isFruit) {
    return (
      <group scale={scale}>
        <mesh
          geometry={sharedGeometries.sphere}
          position={[0, 0.14, 0]}
          scale={[0.24, 0.22, 0.24]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.42} metalness={0.04} />
        </mesh>
        {/* Stem & leaf */}
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.26, 0]}
          rotation={[0.1, 0, 0.18]}
          scale={[0.025, 0.07, 0.025]}
        >
          <meshStandardMaterial color="#5C3D24" roughness={0.85} />
        </mesh>
        <mesh
          geometry={sharedGeometries.sphere}
          position={[0.045, 0.27, 0]}
          rotation={[0, 0, -0.45]}
          scale={[0.085, 0.026, 0.045]}
        >
          <meshStandardMaterial color={accent} roughness={0.62} />
        </mesh>
      </group>
    );
  }

  if (isGrapes) {
    const offsets: [number, number, number][] = [
      [0, 0.2, 0],
      [-0.06, 0.17, 0.03],
      [0.06, 0.17, -0.02],
      [0, 0.13, 0.05],
      [-0.04, 0.1, -0.04],
      [0.04, 0.1, 0.02],
      [0, 0.07, 0],
    ];
    return (
      <group scale={scale}>
        {offsets.map((pos, idx) => (
          <mesh
            key={idx}
            geometry={sharedGeometries.sphere}
            position={pos}
            scale={[0.095, 0.095, 0.095]}
            castShadow
          >
            <meshStandardMaterial color={color} roughness={0.36} />
          </mesh>
        ))}
        <mesh
          geometry={sharedGeometries.cylinder}
          position={[0, 0.27, 0]}
          scale={[0.022, 0.06, 0.022]}
        >
          <meshStandardMaterial color={accent} roughness={0.8} />
        </mesh>
      </group>
    );
  }

  if (isBanana) {
    return (
      <group scale={scale}>
        {[-0.05, 0, 0.05].map((zOff, i) => (
          <mesh
            key={i}
            geometry={sharedGeometries.sphere}
            position={[0, 0.11 + i * 0.015, zOff]}
            rotation={[0.12, 0, 0.25]}
            scale={[0.26, 0.085, 0.075]}
            castShadow
          >
            <meshStandardMaterial color={color} roughness={0.48} />
          </mesh>
        ))}
        <mesh
          geometry={sharedGeometries.box}
          position={[0.12, 0.15, 0]}
          scale={[0.04, 0.05, 0.12]}
        >
          <meshStandardMaterial color={accent} roughness={0.75} />
        </mesh>
      </group>
    );
  }

  if (isCarrot) {
    return (
      <group scale={scale}>
        <mesh
          geometry={sharedGeometries.cone}
          position={[0, 0.12, 0]}
          rotation={[0, 0, Math.PI * 0.62]}
          scale={[0.1, 0.28, 0.1]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.52} />
        </mesh>
        <mesh
          geometry={sharedGeometries.sphere}
          position={[0.14, 0.18, 0]}
          scale={[0.11, 0.07, 0.08]}
        >
          <meshStandardMaterial color={accent} roughness={0.7} />
        </mesh>
      </group>
    );
  }

  if (isBread) {
    return (
      <group scale={scale}>
        <mesh
          geometry={sharedGeometries.sphere}
          position={[0, 0.11, 0]}
          scale={[0.28, 0.16, 0.18]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.68} />
        </mesh>
        {[-0.06, 0, 0.06].map((x) => (
          <mesh
            key={x}
            geometry={sharedGeometries.box}
            position={[x, 0.175, 0]}
            rotation={[0, 0.4, 0]}
            scale={[0.02, 0.025, 0.11]}
          >
            <meshStandardMaterial color={accent} roughness={0.72} />
          </mesh>
        ))}
      </group>
    );
  }

  if (isEgg) {
    return (
      <group scale={scale}>
        {/* Carton base */}
        <mesh
          geometry={sharedGeometries.box}
          position={[0, 0.06, 0]}
          scale={[0.26, 0.09, 0.18]}
          castShadow
        >
          <meshStandardMaterial color="#D9C7A8" roughness={0.82} />
        </mesh>
        {/* Top lid / egg domes */}
        {[-0.07, 0, 0.07].map((x) => (
          <mesh
            key={x}
            geometry={sharedGeometries.sphere}
            position={[x, 0.115, 0]}
            scale={[0.065, 0.085, 0.08]}
          >
            <meshStandardMaterial color={color} roughness={0.45} />
          </mesh>
        ))}
      </group>
    );
  }

  if (isMeat) {
    return (
      <group scale={scale}>
        <mesh
          geometry={sharedGeometries.box}
          position={[0, 0.04, 0]}
          scale={[0.26, 0.05, 0.19]}
          castShadow
        >
          <meshStandardMaterial color="#1F2923" roughness={0.55} />
        </mesh>
        <mesh
          geometry={sharedGeometries.sphere}
          position={[0, 0.08, 0]}
          scale={[0.21, 0.07, 0.14]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.45} />
        </mesh>
        <mesh
          geometry={sharedGeometries.box}
          position={[0.02, 0.11, 0]}
          scale={[0.12, 0.015, 0.03]}
        >
          <meshStandardMaterial color={accent} roughness={0.5} />
        </mesh>
      </group>
    );
  }

  if (isCone) {
    return (
      <group scale={scale}>
        <mesh
          geometry={sharedGeometries.cone}
          position={[0, 0.12, 0]}
          rotation={[Math.PI, 0, 0]}
          scale={[0.12, 0.22, 0.12]}
          castShadow
        >
          <meshStandardMaterial color="#D8A25E" roughness={0.7} />
        </mesh>
        <mesh
          geometry={sharedGeometries.sphere}
          position={[0, 0.24, 0]}
          scale={[0.13, 0.12, 0.13]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (isBag) {
    return (
      <group scale={scale}>
        <mesh
          geometry={sharedGeometries.sphere}
          position={[0, 0.15, 0]}
          scale={[0.22, 0.28, 0.13]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.42} />
        </mesh>
        <mesh
          geometry={sharedGeometries.box}
          position={[0, 0.28, 0]}
          scale={[0.18, 0.035, 0.03]}
        >
          <meshStandardMaterial color={accent} roughness={0.45} />
        </mesh>
      </group>
    );
  }

  // Default: crisp retail box (cereal, biscuits, flour, sugar, tea, snacks)
  return (
    <group scale={scale}>
      <mesh
        geometry={sharedGeometries.box}
        position={[0, 0.15, 0]}
        scale={[0.21, 0.28, 0.12]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh
        geometry={sharedGeometries.box}
        position={[0, 0.19, 0.062]}
        scale={[0.17, 0.12, 0.008]}
      >
        <meshStandardMaterial color={accent} roughness={0.45} />
      </mesh>
    </group>
  );
}

export function getShapeGeometryDimensions(shape: ProductShape): {
  kind: "cylinder" | "sphere" | "box" | "cone";
  hasCap: boolean;
} {
  if (shape === "bottle" || shape === "can" || shape === "spray" || shape === "jar" || shape === "tub") {
    return { kind: "cylinder", hasCap: shape !== "can" };
  }
  if (shape === "fruit" || shape === "grapes" || shape === "vegetable") {
    return { kind: "sphere", hasCap: true };
  }
  if (shape === "cone") {
    return { kind: "cone", hasCap: true };
  }
  return { kind: "box", hasCap: shape === "carton" || shape === "bread" || shape === "bag" };
}
