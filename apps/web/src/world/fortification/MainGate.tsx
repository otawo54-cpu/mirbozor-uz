import { Detailed } from '@react-three/drei';
import { ExtrudeGeometry, MeshStandardMaterial, Shape } from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import serif from 'three/examples/fonts/optimer_bold.typeface.json';
import { ceramic, domeGeometry, MasonryBatch, masonryMaterial, towerGeometry, type Piece } from './Masonry';
import { createGateSignMaterial, SIGN_HEIGHT, SIGN_WIDTH } from './gateSign';
import {
  centerHalfWidth, centerHeight, centerOpeningHeight, columnBaseWidth, columnHeadWidth, facadeEdge, gateColumns, gateHalfWidth, gateSides,
  mainGate, mainGatePiers, sideOpeningCenter, sideOpeningInner, sideOpeningWidth, towerHeight, towerOffset, towerRadius, wingHeight,
} from './mainGateLayout';

const brick = '#B97D48';
const sandstone = '#D7B07A';
const blue = '#0B4F6C';
const turquoise = '#138A9E';
const gold = '#D8B25A';
const cream = '#F2DFB2';
const wood = '#7A5533';

const brickMaterial = masonryMaterial(brick);
const trimMaterial = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 });
const letterMaterial = new MeshStandardMaterial({ color: cream, roughness: 0.79 });
const goldMaterial = new MeshStandardMaterial({ color: gold, roughness: 0.82 });
const lampMaterial = new MeshStandardMaterial({ color: '#ffd495', emissive: '#ba5f22', emissiveIntensity: 0.65, roughness: 0.85 });

const spring = 6.65;
const rise = 2.36;
const archHalf = sideOpeningWidth / 2;
const plaqueY = 10.65;
const fasciaY = centerOpeningHeight + 0.36;
const corniceBandY = centerHeight - 0.69;
const plaqueZ = facadeEdge + 0.45;

function archProfile(segments: number) {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const t = i * 2 / segments - 1;
    const distance = Math.abs(t);
    return [t * archHalf, spring + rise * (1 - 0.35 * distance - 0.65 * distance ** 2)] as const;
  });
}

const arch = archProfile(16);
const archTrim = arch.map(([x, y]) => [
  x * (archHalf + 0.2) / archHalf,
  y + 0.2 * (1 - Math.abs(x) / archHalf),
] as const);
const spandrel = new Shape();
spandrel.moveTo(...arch[0]);
arch.slice(1).forEach((point) => spandrel.lineTo(...point));
spandrel.lineTo(archHalf, wingHeight);
spandrel.lineTo(-archHalf, wingHeight);
spandrel.closePath();
const archGeometry = new ExtrudeGeometry(spandrel, {
  depth: mainGate.depth, steps: 1, bevelEnabled: false,
}).translate(0, 0, -facadeEdge);

const font = new FontLoader().parse(serif);
const letters = new ExtrudeGeometry(font.generateShapes('MIRBOZOR', 1), {
  depth: 0.11, steps: 1, curveSegments: 4, bevelEnabled: false,
});
letters.computeBoundingBox();
const bounds = letters.boundingBox!;
const letterScale = 12.25 / (bounds.max.x - bounds.min.x);
letters.translate(-(bounds.min.x + bounds.max.x) / 2, -(bounds.min.y + bounds.max.y) / 2, 0);
letters.scale(letterScale, letterScale, 1);

const tiles: Piece[] = [];
const ornaments: Piece[] = [];
const timber: Piece[] = [];
const lanternFrames: Piece[] = [];
const lanternGlass: Piece[] = [];
const shafts: Piece[] = [];
const domes: Piece[] = [];

const masonry: Piece[] = mainGatePiers.map(({ x, width, height }) =>
  [x, height / 2, 0, width, height, mainGate.depth, brick],
);
masonry.push([0, (centerHeight + centerOpeningHeight) / 2, 0, centerHalfWidth * 2, centerHeight - centerOpeningHeight, mainGate.depth, brick]);

