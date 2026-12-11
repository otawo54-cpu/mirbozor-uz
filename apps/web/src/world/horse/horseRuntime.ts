import { createContext, useContext } from 'react';
import { circleIntersectsBox, colliderBlocks, PLAYER_RADIUS, type BoxCollider } from '@mirbozor/game-core';
import { WORLD, getGroundHeightAt } from '../foundation/worldConfig';
import { gateHorseConfig } from './horseConfig';

export const HORSE_RADIUS = 1.4;
export const HORSE_WALK_SPEED = 6.2;
export const HORSE_TROT_SPEED = 11.5;
export const MOUNT_RANGE = 2.35;
export const SADDLE_HEIGHT = 1.66;
export const SADDLE_OFFSET = -.1;

export type HorseHint = 'near' | 'mounted' | 'blocked' | null;
type Point = { x: number; z: number };
type Pedestrian = Point & { radius: number };

export function createHorseRide() {
  const anchor = gateHorseConfig.horses[0];
  const x = gateHorseConfig.x + anchor.x;
  const z = gateHorseConfig.z + anchor.z;
  const horse = {
    id: anchor.id, x, z, yaw: anchor.yaw, y: getGroundHeightAt(x, z),
    tethered: true, mounted: false, requested: false, gait: 0, stride: 0,
    boxes: [0, 0].map((): BoxCollider => ({ minX: x, maxX: x, minZ: z, maxZ: z, height: 2.1 })),
  };
  updateHorseBoxes(horse);
  return horse;
}

export type HorseRide = {
  id: string; x: number; y: number; z: number; yaw: number;
  tethered: boolean; mounted: boolean; requested: boolean; gait: number; stride: number;
  boxes: BoxCollider[];
};
export const HorseRideContext = createContext<HorseRide | null>(null);
export const useHorseRide = () => useContext(HorseRideContext);

export function updateHorseBoxes(horse: HorseRide) {
  const sin = Math.sin(horse.yaw);
  const cos = Math.cos(horse.yaw);
  const setBox = (box: BoxCollider, forward: number, width: number, length: number, height: number) => {
    const x = horse.x + sin * forward;
    const z = horse.z + cos * forward;
    const halfX = Math.abs(cos) * width + Math.abs(sin) * length;
    const halfZ = Math.abs(sin) * width + Math.abs(cos) * length;
    box.minX = x - halfX;
    box.maxX = x + halfX;
    box.minZ = z - halfZ;
    box.maxZ = z + halfZ;
    box.height = horse.y + height;
  };
  setBox(horse.boxes[0], -.07, .39, 1.05, 1.71);
  setBox(horse.boxes[1], 1.06, .25, .36, 2.11);
}

export function horseBounce(horse: HorseRide) {
  return Math.abs(Math.sin(horse.stride)) * .065 * horse.gait;
}

function clearFootpath(from: Point, to: Point, boxes: BoxCollider[]) {
  const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / .16));
  for (let step = 1; step <= steps; step++) {
    const x = from.x + (to.x - from.x) * step / steps;
    const z = from.z + (to.z - from.z) * step / steps;
    const ground = getGroundHeightAt(x, z);
    if (boxes.some(box => colliderBlocks(box, ground) && circleIntersectsBox(x, z, PLAYER_RADIUS, box))) return false;
  }
  return true;
}

export function canReachHorse(from: Point, horse: HorseRide, boxes: BoxCollider[]) {
  return Math.hypot(from.x - horse.x, from.z - horse.z) <= MOUNT_RANGE && clearFootpath(from, horse, boxes);
}
export function findDismount(horse: HorseRide, boxes: BoxCollider[], pedestrians: Pedestrian[]) {
  const distance = 1.55;
  const limit = WORLD.halfSize - PLAYER_RADIUS;
  for (const angle of [Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const x = horse.x + Math.sin(horse.yaw + angle) * distance;
    const z = horse.z + Math.cos(horse.yaw + angle) * distance;
    const y = getGroundHeightAt(x, z);
    if (Math.abs(y - horse.y) > .65 || Math.abs(x) > limit || Math.abs(z) > limit) continue;
    if (horse.boxes.some(box => circleIntersectsBox(x, z, PLAYER_RADIUS, box))) continue;
    if (pedestrians.some(p => Math.hypot(x - p.x, z - p.z) < PLAYER_RADIUS + p.radius)) continue;
    if (clearFootpath(horse, { x, z }, boxes)) return { x, y, z };
  }
  return null;
}
