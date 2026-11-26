export type CategoryId =
  | "fruits"
  | "vegetables"
  | "cool-drinks"
  | "ice-cream"
  | "snacks"
  | "dairy"
  | "eggs"
  | "bakery"
  | "groceries"
  | "household"
  | "meat";

export type Vec3 = [number, number, number];

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  icon: string;
  color: string;
  accent: string;
  aisle: number;
  side: -1 | 1;
  z: number;
  shelf: Vec3;
  camera: Vec3;
  target: Vec3;
  trolley: Vec3;
  lookAt: Vec3;
  description: string;
}

interface AislePlacement {
  aisle: number;
  side: -1 | 1;
  z: number;
  shelf: Vec3;
  camera: Vec3;
  target: Vec3;
  trolley: Vec3;
  lookAt: Vec3;
}

function aislePlacement(aisle: number, side: -1 | 1, z: number): AislePlacement {
  const shelfX = side * 3.4;
  return {
    aisle,
    side,
    z,
    shelf: [shelfX, 0, z],
    camera: [-side * 2.35, 4.2, z + 4.15],
    target: [shelfX, 1.45, z],
    trolley: [side * 0.62, 0, z + 3.5],
    lookAt: [shelfX, 1.45, z],
  };
}

export const aislePlacements: Record<CategoryId, AislePlacement> = {
  fruits: aislePlacement(1, -1, 8),
  vegetables: aislePlacement(1, 1, 8),
  "cool-drinks": aislePlacement(2, -1, 2),
  "ice-cream": aislePlacement(2, 1, 2),
  snacks: aislePlacement(3, -1, -4),
  dairy: aislePlacement(3, 1, -4),
  eggs: aislePlacement(4, -1, -10),
  bakery: aislePlacement(4, 1, -10),
  groceries: aislePlacement(5, -1, -16),
  meat: aislePlacement(5, 1, -16),
  household: aislePlacement(6, -1, -22),
};

function makeCategory(
  data: Omit<
    Category,
    "aisle" | "side" | "z" | "shelf" | "camera" | "target" | "trolley" | "lookAt"
  >,
): Category {
  const placement = aislePlacements[data.id];
  return {
    ...data,
    ...placement,
  };
}

export const categories: Category[] = [
  makeCategory({
    id: "fruits",
    name: "Fruits",
    short: "Fruits",
    icon: "apple",
    color: "#E85D55",
    accent: "#FFE1DE",
    description: "Sun-ripened, hand-picked fruit",
  }),
  makeCategory({
    id: "vegetables",
    name: "Vegetables",
    short: "Veg",
    icon: "carrot",
    color: "#F08A29",
    accent: "#FFEDD7",
    description: "Farm-fresh everyday vegetables",
  }),
  makeCategory({
    id: "cool-drinks",
    name: "Cool Drinks",
    short: "Drinks",
    icon: "cupSoda",
    color: "#2878B5",
    accent: "#DCEEFF",
    description: "Chilled refreshers for every mood",
  }),
  makeCategory({
    id: "ice-cream",
    name: "Ice Cream",
    short: "Ice Cream",
    icon: "iceCream",
    color: "#B166C9",
    accent: "#F4E1FA",
    description: "Frozen treats from the freezer aisle",
  }),
  makeCategory({
    id: "snacks",
    name: "Snacks",
    short: "Snacks",
    icon: "cookie",
    color: "#D2942C",
    accent: "#FFF0CC",
    description: "Crunchy, creamy and chocolatey favourites",
  }),
  makeCategory({
    id: "dairy",
    name: "Dairy",
    short: "Dairy",
    icon: "milk",
    color: "#4D8FD6",
    accent: "#E3F1FF",
    description: "Milk, butter, cheese and more",
  }),
  makeCategory({
    id: "eggs",
    name: "Eggs",
    short: "Eggs",
    icon: "egg",
    color: "#C9923B",
    accent: "#FFF1D6",
    description: "Carefully packed fresh eggs",
  }),
  makeCategory({
    id: "bakery",
    name: "Bakery",
    short: "Bakery",
    icon: "wheat",
    color: "#B9753B",
    accent: "#FCE9D5",
    description: "Baked this morning, still warm",
  }),
  makeCategory({
    id: "groceries",
    name: "Groceries",
    short: "Groceries",
    icon: "wheat",
    color: "#6C8F3A",
    accent: "#EAF3D7",
    description: "Pantry staples and daily essentials",
  }),
  makeCategory({
    id: "meat",
    name: "Meat",
    short: "Meat",
    icon: "beef",
    color: "#C35C55",
    accent: "#FCE4E1",
    description: "Premium cuts from our cold counter",
  }),
  makeCategory({
    id: "household",
    name: "Household",
    short: "Home",
    icon: "sprayCan",
    color: "#4C8C8A",
    accent: "#DCF1F0",
    description: "Everything to keep your home fresh",
  }),
];

export const homeView = {
  camera: [0, 5.6, 17.6] as Vec3,
  target: [0, 1.2, -2] as Vec3,
  lookAt: [0, 1.2, -8] as Vec3,
  trolley: [0, 0, 10] as Vec3,
};

export const categoryById = Object.fromEntries(
  categories.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;

export function isCategoryId(value: string | null | undefined): value is CategoryId {
  return typeof value === "string" && value in categoryById;
}

export function getShelfProductPosition(
  categoryId: CategoryId,
  index: number,
): Vec3 {
  const category = categoryById[categoryId];
  const row = Math.min(2, Math.floor(index / 2));
  const column = index % 2;
  const shelfHeights = [0.67, 1.38, 2.09];
  return [
    category.shelf[0] - category.side * 0.25,
    shelfHeights[row],
    category.z + (column === 0 ? -1.05 : 1.05),
  ];
}
