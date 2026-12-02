"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TrolleyPlacement } from "@/lib/trolleyPacking";
import { TrolleyProductInstances } from "@/components/three/TrolleyProductInstances";
import {
  getHangingBannerTexture,
  getRadialShadowTexture,
} from "@/components/three/supermarketTextures";

interface ShoppingCart3DProps {
  placements: TrolleyPlacement[];
  overflow: number;
  speedRef: MutableRefObject<number>;
  walkingRef: MutableRefObject<boolean>;
}

function WireSegment({
  start,
  end,
  radius = 0.011,
  material,
}: {
  start: [number, number, number];
  end: [number, number, number];
  radius?: number;
  material: THREE.Material;
}) {
  const { mid, length, quaternion } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const midpoint = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return {
      mid: [midpoint.x, midpoint.y, midpoint.z] as [number, number, number],
      length: len,
      quaternion: quat,
    };
  }, [start, end]);

  return (
    <mesh position={mid} quaternion={quaternion} material={material} castShadow>
      <cylinderGeometry args={[radius, radius, length, 8]} />
    </mesh>
  );
}

export function ShoppingCart3D({
  placements,
  overflow,
  speedRef,
  walkingRef,
}: ShoppingCart3DProps) {
  const wheels = useRef<THREE.Mesh[]>([]);
  const body = useRef<THREE.Group>(null);
  const shadowTex = useMemo(() => getRadialShadowTexture(), []);
  const badgeTex = useMemo(
    () => getHangingBannerTexture("FRESHMART", null, "leaf", "shelf"),
    [],
  );

  const chromeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#CFD8D3",
        metalness: 0.84,
        roughness: 0.22,
      }),
    [],
  );
  const darkFrameMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#36403B",
        metalness: 0.72,
        roughness: 0.34,
      }),
    [],
  );
  const greenPlasticMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#144529",
        roughness: 0.46,
        metalness: 0.06,
      }),
    [],
  );
  const limePlasticMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#A9DC24",
        roughness: 0.42,
      }),
    [],
  );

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
    const spin = speedRef.current * delta * 5.2;
    wheels.current.forEach((wheel) => {
      if (wheel) wheel.rotation.y += spin;
    });
    if (body.current) {
      const bump = walkingRef.current
        ? Math.sin(state.clock.elapsedTime * 11) * 0.007 * Math.min(1, speedRef.current * 2)
        : 0;
      body.current.position.y = bump;
    }
  });

  // Tapered wire basket geometry: slightly narrower at floor (y=0.45) than top rim (y=1.00)
  const layers = [
    { y: 0.45, hx: 0.48, hz: 0.57, r: 0.015 },
    { y: 0.59, hx: 0.495, hz: 0.585, r: 0.01 },
    { y: 0.73, hx: 0.51, hz: 0.6, r: 0.01 },
    { y: 0.87, hx: 0.525, hz: 0.615, r: 0.01 },
    { y: 1.01, hx: 0.54, hz: 0.63, r: 0.017 },
  ];

  const sideRibFractions = [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75];
  const endRibFractions = [-0.66, -0.33, 0, 0.33, 0.66];

  return (
    <group>
      {/* Soft grounded shadow under the trolley & shopper */}
      {shadowTex && (
        <mesh
          position={[0, 0.005, -0.22]}
          rotation={[-Math.PI / 2, 0, 0]}
          userData={{ ignoreFloorRaycast: true }}
          raycast={() => null}
        >
          <planeGeometry args={[1.55, 2.35]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={0.72} depthWrite={false} />
        </mesh>
      )}

      <group ref={body} name="trolley-basket">
        {/* Lower tubular steel chassis frame & parcel rack */}
        <WireSegment start={[-0.44, 0.24, -0.56]} end={[-0.44, 0.24, 0.52]} radius={0.02} material={chromeMat} />
        <WireSegment start={[0.44, 0.24, -0.56]} end={[0.44, 0.24, 0.52]} radius={0.02} material={chromeMat} />
        <WireSegment start={[-0.44, 0.24, 0.52]} end={[0.44, 0.24, 0.52]} radius={0.02} material={chromeMat} />
        <WireSegment start={[-0.44, 0.24, -0.56]} end={[0.44, 0.24, -0.56]} radius={0.02} material={chromeMat} />

        {/* Lower parcel grid bars */}
        {[-0.24, 0, 0.24].map((x) => (
          <WireSegment
            key={`rack-${x}`}
            start={[x, 0.24, -0.54]}
            end={[x, 0.24, 0.5]}
            radius={0.009}
            material={darkFrameMat}
          />
        ))}

        {/* Rear angled chassis uprights rising from wheels to basket & push handle */}
        {[-0.46, 0.46].map((x) => (
          <group key={`upright-${x}`}>
            <WireSegment
              start={[x * 0.96, 0.24, -0.56]}
              end={[x * 1.12, 1.01, -0.63]}
              radius={0.019}
              material={chromeMat}
            />
            <WireSegment
              start={[x * 1.12, 1.01, -0.63]}
              end={[x * 1.12, 1.12, -0.88]}
              radius={0.02}
              material={chromeMat}
            />
          </group>
        ))}

        {/* Front basket support struts */}
        {[-0.43, 0.43].map((x) => (
          <WireSegment
            key={`front-strut-${x}`}
            start={[x, 0.24, 0.35]}
            end={[x * 1.08, 0.45, 0.48]}
            radius={0.017}
            material={chromeMat}
          />
        ))}

        {/* Basket floor wire grid (at y = 0.445, safely beneath TROLLEY_BASKET.floorY = 0.48) */}
        {[-0.36, -0.18, 0, 0.18, 0.36].map((x) => (
          <WireSegment
            key={`floor-x-${x}`}
            start={[x, 0.445, -0.56]}
            end={[x, 0.445, 0.56]}
            radius={0.009}
            material={darkFrameMat}
          />
        ))}
        {[-0.42, -0.21, 0, 0.21, 0.42].map((z) => (
          <WireSegment
            key={`floor-z-${z}`}
            start={[-0.47, 0.445, z]}
            end={[0.47, 0.445, z]}
            radius={0.009}
            material={darkFrameMat}
          />
        ))}

        {/* Tapered horizontal perimeter wire hoops */}
        {layers.map((layer, idx) => (
          <group key={`hoop-${idx}`}>
            <WireSegment
              start={[-layer.hx, layer.y, layer.hz]}
              end={[layer.hx, layer.y, layer.hz]}
              radius={layer.r}
              material={chromeMat}
            />
            <WireSegment
              start={[-layer.hx, layer.y, -layer.hz]}
              end={[layer.hx, layer.y, -layer.hz]}
              radius={layer.r}
              material={chromeMat}
            />
            <WireSegment
              start={[-layer.hx, layer.y, -layer.hz]}
              end={[-layer.hx, layer.y, layer.hz]}
              radius={layer.r}
              material={chromeMat}
            />
            <WireSegment
              start={[layer.hx, layer.y, -layer.hz]}
              end={[layer.hx, layer.y, layer.hz]}
              radius={layer.r}
              material={chromeMat}
            />
          </group>
        ))}

        {/* Corner & vertical tapered wire ribs */}
        {[-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) => (
            <WireSegment
              key={`corner-${sx}-${sz}`}
              start={[sx * layers[0].hx, layers[0].y, sz * layers[0].hz]}
              end={[sx * layers[4].hx, layers[4].y, sz * layers[4].hz]}
              radius={0.015}
              material={chromeMat}
            />
          )),
        )}
        {[-1, 1].flatMap((sx) =>
          sideRibFractions.map((f) => (
            <WireSegment
              key={`side-rib-${sx}-${f}`}
              start={[sx * layers[0].hx, layers[0].y, f * layers[0].hz]}
              end={[sx * layers[4].hx, layers[4].y, f * layers[4].hz]}
              radius={0.0085}
              material={chromeMat}
            />
          )),
        )}
        {[-1, 1].flatMap((sz) =>
          endRibFractions.map((f) => (
            <WireSegment
              key={`end-rib-${sz}-${f}`}
              start={[f * layers[0].hx, layers[0].y, sz * layers[0].hz]}
              end={[f * layers[4].hx, layers[4].y, sz * layers[4].hz]}
              radius={0.0085}
              material={chromeMat}
            />
          )),
        )}

        {/* Freshmart green ergonomic push handle (aligned at z=-0.88, y=1.12) */}
        <mesh
          position={[0, 1.12, -0.88]}
          rotation={[0, 0, Math.PI / 2]}
          material={greenPlasticMat}
          castShadow
        >
          <cylinderGeometry args={[0.036, 0.036, 1.04, 14]} />
        </mesh>
        {[-0.53, 0.53].map((x) => (
          <mesh
            key={`cap-${x}`}
            position={[x, 1.12, -0.88]}
            rotation={[0, 0, Math.PI / 2]}
            material={limePlasticMat}
          >
            <cylinderGeometry args={[0.038, 0.038, 0.04, 12]} />
          </mesh>
        ))}

        {/* Freshmart front green corner bumper guards */}
        {[-0.53, 0.53].map((x) => (
          <mesh key={`bumper-${x}`} position={[x, 1.01, 0.62]} material={greenPlasticMat} castShadow>
            <boxGeometry args={[0.075, 0.065, 0.075]} />
          </mesh>
        ))}

        {/* Freshmart green front nameplate */}
        <mesh position={[0, 0.76, 0.625]} material={greenPlasticMat} castShadow>
          <boxGeometry args={[0.54, 0.16, 0.025]} />
        </mesh>
        {badgeTex && (
          <mesh position={[0, 0.76, 0.64]}>
            <planeGeometry args={[0.5, 0.13]} />
            <meshBasicMaterial map={badgeTex} toneMapped={false} />
          </mesh>
        )}

        {/* Fold-down green child seat flap inside rear */}
        <mesh position={[0, 0.78, -0.45]} rotation={[-0.2, 0, 0]} material={greenPlasticMat}>
          <boxGeometry args={[0.84, 0.028, 0.28]} />
        </mesh>

        {/* Live synchronized cart products inside the basket */}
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
            position={[0, 1.44, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            userData={{ ignoreFloorRaycast: true }}
          >
            <ringGeometry args={[0.46, 0.52, 28]} />
            <meshBasicMaterial
              color="#B4E31E"
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ) : null}
      </group>

      {/* 4 Realistic Swivel Caster Wheels */}
      {[-0.43, 0.43].flatMap((x, xIndex) =>
        [-0.5, 0.48].map((z, zIndex) => (
          <group key={`wheel-${x}-${z}`} position={[x, 0.115, z]}>
            {/* Caster swivel fork */}
            <mesh position={[0, 0.075, -0.02]} material={darkFrameMat} castShadow>
              <boxGeometry args={[0.065, 0.11, 0.085]} />
            </mesh>
            <group rotation={[0, 0, Math.PI / 2]}>
              {/* Dark rubber tread */}
              <mesh
                ref={(element) => {
                  if (element) wheels.current[xIndex * 2 + zIndex] = element;
                }}
                castShadow
              >
                <cylinderGeometry args={[0.115, 0.115, 0.055, 18]} />
                <meshStandardMaterial color="#1C221F" roughness={0.78} />
              </mesh>
              {/* Metallic hubcap */}
              <mesh position={[0, 0, 0]} material={chromeMat}>
                <cylinderGeometry args={[0.062, 0.062, 0.06, 14]} />
              </mesh>
            </group>
          </group>
        )),
      )}
    </group>
  );
}
