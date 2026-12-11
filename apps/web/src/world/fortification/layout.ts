import { GATE_BY_ID, WORLD, type GateDef } from '../foundation/worldConfig';

export const CITY_RADIUS = WORLD.cityRadius;

function portal({ x, z, inwardYaw, width }: GateDef) {
  return { x, z, yaw: inwardYaw - Math.PI, width };
}
export const MAIN_GATE_WALL_HALF_SPAN = 16;
export const WALL_HEIGHT = 14;
export const WALL_THICKNESS = 3;
export const WALL_SEGMENT_COUNT = 64;
export const TOWER_HEIGHT = 19;
export const TOWER_RADIUS = 4;

const turn = 2 * Math.PI;
const wallStep = turn / WALL_SEGMENT_COUNT;

export const GATES = [
  { id: 'south', ...portal(GATE_BY_ID.janubiy), spring: 8, rise: 6, height: 23, pier: 5, depth: 6 },
  { id: 'east', ...portal(GATE_BY_ID.sharqiy), spring: 8, rise: 4.5, height: 19, pier: 4, depth: 5 },
  { id: 'north', ...portal(GATE_BY_ID.shimoliy), spring: 8, rise: 4.5, height: 19, pier: 4, depth: 5 },
  { id: 'west', ...portal(GATE_BY_ID.garbiy), spring: 8, rise: 4.5, height: 19, pier: 4, depth: 5 },
] as const;

export type Gate = (typeof GATES)[number];

export function gatePoint(gate: Gate, x: number, z: number) {
  const cos = Math.cos(gate.yaw);
  const sin = Math.sin(gate.yaw);
  return { x: gate.x + cos * x + sin * z, z: gate.z - sin * x + cos * z };
}

export function gateTowerOffsets(gate: Gate) {
  const offset = gate.width / 2 + gate.pier + 1;
  return [-offset, offset];
}

export const WALL_SEGMENTS = Array.from({ length: WALL_SEGMENT_COUNT }, (_, index) => {
  const start = index * wallStep;
  const end = start + wallStep;
  const angle = (start + end) / 2;
  const yaw = angle;
  const chord = 2 * CITY_RADIUS * Math.sin(wallStep / 2);
  const radius = CITY_RADIUS * Math.cos(wallStep / 2);
  const join = (WALL_THICKNESS / 2) * Math.tan(wallStep / 2) + 0.01;
  const perGate = WALL_SEGMENT_COUNT / GATES.length;
  const startGate = GATES[index / perGate];
  const endGate = GATES[((index + 1) % WALL_SEGMENT_COUNT) / perGate];
  const trim = (gate: Gate) =>
    ((gate.id === 'south' ? MAIN_GATE_WALL_HALF_SPAN : gate.width / 2) + 0.65 + (WALL_THICKNESS / 2) * Math.sin(wallStep / 2)) /
    Math.cos(wallStep / 2);

  const from = -chord / 2 + (startGate ? trim(startGate) : -join);
  const to = chord / 2 - (endGate ? trim(endGate) : -join);
  const shift = (from + to) / 2;
  return {
    x: radius * Math.sin(angle) + shift * Math.cos(angle),
    z: radius * Math.cos(angle) - shift * Math.sin(angle),
    yaw,
    length: to - from,
  };
});

export const WATCHTOWERS = Array.from({ length: 16 }, (_, index) => {
  const angle = (index + 0.5) * turn / 16;
  return { x: CITY_RADIUS * Math.sin(angle), z: CITY_RADIUS * Math.cos(angle), dome: index % 3 === 0 };
});
