import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BUILD_ITEM_BY_ID,
  placementRejection,
  QUALITY_PRESETS,
  type BuildItemId,
  type PlacedObject,
} from '@mirbozor/game-core';
import { signTexture } from './textures';
import { useBuild } from '@/store/build';
import { useSettings } from '@/store/settings';
import { buildAim, playerRuntime } from './runtime';

function Kiosk({ shadows }: { shadows: boolean }) {
  const sign = useMemo(() => signTexture("MIRBOZOR", "DO'KON"), []);
  return (
    <group>
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow={shadows}>
        <boxGeometry args={[4.2, 0.16, 3]} />
        <meshStandardMaterial color="#6B665C" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.25, -1.35]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[3.9, 2.3, 0.12]} />
        <meshStandardMaterial color="#1F6E68" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.55, 1.15]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[3.9, 0.85, 0.5]} />
        <meshStandardMaterial color="#7A5A3A" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.0, 1.15]} castShadow={shadows}>
        <boxGeometry args={[4.0, 0.08, 0.6]} />
        <meshStandardMaterial color="#8B6A45" roughness={0.7} />
      </mesh>
      {[-1.95, 1.95].map((x) => (
        <mesh key={x} position={[x, 1.45, 1.4]} castShadow={shadows}>
          <boxGeometry args={[0.12, 2.9, 0.12]} />
          <meshStandardMaterial color="#4E3A26" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 2.95, 0]} castShadow={shadows}>
        <boxGeometry args={[4.4, 0.12, 3.3]} />
        <meshStandardMaterial color="#3A4048" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.62, 1.6]} rotation={[-0.32, 0, 0]} castShadow={shadows}>
        <boxGeometry args={[4.4, 0.05, 1.3]} />
        <meshStandardMaterial color="#17A39B" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.2, 1.46]}>
        <planeGeometry args={[2.6, 0.65]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
      {[-1.35, -0.45, 0.45, 1.35].map((x) => (
        <mesh key={x} position={[x, 1.18, 1.15]} castShadow={shadows}>
          <boxGeometry args={[0.5, 0.26, 0.4]} />
          <meshStandardMaterial color="#D9B382" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Table({ shadows }: { shadows: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.88, 0]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[1.8, 0.09, 1]} />
        <meshStandardMaterial color="#8B6A45" roughness={0.8} />
      </mesh>
      {[
        [-0.78, -0.38],
        [0.78, -0.38],
        [-0.78, 0.38],
        [0.78, 0.38],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.42, z]} castShadow={shadows}>
          <boxGeometry args={[0.09, 0.84, 0.09]} />
          <meshStandardMaterial color="#6B4A32" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0.35, 0.99, 0.05]} castShadow={shadows}>
        <cylinderGeometry args={[0.13, 0.15, 0.14, 10]} />
        <meshStandardMaterial color="#C9A227" roughness={0.6} />
      </mesh>
    </group>
  );
}

