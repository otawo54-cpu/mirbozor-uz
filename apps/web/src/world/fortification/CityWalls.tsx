import { MasonryBatch, type Piece } from './Masonry';
import { GATES, WALL_HEIGHT, WALL_SEGMENTS, WALL_THICKNESS } from './layout';

const wallColors = ['#ab7755', '#b7835c', '#bc8963', '#b17d58'];
const sectors: Piece[][] = GATES.map(() => []);

WALL_SEGMENTS.forEach(({ x, z, yaw, length }, index) => {
  const pieces = sectors[Math.floor(index / (WALL_SEGMENTS.length / sectors.length))];
  const add = (offset: number, y: number, width: number, height: number, depth: number, color: string) => {
    pieces.push([x + Math.cos(yaw) * offset, y, z - Math.sin(yaw) * offset, width, height, depth, color, yaw]);
  };

  add(0, (WALL_HEIGHT - 1.25) / 2, length, WALL_HEIGHT - 1.25, WALL_THICKNESS, wallColors[index % wallColors.length]);
  add(0, 0.55, length - 0.12, 1.1, 3.22, '#a37a5e');
  add(0, 4.4, length - 0.12, 0.2, 3.04, '#946549');
  add(0, 9.0, length - 0.12, 0.23, 3.05, '#9c694a');
  add(0, 12.55, length - 0.12, 0.42, 3.2, '#c59670');

  const teeth = Math.floor(length / 3.6);
  for (let tooth = 0; tooth < teeth; tooth += 1) {
    const offset = ((tooth + 0.5) / teeth - 0.5) * length;
    add(offset, WALL_HEIGHT - 0.625, 1.55, 1.25, 2.2, wallColors[(index + tooth) % wallColors.length]);
  }
});

export function CityWalls() {
  return <group name="City walls">{sectors.map((pieces, index) => <MasonryBatch key={index} pieces={pieces} />)}</group>;
}
