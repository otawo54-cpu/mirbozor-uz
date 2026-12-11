import { useMemo } from 'react';
import { COLLIDERS, placementCollider, type BoxCollider } from '@mirbozor/game-core';
import { useBuild } from '@/store/build';
import { FOUNDATION_COLLIDERS } from '@/world/foundation';
import { GATES, WORLD, canalRadius } from '@/world/foundation/worldConfig';
import { SOUTH_BAZAAR_COLLIDERS } from '@/world/foundation/southBazaarLayout';
import { FORTIFICATION_COLLIDERS } from '@/world/fortification';
import '@/world/city/cityModels';
import { cityColliders } from '@/world/city/layout';

import { GATE_HORSE_PROP_COLLIDERS } from '@/world/horse/horseConfig';
import { useHorseRide } from '@/world/horse/horseRuntime';

const bridgeRails: BoxCollider[] = GATES.flatMap(gate => {
  const vx = gate.x / WORLD.cityRadius;
  const vz = gate.z / WORLD.cityRadius;
  const r = canalRadius(Math.atan2(vz, vx));
  const halfX = vx ? 18 : .32;
  const halfZ = vz ? 18 : .32;
  return [-1, 1].map(side => {
    const x = vx * r + vz * side * 8.25;
    const z = vz * r - vx * side * 8.25;
    return { minX: x - halfX, maxX: x + halfX, minZ: z - halfZ, maxZ: z + halfZ, height: 1.06, tag: 'bridge-rail' };
  });
});

const cellSize = 42;
const margin = 16;
const bins = new Map<string, BoxCollider[]>();
const cell = (value: number) => Math.floor(value / cellSize);
const cellKey = (x: number, z: number) => x + ':' + z;
for (const box of [
  ...COLLIDERS, ...FOUNDATION_COLLIDERS, ...FORTIFICATION_COLLIDERS,
  ...SOUTH_BAZAAR_COLLIDERS, ...cityColliders, ...bridgeRails, ...GATE_HORSE_PROP_COLLIDERS,
  { minX: 772.5, maxX: 779.5, minZ: 341, maxZ: 347, height: 4.3, tag: 'water-mill' },
]) {
  for (let x = cell(box.minX - margin); x <= cell(box.maxX + margin); x++) {
    for (let z = cell(box.minZ - margin); z <= cell(box.maxZ + margin); z++) {
      const key = cellKey(x, z);
      const bin = bins.get(key);
      if (bin) bin.push(box);
      else bins.set(key, [box]);
    }
  }
}

const empty: BoxCollider[] = [];
export type NearbyColliders = (x: number, z: number, ignoreHorse?: boolean) => BoxCollider[];

export function useColliders(): NearbyColliders {
  const horse = useHorseRide();
  const placed = useBuild((state) => state.placed);
  return useMemo(() => {
    const dynamic = placed.map(placementCollider);
    return (x: number, z: number, ignoreHorse = false) => {
      const fixed = bins.get(cellKey(cell(x), cell(z))) ?? empty;
      const horseNearby = !ignoreHorse && horse && Math.abs(horse.x - x) <= margin && Math.abs(horse.z - z) <= margin;
      if (!dynamic.length && !horseNearby) return fixed;
      const local = dynamic.filter(box =>
        box.maxX >= x - margin && box.minX <= x + margin && box.maxZ >= z - margin && box.minZ <= z + margin);
      if (horseNearby) local.push(...horse.boxes);
      return [...fixed, ...local];
    };
  }, [horse, placed]);
}