function Bench({ shadows }: { shadows: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.46, 0]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[2.2, 0.1, 0.55]} />
        <meshStandardMaterial color="#7A5A3A" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.78, -0.24]} castShadow={shadows}>
        <boxGeometry args={[2.2, 0.42, 0.09]} />
        <meshStandardMaterial color="#7A5A3A" roughness={0.85} />
      </mesh>
      {[-0.85, 0.85].map((x) => (
        <mesh key={x} position={[x, 0.23, 0]} castShadow={shadows}>
          <boxGeometry args={[0.1, 0.46, 0.46]} />
          <meshStandardMaterial color="#3E3A34" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Fir({ shadows }: { shadows: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} castShadow={shadows}>
        <cylinderGeometry args={[0.16, 0.24, 1.1, 8]} />
        <meshStandardMaterial color="#5A4632" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow={shadows}>
        <coneGeometry args={[1.05, 1.5, 9]} />
        <meshStandardMaterial color="#3F6636" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 2.25, 0]} castShadow={shadows}>
        <coneGeometry args={[0.82, 1.3, 9]} />
        <meshStandardMaterial color="#4E7A45" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 2.9, 0]} castShadow={shadows}>
        <coneGeometry args={[0.58, 1.1, 9]} />
        <meshStandardMaterial color="#5C8A4F" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function Arch({ shadows }: { shadows: boolean }) {
  return (
    <group>
      {[-1.78, 1.78].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 1.5, 0]} castShadow={shadows} receiveShadow>
            <boxGeometry args={[0.42, 3, 0.7]} />
            <meshStandardMaterial color="#54636F" roughness={0.85} />
          </mesh>
          <mesh position={[0, 3.08, 0]} castShadow={shadows}>
            <boxGeometry args={[0.56, 0.2, 0.86]} />
            <meshStandardMaterial color="#C9A227" roughness={0.4} metalness={0.5} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.2, 0]} castShadow={shadows}>
        <boxGeometry args={[4, 0.36, 0.82]} />
        <meshStandardMaterial color="#54636F" roughness={0.85} />
      </mesh>
      <mesh position={[0, 3.62, 0]}>
        <boxGeometry args={[4.1, 0.06, 0.06]} />
        <meshStandardMaterial color="#E4C892" emissive="#C9A227" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 2.62, 0.42]}>
        <planeGeometry args={[2.4, 0.55]} />
        <meshBasicMaterial map={signTexture('ARKA', 'MIRBOZOR')} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function BuildItemModel({ itemId, shadows }: { itemId: BuildItemId; shadows: boolean }) {
  switch (itemId) {
    case 'dokon':
      return <Kiosk shadows={shadows} />;
    case 'stol':
      return <Table shadows={shadows} />;
    case 'skameyka':
      return <Bench shadows={shadows} />;
    case 'archa':
      return <Fir shadows={shadows} />;
    case 'arka':
      return <Arch shadows={shadows} />;
    default:
      return null;
  }
}

export function PlacedObjects() {
  const placed = useBuild((state) => state.placed);
  const shadows = useSettings((state) => QUALITY_PRESETS[state.quality].shadows);

  return (
    <group>
      {placed.map((entry: PlacedObject) => (
        <group key={entry.id} position={[entry.x, 0, entry.z]} rotation={[0, entry.rotY + Math.PI, 0]}>
          <BuildItemModel itemId={entry.itemId} shadows={shadows} />
        </group>
      ))}
    </group>
  );
}

export function BuildGhost() {
  const mode = useBuild((state) => state.mode);
  const selected = useBuild((state) => state.selected);
  const rotation = useBuild((state) => state.rotation);
  const placed = useBuild((state) => state.placed);
  const group = useRef<THREE.Group>(null);
  const item = BUILD_ITEM_BY_ID[selected];
  const solidMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#4CC3BA', transparent: true, opacity: 0.22, depthWrite: false }),
    [],
  );
  const wireMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#4CC3BA', wireframe: true, transparent: true, opacity: 0.8 }),
    [],
  );
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#4CC3BA', transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
    [],
  );

  useFrame(() => {
    if (!mode || !group.current) return;
    const distance = 4.8;
    const x = playerRuntime.x - Math.sin(playerRuntime.camYaw) * distance;
    const z = playerRuntime.z - Math.cos(playerRuntime.camYaw) * distance;

    group.current.position.set(x, 0, z);
    group.current.rotation.y = rotation + Math.PI;

    const reason = placementRejection(selected, x, z, rotation, placed, {
      x: playerRuntime.x,
      z: playerRuntime.z,
      radius: 0.9,
    });
    const valid = reason === null;
    const color = valid ? '#4CC3BA' : '#E06C5A';
    solidMat.color.set(color);
    wireMat.color.set(color);
    ringMat.color.set(color);

    buildAim.x = x;
    buildAim.z = z;
    buildAim.rotY = rotation;
    buildAim.valid = valid;
  });

  if (!mode) return null;

  return (
    <group ref={group}>
      <mesh position={[0, item.height / 2, 0]} material={solidMat}>
        <boxGeometry args={[item.width, item.height, item.depth]} />
      </mesh>
      <mesh position={[0, item.height / 2, 0]} material={wireMat}>
        <boxGeometry args={[item.width, item.height, item.depth]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={ringMat}>
        <ringGeometry args={[Math.max(item.width, item.depth) / 2 - 0.06, Math.max(item.width, item.depth) / 2, 36]} />
      </mesh>
    </group>
  );
}
