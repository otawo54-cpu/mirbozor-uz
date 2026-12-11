import { ceramic, domeGeometry, MasonryBatch, towerGeometry, type Piece } from './Masonry';
import { TOWER_HEIGHT, TOWER_RADIUS, WATCHTOWERS } from './layout';

export function towerPieces(x: number, z: number, height: number, radius: number, hasDome: boolean) {
  const shoulder = hasDome ? height - 2.8 : height - 1;
  const stone: Piece[] = [
    [x, shoulder / 2, z, radius, shoulder, radius, '#b7835d'],
    [x, 0.6, z, radius * 1.04, 1.2, radius * 1.04, '#9c6c51'],
    [x, shoulder * 0.61, z, radius * 0.98, 0.32, radius * 0.98, '#a37152'],
    [x, shoulder - 0.68, z, radius, 0.48, radius, '#d0a078'],
    [x, shoulder + 0.15, z, radius * 0.96, 0.85, radius * 0.96, '#0A6F92'],
  ];
  const trim: Piece[] = [];
  const cladding: Piece[] = [];

  for (let index = 0; index < 8; index += 1) {
    const angle = (index * Math.PI) / 4;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    trim.push([x + sin * radius * 0.94, shoulder - 2.35, z + cos * radius * 0.94, 0.29, 1.1, 0.38, '#4f352a', angle]);
    if (!hasDome) {
      trim.push([x + sin * radius * 0.69, height - 0.525, z + cos * radius * 0.69, 0.9, 1.05, 0.76, '#c99469', angle]);
    }
  }
  if (hasDome) cladding.push([x, shoulder + 0.4, z, radius * 0.84, height - shoulder - 0.4, radius * 0.84, '#0A6F92']);

  return { stone, trim, cladding };
}

const towers = WATCHTOWERS.map(({ x, z, dome }) => towerPieces(x, z, TOWER_HEIGHT, TOWER_RADIUS, dome));
const stone = towers.flatMap((tower) => tower.stone);
const trim = towers.flatMap((tower) => tower.trim);
const cladding = towers.flatMap((tower) => tower.cladding);

export function WatchTowers() {
  return (
    <group name="Watchtowers">
      <MasonryBatch pieces={stone} geometry={towerGeometry} />
      <MasonryBatch pieces={trim} />
      <MasonryBatch pieces={cladding} geometry={domeGeometry} material={ceramic} />
    </group>
  );
}
