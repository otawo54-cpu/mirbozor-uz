/**
 * MIRBOZOR CITY — FOUNDATION konfiguratsiyasi.
 *
 * Bu modul faqat shahar poydevori (yer, ko'chalar, markaziy maydon, hududlar)
 * haqidagi raqamlarni saqlaydi. 1 unit = 1 metr.
 *
 * Koordinata sistemasi:
 *   X = 0, Z = 0  — shahar markazi
 *   Y = 0         — yer sathi
 *   Shimol        — manfiy Z
 *   Janub         — musbat Z
 *   Sharq         — musbat X
 *   G'arb         — manfiy X
 */
import type { BoxCollider } from '@mirbozor/game-core';

/** Butun o'yin olami (shahar atrofidagi yer ham shu ichida). */
export const WORLD = {
  /** 2000 × 2000 metr */
  size: 2000,
  halfSize: 1000,
  /** Shahar (devor) radiusi */
  cityRadius: 800,
  /** Yer sathi */
  groundY: 0,
  /** Chunk-based rendering uchun bitta bo'lak o'lchami */
  chunkSize: 500,
} as const;

export const CITY_CENTER = { x: 0, z: 0 } as const;

/**
 * Markaziy ochiq maydon. Hozircha bo'sh — masjid, favvora va rastalar
 * keyingi bosqichda qo'shiladi.
 */
export const CENTRAL_PLAZA = {
  radius: 110,
  /** yuzadagi bezak halqa (pavement kerb) — balandlik emas, faqat rang */
  pavingY: 0.15,
  segments: 128,
} as const;

/** To'rtta asosiy darvozaga olib boruvchi ko'chalar. */
export const MAIN_ROAD = {
  /** markazga yaqin qismidagi to'liq kenglik */
  width: 20,
  /** devor yaqinidagi (darvoza) kenglik */
  gateWidth: 18,
  secondaryGateWidth: 16,
  outerEnd: 840,
  /** shu masofadan boshlab torayadi */
  taperStart: 740,
  /** shu masofada darvoza kengligiga yetadi */
  taperEnd: 790,
  /** ko'cha maydon ostidan boshlanadi (ustini maydon yopadi) */
  innerStart: 100,
  /** z-fighting oldini olish uchun yer sathidan ko'tarilishi */
  y: 0.03,
} as const;

/** Ikkita aylanma ko'cha. */
export const RING_ROAD = {
  width: 12,
  y: 0.11,
  inner: { radius: 260 },
  outer: { radius: 570 },
  segments: 192,
} as const;

/** Halqalar va markazni bog'lovchi ichki ko'chalar. */
export const INNER_ROAD = {
  width: 8,
  y: 0.07,
} as const;

/**
 * Ichki ko'chalar yo'nalishlari (gradus). Kardinal yo'nalishlar (0°, 90°,
 * 180°, 270°) allaqachon asosiy ko'chalar bilan band, shuning uchun bu yerda
 * faqat diagonal yo'nalishlar qoladi.
 */


export type CompassDirection = 'shimol' | 'janub' | 'sharq' | 'garb';

export interface GateDef {
  id: string;
  name: string;
  direction: CompassDirection;
  /** devordagi ochilish markazi */
  x: number;
  z: number;
  /** ochilish kengligi (m) — asosiy ko'cha shu kenglikka torayadi */
  width: number;
  /** shahar ichkarisiga qarash burchagi (radian) */
  inwardYaw: number;
}

/** To'rtta asosiy darvoza — devor/minora agenti shu koordinatalarga tayanadi. */
export const GATES: readonly GateDef[] = [
  { id: 'janubiy', name: 'Janubiy darvoza', direction: 'janub', x: 0, z: WORLD.cityRadius, width: MAIN_ROAD.gateWidth, inwardYaw: Math.PI },
  { id: 'shimoliy', name: 'Shimoliy darvoza', direction: 'shimol', x: 0, z: -WORLD.cityRadius, width: MAIN_ROAD.secondaryGateWidth, inwardYaw: 0 },
  { id: 'sharqiy', name: 'Sharqiy darvoza', direction: 'sharq', x: WORLD.cityRadius, z: 0, width: MAIN_ROAD.secondaryGateWidth, inwardYaw: -Math.PI / 2 },
  { id: 'garbiy', name: "G'arbiy darvoza", direction: 'garb', x: -WORLD.cityRadius, z: 0, width: MAIN_ROAD.secondaryGateWidth, inwardYaw: Math.PI / 2 },
];

