// R3F'ning JSX tiplari (mesh, group, ...) shu import orqali yuklanadi —
// modul loyihaning boshqa fayllaridan mustaqil tekshirilishi uchun.
import type {} from '@react-three/fiber';
import { Terrain } from './Terrain';
import { RoadNetwork } from './RoadNetwork';
import { CentralPlaza } from './CentralPlaza';

export interface WorldFoundationProps {
  /** Yer chunk'i o'lchami (m) — default 500. */
  terrainChunkSize?: number;
  /** Ko'cha tarmog'ini ko'rsatish (debug uchun o'chirish mumkin). */
  showRoads?: boolean;
  /** Markaziy maydonni ko'rsatish. */
  showPlaza?: boolean;
  receiveShadow?: boolean;
}

/**
 * MIRBOZOR CITY — 1-bosqich: dunyo poydevori.
 *
 * Faqat yer, ko'chalar, markaziy maydon va hudud ma'lumotlari.
 * Bino, devor, darvoza, minora, NPC va savdo bu modulda YO'Q.
 *
 * Umumiy sahnaga ulash: `src/world/foundation/INTEGRATION.md`.
 */
export function WorldFoundation({
  terrainChunkSize,
  showRoads = true,
  showPlaza = true,
  receiveShadow = true,
}: WorldFoundationProps) {
  return (
    <group name="world-foundation">
      <Terrain chunkSize={terrainChunkSize} receiveShadow={receiveShadow} />
      {showRoads && <RoadNetwork receiveShadow={receiveShadow} />}
      {showPlaza && <CentralPlaza receiveShadow={receiveShadow} />}
    </group>
  );
}

export default WorldFoundation;
