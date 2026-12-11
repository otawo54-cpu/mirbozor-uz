import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CENTRAL_PLAZA } from './worldConfig';
import { plazaTexture } from './worldTextures';

export interface CentralPlazaProps {
  receiveShadow?: boolean;
}

/**
 * Markaziy ochiq maydon (radius 110 m).
 *
 * Hozircha bo'sh: masjid, favvora, rasta yoki bino yo'q — keyingi bosqich
 * qurilishi uchun tekis maydon qoldirilgan. Faqat yotiq tosh yotqizma va
 * chekka chizig'i bor (balandligi yo'q, shuning uchun to'siq kerak emas).
 */
export function CentralPlaza({ receiveShadow = true }: CentralPlazaProps) {
  const texture = useMemo(() => plazaTexture(), []);

  const surface = useMemo(
    () => new THREE.CircleGeometry(CENTRAL_PLAZA.radius, CENTRAL_PLAZA.segments),
    [],
  );

  const edge = useMemo(() => {
    const radius = CENTRAL_PLAZA.radius;
    return new THREE.RingGeometry(radius - 2.2, radius, CENTRAL_PLAZA.segments);
  }, []);

  useEffect(
    () => () => {
      surface.dispose();
      edge.dispose();
    },
    [surface, edge],
  );

  return (
    <group name="foundation-central-plaza">
      <mesh
        geometry={surface}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, CENTRAL_PLAZA.pavingY, 0]}
        receiveShadow={receiveShadow}
      >
        <meshStandardMaterial
          map={texture}
          roughness={0.92}
          metalness={0}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      <mesh
        geometry={edge}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, CENTRAL_PLAZA.pavingY + 0.006, 0]}
      >
        <meshStandardMaterial
          color="#6F6656"
          roughness={0.95}
          metalness={0}
          polygonOffset
          polygonOffsetFactor={-4}
          polygonOffsetUnits={-4}
        />
      </mesh>
    </group>
  );
}
