import { polygonArea, type FlatPoint } from './geometry';
import { LANES, LOCAL_STREETS, TRADE_STREETS, streetClearance, type Street } from './streetLayout';
import { CENTRAL_PLAZA, WORLD } from './worldConfig';

export const PARCEL_COLORS = {
  trade: '#FFD793',
  workshop: '#D9AC87',
  housing: '#BBD2A3',
};

export interface BuildingParcel {
  id: string;
  use: keyof typeof PARCEL_COLORS;
  frontage: string;
  center: FlatPoint;
  polygon: FlatPoint[];
  area: number;
}

const parcels: BuildingParcel[] = [];

function reserveFrontages(streets: Street[], use: BuildingParcel['use'], fractions: number[], sides: number[]) {
  for (const street of streets) {
    fractions.forEach((fraction, index) => {
      const sample = Math.floor(fraction * (street.samples.length - 1));
      const origin = street.samples[sample];
      const next = street.samples[sample + 1];
      const length = Math.hypot(next.x - origin.x, next.z - origin.z);
      const dx = (next.x - origin.x) / length;
      const dz = (next.z - origin.z) / length;
      const halfWidth = use === 'trade' ? 11 + index % 3 : 7 + index % 3;
      const depth = use === 'trade' ? 19 : 13;
      const cornerRadius = Math.hypot(halfWidth + 2, depth / 2);
      for (const side of sides) {
        const setback = origin.width / 2 + cornerRadius + 3;
        const center = { x: origin.x - dz * side * setback, z: origin.z + dx * side * setback };
        const radius = Math.hypot(center.x, center.z);
        if (radius - cornerRadius < CENTRAL_PLAZA.radius + 6 || radius + cornerRadius >= WORLD.cityRadius - 35 ||
            streetClearance(center) < cornerRadius + 2 ||
            parcels.some((other) => Math.hypot(center.x - other.center.x, center.z - other.center.z) < 2 * cornerRadius + 8)) continue;

        const polygon = [[-halfWidth, -0.5], [halfWidth + 2, -0.44], [halfWidth - 1, 0.5], [-halfWidth - 1, 0.42]]
          .map(([along, across]) => ({
            x: center.x + dx * along - dz * side * across * depth,
            z: center.z + dz * along + dx * side * across * depth,
          }));
        parcels.push({ id: street.id + '-' + index + '-' + side, frontage: street.id, use, center, polygon, area: Math.abs(polygonArea(polygon)) });
      }
    });
  }
}

reserveFrontages(TRADE_STREETS, 'trade', [0.12, 0.21, 0.29, 0.40, 0.51, 0.59, 0.72, 0.83], [-1, 1]);
reserveFrontages(LOCAL_STREETS, 'workshop', [0.24, 0.38, 0.49, 0.69, 0.87], [-1, 1]);
reserveFrontages(LANES, 'housing', [0.54, 0.79], [-1, 1]);

export const BUILDING_PARCELS: readonly BuildingParcel[] = parcels;

