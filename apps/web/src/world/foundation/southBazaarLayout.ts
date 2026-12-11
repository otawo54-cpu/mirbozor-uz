import type { BoxCollider } from '@mirbozor/game-core';
import { BUILDING_PARCELS } from './DistrictLayout';
import type { FlatPoint } from './geometry';
import { TRADE_STREETS, streetClearance } from './streetLayout';
import { CENTRAL_PLAZA, getGroundHeightAt, WORLD } from './worldConfig';

type Kind = 'shop' | 'merchant' | 'stall' | 'court' | 'portal';
type Goods = 'produce' | 'spice' | 'cloth' | 'pottery';
type Footprint = { x: number; z: number; width: number; depth: number; top: number };
export interface BazaarSite {
  id: string;
  kind: Kind;
  goods: Goods;
  parcel?: string;
  center: FlatPoint;
  yaw: number;
  width: number;
  depth: number;
  height: number;
  variant: number;
  level: number;
  solids: Footprint[];
}

const street = TRADE_STREETS.find(({ id }) => id === 'janubiy')!;
const goods = ['produce', 'spice', 'cloth', 'pottery'] as const;
const sites: BazaarSite[] = [];

export function bazaarPoint(site: Pick<BazaarSite, 'center' | 'yaw'>, x: number, z: number): FlatPoint {
  const c = Math.cos(site.yaw);
  const s = Math.sin(site.yaw);
  return { x: site.center.x + x * c + z * s, z: site.center.z - x * s + z * c };
}

function volume(width: number, depth: number, top: number, x = 0, z = 0): Footprint {
  return { x, z, width, depth, top };
}

function solidsFor(kind: Kind, width: number, depth: number, height: number): Footprint[] {
  if (kind === 'court' || kind === 'portal') {
    const wing = width * (kind === 'portal' ? 0.26 : 0.22);
    return [
      volume(wing, depth, height, -(width - wing) / 2),
      volume(wing, depth, height, (width - wing) / 2),
      volume(width - wing * 2, 2.6, height * 0.55, 0, -(depth - 2.6) / 2),
    ];
  }
  if (kind === 'stall') return [volume(width - 0.65, 1.25, 1.18, 0, -0.4),
    volume(0.22, 0.22, 2.7, -width / 2 + 0.18, depth / 2 - 0.2),
    volume(0.22, 0.22, 2.7, width / 2 - 0.18, depth / 2 - 0.2)];
  return [volume(width, depth, height),
    volume(width * 0.57, 0.8, 1.04, 0, depth / 2 + 0.74),
    volume(0.19, 0.19, 2.9, -width / 2 + 0.35, depth / 2 + 1.8),
    volume(0.19, 0.19, 2.9, width / 2 - 0.35, depth / 2 + 1.8)];
}

