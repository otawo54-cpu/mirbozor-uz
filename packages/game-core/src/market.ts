/**
 * game-core — platformadan mustaqil o'yin logikasi.
 * Bu yerda Three.js, React yoki brauzerga xos API bo'lmasligi kerak:
 * shu sababli bir xil kod web, desktop (Tauri/Electron) va mobil
 * qobig'ida qayta ishlatiladi.
 */

export type AwningColors = readonly [string, string];

export interface StallDef {
  id: string;
  shopId: string;
  name: string;
  /** game-core'da dumaloq bog'liqlik bo'lmasligi uchun oddiy satr */
  category: string;
  x: number;
  z: number;
  /** radianda; rasta peshonasi qaysi tomonga qarashi */
  rotY: number;
  awning: AwningColors;
  bodyColor: string;
  /** rasta oldidagi o'zaro ta'sir nuqtasi */
  interact: { x: number; z: number };
}

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** to'siq balandligi (m). Undan balandroq sakrab o'tish mumkin. */
  height?: number;
  /** suhbat oynasi uchun izoh */
  tag?: string;
}

export interface DistrictDef {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  available: boolean;
}

export interface TreeDef {
  x: number;
  z: number;
  scale?: number;
}

export interface BenchDef {
  x: number;
  z: number;
  rotation: number;
}

export interface LampDef {
  x: number;
  z: number;
}

export interface SignDef {
  x: number;
  z: number;
  title: string;
}

export const PLAZA = {
  /** o'yinchi harakatlana oladigan maydon chegarasi (kattalashtirilgan) */
  halfSize: 50,
  groundSize: 240,
  spawn: { x: 0, z: -33 },
  spawnRotation: 0,
} as const;

const STALL_W = 5.6;
const STALL_D = 3.4;

function makeStall(
  id: string,
  shopId: string,
  name: string,
  category: string,
  x: number,
  z: number,
  side: 'left' | 'right' | 'back',
  awning: AwningColors,
  bodyColor: string,
): StallDef {
  const rotY = side === 'left' ? Math.PI / 2 : side === 'right' ? -Math.PI / 2 : Math.PI;
  const frontX = Math.sin(rotY);
  const frontZ = Math.cos(rotY);
  return {
    id,
    shopId,
    name,
    category,
    x,
    z,
    rotY,
    awning,
    bodyColor,
    interact: { x: x + frontX * 3.1, z: z + frontZ * 3.1 },
  };
}

/** Markaziy maydon: 7 ta rasta + darvoza + dam olish hududi. */
export const STALLS: StallDef[] = [
  makeStall('non', 'shop-non', 'Non mahsulotlari', 'non', -24, -26, 'left', ['#E8D9B5', '#C9A227'], '#7A5A3A'),
  makeStall('gosht', 'shop-gosht', "Go'sht bozori", 'gosht', -24, 0, 'left', ['#D9822B', '#F2E8D5'], '#6B4A32'),
  makeStall('oziq', 'shop-oziq', 'Oziq-ovqat', 'oziq-ovqat', -24, 26, 'left', ['#12665F', '#E8D9B5'], '#3F5F55'),
  makeStall('meva', 'shop-meva', 'Meva-sabzavot', 'meva-sabzavot', 24, -26, 'right', ['#2E7D5B', '#DCE8C8'], '#6B5236'),
  makeStall('kiyim', 'shop-kiyim', 'Kiyim-kechak', 'kiyim', 24, 0, 'right', ['#1D4E6B', '#C9A227'], '#4A3B56'),
  makeStall('uy', 'shop-uy', "Uy-ro'zg'or", 'uy-rozgor', 24, 26, 'right', ['#B05A3C', '#E8D9B5'], '#5A5A62'),
  makeStall('texnika', 'shop-texnika', 'Texnika', 'texnika', 0, 40, 'back', ['#20364A', '#5AA6A0'], '#2E3742'),
];

export const STALL_BY_ID: Record<string, StallDef> = Object.fromEntries(STALLS.map((s) => [s.id, s]));

function stallCollider(stall: StallDef): BoxCollider {
  // rasta tanasi + peshtaxta: aylantirilgan holatda ham xavfsiz zaxira bilan
  const halfW = stall.rotY === 0 || Math.abs(stall.rotY) === Math.PI ? STALL_D / 2 : STALL_W / 2;
  const halfD = stall.rotY === 0 || Math.abs(stall.rotY) === Math.PI ? STALL_W / 2 : STALL_D / 2;
  return {
    minX: stall.x - halfW,
    maxX: stall.x + halfW,
    minZ: stall.z - halfD,
    maxZ: stall.z + halfD,
    height: 3.5,
    tag: stall.id,
  };
}

