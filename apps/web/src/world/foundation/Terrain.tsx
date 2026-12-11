import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { buildGroundChunk } from './geometry';
import { WORLD } from './worldConfig';
import { terrainTexture } from './worldTextures';

export interface TerrainProps {
  /** Bitta chunk o'lchami (m). Kichikroq — yaxshiroq frustum culling, ko'proq mesh. */
  chunkSize?: number;
  receiveShadow?: boolean;
}

/** Shared, shaded terrain in frustum-culled chunks. */
export function Terrain({ chunkSize = WORLD.chunkSize, receiveShadow = true }: TerrainProps) {
  const material = useMemo(() => {
    const texture = terrainTexture();
    return new THREE.MeshStandardMaterial({
      map: texture,
      color: '#FFFFFF',
      vertexColors: true,
      roughness: 0.98,
      metalness: 0,
    });
  }, []);

  const chunks = useMemo(() => {
    const size = Math.max(100, chunkSize);
    const perSide = Math.max(1, Math.ceil(WORLD.size / size));
    const actualSize = WORLD.size / perSide;
    const start = -WORLD.size / 2;
    const list: { key: string; geometry: THREE.BufferGeometry }[] = [];

    for (let row = 0; row < perSide; row += 1) {
      for (let col = 0; col < perSide; col += 1) {
        const minX = start + col * actualSize;
        const minZ = start + row * actualSize;
        list.push({
          key: `chunk-${row}-${col}`,
          geometry: buildGroundChunk(minX, minZ, actualSize),
        });
      }
    }
    return list;
  }, [chunkSize]);

  useEffect(
    () => () => {
      chunks.forEach((chunk) => chunk.geometry.dispose());
      material.dispose();
    },
    [chunks, material],
  );

  return (
    <group name="foundation-terrain">
      {chunks.map((chunk) => (
        <mesh
          key={chunk.key}
          geometry={chunk.geometry}
          material={material}
          receiveShadow={receiveShadow}
          castShadow={false}
        />
      ))}
    </group>
  );
}
