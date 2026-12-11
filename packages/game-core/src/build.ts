/**
 * O'yin ichidagi qurilish: do'kon, stol, skameyka, archa, arka.
 * Har bir buyum o'z o'lchami, narxi va collider'i bilan tavsiflanadi.
 */
import { COLLIDERS, PLAZA, type BoxCollider } from './market';

export type BuildItemId = 'dokon' | 'stol' | 'skameyka' | 'archa' | 'arka';

export interface BuildItemDef {
  id: BuildItemId;
  name: string;
  hint: string;
  /** virtual coin narxi */
  cost: number;
  width: number;
  depth: number;
  height: number;
  color: string;
}

export const BUILD_ITEMS: BuildItemDef[] = [
  { id: 'dokon', name: "Do'kon", hint: 'Savdo rastasi · 4.2 × 3.0 m', cost: 120, width: 4.2, depth: 3, height: 3.4, color: '#1F6E68' },
  { id: 'stol', name: 'Stol', hint: "Yog'och stol · 1.8 × 1.0 m", cost: 25, width: 1.8, depth: 1, height: 0.92, color: '#8B6A45' },
  { id: 'skameyka', name: 'Skameyka', hint: "O'tirish joyi · 2.2 × 0.6 m", cost: 20, width: 2.2, depth: 0.65, height: 0.95, color: '#7A5A3A' },
  { id: 'archa', name: 'Archa', hint: 'Yashil daraxt · 3.2 m', cost: 35, width: 1.9, depth: 1.9, height: 3.4, color: '#4E7A45' },
  { id: 'arka', name: 'Arka', hint: 'Kirish darvozasi · 4.0 × 0.8 m', cost: 60, width: 4, depth: 0.8, height: 3.6, color: '#C9A227' },
];

export const BUILD_ITEM_BY_ID: Record<BuildItemId, BuildItemDef> = Object.fromEntries(
  BUILD_ITEMS.map((item) => [item.id, item]),
) as Record<BuildItemId, BuildItemDef>;

export interface PlacedObject {
  id: string;
  itemId: BuildItemId;
  x: number;
  z: number;
  rotY: number;
}

export interface AvoidPoint {
  x: number;
  z: number;
  radius: number;
}

function placementHalfSize(item: BuildItemDef, rotY: number) {
  const cos = Math.abs(Math.cos(rotY));
  const sin = Math.abs(Math.sin(rotY));
  return {
    halfX: (item.width * cos + item.depth * sin) / 2,
    halfZ: (item.width * sin + item.depth * cos) / 2,
  };
}

export function placementCollider(placed: PlacedObject): BoxCollider {
  const item = BUILD_ITEM_BY_ID[placed.itemId];
  if (!item) {
    return { minX: placed.x - 0.5, maxX: placed.x + 0.5, minZ: placed.z - 0.5, maxZ: placed.z + 0.5, height: 1, tag: `build-${placed.id}` };
  }
  const { halfX, halfZ } = placementHalfSize(item, placed.rotY);
  return {
    minX: placed.x - halfX,
    maxX: placed.x + halfX,
    minZ: placed.z - halfZ,
    maxZ: placed.z + halfZ,
    height: item.height,
    tag: `build-${placed.id}`,
  };
}

export function rectsOverlap(a: BoxCollider, b: BoxCollider, padding = 0): boolean {
  return (
    a.minX - padding < b.maxX &&
    a.maxX + padding > b.minX &&
    a.minZ - padding < b.maxZ &&
    a.maxZ + padding > b.minZ
  );
}

/**
 * Qurilish joyi tekshiruvi: chegara, mavjud obyektlar va o'yinchining o'zi.
 * Xato bo'lsa foydalanuvchiga ko'rsatiladigan sabab qaytadi.
 */
export function placementRejection(
  itemId: BuildItemId,
  x: number,
  z: number,
  rotY: number,
  placed: PlacedObject[],
  avoid?: AvoidPoint,
  clearance = 0.4,
): string | null {
  const item = BUILD_ITEM_BY_ID[itemId];
  if (!item) return "Noma'lum buyum";

  const { halfX, halfZ } = placementHalfSize(item, rotY);
  const limit = PLAZA.halfSize - 0.6;
  if (Math.abs(x) + halfX > limit || Math.abs(z) + halfZ > limit) {
    return "Maydon chegarasidan tashqarida";
  }

  const candidate: BoxCollider = {
    minX: x - halfX,
    maxX: x + halfX,
    minZ: z - halfZ,
    maxZ: z + halfZ,
  };

  const obstacles = [...COLLIDERS, ...placed.map(placementCollider)];
  for (const obstacle of obstacles) {
    if (rectsOverlap(candidate, obstacle, clearance)) {
      return "Bu yerda boshqa buyum yoki to'siq bor";
    }
  }

  if (avoid) {
    const nearestX = Math.min(Math.max(avoid.x, candidate.minX), candidate.maxX);
    const nearestZ = Math.min(Math.max(avoid.z, candidate.minZ), candidate.maxZ);
    if (Math.hypot(avoid.x - nearestX, avoid.z - nearestZ) < avoid.radius) {
      return "O'zingizga juda yaqin — bir oz uzoqroqqa qo'ying";
    }
  }

  return null;
}
