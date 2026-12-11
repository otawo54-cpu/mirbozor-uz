import type { BoxCollider } from '@mirbozor/game-core';
import { BUILDING_PARCELS } from '../foundation/DistrictLayout';
import { SOUTH_BAZAAR } from '../foundation/southBazaarLayout';
import { STREETS, TRADE_STREETS, streetClearance } from '../foundation/streetLayout';
import { CITADEL_TERRACE, getGroundHeightAt } from '../foundation/worldConfig';

export type Zone = 'shop' | 'house' | 'workshop' | 'hall' | 'market' | 'caravan' | 'citadel' | 'tea' | 'garden' | 'stall';
export const goods = ['Zargarlik', 'Gilamchilik', 'Mato va kiyim', 'Ziravorlar', 'Kulolchilik', 'Oziq-ovqat', 'Meva-sabzavot'];
export const crafts = ['Temirchilik', 'Kulolchilik', 'Duradgorlik', 'To‘qimachilik', 'Novvoyxona', 'Misgarlik'];
export interface Site {
  id: string;
  kind: Zone;
  x: number;
  z: number;
  yaw: number;
  w: number;
  d: number;
  y: number;
  variant: number;
  radius: number;
  district: number;
}

const sites: Site[] = [];
function add(id: string, kind: Zone, x: number, z: number, yaw: number, w: number, d: number, variant: number, district = 0, exterior = false) {
  const radius = Math.hypot(w / 2 + 1, d / 2 + 3);
  const r = Math.hypot(x, z);
  if (kind !== 'market' && kind !== 'stall' && (streetClearance({ x, z }) < radius + 2 ||
    (!exterior && (r < 113 || r + radius > 760)))) return;
  if (sites.some(s => Math.hypot(x - s.x, z - s.z) < radius + s.radius + 2) ||
    SOUTH_BAZAAR.some(s => Math.hypot(x - s.center.x, z - s.center.z) < radius + Math.hypot(s.width / 2, s.depth / 2 + 3))) return;
  sites.push({ id, kind, x, z, yaw, w, d, y: getGroundHeightAt(x, z), variant, radius, district });
}

add('markaz', 'market', 0, -70, 0, 38, 29, 0);
for (const side of [-1, 1]) {
  for (const [index, z] of [-43, -22, 2, 27, 49].entries()) {
    // Outer market aisles stay outside the existing stall and fountain paths.
    add('ochiq-rasta-' + side + '-' + index, 'stall', side * (55 + index % 2 * 4), z,
      -side * Math.PI / 2, 5.5 + index % 3, 4.1, index + (side === 1 ? 2 : 0));
  }
}

function landmark(id: string, kind: Zone, x: number, z: number, yaw: number, w: number, d: number, variant: number) {
  // Search near the intended district without claiming parcel frontages or closing streets.
  for (const offset of [0, 14, 28, 44, 62, 84, 110]) {
    for (let i = 0; i < (offset ? 16 : 1); i++) {
      const angle = i * Math.PI / 8;
      const px = x + offset * Math.cos(angle);
      const pz = z + offset * Math.sin(angle);
      if (BUILDING_PARCELS.some(p => Math.hypot(px - p.center.x, pz - p.center.z) < Math.hypot(w / 2, d / 2) + 13)) continue;
      const count = sites.length;
      add(id, kind, px, pz, yaw, w, d, variant);
      if (sites.length > count) return;
    }
  }
  throw new Error('No clear site for ' + id);
}

landmark('qala', 'citadel', CITADEL_TERRACE.x, CITADEL_TERRACE.z, 0, 76, 58, 0);
landmark('karvon-sharq', 'caravan', 642, 68, Math.PI, 59, 47, 0);
landmark('karvon-garb', 'caravan', -645, -77, 0, 55, 45, 1);
landmark('choyxona', 'tea', 137, 120, Math.PI, 24, 22, 0);
landmark('choyxona-shimol', 'tea', -149, -143, 0, 22, 20, 1);
landmark('bog', 'garden', 330, -163, 0, 36, 31, 0);

