import { CatmullRomCurve3, Vector3 } from 'three';
import { gateHalfWidth } from '../fortification/mainGateLayout';
import type { FlatPoint } from './geometry';
import { CENTRAL_PLAZA, GATES, INNER_ROAD, MAIN_ROAD, RING_ROAD, WORLD, mainRoadHalfWidth } from './worldConfig';

export type StreetKind = 'trade' | 'ring' | 'local' | 'lane';
export type StreetSample = FlatPoint & { width: number };
export interface Street {
  id: string;
  kind: StreetKind;
  samples: StreetSample[];
}

const polar = (radius: number, degrees: number): FlatPoint => {
  const angle = degrees * Math.PI / 180;
  return { x: radius * Math.cos(angle), z: radius * Math.sin(angle) };
};

function spline(id: string, kind: StreetKind, controls: FlatPoint[], width: (t: number) => number, closed = false): Street {
  const curve = new CatmullRomCurve3(controls.map(({ x, z }) => new Vector3(x, 0, z)), closed);
  curve.arcLengthDivisions = 1024;
  const count = Math.ceil(curve.getLength() / 5);
  return {
    id, kind,
    samples: curve.getSpacedPoints(count).map(({ x, z }, index) => ({ x, z, width: width(index / count) })),
  };
}

const shifts = [
  [0, -8, 14, 30, 8, -21, -13, 0, 0, 0],
  [0, 9, 28, -7, -28, 16, 23, 0, 0, 0],
  [0, -12, -29, -12, 23, 39, 17, 0, 0, 0],
  [0, 7, -18, -36, -15, 28, 10, 0, 0, 0],
];

export const TRADE_STREETS = GATES.map((gate, index) => {
  const radial = { x: gate.x / WORLD.cityRadius, z: gate.z / WORLD.cityRadius };
  const stops = [MAIN_ROAD.innerStart, 152, 220, 319, 440, 555, 660, 750, 787, MAIN_ROAD.outerEnd];
  const street = spline(gate.id, 'trade', stops.map((r, i) => ({
    x: radial.x * r - radial.z * shifts[index][i],
    z: radial.z * r + radial.x * shifts[index][i],
  })), () => MAIN_ROAD.width);
  for (const point of street.samples) {
    const r = point.x * radial.x + point.z * radial.z;
    const variation = (1.45 * Math.sin(r / (29 + index * 6) + index) + 1.1 * Math.sin(r / 17 - index)) *
      Math.min(1, Math.max(0, (740 - r) / 45));
    const apron = index === 0 ? Math.max(0, Math.min(1, (29 - Math.abs(r - WORLD.cityRadius)) / 15)) : 0;
    const width = 2 * mainRoadHalfWidth(r, gate.width) + variation;
    point.width = width + (2 * (gateHalfWidth + 0.18) - width) * apron;
  }
  return street;
});

const ringControls = [
  [[0, 9], [24, 28], [52, 7], [78, -22], [111, 17], [142, 24], [177, -12], [206, -29], [237, 5], [269, 28], [298, 9], [329, -24]],
  [[0, -16], [28, -50], [54, -26], [83, 23], [108, 50], [135, 18], [160, -32], [190, -44], [223, 8], [251, 38], [284, -9], [307, -31], [334, 25]],
];

export const RING_STREETS = ringControls.map((controls, index) => {
  const radius = index === 0 ? RING_ROAD.inner.radius : RING_ROAD.outer.radius;
  return spline(index === 0 ? 'ichki-halqa' : 'tashqi-halqa', 'ring',
    controls.map(([degrees, shift]) => polar(radius + shift, degrees)),
    (t) => RING_ROAD.width + 1.2 * Math.sin(t * Math.PI * 14 + index) + 0.75 * Math.sin(t * Math.PI * 26), true);
});

function nearestAngle(street: Street, angle: number): StreetSample {
  const direction = polar(1, angle);
  return street.samples.reduce((best, point) => {
    const score = (p: FlatPoint) => (p.x * direction.x + p.z * direction.z) / Math.hypot(p.x, p.z);
    return score(point) > score(best) ? point : best;
  });
}

const localRoutes = [
  [19, 38, 29], [58, 63, 73], [109, 126, 117], [146, 157, 166],
  [201, 215, 207], [237, 251, 233], [286, 301, 311], [335, 328, 345],
] as const;

export const LOCAL_STREETS = localRoutes.map(([start, inner, outer], index) => {
  const innerPoint = nearestAngle(RING_STREETS[0], inner);
  const outerPoint = nearestAngle(RING_STREETS[1], outer);
  const controls = [
    ...(index === 3 || index === 6 ? [] : [
      polar(CENTRAL_PLAZA.radius - 7, start),
      polar(165 + index * 4, (start + inner) / 2 + (index % 2 ? -7 : 5)),
    ]),
    innerPoint,
    polar(325 + index * 11, inner + (index % 2 ? -9 : 12)),
    polar(460 + (index % 3) * 23, outer + (index % 2 ? 7 : -9)),
    outerPoint,
  ];
  return spline('ichki-' + (index + 1), 'local', controls,
    (t) => INNER_ROAD.width + 1.25 * Math.sin(t * 12 + index) + 0.45 * Math.sin(t * 39 + index));
});

export interface StreetCourt {
  center: FlatPoint;
  radius: number;
  kind: 'local' | 'lane';
}

export const STREET_COURTS: StreetCourt[] = [0, 2, 5, 6].map((index) => {
  const street = LOCAL_STREETS[index];
  return { center: street.samples[Math.floor(street.samples.length * 0.66)], radius: 10 + 2 * (index % 3), kind: 'local' };
});

export const LANES = LOCAL_STREETS.flatMap((street, index) => {
  return [0, 1, 2].map((branch) => {
    const start = street.samples[Math.floor(street.samples.length * (0.52 + branch * 0.135))];
    const bearing = Math.atan2(start.z, start.x) * 180 / Math.PI;
    const side = (index + branch) % 2 ? -1 : 1;
    const offset = (distance: number, degrees: number) => {
      const delta = polar(distance, bearing + side * degrees);
      return { x: start.x + delta.x, z: start.z + delta.z };
    };
    const end = offset(38 + (index * 17 + branch * 13) % 56, 72);
    if ((index + branch) % 3 !== 0) STREET_COURTS.push({ center: end, radius: 5 + branch, kind: 'lane' });
    return spline(street.id + '-mahalla-' + (branch + 1), 'lane', [
      start, offset(13, 102), offset(30, 58 + branch * 9), end,
    ], (t) => 3.5 + 0.46 * Math.sin(9 * t + branch + index));
  });
});

export const STREETS = [...TRADE_STREETS, ...RING_STREETS, ...LOCAL_STREETS, ...LANES];

export function streetClearance({ x, z }: FlatPoint): number {
  let clearance = Infinity;
  for (const { samples } of STREETS) {
    for (let i = 1; i < samples.length; i += 1) {
      const a = samples[i - 1];
      const b = samples[i];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
      clearance = Math.min(clearance, Math.hypot(x - a.x - t * dx, z - a.z - t * dz) - (a.width + t * (b.width - a.width)) / 2);
    }
  }
  for (const { center, radius } of STREET_COURTS) {
    clearance = Math.min(clearance, Math.hypot(x - center.x, z - center.z) - radius);
  }
  return clearance;
}