const stone: Piece[] = [
  [0, centerHeight - 0.14, 0, sideOpeningInner * 2 + 0.44, 0.36, mainGate.depth + 0.44, sandstone],
  [0, centerHeight - 0.52, 0, sideOpeningInner * 2 + 0.2, 0.21, mainGate.depth + 0.22, '#AF754A'],
];

for (let i = -5; i <= 5; i += 1) {
  for (const face of gateSides) {
    masonry.push([i * 1.63, centerHeight + 0.37, face * (facadeEdge - 0.63), 0.95, 0.74, 0.9, brick]);
  }
}

for (let i = -5; i <= 5; i += 1) {
  timber.push([i * 1.46, centerOpeningHeight - 0.11, 0, 0.15, 0.22, mainGate.depth, wood]);
}
timber.push([0, centerOpeningHeight - 0.025, 0, centerHalfWidth * 2, 0.05, mainGate.depth, '#64452E']);

for (const side of gateSides) {
  const wingWidth = towerOffset - towerRadius + 0.6 - sideOpeningInner;
  const wingX = side * (sideOpeningInner + wingWidth / 2);
  const towerX = side * towerOffset;
  const shoulder = towerHeight - 2.25;

  stone.push([wingX, wingHeight - 0.18, 0, wingWidth, 0.37, mainGate.depth + 0.45, sandstone]);
  for (let i = 0; i < 4; i += 1) {
    for (const face of gateSides) {
      masonry.push([side * (sideOpeningInner + 0.72 + i * 1.52), wingHeight + 0.28, face * (facadeEdge - 0.62), 0.86, 0.56, 0.9, brick]);
    }
  }

  shafts.push(
    [towerX, shoulder / 2, 0, towerRadius, shoulder, towerRadius, brick],
    [towerX, 0.52, 0, towerRadius * 1.04, 1.04, towerRadius * 1.04, '#A16A43'],
    [towerX, 1.15, 0, towerRadius, 0.3, towerRadius, sandstone],
    [towerX, shoulder - 1.63, 0, towerRadius * 0.946, 0.36, towerRadius * 0.946, sandstone],
    [towerX, shoulder - 0.85, 0, towerRadius * 0.99, 0.4, towerRadius * 0.99, blue],
    [towerX, shoulder - 0.34, 0, towerRadius * 1.02, 0.6, towerRadius * 1.02, sandstone],
    [towerX, shoulder + 0.09, 0, towerRadius * 0.92, 0.36, towerRadius * 0.92, '#A76F49'],
  );
  domes.push([towerX, shoulder + 0.22, 0, towerRadius * 0.93, 2.03, towerRadius * 0.93, '#137F9A']);
  stone.push([towerX, towerHeight + 0.38, 0, 0.19, 0.76, 0.19, gold, Math.PI / 4]);

  for (let index = 0; index < 8; index += 1) {
    const angle = index * Math.PI / 4;
    const radius = towerRadius * 0.93;
    ornaments.push([towerX + Math.sin(angle) * radius, shoulder - 2.68, Math.cos(angle) * radius, 0.24, 1.12, 0.16, '#513420', angle]);
  }

  for (const face of gateSides) {
    const faceZ = face * (facadeEdge + 0.07);
    const tileZ = faceZ + face * 0.14;
    const wingBandY = wingHeight - 1.32;
    tiles.push(
      [wingX, wingBandY, faceZ, wingWidth - 0.24, 0.92, 0.16, blue],
      [side * (sideOpeningInner - 0.2), spring / 2, tileZ, 0.32, spring, 0.13, turquoise],
      [side * (gateHalfWidth + 0.2), spring / 2, tileZ, 0.32, spring, 0.13, turquoise],
    );
    stone.push([wingX, wingBandY - 0.57, faceZ, wingWidth, 0.1, 0.26, gold]);

    const archX = side * sideOpeningCenter;
    for (let i = 0; i < archTrim.length - 1; i += 1) {
      const [x0, y0] = archTrim[i];
      const [x1, y1] = archTrim[i + 1];
      const dx = x1 - x0;
      const dy = y1 - y0;
      const roll = Math.atan2(dy, dx);
      const x = archX + (x0 + x1) / 2;
      const y = (y0 + y1) / 2;
      tiles.push([x, y, tileZ, Math.hypot(dx, dy) * 1.11, 0.39, 0.14, i % 2 ? turquoise : '#187F90', 0, roll]);
      ornaments.push([x, y + 0.04, tileZ + face * 0.08, 0.12, 0.12, 0.04, gold, 0, roll + Math.PI / 4]);
    }

    for (let i = -2; i <= 2; i += 1) {
      const x = wingX + i * 1.22;
      ornaments.push([x, wingBandY, tileZ, 0.39, 0.39, 0.1, gold, 0, Math.PI / 4]);
      ornaments.push([x, wingBandY, tileZ + face * 0.07, 0.22, 0.22, 0.05, turquoise, 0, Math.PI / 4]);
    }

    // Lantern brackets stay above the walking area and outside the openings.
    const lampX = side * (gateHalfWidth + 0.82);
    const lampZ = face * (facadeEdge + 0.68);
    const lampY = 4.12;
    lanternGlass.push([lampX, lampY, lampZ, 0.36, 0.52, 0.36, '#EAB166']);
    lanternFrames.push(
      [lampX, lampY + 0.35, lampZ, 0.56, 0.21, 0.56, '#5E3E28'],
      [lampX, lampY - 0.31, lampZ, 0.49, 0.11, 0.49, '#5E3E28'],
      [lampX, lampY + 0.59, face * (facadeEdge + 0.35), 0.09, 0.09, 0.79, wood],
      [lampX, lampY + 0.51, lampZ, 0.07, 0.28, 0.07, wood],
    );
    for (const x of gateSides) {
      for (const z of gateSides) {
        lanternFrames.push([lampX + x * 0.21, lampY, lampZ + z * 0.21, 0.055, 0.6, 0.055, wood]);
      }
    }
  }
}

