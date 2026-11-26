"use client";

import { Suspense, useEffect, type MutableRefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Preload } from "@react-three/drei";
import * as THREE from "three";
import type { CategoryId, Vec3 } from "@/lib/categories";
import type { FlyingItem } from "@/lib/cart";
import type { Product } from "@/lib/products";
import type { StoreControls, StoreView } from "@/lib/storeNavigation";
import type { TrolleyPlan } from "@/lib/trolleyPacking";
import { CameraRig } from "@/components/three/CameraRig";
import { FloorClickController } from "@/components/three/FloorClickController";
import { FlyingProducts } from "@/components/three/FlyingProducts";
import { SceneEffects } from "@/components/three/SceneEffects";
import { ShopperWithTrolley } from "@/components/three/ShopperWithTrolley";
import { SupermarketEnvironment } from "@/components/three/SupermarketEnvironment";
import { SupermarketShelves } from "@/components/three/SupermarketShelves";

interface SupermarketSceneProps {
  activeCategory: CategoryId | null;
  selectedProductId: string | null;
  view: StoreView;
  trolleyPlan: TrolleyPlan;
  flyingItems: FlyingItem[];
  controlsRef: MutableRefObject<StoreControls>;
  onSelectProduct: (product: Product, position: Vec3) => void;
  onFlyingComplete: (id: string) => void;
  onReady: () => void;
  onOpenCart: () => void;
}

function SceneReady({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

export default function SupermarketScene({
  activeCategory,
  selectedProductId,
  view,
  trolleyPlan,
  flyingItems,
  controlsRef,
  onSelectProduct,
  onFlyingComplete,
  onReady,
  onOpenCart,
}: SupermarketSceneProps) {
  return (
    <Canvas
      shadows
      className="store-canvas"
      style={{ touchAction: "none" }}
      dpr={[1, 1.45]}
      camera={{ position: view.camera, fov: 43, near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.02;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <color attach="background" args={["#E9E3D6"]} />
      <fog attach="fog" args={["#E9E3D6", 30, 76]} />
      <Suspense fallback={null}>
        <SupermarketEnvironment onOpenCart={onOpenCart} />
        <SupermarketShelves
          activeCategory={activeCategory}
          selectedProductId={selectedProductId}
          onSelectProduct={onSelectProduct}
        />
        <ShopperWithTrolley
          placements={trolleyPlan.placements}
          overflow={trolleyPlan.overflow}
          controlsRef={controlsRef}
        />
        <FlyingProducts
          items={flyingItems}
          placements={trolleyPlan.placements}
          controlsRef={controlsRef}
          onComplete={onFlyingComplete}
        />
        <ContactShadows
          userData={{ ignoreFloorRaycast: true }}
          position={[0, 0.02, -4]}
          scale={45}
          opacity={0.28}
          blur={2.4}
          far={6}
          resolution={512}
          color="#3B4B38"
        />
        <CameraRig controlsRef={controlsRef} />
        <FloorClickController />
        <Preload all />
        <SceneReady onReady={onReady} />
      </Suspense>
      <SceneEffects />
    </Canvas>
  );
}
