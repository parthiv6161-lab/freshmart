"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TrolleyPlacement } from "@/lib/trolleyPacking";
import { TrolleyProductInstances } from "@/components/three/TrolleyProductInstances";

interface ShoppingCart3DProps {
  placements: TrolleyPlacement[];
  overflow: number;
  speedRef: MutableRefObject<number>;
  walkingRef: MutableRefObject<boolean>;
}

export function ShoppingCart3D({
  placements,
  overflow,
  speedRef,
  walkingRef,
}: ShoppingCart3DProps) {
  const wheels = useRef<THREE.Mesh[]>([]);
  const body = useRef<THREE.Group>(null);

  const productGroups = useMemo(() => {
    const groups = new Map<string, TrolleyPlacement[]>();
    placements.forEach((placement) => {
      const existing = groups.get(placement.product.id);
      if (existing) {
        existing.push(placement);
      } else {
        groups.set(placement.product.id, [placement]);
      }
    });
    return Array.from(groups, ([productId, items]) => ({
      productId,
      product: items[0].product,
      items,
    }));
  }, [placements]);

  useFrame((state, delta) => {
    const spin = speedRef.current * delta * 4.8;
    wheels.current.forEach((wheel) => {
      if (wheel) wheel.rotation.y += spin;
    });
    if (body.current) {
      const bump = walkingRef.current
        ? Math.sin(state.clock.elapsedTime * 11) * 0.009 * Math.min(1, speedRef.current * 2)
        : 0;
      body.current.position.y = bump;
    }
  });

  const metal = (
    <meshStandardMaterial color="#C7D2CC" metalness={0.78} roughness={0.28} />
  );
  const darkMetal = (
    <meshStandardMaterial color="#58655E" metalness={0.7} roughness={0.35} />
  );

  return (
    <group>
      <group ref={body} name="trolley-basket">
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.04, 0.055, 1.2]} />
          <meshStandardMaterial color="#AFBDB6" metalness={0.6} roughness={0.38} />
        </mesh>
        {[-0.48, -0.24, 0, 0.24, 0.48].map((z) => (
          <mesh key={`floor-${z}`} position={[0, 0.451, z]}>
            <boxGeometry args={[0.98, 0.014, 0.014]} />
            {darkMetal}
          </mesh>
        ))}
        {[-0.62, 0.82].flatMap((y) =>
          [-0.5, 0.5].map((x) => (
            <mesh key={`long-${y}-${x}`} position={[x, y, 0]} castShadow>
              <boxGeometry args={[0.04, 0.04, 1.2]} />
              {metal}
            </mesh>
          )),
        )}
        {[0.5, 0.66, 0.82, 0.98].map((y) => (
          <mesh key={`front-${y}`} position={[0, y, 0.6]} castShadow>
            <boxGeometry args={[1.02, 0.028, 0.028]} />
            {metal}
          </mesh>
        ))}
        {[0.5, 0.66, 0.82, 0.98].map((y) => (
          <mesh key={`back-${y}`} position={[0, y, -0.6]} castShadow>
            <boxGeometry args={[1.02, 0.028, 0.028]} />
            {metal}
          </mesh>
        ))}
        {[-0.5, 0.5].flatMap((x) =>
          [0.5, 0.66, 0.82, 0.98].map((y) => (
            <mesh key={`side-${x}-${y}`} position={[x, y, 0]} castShadow>
              <boxGeometry args={[0.028, 0.028, 1.2]} />
              {metal}
            </mesh>
          )),
        )}
        {[-0.58, -0.19, 0.19, 0.58].map((z) => (
          <mesh key={`upright-front-${z}`} position={[0, 0.74, z]} castShadow>
            <boxGeometry args={[1, 0.025, 0.025]} />
            {metal}
          </mesh>
        ))}
        {[-0.5, 0.5].flatMap((x) =>
          [-0.58, 0.58].map((z) => (
            <mesh key={`post-${x}-${z}`} position={[x, 0.72, z]} castShadow>
              <boxGeometry args={[0.04, 0.62, 0.04]} />
              {metal}
            </mesh>
          )),
        )}
        <mesh position={[0, 0.78, 0.62]} castShadow>
          <boxGeometry args={[0.72, 0.38, 0.03]} />
          <meshStandardMaterial color="#D7E2DC" transparent opacity={0.12} roughness={0.18} metalness={0.2} />
        </mesh>
        {[-0.5, 0.5].map((x) => (
          <mesh key={`handle-post-${x}`} position={[x, 1.04, -0.88]} rotation={[-0.32, 0, 0]} castShadow>
            <boxGeometry args={[0.045, 0.045, 0.72]} />
            {metal}
          </mesh>
        ))}
        <mesh position={[0, 1.16, -1.17]} castShadow>
          <boxGeometry args={[1.08, 0.075, 0.09]} />
          <meshStandardMaterial color="#225E33" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.8, -0.44]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.82, 0.03, 0.42]} />
          <meshStandardMaterial color="#B7C4BD" metalness={0.55} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.49, -0.84]} castShadow>
          <boxGeometry args={[0.48, 0.03, 0.24]} />
          <meshStandardMaterial color="#C7D2CC" metalness={0.7} roughness={0.3} />
        </mesh>

        <group name="trolley-basket-items">
          {productGroups.map((group) => (
            <TrolleyProductInstances
              key={group.productId}
              product={group.product}
              placements={group.items}
            />
          ))}
        </group>

        {overflow > 0 ? (
          <mesh
            name="trolley-full-marker"
            position={[0, 1.42, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            userData={{ ignoreFloorRaycast: true }}
          >
            <ringGeometry args={[0.46, 0.52, 28]} />
            <meshBasicMaterial
              color="#BEF04A"
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ) : null}
      </group>

      {[-0.44, 0.44].flatMap((x, xIndex) =>
        [-0.5, 0.5].map((z, zIndex) => (
          <group key={`wheel-${x}-${z}`} position={[x, 0.14, z]}>
            <mesh position={[0, 0.1, 0]} castShadow>
              <boxGeometry args={[0.075, 0.18, 0.075]} />
              {darkMetal}
            </mesh>
            <group rotation={[0, 0, Math.PI / 2]}>
              <mesh
                ref={(element) => {
                  if (element) wheels.current[xIndex * 2 + zIndex] = element;
                }}
                castShadow
              >
                <cylinderGeometry args={[0.135, 0.135, 0.075, 20]} />
                <meshStandardMaterial color="#26332D" roughness={0.72} />
              </mesh>
              <mesh position={[0, 0.04, 0]}>
                <cylinderGeometry args={[0.045, 0.045, 0.08, 14]} />
                <meshStandardMaterial color="#CBD6D1" metalness={0.74} roughness={0.3} />
              </mesh>
            </group>
          </group>
        )),
      )}
    </group>
  );
}