for (const face of gateSides) {
  const z = face * (facadeEdge + 0.19);
  tiles.push([0, plaqueY, face * (facadeEdge + 0.2), SIGN_WIDTH + 0.15, SIGN_HEIGHT + 0.18, 0.48, blue]);
  stone.push([0, fasciaY - 0.22, z, sideOpeningInner * 2, 0.35, 0.53, sandstone]);
  tiles.push([0, fasciaY + 0.15, z, sideOpeningInner * 2, 0.63, 0.42, blue]);
  tiles.push([0, corniceBandY, z, sideOpeningInner * 2, 0.77, 0.42, blue]);
  stone.push(
    [0, plaqueY + SIGN_HEIGHT / 2 + 0.07, face * plaqueZ, SIGN_WIDTH + 0.26, 0.14, 0.26, gold],
    [0, plaqueY - SIGN_HEIGHT / 2 - 0.07, face * plaqueZ, SIGN_WIDTH + 0.26, 0.14, 0.26, gold],
  );
  for (const side of gateSides) {
    stone.push([side * (SIGN_WIDTH / 2 + 0.06), plaqueY, face * plaqueZ, 0.13, SIGN_HEIGHT, 0.26, gold]);
  }
  for (let i = -9; i <= 9; i += 1) {
    const x = i * 0.9;
    ornaments.push([x, fasciaY + 0.15, face * (facadeEdge + 0.43), 0.27, 0.27, 0.1, gold, 0, Math.PI / 4]);
    ornaments.push([x, corniceBandY, face * (facadeEdge + 0.43), 0.33, 0.33, 0.1, gold, 0, Math.PI / 4]);
  }
}

const columns: Piece[] = [];
for (const { x, z, face } of gateColumns) {
  columns.push(
    [x, 0.25, z, columnBaseWidth, 0.5, columnBaseWidth, '#BA8E5D'],
    [x, 0.55, z, 0.88, 0.18, 0.88, sandstone],
    [x, (centerOpeningHeight + 0.1) / 2, z, 0.72, centerOpeningHeight - 1.16, 0.72, sandstone],
    [x, centerOpeningHeight - 0.52, z, 0.88, 0.33, 0.88, '#C69763'],
    [x, centerOpeningHeight - 0.24, z, 1, 0.28, 1, sandstone],
    [x, centerOpeningHeight - 0.065, z, columnHeadWidth, 0.19, columnHeadWidth, '#C69763'],
  );
  for (const direction of gateSides) {
    const carvedZ = z + direction * 0.372;
    for (const offset of [-0.24, 0.24]) {
      columns.push([x + offset, 3.98, carvedZ, 0.055, 6.43, 0.047, '#C29665']);
    }
    tiles.push([x, 4.03, carvedZ, 0.25, 5.92, 0.055, blue]);
    for (let y = 1.42; y < 6.9; y += 0.52) {
      ornaments.push([x, y, carvedZ + direction * 0.044, 0.19, 0.19, 0.035, gold, 0, Math.PI / 4]);
    }
  }
  timber.push([x, centerOpeningHeight + 0.04, z + face * 0.11, columnHeadWidth + 0.21, 0.22, 1.64, wood]);
}