export const GATE_BY_ID: Record<string, GateDef> = Object.fromEntries(GATES.map((gate) => [gate.id, gate]));

/** Asosiy ko'chaning markazdan `distance` masofadagi yarim kengligi. */
export function mainRoadHalfWidth(distance: number, gateWidth: number = MAIN_ROAD.gateWidth): number {
  const { width, taperStart, taperEnd } = MAIN_ROAD;
  if (distance <= taperStart) return width / 2;
  if (distance >= taperEnd) return gateWidth / 2;
  const t = (distance - taperStart) / (taperEnd - taperStart);
  return (width + (gateWidth - width) * t) / 2;
}

export interface CityBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Shahar devori ichidagi to'liq maydon (kvadrat chegara, radius bo'yicha). */
export const CITY_BOUNDS: CityBounds = {
  minX: -WORLD.cityRadius,
  maxX: WORLD.cityRadius,
  minZ: -WORLD.cityRadius,
  maxZ: WORLD.cityRadius,
};

/**
 * Devorlar tayyor bo'lgunga qadar o'yinchini shahar ichida ushlab turadigan
 * zaxira to'siqlar. Devor agenti o'z colliderlarini bersa — bularni ishlatmang.
 * (AABB bo'lgani uchun chegara kvadrat shaklda; devorlar aylana bo'lganda
 * devor agentining colliderlari ustuvor bo'ladi.)
 */
export function createCityBoundaryColliders(): BoxCollider[] {
  const edge = WORLD.cityRadius;
  const thickness = 4;
  const span = edge + thickness;
  return [
    { minX: -span, maxX: span, minZ: edge, maxZ: span, height: 30, tag: 'city-boundary-janub' },
    { minX: -span, maxX: span, minZ: -span, maxZ: -edge, height: 30, tag: 'city-boundary-shimol' },
    { minX: edge, maxX: span, minZ: -span, maxZ: span, height: 30, tag: 'city-boundary-sharq' },
    { minX: -span, maxX: -edge, minZ: -span, maxZ: span, height: 30, tag: 'city-boundary-garb' },
  ];
}

/**
 * Poydevorning o'z to'siqlari. Ko'chalar va maydon tekis — bu yerda hech qanday
 * jismoniy to'siq yo'q, shuning uchun ro'yxat bo'sh. Hududlarga bino qo'shilganda
 * colliderlar shu yerga qo'shiladi.
 */
export const FOUNDATION_COLLIDERS: BoxCollider[] = [];

function smoothstep(min: number, max: number, value: number): number {
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return t * t * (3 - 2 * t);
}

/** Shared terrain profile. Market and fortification foundations meet at y = 0. */
export const CITADEL_TERRACE = { x: -180.7263728066356, z: -647.2805310156998 };

export function canalRadius(angle: number): number {
  return 856 + 11 * Math.sin(angle * 3 + .7) + 8 * Math.cos(angle * 5 - .35);
}

export function getGroundHeightAt(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const angle = Math.atan2(z, x);
  const bridge = Math.min(Math.abs(x), Math.abs(z)) < 8.3;
  if (bridge && Math.abs(r - canalRadius(angle)) < 20) return 0;
  return getTerrainHeightAt(x, z);
}

export function getTerrainHeightAt(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const envelope = smoothstep(118, 190, r) * (1 - smoothstep(720, 775, r));
  const angle = Math.atan2(z, x);
  const bed = (1 - smoothstep(10, 20, Math.abs(r - canalRadius(angle)))) * 5.5;
  const outer = smoothstep(881, 925, r) * smoothstep(12, 45, Math.min(Math.abs(x), Math.abs(z))) *
    (2.8 * Math.sin(x * .017 + z * .012) + 1.25 * Math.cos(z * .023));
  const terrace = (1 - smoothstep(1, 1.55, Math.max(Math.abs(x - CITADEL_TERRACE.x) / 42,
    Math.abs(z - CITADEL_TERRACE.z) / 32)));
  const interior = envelope * (
    2.2 * Math.sin(x * 0.007 + z * 0.01) +
    1.65 * Math.cos(z * 0.016 - x * 0.011) +
    0.55 * Math.sin(x * 0.026 + z * 0.028) +
    0.14 * Math.cos(x * 0.054 - z * 0.045)
  );
  return outer - bed + interior * (1 - terrace) + 8.2 * terrace;
}