goods.forEach((_, i) => {
  const a = (i + 0.55) * Math.PI * 2 / goods.length;
  landmark('toq-' + i, 'hall', 205 * Math.cos(a), 205 * Math.sin(a),
    Math.atan2(-Math.cos(a), -Math.sin(a)), 27 + i % 3 * 2, 24, i);
});

let workshop = 0;
BUILDING_PARCELS.forEach((p, i) => {
  if (p.use === 'trade' && p.frontage === 'janubiy') return;
  const street = STREETS.find(s => s.id === p.frontage)!;
  const nearest = street.samples.reduce((best, point) =>
    Math.hypot(point.x - p.center.x, point.z - p.center.z) < Math.hypot(best.x - p.center.x, best.z - p.center.z) ? point : best);
  const kind = p.use === 'trade' ? 'shop' : p.use === 'housing' ? 'house' : 'workshop';
  const count = sites.length;
  add(p.id, kind, p.center.x, p.center.z, Math.atan2(nearest.x - p.center.x, nearest.z - p.center.z),
    kind === 'shop' ? 12 + i % 5 : 10 + i % 4, kind === 'house' ? 11 : 8 + i % 4,
    kind === 'workshop' ? workshop % crafts.length : i, TRADE_STREETS.indexOf(street));
  if (kind === 'workshop' && sites.length > count) workshop++;
});

TRADE_STREETS.slice(1).forEach((street, district) => {
  for (let i = 6; i < street.samples.length - 17; i += 4) {
    const p = street.samples[i];
    const q = street.samples[i + 1];
    const length = Math.hypot(q.x - p.x, q.z - p.z);
    for (const side of [-1, 1]) {
      const nx = (q.z - p.z) / length * side;
      const nz = (p.x - q.x) / length * side;
      const setback = p.width / 2 + 13 + (i % 3);
      add(street.id + '-shop-' + i + '-' + side, 'shop', p.x + nx * setback, p.z + nz * setback,
        Math.atan2(-nx, -nz), 8 + i % 5, 7 + i % 3, i + side, district + 1);
    }
  }
});

for (const [cluster, x, z] of [[0, -684, 663], [1, 659, -688], [2, 670, 660]]) {
  for (let i = 0; i < 8; i++) {
    add('qishloq-' + cluster + '-' + i, 'house', x + (i % 4) * 23, z + Math.floor(i / 4) * 25 + i % 3 * 3,
      i % 2 ? 0 : Math.PI, 10 + i % 4, 10, i, 0, true);
  }
}

export const CITY_SITES = sites;
export const cityColliders: BoxCollider[] = [];

export function sitePoint(s: Pick<Site, 'x' | 'z' | 'yaw'>, x: number, z: number) {
  return { x: s.x + x * Math.cos(s.yaw) + z * Math.sin(s.yaw),
    z: s.z - x * Math.sin(s.yaw) + z * Math.cos(s.yaw) };
}

export function siteCollider(s: Site, x: number, z: number, w: number, d: number, top: number) {
  const cols = Math.abs(Math.sin(s.yaw * 2)) < .001 ? 1 : Math.ceil(w / 5);
  const rows = Math.abs(Math.sin(s.yaw * 2)) < .001 ? 1 : Math.ceil(d / 5);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const left = x - w / 2 + w * i / cols;
    const back = z - d / 2 + d * j / rows;
    const points = [sitePoint(s, left, back), sitePoint(s, left + w / cols, back),
      sitePoint(s, left, back + d / rows), sitePoint(s, left + w / cols, back + d / rows)];
    cityColliders.push({ minX: Math.min(...points.map(p => p.x)), maxX: Math.max(...points.map(p => p.x)),
      minZ: Math.min(...points.map(p => p.z)), maxZ: Math.max(...points.map(p => p.z)), height: s.y + top, tag: s.id });
  }
}
