"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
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

const MAX_INSTANCES_PER_PRODUCT = 99;

function BodyGeometry({ shape, size }: { shape: ProductShape; size: Vec3Tuple }) {
  if (shape === "bottle" || shape === "can" || shape === "spray" || shape === "jar") {
    return (
      <cylinderGeometry
        args={[Math.min(size.x, size.z) * 0.44, Math.min(size.x, size.z) * 0.48, size.y * 0.9, 12]}
      />
    );
  }

  if (shape === "tub") {
    return (
      <cylinderGeometry
        args={[Math.min(size.x, size.z) * 0.5, Math.min(size.x, size.z) * 0.42, size.y * 0.92, 12]}
      />
    );
  }

  if (shape === "fruit" || shape === "grapes" || shape === "vegetable") {
    return <sphereGeometry args={[Math.min(size.x, size.y, size.z) * 0.5, 12, 10]} />;
  }

  if (shape === "cone") {
    return <coneGeometry args={[Math.min(size.x, size.z) * 0.45, size.y * 0.9, 10]} />;
  }

  return <boxGeometry args={[size.x * 0.9, size.y * 0.9, size.z * 0.88]} />;
}

export function TrolleyProductInstances({
  product,
  placements,
}: TrolleyProductInstancesProps) {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);
  const bandRef = useRef<THREE.InstancedMesh>(null);
  const size = useMemo(() => getTrolleyProductSize(product.shape), [product.shape]);

  const isCylindrical =
    product.shape === "bottle" ||
    product.shape === "can" ||
    product.shape === "spray" ||
    product.shape === "jar" ||
    product.shape === "tub";

  const hasCap =
    product.shape === "bottle" ||
    product.shape === "can" ||
    product.shape === "carton" ||
    product.shape === "spray" ||
    product.shape === "jar" ||
    product.shape === "tub" ||
    product.shape === "fruit" ||
    product.shape === "vegetable" ||
    product.shape === "cone";

  const visibleCount = Math.min(placements.length, MAX_INSTANCES_PER_PRODUCT);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const offset = new THREE.Vector3();

    if (bodyRef.current) bodyRef.current.count = visibleCount;
    if (capRef.current) capRef.current.count = visibleCount;
    if (bandRef.current) bandRef.current.count = visibleCount;

    for (let index = 0; index < visibleCount; index += 1) {
      const placement = placements[index];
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
        offset.set(0, size.y * 0.5, 0).applyQuaternion(quaternion);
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

      if (bandRef.current) {
        dummy.position.set(
          placement.position.x,
          placement.position.y,
          placement.position.z,
        );
        dummy.quaternion.copy(quaternion);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        bandRef.current.setMatrixAt(index, dummy.matrix);
      }
    }

    if (bodyRef.current) bodyRef.current.instanceMatrix.needsUpdate = true;
    if (capRef.current) capRef.current.instanceMatrix.needsUpdate = true;
    if (bandRef.current) bandRef.current.instanceMatrix.needsUpdate = true;
  }, [placements, size.y, visibleCount]);

  if (visibleCount === 0) return null;

  return (
    <group userData={{ ignoreFloorRaycast: true }}>
      <instancedMesh
        ref={bodyRef}
        args={[undefined, undefined, MAX_INSTANCES_PER_PRODUCT]}
        castShadow
        receiveShadow
        frustumCulled={false}
        name={`trolley-product-${product.id}`}
        userData={{ ignoreFloorRaycast: true }}
      >
        <BodyGeometry shape={product.shape} size={size} />
        <meshStandardMaterial color={product.color} roughness={0.44} metalness={0.08} />
      </instancedMesh>

      {hasCap && (
        <instancedMesh
          ref={capRef}
          args={[undefined, undefined, MAX_INSTANCES_PER_PRODUCT]}
          castShadow
          frustumCulled={false}
          name={`trolley-cap-${product.id}`}
          userData={{ ignoreFloorRaycast: true }}
        >
          <cylinderGeometry
            args={[
              Math.min(size.x, size.z) * (product.shape === "tub" || product.shape === "jar" ? 0.48 : 0.2),
              Math.min(size.x, size.z) * (product.shape === "tub" || product.shape === "jar" ? 0.5 : 0.22),
              size.y * 0.14,
              10,
            ]}
          />
          <meshStandardMaterial
            color={product.shape === "can" ? "#DCE4E0" : product.accent}
            roughness={0.4}
            metalness={product.shape === "can" ? 0.75 : 0.12}
          />
        </instancedMesh>
      )}

      {isCylindrical ? (
        <instancedMesh
          ref={bandRef}
          args={[undefined, undefined, MAX_INSTANCES_PER_PRODUCT]}
          frustumCulled={false}
          userData={{ ignoreFloorRaycast: true }}
        >
          <cylinderGeometry
            args={[Math.min(size.x, size.z) * 0.47, Math.min(size.x, size.z) * 0.47, size.y * 0.36, 12]}
          />
          <meshStandardMaterial color={product.accent} roughness={0.5} />
        </instancedMesh>
      ) : product.shape === "box" || product.shape === "carton" || product.shape === "bag" ? (
        <instancedMesh
          ref={bandRef}
          args={[undefined, undefined, MAX_INSTANCES_PER_PRODUCT]}
          frustumCulled={false}
          userData={{ ignoreFloorRaycast: true }}
        >
          <boxGeometry args={[size.x * 0.92, size.y * 0.28, size.z * 0.91]} />
          <meshStandardMaterial color={product.accent} roughness={0.5} />
        </instancedMesh>
      ) : null}
    </group>
  );
}
