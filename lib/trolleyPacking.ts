import type { Product, ProductShape } from "@/lib/products";

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface TrolleyCartItem {
  product: Product;
  quantity: number;
}

export interface TrolleyFootprint {
  x: number;
  z: number;
  y: number;
  rotationY: number;
  organic: boolean;
}

export interface TrolleyPlacement {
  id: string;
  product: Product;
  unitIndex: number;
  position: Vec3Tuple;
  size: Vec3Tuple;
  rotationY: number;
  layer: number;
  column: number;
  row: number;
}

export interface TrolleyPlan {
  placements: TrolleyPlacement[];
  overflow: number;
  unitCount: number;
  capacitySlots: number;
}

export const TROLLEY_BASKET = {
  minX: -0.45,
  maxX: 0.45,
  minZ: -0.56,
  maxZ: 0.56,
  floorY: 0.48,
  cellY: 0.16,
  layers: 7,
  columns: 5,
  rows: 6,
} as const;

const CELL_X = (TROLLEY_BASKET.maxX - TROLLEY_BASKET.minX) / TROLLEY_BASKET.columns;
const CELL_Z = (TROLLEY_BASKET.maxZ - TROLLEY_BASKET.minZ) / TROLLEY_BASKET.rows;
const CAPACITY_SLOTS =
  TROLLEY_BASKET.columns * TROLLEY_BASKET.rows * TROLLEY_BASKET.layers;

export function getTrolleyFootprint(shape: ProductShape): TrolleyFootprint {
  const base: TrolleyFootprint = {
    x: 1,
    z: 1,
    y: 1,
    rotationY: 0,
    organic: false,
  };

  switch (shape) {
    case "bottle":
    case "can":
    case "carton":
    case "spray":
      return { ...base, y: 2 };
    case "jar":
    case "tub":
    case "box":
    case "fruit":
    case "grapes":
    case "vegetable":
    case "cone":
      return { ...base, organic: shape === "fruit" || shape === "vegetable" };
    case "bag":
    case "banana":
    case "carrot":
    case "egg":
    case "bread":
    case "meat":
      return { ...base, x: 2 };
    default:
      return base;
  }
}

export function getTrolleyProductSize(shape: ProductShape): Vec3Tuple {
  const footprint = getTrolleyFootprint(shape);
  return {
    x: footprint.x * CELL_X,
    y: footprint.y * TROLLEY_BASKET.cellY,
    z: footprint.z * CELL_Z,
  };
}

function footprintVolume(footprint: TrolleyFootprint): number {
  return footprint.x * footprint.z * footprint.y;
}

function cellIndex(column: number, row: number, layer: number): number {
  return (
    layer * TROLLEY_BASKET.rows * TROLLEY_BASKET.columns +
    row * TROLLEY_BASKET.columns +
    column
  );
}

interface PendingUnit {
  id: string;
  product: Product;
  unitIndex: number;
  sequence: number;
  footprint: TrolleyFootprint;
}

export function packTrolley(items: TrolleyCartItem[]): TrolleyPlan {
  const pending: PendingUnit[] = items.flatMap((item, sequence) =>
    Array.from({ length: item.quantity }, (_, unitIndex) => ({
      id: `${item.product.id}-${sequence}-${unitIndex}`,
      product: item.product,
      unitIndex,
      sequence,
      footprint: getTrolleyFootprint(item.product.shape),
    })),
  );

  pending.sort((a, b) => {
    const volumeDelta = footprintVolume(b.footprint) - footprintVolume(a.footprint);
    if (volumeDelta !== 0) return volumeDelta;
    if (a.product.category !== b.product.category) {
      return a.product.category.localeCompare(b.product.category);
    }
    return a.sequence - b.sequence || a.unitIndex - b.unitIndex;
  });

  const occupied = new Uint8Array(CAPACITY_SLOTS);
  const placements: TrolleyPlacement[] = [];
  let overflow = 0;

  for (const unit of pending) {
    const orientations: Array<{ x: number; z: number; rotationY: number; swapped: boolean }> = [
      {
        x: unit.footprint.x,
        z: unit.footprint.z,
        rotationY: unit.footprint.rotationY,
        swapped: false,
      },
    ];

    if (unit.footprint.x !== unit.footprint.z) {
      orientations.push({
        x: unit.footprint.z,
        z: unit.footprint.x,
        rotationY: unit.footprint.rotationY + Math.PI / 2,
        swapped: true,
      });
    }

    let placed = false;

    for (const orientation of orientations) {
      if (placed) break;

      for (let layer = 0; layer <= TROLLEY_BASKET.layers - unit.footprint.y; layer += 1) {
        for (
          let row = 0;
          row <= TROLLEY_BASKET.rows - orientation.z;
          row += 1
        ) {
          for (
            let column = 0;
            column <= TROLLEY_BASKET.columns - orientation.x;
            column += 1
          ) {
            let free = true;
            let supported = layer === 0;

            for (let dy = 0; dy < unit.footprint.y && free; dy += 1) {
              for (let dz = 0; dz < orientation.z && free; dz += 1) {
                for (let dx = 0; dx < orientation.x; dx += 1) {
                  if (occupied[cellIndex(column + dx, row + dz, layer + dy)]) {
                    free = false;
                    break;
                  }
                  if (
                    layer > 0 &&
                    occupied[cellIndex(column + dx, row + dz, layer - 1)]
                  ) {
                    supported = true;
                  }
                }
              }
            }

            if (!free || !supported) continue;

            for (let dy = 0; dy < unit.footprint.y; dy += 1) {
              for (let dz = 0; dz < orientation.z; dz += 1) {
                for (let dx = 0; dx < orientation.x; dx += 1) {
                  occupied[cellIndex(column + dx, row + dz, layer + dy)] = 1;
                }
              }
            }

            const minX = TROLLEY_BASKET.minX + column * CELL_X;
            const maxX = minX + orientation.x * CELL_X;
            const minZ = TROLLEY_BASKET.minZ + row * CELL_Z;
            const maxZ = minZ + orientation.z * CELL_Z;
            const bottom = TROLLEY_BASKET.floorY + layer * TROLLEY_BASKET.cellY;
            const top = bottom + unit.footprint.y * TROLLEY_BASKET.cellY;
            const organicJitter = unit.footprint.organic
              ? ((unit.unitIndex % 3) - 1) * 0.11
              : 0;

            placements.push({
              id: unit.id,
              product: unit.product,
              unitIndex: unit.unitIndex,
              position: {
                x: (minX + maxX) / 2,
                y: (bottom + top) / 2,
                z: (minZ + maxZ) / 2,
              },
              size: {
                x: orientation.x * CELL_X,
                y: unit.footprint.y * TROLLEY_BASKET.cellY,
                z: orientation.z * CELL_Z,
              },
              rotationY: orientation.rotationY + organicJitter,
              layer,
              column,
              row,
            });
            placed = true;
            break;
          }
          if (placed) break;
        }
        if (placed) break;
      }
    }

    if (!placed) overflow += 1;
  }

  return {
    placements,
    overflow,
    unitCount: pending.length,
    capacitySlots: CAPACITY_SLOTS,
  };
}
