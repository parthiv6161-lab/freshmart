"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Vec3 } from "@/lib/categories";
import type { FlyingItem } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import type { StoreControls } from "@/lib/storeNavigation";
import type { TrolleyPlacement } from "@/lib/trolleyPacking";
import { Product3D } from "@/components/three/Product3D";

interface FlyingProductsProps {
  items: FlyingItem[];
  placements: TrolleyPlacement[];
  controlsRef: MutableRefObject<StoreControls>;
  onComplete: (id: string) => void;
}

const FINAL_SCALE = 0.42;
const PRODUCT_CENTER_OFFSET = 0.32 * FINAL_SCALE;

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeOutBounce(t: number): number {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}

function FlyingProduct({
  item,
  target,
  controlsRef,
  onComplete,
}: {
  item: FlyingItem;
  target: Vec3 | null;
  controlsRef: MutableRefObject<StoreControls>;
  onComplete: (id: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const trolleyRef = useRef<THREE.Object3D | null>(null);
  const { scene } = useThree();
  const { getProductById } = useCatalog();
  const product = getProductById(item.productId);
  const elapsed = useRef(-item.delay);
  const completed = useRef(false);
  const localTarget = useMemo(
    () =>
      target
        ? new THREE.Vector3(target[0], target[1] - PRODUCT_CENTER_OFFSET, target[2])
        : null,
    [target],
  );
  const start = useRef<Vec3>(
    item.from
      ? [...item.from]
      : [
          controlsRef.current.position[0] + 2.4,
          controlsRef.current.position[1] + 2.6,
          controlsRef.current.position[2] - 1.8,
        ],
  );
  const targetPoint = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    if (!group.current || completed.current) return;
    elapsed.current += delta;
    if (elapsed.current < 0) {
      group.current.visible = false;
      return;
    }
    group.current.visible = true;

    if (!trolleyRef.current) {
      trolleyRef.current = scene.getObjectByName("shopper-trolley") ?? null;
    }

    const cart = controlsRef.current.position;
    let targetX = cart[0];
    let targetY = cart[1] + 0.62;
    let targetZ = cart[2];

    if (trolleyRef.current && localTarget) {
      targetPoint.current.copy(localTarget);
      trolleyRef.current.localToWorld(targetPoint.current);
      targetX = targetPoint.current.x;
      targetY = targetPoint.current.y;
      targetZ = targetPoint.current.z;
    }

    const t = Math.min(1, elapsed.current / 1.15);
    const travel = easeInOut(Math.min(1, t / 0.58));
    const drop = t > 0.58 ? easeOutBounce((t - 0.58) / 0.42) : 0;

    group.current.position.set(
      THREE.MathUtils.lerp(start.current[0], targetX, travel),
      THREE.MathUtils.lerp(start.current[1], targetY + 0.72, travel) - drop * 0.72,
      THREE.MathUtils.lerp(start.current[2], targetZ, travel),
    );
    group.current.rotation.y = t * Math.PI * 1.6;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 6) * 0.06 * (1 - t);
    group.current.scale.setScalar(1 - easeInOut(t) * (1 - FINAL_SCALE));

    if (t >= 1) {
      completed.current = true;
      onComplete(item.id);
    }
  });

  if (!product) return null;

  return (
    <group ref={group} userData={{ ignoreFloorRaycast: true }}>
      <Product3D product={product} />
    </group>
  );
}

export function FlyingProducts({
  items,
  placements,
  controlsRef,
  onComplete,
}: FlyingProductsProps) {
  const placementQueues = useMemo(() => {
    const queues = new Map<string, TrolleyPlacement[]>();
    placements.forEach((placement) => {
      const queue = queues.get(placement.product.id);
      if (queue) {
        queue.push(placement);
      } else {
        queues.set(placement.product.id, [placement]);
      }
    });
    return queues;
  }, [placements]);

  const flightIndexes = new Map<string, number>();

  return (
    <group>
      {items.map((item) => {
        const index = flightIndexes.get(item.productId) ?? 0;
        flightIndexes.set(item.productId, index + 1);
        const queue = placementQueues.get(item.productId);
        const placement = queue
          ? queue[Math.min(index, Math.max(0, queue.length - 1))]
          : null;
        const target: Vec3 | null = placement
          ? [placement.position.x, placement.position.y, placement.position.z]
          : null;

        return (
          <FlyingProduct
            key={item.id}
            item={item}
            target={target}
            controlsRef={controlsRef}
            onComplete={onComplete}
          />
        );
      })}
    </group>
  );
}
