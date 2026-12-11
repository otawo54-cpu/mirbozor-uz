import { CENTRAL_PLAZA } from '@/world/foundation';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import * as THREE from 'three';
import {
  BENCHES,
  FOUNTAIN,
  LAMPS,
  SIGNS,
  STALLS,
  TREES,
  type Quality,
  QUALITY_PRESETS,
} from '@mirbozor/game-core';
import { districtSignTexture } from './textures';
import { playerRuntime } from './runtime';

function Tree({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.26, 2.2, 8]} />
        <meshStandardMaterial color="#5A4632" roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.75, 0]} castShadow>
        <icosahedronGeometry args={[1.25, 0]} />
        <meshStandardMaterial color="#4E7A45" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0.55, 3.35, 0.2]} castShadow>
        <icosahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color="#5C8A4F" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[-0.5, 3.2, -0.3]} castShadow>
        <icosahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial color="#46703E" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

function Bench({ x, z, rotation = 0 }: { x: number; z: number; rotation?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.1, 0.52]} />
        <meshStandardMaterial color="#7A5A3A" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.78, -0.22]} castShadow>
        <boxGeometry args={[2.2, 0.44, 0.09]} />
        <meshStandardMaterial color="#7A5A3A" roughness={0.85} />
      </mesh>
      {[-0.85, 0.85].map((offsetX) => (
        <mesh key={offsetX} position={[offsetX, 0.23, 0]} castShadow>
          <boxGeometry args={[0.1, 0.46, 0.44]} />
          <meshStandardMaterial color="#3E3A34" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Lamp({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.1, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 4.2, 8]} />
        <meshStandardMaterial color="#33404C" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 4.28, 0]}>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial color="#FFF6DA" emissive="#FFE9B0" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}

function Fountain() {
  const water = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!water.current) return;
    water.current.position.y = 0.62 + Math.sin(state.clock.elapsedTime * 1.6) * 0.015;
  });

  return (
    <group position={[FOUNTAIN.x, 0, FOUNTAIN.z]}>
      <mesh position={[0, 0.42, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.2, 4.35, 0.84, 32]} />
        <meshStandardMaterial color="#8B8579" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.86, 0]} castShadow>
        <cylinderGeometry args={[4.32, 4.32, 0.16, 32]} />
        <meshStandardMaterial color="#A09A8C" roughness={0.8} />
      </mesh>
      <mesh ref={water} position={[0, 0.62, 0]}>
        <cylinderGeometry args={[3.9, 3.9, 0.72, 32]} />
        <meshStandardMaterial color="#2E7E8A" roughness={0.15} metalness={0.35} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.52, 1.6, 16]} />
        <meshStandardMaterial color="#948E80" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.4, 0]}>
        <sphereGeometry args={[0.45, 16, 12]} />
        <meshStandardMaterial color="#B7B0A1" roughness={0.7} />
      </mesh>
    </group>
  );
}

function DistrictSign({ x, z, title }: { x: number; z: number; title: string }) {
  const texture = useMemo(() => districtSignTexture(title), [title]);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 2.1, 6]} />
        <meshStandardMaterial color="#3E4A54" roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.15, 0.02]} castShadow>
        <planeGeometry args={[2.1, 0.53]} />
        <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function Environment({ quality, evening = false }: { quality: Quality; evening?: boolean }) {
  const preset = QUALITY_PRESETS[quality];
  const shadows = preset.shadows;
  const sun = useRef<THREE.DirectionalLight>(null);
  const sunTarget = useMemo(() => new THREE.Object3D(), []);

  // Quyosh soya kamerasi o'yinchi atrofida yuradi — shahar markazidan
  // janubiy darvozagacha bo'lgan butun hududda soya to'g'ri tushadi.
  useFrame(() => {
    if (!sun.current) return;
    const x = Math.round(playerRuntime.x / 8) * 8;
    const z = Math.round(playerRuntime.z / 8) * 8;
    sun.current.position.set(x + (evening ? -40 : 26), evening ? 19 : 38, z + 22);
    sun.current.target = sunTarget;
    sunTarget.position.set(x, 0, z);
  });

  return (
    <>
      <color attach="background" args={[evening ? '#a68790' : '#B7C8D2']} />
      <fog attach="fog" args={[evening ? '#ad8d91' : '#C3D2DA', 70, preset.fog]} />

      {preset.sky && (
        <Sky distance={3000} sunPosition={evening ? [-70, 8, 52] : [60, 45, 55]} turbidity={6} rayleigh={0.7} mieCoefficient={0.005} mieDirectionalG={0.85} />
      )}

      <hemisphereLight args={[evening ? '#b0bde2' : '#DCEBF3', '#575044', evening ? .78 : 1.05]} />
      <ambientLight intensity={0.32} />
      <primitive object={sunTarget} />
      <directionalLight
        ref={sun}
        position={[26, 38, 22]}
        intensity={evening ? 1.27 : 2.1}
        color={evening ? '#ffb275' : '#FFF3DE'}
        castShadow={shadows}
        shadow-mapSize-width={preset.shadowMapSize}
        shadow-mapSize-height={preset.shadowMapSize}
        shadow-camera-left={-140}
        shadow-camera-right={140}
        shadow-camera-top={140}
        shadow-camera-bottom={-140}
        shadow-camera-near={1}
        shadow-camera-far={380}
        shadow-bias={-0.0004}
      />

      {/* yer va ko'chalar — WorldFoundation'da */}
      <Fountain />

      {/* daraxtlar va dam olish hududi */}
      {TREES.map((tree) => (
        <Tree key={`tree-${tree.x}-${tree.z}`} x={tree.x} z={tree.z} scale={tree.scale} />
      ))}
      {BENCHES.map((bench) => (
        <Bench key={`bench-${bench.x}-${bench.z}`} x={bench.x} z={bench.z} rotation={bench.rotation} />
      ))}

      {/* yorug'lik ustunlari */}
      {LAMPS.map((lamp) => (
        <Lamp key={`lamp-${lamp.x}-${lamp.z}`} x={lamp.x} z={lamp.z} />
      ))}

      {/* yo'nalish ko'rsatkichlari */}
      {SIGNS.map((sign) => (
        <DistrictSign key={`sign-${sign.x}-${sign.z}`} x={sign.x} z={sign.z} title={sign.title} />
      ))}

      {/* rastalarni ajratuvchi gilamchalar */}
      {STALLS.map((stall) => (
        <mesh
          key={`mat-${stall.id}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[stall.x * 0.82, CENTRAL_PLAZA.pavingY + 0.02, stall.z]}
          receiveShadow
        >
          <planeGeometry args={[2.6, 8]} />
          <meshStandardMaterial color="#7C8A7A" roughness={1} transparent opacity={0.35} />
        </mesh>
      ))}
    </>
  );
}