function logoArch(radius: number, thickness: number, base: number, crown: number) {
  const shape = new Shape();
  shape.moveTo(-radius, base);
  shape.lineTo(-radius, crown);
  shape.absarc(0, crown, radius, Math.PI, 0, true);
  shape.lineTo(radius, base);
  shape.lineTo(radius - thickness, base);
  shape.lineTo(radius - thickness, crown);
  shape.absarc(0, crown, radius - thickness, 0, Math.PI, false);
  shape.lineTo(-radius + thickness, base);
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth: 0.095, steps: 1, curveSegments: 10, bevelEnabled: false });
}

const logoOuter = logoArch(0.77, 0.135, -0.71, 0.05);
const logoInner = logoArch(0.46, 0.075, -0.71, 0);
const logoStone: Piece[] = [
  [0, 0, -0.245, 2.1, 2.1, 0.48, blue],
  [0, -0.74, 0.05, 1.77, 0.11, 0.12, gold],
  [0, 0.31, 0.05, 0.09, 0.38, 0.12, cream],
  [0, 0.73, 0.05, 0.14, 0.14, 0.12, cream, 0, Math.PI / 4],
];
const stonework = [...stone, ...columns];
const logoTeal = new MeshStandardMaterial({ color: turquoise, roughness: 0.8 });

export function MainGate({ shadows = false }: { shadows?: boolean }) {
  return (
    <group name="MIRBOZOR main gate" position={[mainGate.x, 0, mainGate.z]} rotation-y={mainGate.yaw} dispose={null}>
      <MasonryBatch pieces={masonry} shadows={shadows} />
      <MasonryBatch pieces={stonework} material={trimMaterial} shadows={shadows} />
      <MasonryBatch pieces={shafts} geometry={towerGeometry} shadows={shadows} />
      <MasonryBatch pieces={domes} geometry={domeGeometry} material={ceramic} shadows={shadows} />
      <MasonryBatch pieces={tiles} material={ceramic} />
      <MasonryBatch pieces={timber} material={trimMaterial} />
      {gateSides.map((side) => (
        <mesh key={side} position-x={side * sideOpeningCenter} geometry={archGeometry} material={brickMaterial} castShadow={shadows} receiveShadow={shadows} />
      ))}
      {gateSides.map((face) => (
        <group key={face} name="MIRBOZOR plaque and seal" position={[0, plaqueY, face * plaqueZ]} rotation-y={face === 1 ? 0 : Math.PI}>
          <mesh material={createGateSignMaterial()}>
            <planeGeometry args={[SIGN_WIDTH, SIGN_HEIGHT]} />
          </mesh>
          <mesh name="MIRBOZOR raised lettering" geometry={letters} material={letterMaterial} position-z={0.045} />
          <group name="MIRBOZOR logo" position={[0, 2.64, 0.015]} scale={0.72}>
            <MasonryBatch pieces={logoStone} material={trimMaterial} />
            <mesh geometry={logoOuter} material={goldMaterial} />
            <mesh geometry={logoInner} material={logoTeal} />
          </group>
        </group>
      ))}
      <Detailed distances={[0, 115]}>
        <group>
          <MasonryBatch pieces={ornaments} material={trimMaterial} />
          <MasonryBatch pieces={lanternFrames} material={trimMaterial} />
          <MasonryBatch pieces={lanternGlass} material={lampMaterial} />
        </group>
        <group />
      </Detailed>
    </group>
  );
}
