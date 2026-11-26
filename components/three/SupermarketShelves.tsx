"use client";

import { Html } from "@react-three/drei";
import {
  categories,
  getShelfProductPosition,
  type Category,
  type CategoryId,
} from "@/lib/categories";
import { useCatalog } from "@/lib/catalog";
import type { Product } from "@/lib/products";
import { Product3D } from "@/components/three/Product3D";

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

function ShelfUnit({ category, highlighted }: { category: Category; highlighted: boolean }) {
  const frontX = -category.side * 0.55;
  const backX = category.side * 0.53;
  const signRotation: [number, number, number] = [
    0,
    category.side === -1 ? Math.PI / 2 : -Math.PI / 2,
    0,
  ];
  const metal = "#7D8982";

  return (
    <group position={category.shelf} userData={{ shelfClick: true }}>
      <mesh position={[backX, 1.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 2.9, 4.5]} />
        <meshStandardMaterial color="#E4E0D6" roughness={0.86} />
      </mesh>
      {[-0.52, 0.52].flatMap((x) =>
        [-2.25, 2.25].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 1.56, z]} castShadow>
            <boxGeometry args={[0.075, 3.12, 0.075]} />
            <meshStandardMaterial color={metal} metalness={0.62} roughness={0.38} />
          </mesh>
        )),
      )}
      {[0.62, 1.33, 2.04, 2.75].map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.1, 0.1, 4.5]} />
            <meshStandardMaterial color="#EFEAE0" roughness={0.72} metalness={0.04} />
          </mesh>
          <mesh position={[frontX, y + 0.075, 0]} castShadow>
            <boxGeometry args={[0.055, 0.15, 4.48]} />
            <meshStandardMaterial color="#C8CFCA" metalness={0.45} roughness={0.4} />
          </mesh>
          <mesh position={[frontX - category.side * 0.012, y - 0.015, 0]}>
            <boxGeometry args={[0.02, 0.045, 4.42]} />
            <meshStandardMaterial color="#F7F4EA" roughness={0.75} />
          </mesh>
        </group>
      ))}
      <mesh position={[frontX, 2.98, 0]} castShadow>
        <boxGeometry args={[0.09, 0.46, 4.52]} />
        <meshStandardMaterial color={category.color} roughness={0.55} />
      </mesh>
      <mesh position={[frontX, 2.75, 0]} castShadow>
        <boxGeometry args={[0.1, 0.06, 4.52]} />
        <meshStandardMaterial color={metal} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.02, 0.42, 4.42]} />
        <meshStandardMaterial color="#B9C0BA" roughness={0.78} />
      </mesh>
      {[-2.25, 2.25].map((z) => (
        <mesh key={z} position={[0, 1.55, z]} castShadow>
          <boxGeometry args={[1.08, 3.05, 0.055]} />
          <meshStandardMaterial color={category.color} roughness={0.62} />
        </mesh>
      ))}
      {highlighted && (
        <mesh position={[frontX - category.side * 0.02, 2.98, 0]}>
          <boxGeometry args={[0.07, 0.34, 4.42]} />
          <meshStandardMaterial
            color="#BEF04A"
            emissive="#8BC82E"
            emissiveIntensity={0.28}
            roughness={0.42}
          />
        </mesh>
      )}
      <Html
        center
        position={[frontX - category.side * 0.07, 2.98, 0]}
        rotation={signRotation}
        occlude={false}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div
          className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] shadow-lg transition-colors ${
            highlighted
              ? "bg-forest text-lime-200"
              : "bg-[#FFFDF7] text-[#123A20]"
          }`}
        >
          {category.name}
        </div>
      </Html>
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
        const shelfProducts = getShelfProducts(
          category.id,
          getProductsByCategory(category.id),
        );
        const highlighted = activeCategory === category.id;
        const rotation: [number, number, number] = [
          0,
          category.side === -1 ? Math.PI / 2 : -Math.PI / 2,
          0,
        ];

        return (
          <group key={category.id}>
            <ShelfUnit category={category} highlighted={highlighted} />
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
