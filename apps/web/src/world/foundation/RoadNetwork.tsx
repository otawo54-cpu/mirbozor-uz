import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { FlatSurfaceBuilder } from './geometry';
import { STREETS, STREET_COURTS, type Street, type StreetKind } from './streetLayout';
import { getGroundHeightAt } from './worldConfig';
import { cobblestoneTexture, streetEarthTexture } from './worldTextures';

const layers = {
  lane: { y: 0.045, tint: '#B89B76' },
  local: { y: 0.066, tint: '#C1A98C' },
  ring: { y: 0.087, tint: '#D1C4AA' },
  trade: { y: 0.112, tint: '#F4EBDD' },
} satisfies Record<StreetKind, { y: number; tint: string }>;

function ribbon(builder: FlatSurfaceBuilder, street: Street, walkways: boolean) {
  const { samples } = street;
  const closed = street.kind === 'ring';
  const section = (index: number) => {
    const point = samples[index];
    const previous = samples[index === 0 ? (closed ? samples.length - 2 : 0) : index - 1];
    const next = samples[index === samples.length - 1 ? (closed ? 1 : index) : index + 1];
    const dx = next.x - previous.x;
    const dz = next.z - previous.z;
    const length = Math.hypot(dx, dz);
    const half = point.width / 2;
    const inset = Math.min(2.3, half * 0.22) + Math.sin(index * 0.21) * 0.24;
    const offsets = street.kind === 'trade'
      ? [-half, -half + inset, 0, half - inset, half]
      : [-half, 0, half];
    return offsets.map((offset, column) => {
      const x = point.x - dz / length * offset;
      const z = point.z + dx / length * offset;
      const crown = (1 - Math.abs(offset) / half) * 0.018;
      const shade = 0.91 + 0.07 * Math.sin(x * 0.072 + z * 0.051) +
        (column === 0 || column === offsets.length - 1 ? -0.08 : 0);
      return { x, z, shade, y: getGroundHeightAt(x, z) + layers[street.kind].y + crown };
    });
  };

  let previous = section(0);
  for (let index = 1; index < samples.length; index += 1) {
    const next = section(index);
    for (let column = 1; column < next.length; column += 1) {
      const edge = column === 1 || column === next.length - 1;
      if (street.kind === 'trade' && edge !== walkways) continue;
      builder.addPolygon([previous[column - 1], previous[column], next[column], next[column - 1]]);
    }
    previous = next;
  }
}

export function buildRoadGeometry(kind?: StreetKind, walkways = false): THREE.BufferGeometry {
  const builder = new FlatSurfaceBuilder();
  for (const street of STREETS) {
    if (kind && street.kind !== kind) continue;
    ribbon(builder, street, walkways);
    if (!kind && street.kind === 'trade') ribbon(builder, street, true);
  }
  for (const { center, radius, kind: courtKind } of STREET_COURTS) {
    if (kind && courtKind !== kind) continue;
    const middle = { ...center, y: getGroundHeightAt(center.x, center.z) + layers[courtKind].y + 0.024 };
    const border = Array.from({ length: 20 }, (_, index) => {
      const a = index * Math.PI / 10;
      const r = radius * (0.91 + 0.075 * Math.sin(a * 3 + center.x));
      const x = center.x + Math.cos(a) * r;
      const z = center.z + Math.sin(a) * r;
      return { x, z, y: getGroundHeightAt(x, z) + layers[courtKind].y + 0.024, shade: 0.84 };
    });
    border.forEach((point, index) => builder.addPolygon([middle, point, border[(index + 1) % border.length]]));
  }
  return builder.build();
}

export interface RoadNetworkProps {
  receiveShadow?: boolean;
}

export function RoadNetwork({ receiveShadow = true }: RoadNetworkProps) {
  const surfaces = useMemo(() => [
    ...(['lane', 'local', 'ring', 'trade'] as const).map((kind) => ({
      name: kind,
      geometry: buildRoadGeometry(kind),
      map: kind === 'lane' || kind === 'local' ? streetEarthTexture(kind) : cobblestoneTexture(),
      tint: layers[kind].tint,
    })),
    { name: 'trade-walkways', geometry: buildRoadGeometry('trade', true), map: cobblestoneTexture(), tint: '#B7A183' },
  ], []);
  useEffect(() => () => surfaces.forEach(({ geometry }) => geometry.dispose()), [surfaces]);

  return (
    <group name="foundation-roads">
      {surfaces.map(({ name, geometry, map, tint }) => (
        <mesh key={name} name={'street-' + name} geometry={geometry} receiveShadow={receiveShadow}>
          <meshStandardMaterial map={map} color={tint} vertexColors roughness={0.96} />
        </mesh>
      ))}
    </group>
  );
}