export const GATE = { x: 0, z: 800, width: 18, pillar: 5 } as const;
export const FOUNTAIN = { x: 0, z: -8, radius: 4.2 } as const;
export const REST_AREA = { x: 0, z: 28 } as const;

/** Daraxtlar — 3D sahna va colliderlar bir xil manbadan foydalanadi. */
export const TREES: TreeDef[] = [
  // dam olish hududi
  { x: -9, z: 24 },
  { x: 9, z: 24 },
  { x: -9.5, z: 32 },
  { x: 9.5, z: 32 },
  { x: 0, z: 35, scale: 1.15 },
  // maydon chetlari
  { x: -40, z: -34 },
  { x: 40, z: -34 },
  { x: -42, z: -6 },
  { x: 42, z: -6 },
  { x: -42, z: 22 },
  { x: 42, z: 22 },
  { x: -36, z: 44 },
  { x: 36, z: 44 },
  { x: -14, z: -40 },
  { x: 14, z: -40 },
];

export const BENCHES: BenchDef[] = [
  { x: REST_AREA.x - 4.3, z: REST_AREA.z, rotation: Math.PI / 2 },
  { x: REST_AREA.x + 4.3, z: REST_AREA.z, rotation: -Math.PI / 2 },
  { x: REST_AREA.x, z: REST_AREA.z - 4.4, rotation: 0 },
];

export const LAMPS: LampDef[] = [
  { x: -14, z: -36 },
  { x: 14, z: -36 },
  { x: -14, z: -10 },
  { x: 14, z: -10 },
  { x: -14, z: 18 },
  { x: 14, z: 18 },
  { x: -14, z: 42 },
  { x: 14, z: 42 },
  { x: -38, z: -20 },
  { x: 38, z: -20 },
  { x: -38, z: 8 },
  { x: 38, z: 8 },
];

export const SIGNS: SignDef[] = [
  { x: -16, z: -32, title: "NON · GO'SHT" },
  { x: 16, z: -32, title: 'MEVA · KIYIM' },
  { x: -15, z: 22, title: 'DAM OLISH' },
  { x: 15, z: 22, title: 'TEXNIKA' },
];

function benchCollider(bench: BenchDef): BoxCollider {
  const alongX = Math.abs(Math.cos(bench.rotation)) > 0.5;
  const halfX = alongX ? 1.15 : 0.32;
  const halfZ = alongX ? 0.32 : 1.15;
  return {
    minX: bench.x - halfX,
    maxX: bench.x + halfX,
    minZ: bench.z - halfZ,
    maxZ: bench.z + halfZ,
    height: 0.9,
    tag: 'bench',
  };
}

function treeCollider(tree: TreeDef): BoxCollider {
  const half = 0.42 * (tree.scale ?? 1);
  return {
    minX: tree.x - half,
    maxX: tree.x + half,
    minZ: tree.z - half,
    maxZ: tree.z + half,
    height: 3.2,
    tag: 'tree',
  };
}

function lampCollider(lamp: LampDef): BoxCollider {
  return {
    minX: lamp.x - 0.22,
    maxX: lamp.x + 0.22,
    minZ: lamp.z - 0.22,
    maxZ: lamp.z + 0.22,
    height: 4.6,
    tag: 'lamp',
  };
}

function signCollider(sign: SignDef): BoxCollider {
  return {
    minX: sign.x - 0.22,
    maxX: sign.x + 0.22,
    minZ: sign.z - 0.22,
    maxZ: sign.z + 0.22,
    height: 2.5,
    tag: 'sign',
  };
}

/** Qattiq obyektlar. Yangi rasta qo'shilsa, collider avtomatik paydo bo'ladi. */
export const COLLIDERS: BoxCollider[] = [
  ...STALLS.map(stallCollider),
  { minX: FOUNTAIN.x - 3.9, maxX: FOUNTAIN.x + 3.9, minZ: FOUNTAIN.z - 3.9, maxZ: FOUNTAIN.z + 3.9, height: 1.6, tag: 'fountain' },
  ...BENCHES.map(benchCollider),
  ...TREES.map(treeCollider),
  ...LAMPS.map(lampCollider),
  ...SIGNS.map(signCollider),
];

