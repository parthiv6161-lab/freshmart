"use client";

import { useMemo } from "react";
import {
  categories,
  getShelfProductPosition,
  type Category,
  type CategoryId,
} from "@/lib/categories";
import { useCatalog } from "@/lib/catalog";
import type { Product } from "@/lib/products";
import { Product3D } from "@/components/three/Product3D";
import {
  getHangingBannerTexture,
  type SignIconType,
} from "@/components/three/supermarketTextures";

interface SupermarketShelvesProps {
  activeCategory: CategoryId | null;
  selectedProductId: string | null;
  onSelectProduct: (product: Product, position: [number, number, number]) => void;
}

function getShelfProducts(
  categoryId: Category["id"],
  catalogProducts: Product[],
): Product[] {
  if (!catalogProducts.length) return [];
  return Array.from(
    { length: 6 },
    (_, index) => catalogProducts[index % catalogProducts.length],
  );
}

function getCategorySignIcon(id: CategoryId): SignIconType {
  switch (id) {
    case "fruits":
    case "vegetables":
      return "leaf";
    case "cool-drinks":
      return "drink";
    case "ice-cream":
      return "snow";
    case "dairy":
      return "bottle";
    case "bakery":
      return "bakery";
    case "eggs":
      return "egg";
    case "meat":
      return "meat";
    case "household":
      return "home";
    default:
      return "cart";
  }
}

function getFixtureType(id: CategoryId): "produce" | "chiller" | "bakery" | "gondola" {
  if (id === "fruits" || id === "vegetables") return "produce";
  if (id === "cool-drinks" || id === "ice-cream" || id === "dairy" || id === "meat") {
    return "chiller";
  }
  if (id === "bakery" || id === "eggs") return "bakery";
  return "gondola";
}

function ShelfFillerStock({
  category,
  fixtureType,
  catalogProducts,
}: {
  category: Category;
  fixtureType: "produce" | "chiller" | "bakery" | "gondola";
  catalogProducts: Product[];
}) {
  const fillerColors = useMemo(() => {
    if (catalogProducts.length > 0) {
      return catalogProducts.map((p) => p.color);
    }
    return [category.color, "#6EB24E", "#E88B2E"];
  }, [catalogProducts, category.color]);

  const frontOffset = -category.side * 0.08;
  const shelfYs = [0.68, 1.39, 2.1];
  const zPositions = [-1.88, -0.45, 0, 0.45, 1.88];

  return (
    <group raycast={() => null}>
      {shelfYs.map((y, rowIdx) =>
        zPositions.map((z, colIdx) => {
          const itemColor = fillerColors[(rowIdx + colIdx) % fillerColors.length];
          if (fixtureType === "produce") {
            return (
              <group key={`${y}-${z}`} position={[frontOffset - category.side * 0.14, y + 0.06, z]}>
                {[-0.08, 0.08].map((dz, idx) => (
                  <mesh key={idx} position={[0, 0.02, dz]} castShadow>
                    <sphereGeometry args={[0.095, 10, 8]} />
                    <meshStandardMaterial color={itemColor} roughness={0.48} />
                  </mesh>
                ))}
              </group>
            );
          }
          if (fixtureType === "chiller") {
            return (
              <group key={`${y}-${z}`} position={[frontOffset + category.side * 0.08, y + 0.14, z]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.075, 0.08, 0.27, 10]} />
                  <meshStandardMaterial color={itemColor} roughness={0.34} />
                </mesh>
                <mesh position={[0, 0.16, 0]}>
                  <cylinderGeometry args={[0.038, 0.038, 0.04, 8]} />
                  <meshStandardMaterial color="#FFFDF7" roughness={0.4} />
                </mesh>
              </group>
            );
          }
          return (
            <mesh
              key={`${y}-${z}`}
              position={[frontOffset + category.side * 0.06, y + 0.14, z]}
              castShadow
            >
              <boxGeometry args={[0.2, 0.27, 0.24]} />
              <meshStandardMaterial color={itemColor} roughness={0.55} />
            </mesh>
          );
        }),
      )}
    </group>
  );
}

