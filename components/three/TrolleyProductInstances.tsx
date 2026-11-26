"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { getProductImage } from "@/lib/productImages";
import type { Product, ProductShape } from "@/lib/products";
import {
  getTrolleyProductSize,
  type TrolleyPlacement,
  type Vec3Tuple,
} from "@/lib/trolleyPacking";

interface TrolleyProductInstancesProps {
  product: Product;
  placements: TrolleyPlacement[];
}

interface LabelInstancesProps {
  src: string;
  placements: TrolleyPlacement[];
  size: Vec3Tuple;
}

function BodyGeometry({ shape, size }: { shape: ProductShape; size: Vec3Tuple }) {
  if (shape === "bottle" || shape === "can" || shape === "spray" || shape === "jar") {
    return (
      <cylinderGeometry
        args={[Math.min(size.x, size.z) * 0.44, Math.min(size.x, size.z) * 0.48, size.y * 0.92, 12]}
      />
    );
  }

  if (shape === "tub") {
    return (
      <cylinderGeometry
        args={[Math.min(size.x, size.z) * 0.5, Math.min(size.x, size.z) * 0.44, size.y * 0.94, 14]}
      />
    );
  }

  if (shape === "fruit" || shape === "grapes" || shape === "vegetable") {
    return <sphereGeometry args={[Math.min(size.x, size.y, size.z) * 0.5, 12, 10]} />;
  }

  return <boxGeometry args={[size.x * 0.92, size.y * 0.92, size.z * 0.9]} />;
}

function LabelInstances({ src, placements, size }: LabelInstancesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const texture = useTexture(src);

  useLayoutEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const offset = new THREE.Vector3();

    placements.forEach((placement, index) => {
      euler.set(0, placement.rotationY, 0);
      quaternion.setFromEuler(euler);
      offset.set(0, 0, size.z * 0.47 + 0.004).applyQuaternion(quaternion);
      dummy.position.set(
        placement.position.x + offset.x,
        placement.position.y + offset.y,
        placement.position.z + offset.z,
      );
      dummy.quaternion.copy(quaternion);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(index, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [placements, size.z]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, placements.length]}
      frustumCulled={false}
      name={`trolley-label-${placements[0]?.product.id ?? "unknown"}`}
      userData={{ ignoreFloorRaycast: true }}
    >
      <planeGeometry args={[size.x * 0.78, size.y * 0.72]} />
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.22}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

export function TrolleyProductInstances({
  product,
  placements,
}: TrolleyProductInstancesProps) {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);
  const image = getProductImage(product.id);
  const size = useMemo(() => getTrolleyProductSize(product.shape), [product.shape]);
  const hasCap =
    product.shape === "bottle" ||
    product.shape === "can" ||
    product.shape === "carton" ||
    product.shape === "spray";

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const offset = new THREE.Vector3();

    placements.forEach((placement, index) => {
      euler.set(0, placement.rotationY, 0);
      quaternion.setFromEuler(euler);

      dummy.position.set(
        placement.position.x,
        placement.position.y,
        placement.position.z,
      );
      dummy.quaternion.copy(quaternion);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bodyRef.current?.setMatrixAt(index, dummy.matrix);

      if (capRef.current) {
        offset.set(0, size.y * 0.58, 0).applyQuaternion(quaternion);
        dummy.position.set(
          placement.position.x + offset.x,
          placement.position.y + offset.y,
          placement.position.z + offset.z,
        );
        dummy.quaternion.copy(quaternion);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        capRef.current.setMatrixAt(index, dummy.matrix);
      }
    });

    if (bodyRef.current) bodyRef.current.instanceMatrix.needsUpdate = true;
    if (capRef.current) capRef.current.instanceMatrix.needsUpdate = true;
  }, [placements, size.y]);

  if (placements.length === 0) return null;

  return (
    <group userData={{ ignoreFloorRaycast: true }}>
      <instancedMesh
        ref={bodyRef}
        args={[undefined, undefined, placements.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
        name={`trolley-product-${product.id}`}
        userData={{ ignoreFloorRaycast: true }}
      >
        <BodyGeometry shape={product.shape} size={size} />
        <meshStandardMaterial color={product.color} roughness={0.52} metalness={0.08} />
      </instancedMesh>

      {hasCap && (
        <instancedMesh
          ref={capRef}
          args={[undefined, undefined, placements.length]}
          castShadow
          frustumCulled={false}
          name={`trolley-cap-${product.id}`}
          userData={{ ignoreFloorRaycast: true }}
        >
          <cylinderGeometry
            args={[Math.min(size.x, size.z) * 0.22, Math.min(size.x, size.z) * 0.24, size.y * 0.16, 10]}
          />
          <meshStandardMaterial color={product.accent} roughness={0.46} metalness={0.12} />
        </instancedMesh>
      )}

      {image ? (
        <LabelInstances src={image} placements={placements} size={size} />
      ) : null}
    </group>
  );
}