function nearestSample(point: FlatPoint) {
  let best = 0;
  let bestDistance = Infinity;
  street.samples.forEach((sample, index) => {
    const distance = (sample.x - point.x) ** 2 + (sample.z - point.z) ** 2;
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return Math.max(1, Math.min(street.samples.length - 2, best));
}

function addSite(index: number, side: number, kind: Kind, variant: number, parcel?: typeof BUILDING_PARCELS[number]) {
  const origin = street.samples[index];
  const previous = street.samples[index - 1];
  const next = street.samples[index + 1];
  const span = Math.hypot(next.x - previous.x, next.z - previous.z);
  const fx = -(next.z - previous.z) * side / span;
  const fz = (next.x - previous.x) * side / span;
  const width = kind === 'portal' ? 17 : kind === 'court' ? 14 : kind === 'stall' ? 5 + variant % 4 : 7.5 + (variant * 7 % 11) * 0.62;
  const depth = kind === 'portal' ? 15 : kind === 'court' ? 13 : kind === 'stall' ? 3.8 : 6 + (variant * 5 % 7) * 0.64;
  const height = kind === 'portal' ? 7.5 : kind === 'court' ? 4.2 : kind === 'stall' ? 2.65 : kind === 'merchant' ? 6.4 + (variant % 4) * 0.56 : 3.65 + (variant % 4) * 0.32;
  const setback = origin.width / 2 + depth / 2 + (kind === 'stall' ? 2.2 : 4.7) + (variant % 4) * 0.48;
  const center = parcel?.center ?? { x: origin.x - fx * setback, z: origin.z - fz * setback };
  const yaw = Math.atan2(fx, fz) + Math.sin(variant * 13.7) * 0.092;
  const position = { center, yaw };
  const front = depth / 2 + (kind === 'shop' || kind === 'merchant' ? 2.1 : 0.2);
  const checks: FlatPoint[] = [];
  for (const x of [-width / 2 - 0.35, 0, width / 2 + 0.35]) {
    for (const z of [-depth / 2 - 0.45, 0, front]) checks.push(bazaarPoint(position, x, z));
  }
  const radius = Math.hypot(width / 2 + 0.35, Math.max(depth / 2 + 0.45, front));
  const clearOfStructures = sites.every(site => {
    const otherRadius = Math.hypot(site.width / 2 + 0.35, site.depth / 2 + (site.kind === 'stall' ? 0.45 : 2.1));
    return Math.hypot(center.x - site.center.x, center.z - site.center.z) > radius + otherRadius + 1.25;
  });
  if (!clearOfStructures || checks.some(point => {
    const distance = Math.hypot(point.x, point.z);
    return distance <= CENTRAL_PLAZA.radius + 6 || distance >= WORLD.cityRadius - 30 || streetClearance(point) < 1.45;
  })) return;

  sites.push({
    id: parcel?.id ?? 'janubiy-front-' + index + '-' + side,
    kind, goods: goods[variant % goods.length], parcel: parcel?.id, center, yaw, width, depth, height, variant,
    level: getGroundHeightAt(center.x, center.z),
    solids: solidsFor(kind, width, depth, height),
  });
}

function atZ(z: number) {
  return nearestSample({ x: street.samples.reduce((best, point) => Math.abs(point.z - z) < Math.abs(best.z - z) ? point : best).x, z });
}

addSite(atZ(134), 1, 'portal', 12);
addSite(atZ(150), -1, 'court', 17);

const southParcels = BUILDING_PARCELS.filter(({ frontage }) => frontage === street.id);
southParcels.forEach((parcel, i) => {
  const index = nearestSample(parcel.center);
  const origin = street.samples[index];
  const previous = street.samples[index - 1];
  const next = street.samples[index + 1];
  const side = Math.sign((next.z - previous.z) * (parcel.center.x - origin.x) - (next.x - previous.x) * (parcel.center.z - origin.z));
  addSite(index, side, i % 6 === 4 ? 'court' : i % 3 === 1 ? 'merchant' : 'shop', i * 7 + 2, parcel);
});

for (const side of [1, -1]) {
  for (let index = side === 1 ? 5 : 7; index < street.samples.length - 15; index += 3 + (index * 7 + side + 12) % 3) {
    const variant = index * 3 + side + 8;
    const kind = (side === 1 ? variant % 3 === 0 : variant % 5 < 2) ? 'stall' :
      variant % 11 === 4 ? 'court' : variant % 4 === 1 ? 'merchant' : 'shop';
    addSite(index, side, kind, variant);
  }
}

// Extra compact frontages inside the gate and beside the market entrance.
for (const [z, side, variant] of [[752, 1, 39], [740, -1, 54], [121, -1, 66], [162, 1, 78], [176, -1, 95]]) {
  addSite(atZ(z), side, 'stall', variant);
}

export const SOUTH_BAZAAR = sites.sort((a, b) => b.center.z - a.center.z);

export const SOUTH_BAZAAR_COLLIDERS: BoxCollider[] = SOUTH_BAZAAR.flatMap(site =>
  site.solids.flatMap(({ x, z, width, depth, top }) => {
    // Narrow slices bound angled storefronts without closing court entrances.
    const slices = width > 5 ? Math.ceil(width / 4.5) : 1;
    return Array.from({ length: slices }, (_, i) => {
      const left = x - width / 2 + i * width / slices;
      const right = left + width / slices;
      const corners = [bazaarPoint(site, left, z - depth / 2), bazaarPoint(site, left, z + depth / 2),
        bazaarPoint(site, right, z - depth / 2), bazaarPoint(site, right, z + depth / 2)];
      return {
        minX: Math.min(...corners.map(p => p.x)), maxX: Math.max(...corners.map(p => p.x)),
        minZ: Math.min(...corners.map(p => p.z)), maxZ: Math.max(...corners.map(p => p.z)),
        height: site.level + top, tag: site.id,
      };
    });
  }),
);