export const DISTRICTS: DistrictDef[] = [
  { id: 'darvoza', name: 'Asosiy darvoza', x: GATE.x, z: GATE.z, radius: 8, available: true },
  { id: 'non', name: 'Non mahsulotlari', x: -22, z: -26, radius: 9, available: true },
  { id: 'gosht', name: "Go'sht bozori", x: -22, z: 0, radius: 9, available: true },
  { id: 'oziq', name: 'Oziq-ovqat', x: -22, z: 26, radius: 9, available: true },
  { id: 'meva', name: 'Meva-sabzavot', x: 22, z: -26, radius: 9, available: true },
  { id: 'kiyim', name: 'Kiyim-kechak', x: 22, z: 0, radius: 9, available: true },
  { id: 'uy', name: "Uy-ro'zg'or", x: 22, z: 26, radius: 9, available: true },
  { id: 'texnika', name: 'Texnika', x: 0, z: 38, radius: 9, available: true },
  { id: 'dam', name: 'Dam olish hududi', x: 0, z: 28, radius: 8, available: true },
];

/** Personaj radiusi (m) */
export const PLAYER_RADIUS = 0.45;

export function circleIntersectsBox(x: number, z: number, radius: number, box: BoxCollider): boolean {
  const closestX = Math.min(Math.max(x, box.minX), box.maxX);
  const closestZ = Math.min(Math.max(z, box.minZ), box.maxZ);
  const dx = x - closestX;
  const dz = z - closestZ;
  return dx * dx + dz * dz < radius * radius;
}

/** To'siq oyoq balandligidan past bo'lsa — sakrab o'tish mumkin. */
export function colliderBlocks(box: BoxCollider, feetY = 0): boolean {
  return feetY < (box.height ?? Number.POSITIVE_INFINITY) - 0.02;
}

/**
 * Harakatni o'q bo'yicha ajratib hal qiladi: devor bo'ylab sirpanish ishlaydi,
 * devordan o'tib ketish esa mumkin emas.
 */
export function moveWithCollision(
  position: { x: number; z: number },
  delta: { x: number; z: number },
  radius = PLAYER_RADIUS,
  colliders: BoxCollider[] = COLLIDERS,
  feetY = 0,
  /** Harakat chegarasi (markazdan). Dunyo kengayganda oshiriladi. */
  limit = PLAZA.halfSize - radius,
): { x: number; z: number } {
  let x = position.x;
  let z = position.z;

  const blocked = (px: number, pz: number) =>
    colliders.some((box) => colliderBlocks(box, feetY) && circleIntersectsBox(px, pz, radius, box));

  const tryX = x + delta.x;
  if (!blocked(tryX, z)) {
    x = tryX;
  }
  const tryZ = z + delta.z;
  if (!blocked(x, tryZ)) {
    z = tryZ;
  }

  return { x: Math.max(-limit, Math.min(limit, x)), z: Math.max(-limit, Math.min(limit, z)) };
}

export function nearestStall(position: { x: number; z: number }, maxDistance = 4.6): StallDef | null {
  let best: StallDef | null = null;
  let bestDist = maxDistance;
  for (const stall of STALLS) {
    const dx = stall.interact.x - position.x;
    const dz = stall.interact.z - position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < bestDist) {
      bestDist = dist;
      best = stall;
    }
  }
  return best;
}

export function districtAt(position: { x: number; z: number }): DistrictDef | null {
  for (const district of DISTRICTS) {
    if (Math.hypot(district.x - position.x, district.z - position.z) <= district.radius) {
      return district;
    }
  }
  return null;
}

export type Quality = 'low' | 'medium' | 'high';

export interface QualityPreset {
  label: string;
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  sky: boolean;
  fog: number;
  decorationDensity: number;
}

export const QUALITY_PRESETS: Record<Quality, QualityPreset> = {
  low: { label: 'Past', dpr: [1, 1], shadows: false, shadowMapSize: 512, sky: false, fog: 700, decorationDensity: 0.35 },
  medium: { label: "O'rta", dpr: [1, 1.5], shadows: true, shadowMapSize: 1024, sky: true, fog: 950, decorationDensity: 0.7 },
  high: { label: 'Yuqori', dpr: [1, 2], shadows: true, shadowMapSize: 2048, sky: true, fog: 1100, decorationDensity: 1 },
};