function ShelfUnit({
  category,
  highlighted,
  catalogProducts,
}: {
  category: Category;
  highlighted: boolean;
  catalogProducts: Product[];
}) {
  const frontX = -category.side * 0.55;
  const backX = category.side * 0.53;
  const signRotation: [number, number, number] = [
    0,
    category.side === -1 ? Math.PI / 2 : -Math.PI / 2,
    0,
  ];
  const fixtureType = getFixtureType(category.id);
  const headerTex = useMemo(
    () =>
      getHangingBannerTexture(
        category.name,
        category.description,
        getCategorySignIcon(category.id),
        "shelf",
      ),
    [category.id, category.name, category.description],
  );

  const isProduce = fixtureType === "produce";
  const isChiller = fixtureType === "chiller";
  const isBakery = fixtureType === "bakery";

  const frameColor = isProduce || isBakery ? "#9D6B3D" : "#1E2421";
  const backColor = isChiller ? "#E5F3FF" : isProduce || isBakery ? "#B8844E" : "#252B28";
  const shelfColor = isChiller ? "#EEF6FA" : isProduce || isBakery ? "#C89860" : "#EAE2D3";
  const kickColor = isProduce || isBakery ? "#7D522B" : "#A26E3F";

  return (
    <group position={category.shelf} userData={{ shelfClick: true }}>
      {/* Back panel (illuminated cool-white for chilled cases, slatted wood for produce/bakery, dark charcoal for gondola) */}
      <mesh position={[backX, 1.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.07, 2.94, 4.52]} />
        <meshStandardMaterial
          color={backColor}
          emissive={isChiller ? "#CBE8FF" : isBakery ? "#FFE1AD" : "#000000"}
          emissiveIntensity={isChiller ? 0.55 : isBakery ? 0.16 : 0}
          roughness={isChiller ? 0.35 : 0.78}
        />
      </mesh>

      {/* Vertical uprights */}
      {[-0.52, 0.52].flatMap((x) =>
        [-2.25, 2.25].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 1.56, z]} castShadow>
            <boxGeometry args={[0.08, 3.12, 0.08]} />
            <meshStandardMaterial
              color={frameColor}
              metalness={isProduce || isBakery ? 0.08 : 0.55}
              roughness={isProduce || isBakery ? 0.72 : 0.38}
            />
          </mesh>
        )),
      )}

      {/* Base plinth / wooden crate skirt */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.06, 0.48, 4.46]} />
        <meshStandardMaterial color={kickColor} roughness={0.76} />
      </mesh>

      {/* Slatted wood detailing on produce crates */}
      {isProduce &&
        [0.14, 0.34].map((y) => (
          <mesh key={y} position={[frontX + category.side * 0.01, y, 0]}>
            <boxGeometry args={[0.04, 0.04, 4.44]} />
            <meshStandardMaterial color="#6A4220" roughness={0.8} />
          </mesh>
        ))}

      {/* 3 product tiers + top canopy shelf */}
      {[0.62, 1.33, 2.04, 2.75].map((y, idx) => (
        <group key={y}>
          <mesh position={[0, y, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.1, 0.09, 4.5]} />
            <meshStandardMaterial color={shelfColor} roughness={0.62} metalness={0.08} />
          </mesh>
          {/* Front wooden crate lip or metal price-rail lip */}
          <mesh position={[frontX, y + (isProduce ? 0.085 : 0.045), 0]} castShadow>
            <boxGeometry args={[0.045, isProduce ? 0.16 : 0.085, 4.48]} />
            <meshStandardMaterial
              color={isProduce ? "#A5703E" : isChiller ? "#1D2420" : "#222925"}
              roughness={isProduce ? 0.75 : 0.42}
              metalness={isProduce ? 0.05 : 0.45}
            />
          </mesh>
          {/* Freshmart green/cream price tag strip */}
          {idx < 3 && (
            <mesh position={[frontX - category.side * 0.025, y + 0.015, 0]}>
              <boxGeometry args={[0.012, 0.036, 4.38]} />
              <meshStandardMaterial
                color={highlighted ? "#B4E31E" : "#15492B"}
                roughness={0.5}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Side endcap panels */}
      {[-2.25, 2.25].map((z) => (
        <mesh key={z} position={[0, 1.55, z]} castShadow>
          <boxGeometry args={[1.08, 3.05, 0.06]} />
          <meshStandardMaterial
            color={isProduce || isBakery ? "#966336" : "#1D2420"}
            roughness={isProduce || isBakery ? 0.75 : 0.48}
          />
        </mesh>
      ))}

      {/* Chilled glass-door frame mullions (non-raycasted so products inside remain clickable!) */}
      {isChiller && (
        <group raycast={() => null}>
          {[-1.5, 0, 1.5].map((z) => (
            <mesh key={z} position={[frontX - category.side * 0.01, 1.68, z]}>
              <boxGeometry args={[0.035, 2.05, 0.045]} />
              <meshStandardMaterial color="#141816" metalness={0.65} roughness={0.32} />
            </mesh>
          ))}
          <mesh position={[frontX - category.side * 0.015, 1.68, 0]}>
            <boxGeometry args={[0.016, 2.02, 4.4]} />
            <meshStandardMaterial
              color="#CBE4EC"
              transparent
              opacity={0.14}
              roughness={0.12}
              metalness={0.15}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Top Deep-Green Freshmart Category Signboard (CanvasTexture, zero Html jitter!) */}
      <mesh position={[frontX + category.side * 0.04, 3.02, 0]} castShadow>
        <boxGeometry args={[0.14, 0.52, 4.52]} />
        <meshStandardMaterial color="#113D25" roughness={0.55} />
      </mesh>
      <mesh
        position={[frontX - category.side * 0.035, 3.02, 0]}
        rotation={signRotation}
      >
        <planeGeometry args={[4.42, 0.48]} />
        <meshStandardMaterial
          map={headerTex ?? undefined}
          color="#FFFFFF"
          emissive={highlighted ? "#4D932A" : "#113D25"}
          emissiveIntensity={highlighted ? 0.45 : 0.22}
          roughness={0.48}
        />
      </mesh>

      {/* Active aisle lime-green glow trim */}
      {highlighted && (
        <mesh position={[frontX - category.side * 0.04, 2.75, 0]}>
          <boxGeometry args={[0.04, 0.055, 4.46]} />
          <meshStandardMaterial
            color="#B4E31E"
            emissive="#A3E635"
            emissiveIntensity={0.65}
            roughness={0.35}
          />
        </mesh>
      )}

      {/* Rich background filler stock so shelves look full like the GIF */}
      <ShelfFillerStock
        category={category}
        fixtureType={fixtureType}
        catalogProducts={catalogProducts}
      />
    </group>
  );
}

export function SupermarketShelves({
  activeCategory,
  selectedProductId,
  onSelectProduct,
}: SupermarketShelvesProps) {
  const { getProductsByCategory } = useCatalog();
  return (
    <group>
      {categories.map((category) => {
        const categoryProducts = getProductsByCategory(category.id);
        const shelfProducts = getShelfProducts(category.id, categoryProducts);
        const highlighted = activeCategory === category.id;
        const rotation: [number, number, number] = [
          0,
          category.side === -1 ? Math.PI / 2 : -Math.PI / 2,
          0,
        ];

        return (
          <group key={category.id}>
            <ShelfUnit
              category={category}
              highlighted={highlighted}
              catalogProducts={categoryProducts}
            />
            {shelfProducts.map((product, index) => (
              <Product3D
                key={`${product.id}-${index}`}
                product={product}
                position={getShelfProductPosition(category.id, index)}
                rotation={rotation}
                selected={selectedProductId === product.id}
                interactive
                onSelect={onSelectProduct}
              />
            ))}
          </group>
        );
      })}
    </group>
  );
}
