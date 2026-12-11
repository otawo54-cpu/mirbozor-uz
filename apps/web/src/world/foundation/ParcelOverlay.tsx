import { useEffect, useMemo } from 'react';
import { BufferGeometry, Float32BufferAttribute, Color } from 'three';
import { BUILDING_PARCELS, PARCEL_COLORS } from './DistrictLayout';
import { getGroundHeightAt } from './worldConfig';

export function ParcelOverlay() {
  const geometry = useMemo(() => {
    const positions: number[] = [];
    const colors: number[] = [];
    for (const { use, polygon } of BUILDING_PARCELS) {
      const color = new Color(PARCEL_COLORS[use]);
      polygon.forEach((start, i) => {
        const end = polygon[(i + 1) % polygon.length];
        const steps = Math.ceil(Math.hypot(end.x - start.x, end.z - start.z) / 4);
        for (let step = 0; step < steps; step += 1) {
          for (const t of [step / steps, (step + 1) / steps]) {
            const x = start.x + (end.x - start.x) * t;
            const z = start.z + (end.z - start.z) * t;
            positions.push(x, getGroundHeightAt(x, z) + 0.12, z);
            colors.push(color.r, color.g, color.b);
          }
        }
      });
    }
    const buffer = new BufferGeometry();
    buffer.setAttribute('position', new Float32BufferAttribute(positions, 3));
    buffer.setAttribute('color', new Float32BufferAttribute(colors, 3));
    return buffer;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineSegments name="reserved-city-parcels" geometry={geometry}>
      <lineBasicMaterial vertexColors toneMapped={false} />
    </lineSegments>
  );
}

