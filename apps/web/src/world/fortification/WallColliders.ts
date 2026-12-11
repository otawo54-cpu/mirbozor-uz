import type { BoxCollider } from '@mirbozor/game-core';
import { GATES, gatePoint, gateTowerOffsets, TOWER_HEIGHT, TOWER_RADIUS, WALL_HEIGHT, WALL_SEGMENTS, WALL_THICKNESS, WATCHTOWERS } from './layout';
import { centerOpeningHeight, columnHeadWidth, facadeEdge, gateColumns, gateSides, mainGate, mainGatePiers, towerHeight, towerOffset, towerRadius } from './mainGateLayout';

function box(x: number, z: number, halfX: number, halfZ: number, height: number): BoxCollider {
  return { minX: x - halfX, maxX: x + halfX, minZ: z - halfZ, maxZ: z + halfZ, height };
}

const walls = WALL_SEGMENTS.flatMap(({ x, z, yaw, length }) => {
  const count = Math.ceil(length / 3);
  const span = length / count;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const halfX = (Math.abs(cos) * span + Math.abs(sin) * WALL_THICKNESS) / 2;
  const halfZ = (Math.abs(sin) * span + Math.abs(cos) * WALL_THICKNESS) / 2;

  return Array.from({ length: count }, (_, index) => {
    const offset = (index + 0.5) * span - length / 2;
    return box(x + cos * offset, z - sin * offset, halfX, halfZ, WALL_HEIGHT);
  });
});

function towerBoxes(x: number, z: number, radius: number, height: number) {
  const diagonal = radius / Math.SQRT2;
  return [
    box(x, z, radius, diagonal, height),
    box(x, z, diagonal, radius, height),
    box(x, z, radius * Math.cos(Math.PI / 12), radius / 2, height),
    box(x, z, radius / 2, radius * Math.cos(Math.PI / 12), height),
  ];
}

const towers = WATCHTOWERS.flatMap(({ x, z }) => towerBoxes(x, z, TOWER_RADIUS * 1.04, TOWER_HEIGHT));

const mainGateColliders = [
  ...mainGatePiers.map(({ x, width, height }) =>
    box(mainGate.x + x, mainGate.z, width / 2, facadeEdge, height),
  ),
  ...gateColumns.map(({ x, z }) =>
    box(mainGate.x + x, mainGate.z + z, columnHeadWidth / 2, columnHeadWidth / 2, centerOpeningHeight),
  ),
  ...gateSides.flatMap((side) => towerBoxes(mainGate.x + side * towerOffset, mainGate.z, towerRadius * 1.04, towerHeight)),
];

const gates = GATES.slice(1).flatMap((gate) => {
  const eastWest = gate.id === 'east' || gate.id === 'west';
  const pierWidth = gate.pier / 2;
  const pierDepth = (gate.depth + 0.42) / 2;
  const piers = [-1, 1].map((side) => {
    const { x, z } = gatePoint(gate, side * (gate.width / 2 + pierWidth), 0);
    return box(x, z, eastWest ? pierDepth : pierWidth, eastWest ? pierWidth : pierDepth, gate.height);
  });
  const flanks = gateTowerOffsets(gate).flatMap((offset) => {
    const { x, z } = gatePoint(gate, offset, 0);
    return towerBoxes(x, z, 3.1 * 1.04, 21);
  });
  return [...piers, ...flanks];
});

export const FORTIFICATION_COLLIDERS: readonly BoxCollider[] = [...walls, ...towers, ...mainGateColliders, ...gates];
