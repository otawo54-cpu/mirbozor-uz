import { GATES, MAIN_GATE_WALL_HALF_SPAN } from './layout';

export const mainGate = GATES[0];
export const gateSides = [-1, 1] as const;

// The 40 m elevation comprises an 18 m center, two 7 m wings and two 4 m towers.
export const sideOpeningInner = 9;
export const gateHalfWidth = 14.55;
export const sideOpeningWidth = gateHalfWidth - sideOpeningInner;
export const sideOpeningCenter = (sideOpeningInner + gateHalfWidth) / 2;
export const centerHalfWidth = 8.18;
export const centerOpeningHeight = 8.05;
export const centerHeight = 14.65;
export const wingHeight = 12.15;
export const facadeEdge = mainGate.depth / 2;
export const towerRadius = 2;
export const towerOffset = MAIN_GATE_WALL_HALF_SPAN + towerRadius;
export const towerHeight = 17.4;

export const mainGatePiers = gateSides.flatMap((side) => [
  { x: side * (centerHalfWidth + sideOpeningInner) / 2, width: sideOpeningInner - centerHalfWidth, height: centerHeight },
  { x: side * (gateHalfWidth + towerOffset) / 2, width: towerOffset - gateHalfWidth, height: wingHeight },
]);

export const columnBaseWidth = 1.04;
export const columnHeadWidth = 1.13;
export const gateColumns = gateSides.flatMap((side) => gateSides.map((face) => ({
  x: side * 6.88,
  z: face * 2.18,
  face,
})));
