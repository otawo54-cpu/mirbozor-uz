import type { BoxCollider } from '@mirbozor/game-core';
import { GATES, getGroundHeightAt } from '../foundation/worldConfig';

export interface HorseAnchorPoint {
  id: string;
  x: number;
  z: number;
  yaw: number;
  idlePhase: number;
}

const gate = GATES[0];
const x = gate.x + 21;
const z = gate.z - 13;

export const gateHorseConfig = {
  id: 'janubiy-ot-joyi',
  gateId: gate.id,
  departureYaw: gate.inwardYaw,
  x,
  y: getGroundHeightAt(x, z),
  z,
  horses: [{ id: 'janubiy-ishchi-ot', x: 0.65, z: 0, yaw: -Math.PI / 2, idlePhase: 1.2 }] satisfies HorseAnchorPoint[],
  post: { x: -1.55, z: 0 },
  water: { x: -1.55, z: 0.95 },
  feeder: { x: -1.3, z: -1.05 },
};

const zone = gateHorseConfig;
function obstacle(point: { x: number; z: number }, halfX: number, halfZ: number, height: number): BoxCollider {
  return {
    minX: zone.x + point.x - halfX,
    maxX: zone.x + point.x + halfX,
    minZ: zone.z + point.z - halfZ,
    maxZ: zone.z + point.z + halfZ,
    height: zone.y + height,
  };
}

export const GATE_HORSE_PROP_COLLIDERS = [
  obstacle(zone.post, 0.12, 0.12, 1.19),
  obstacle(zone.water, 0.33, 0.33, 0.36),
  obstacle(zone.feeder, 0.52, 0.28, 0.51),
];
