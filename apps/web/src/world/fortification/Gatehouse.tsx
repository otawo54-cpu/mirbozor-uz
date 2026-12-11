import { Detailed } from '@react-three/drei';
import { ExtrudeGeometry, MeshStandardMaterial, Shape } from 'three';
import { ceramic, domeGeometry, MasonryBatch, masonryMaterial, towerGeometry, type Piece } from './Masonry';
import { GATES, gateTowerOffsets, type Gate } from './layout';
import { towerPieces } from './WatchTowers';
function archHeight(gate: Gate, fraction: number) {
  const distance = Math.abs(fraction);
  return gate.spring + gate.rise * (1 - 0.55 * distance - 0.45 * distance ** 3);
}

function archPoints(gate: Gate, inset = 0) {
  return Array.from({ length: 25 }, (_, index) => {
    const fraction = index / 12 - 1;
    return [(gate.width / 2 + inset) * fraction, archHeight(gate, fraction) + inset] as const;
  });
}

function extrude(shape: Shape, depth: number) {
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false, steps: 1 }).translate(0, 0, -depth / 2);
}

function gateGeometry(gate: Gate) {
  const opening = archPoints(gate);
  const facade = new Shape();
  facade.moveTo(...opening[0]);
  opening.slice(1).forEach((point) => facade.lineTo(...point));
  facade.lineTo(gate.width / 2, gate.height);
  facade.lineTo(-gate.width / 2, gate.height);
  facade.closePath();

  const ribbon = new Shape();
  const outline = archPoints(gate, 0.65).reverse();
  ribbon.moveTo(...opening[0]);
  opening.slice(1).forEach((point) => ribbon.lineTo(...point));
  outline.forEach((point) => ribbon.lineTo(...point));
  ribbon.closePath();

  return { facade: extrude(facade, gate.depth), ribbon: extrude(ribbon, 0.22) };
}

const facadeMaterial = masonryMaterial('#b97d48');
const ribbonMaterial = new MeshStandardMaterial({ color: '#087F9C', roughness: 0.58, metalness: 0.06 });
const signTileColors = ['#064B70', '#087F9C', '#C79A4A'];

const secondaryGeometry = gateGeometry(GATES[1]);

function createGate(gate: Gate) {
  const half = gate.width / 2;
  const width = gate.width + gate.pier * 2;
  const edge = gate.depth / 2;
  const stone: Piece[] = [[0, gate.height - 0.31, 0, width + 0.5, 0.62, gate.depth + 0.58, '#d3a277']];
  const tile: Piece[] = [];
  const pattern: Piece[] = [];

  for (const side of [-1, 1]) {
    const pierX = side * (half + gate.pier / 2);
    stone.push([pierX, gate.height / 2, 0, gate.pier, gate.height, gate.depth, '#b7835d']);
    stone.push([pierX, 0.65, 0, gate.pier, 1.3, gate.depth + 0.42, '#9e7255']);

    const z = side * (edge + 0.08);
    const baseline = gate.height - 2.55;
    tile.push([0, baseline, z, width - 2.5, 1.15, 0.18, '#064B70']);
    tile.push([0, baseline + 0.95, z, width - 2.3, 0.14, 0.17, '#C79A4A']);
    for (const jamb of [-1, 1]) {
      tile.push([jamb * (half + 1.75), (baseline + 1) / 2, z, 0.74, baseline - 1, 0.18, '#0A6285']);
      tile.push([jamb * (half + 2.47), (baseline + 1) / 2, z, 0.15, baseline - 1, 0.16, '#D4A64C']);
      for (let y = 2; y < baseline - 0.5; y += 2.2) {
        pattern.push([jamb * (half + 1.75), y, z + side * 0.11, 0.48, 0.48, 0.08, '#0C7E9B', 0, Math.PI / 4]);
      }
    }
    for (let x = -half - 1; x <= half + 1; x += 1.85) {
      const size = 0.48;
      pattern.push([x, baseline, z + side * 0.11, size, size, 0.08, '#0B7C99', 0, Math.PI / 4]);
    }
  }

  for (let x = -half - 2.5; x <= half + 2.5; x += 2.4) {
    stone.push([x, gate.height + 0.48, 0, 1.22, 0.96, gate.depth - 0.7, '#c28a62']);
  }

  // Arka atrofidagi firuza koshin halqasi — bitta instanced batch ichida.
  const archTrim = archPoints(gate, 0.72);
  for (let i = 0; i < archTrim.length - 1; i += 1) {
    const [x0, y0] = archTrim[i];
    const [x1, y1] = archTrim[i + 1];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const length = Math.hypot(dx, dy);
    const roll = Math.atan2(dy, dx);
    const color = signTileColors[i % signTileColors.length];
    for (const side of [-1, 1]) {
      tile.push([(x0 + x1) / 2, (y0 + y1) / 2, side * (edge + 0.1), length * 1.08, 0.52, 0.16, color, 0, roll]);
    }
  }

  const towerRadius = 3.1;
  const towers = gateTowerOffsets(gate).map((x) => towerPieces(x, 0, 21, towerRadius, true));
  return {
    stone: [...stone, ...towers.flatMap((tower) => tower.trim)],
    tile,
    pattern,
    towers: towers.flatMap((tower) => tower.stone),
    domes: towers.flatMap((tower) => tower.cladding),
  };
}

const secondary = createGate(GATES[1]);

export function Gatehouse({ gate, shadows = false }: { gate: Gate; shadows?: boolean }) {
  const pieces = secondary;
  const geometry = secondaryGeometry;

  return (
    <group name={`${gate.id} gate`} position={[gate.x, 0, gate.z]} rotation-y={gate.yaw}>
      <MasonryBatch pieces={pieces.stone} shadows={shadows} />
      <MasonryBatch pieces={pieces.towers} geometry={towerGeometry} shadows={shadows} />
      <MasonryBatch pieces={pieces.domes} geometry={domeGeometry} material={ceramic} shadows={shadows} />
      <MasonryBatch pieces={pieces.tile} material={ceramic} />
      <mesh geometry={geometry.facade} material={facadeMaterial} castShadow={shadows} receiveShadow={shadows} dispose={null} />
      {[-1, 1].map((side) => (
        <mesh key={side} geometry={geometry.ribbon} material={ribbonMaterial} position-z={side * gate.depth / 2} dispose={null} />
      ))}
      <Detailed distances={[0, 140]}>
        <MasonryBatch pieces={pieces.pattern} material={ceramic} />
        <group />
      </Detailed>
    </group>
  );
}
