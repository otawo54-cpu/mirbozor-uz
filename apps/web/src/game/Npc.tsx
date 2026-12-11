import { LOCAL_STREETS, TRADE_STREETS } from '@/world/foundation/streetLayout';
import { getGroundHeightAt, WORLD } from '@/world/foundation/worldConfig';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

import { moveWithCollision } from '@mirbozor/game-core';
import * as THREE from 'three';
import { Humanoid, type Headwear } from './Humanoid';
import { useColliders, type NearbyColliders } from './colliders';
import { npcRuntime, playerRuntime } from './runtime';

interface NpcConfig {
  radius: number;
  speed: number;
  offset: number;
  centerZ: number;
  jacket: string;
  pants: string;
  skin: string;
  hair: string;
  accent: string;
  headwear: Headwear;
  sleeves: 'long' | 'short';
  build: number;
}

const NPC_RADIUS = 0.45;
const NPC_WORLD_LIMIT = WORLD.halfSize - NPC_RADIUS;
const AVOID_DISTANCE = 0.95;

// The other two pedestrians retain their routes among the market stalls.
const PATROLS = [
  TRADE_STREETS[0].samples.slice(27, 47),
  LOCAL_STREETS[2].samples.slice(23, 44),
  [{ x: 0, z: -40 }, { x: 0, z: -54 }, { x: 0, z: -62 }, { x: .7, z: -69 }, { x: 0, z: -79 }],
];

const NPCS: NpcConfig[] = [
  {
    radius: 8.4, speed: 0.19, offset: 0, centerZ: -1,
    jacket: '#7A5C3E', pants: '#2F3540', skin: '#C99B73',
    hair: '#241A14', accent: '#8A6A45', headwear: 'doppi', sleeves: 'long', build: 1,
  },
  {
    radius: 9.6, speed: -0.14, offset: 2.1, centerZ: 1.5,
    jacket: '#2C5A63', pants: '#232A33', skin: '#B98A63',
    hair: '#2B2119', accent: '#3F7C84', headwear: 'none', sleeves: 'short', build: 0.96,
  },
  {
    radius: 7.2, speed: 0.24, offset: 4.2, centerZ: 3,
    jacket: '#5B4666', pants: '#2B2A30', skin: '#D2A582',
    hair: '#3A2A20', accent: '#6E5A7D', headwear: 'none', sleeves: 'long', build: 1.04,
  },
  {
    radius: 10.4, speed: -0.11, offset: 5.4, centerZ: -2,
    jacket: '#6B6B4A', pants: '#31353B', skin: '#C08F66',
    hair: '#8A8377', accent: '#7A7A58', headwear: 'cap', sleeves: 'long', build: 1,
  },
];

NPCS.push({ ...NPCS[0], offset: 6.3, jacket: '#586d75', accent: '#bea06c', radius: 12 });

function dampAngle(current: number, target: number, lambda: number, dt: number) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * dt));
}

function NpcBody({
  config,
  shadows,
  index,
  colliders,
}: {
  config: NpcConfig;
  shadows: boolean;
  index: number;
  colliders: NearbyColliders;
}) {
  const group = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const legLeft = useRef<THREE.Group>(null!);
  const legRight = useRef<THREE.Group>(null!);
  const kneeLeft = useRef<THREE.Group>(null!);
  const kneeRight = useRef<THREE.Group>(null!);
  const armLeft = useRef<THREE.Group>(null!);
  const armRight = useRef<THREE.Group>(null!);
  const elbowLeft = useRef<THREE.Group>(null!);
  const elbowRight = useRef<THREE.Group>(null!);
  const phase = useMemo(() => config.offset * 3, [config.offset]);
  const body = useRef({ x: 0, z: 0, initialized: false });

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const angle = config.offset + t * config.speed;
    let targetX = Math.cos(angle) * config.radius;
    let targetZ = config.centerZ + Math.sin(angle) * config.radius;
    const patrol = PATROLS[index - 2];
    if (patrol) {
      const last = patrol.length - 1;
      const progress = (t * (index === 4 ? .13 : .3) + index - 2) % (2 * last);
      const cursor = last - Math.abs(progress - last);
      const segment = Math.min(Math.floor(cursor), last - 1);
      const fraction = cursor - segment;
      targetX = THREE.MathUtils.lerp(patrol[segment].x, patrol[segment + 1].x, fraction);
      targetZ = THREE.MathUtils.lerp(patrol[segment].z, patrol[segment + 1].z, fraction);
    }

    const runtime = body.current;
    if (!runtime.initialized) {
      runtime.x = targetX;
      runtime.z = targetZ;
      runtime.initialized = true;
    }

    // aylana bo'ylab maqsadga qarab, to'siqlarga urilmasdan siljish
    const localColliders = colliders(runtime.x, runtime.z);
    const dx = targetX - runtime.x;
    const dz = targetZ - runtime.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 0.0005) {
      const step = Math.min(distance, Math.abs(config.speed) * config.radius * dt * 2.6);
      const next = moveWithCollision(
        { x: runtime.x, z: runtime.z },
        { x: (dx / distance) * step, z: (dz / distance) * step },
        NPC_RADIUS,
        localColliders,
        getGroundHeightAt(runtime.x, runtime.z),
        NPC_WORLD_LIMIT,
      );
      runtime.x = next.x;
      runtime.z = next.z;
    }

    // o'yinchiga juda yaqin qolsa — chetga suriladi (odamlar bir-biridan o'tmaydi)
    if (playerRuntime.ready) {
      const pdx = runtime.x - playerRuntime.x;
      const pdz = runtime.z - playerRuntime.z;
      const playerDistance = Math.hypot(pdx, pdz);
      if (playerDistance > 0.001 && playerDistance < AVOID_DISTANCE) {
        const push = (AVOID_DISTANCE - playerDistance) * 0.7;
        const next = moveWithCollision(runtime,
          { x: (pdx / playerDistance) * push, z: (pdz / playerDistance) * push },
          NPC_RADIUS, localColliders, getGroundHeightAt(runtime.x, runtime.z), NPC_WORLD_LIMIT);
        runtime.x = next.x;
        runtime.z = next.z;
      }
    }

    const snapshot = npcRuntime[index];
    if (snapshot) {
      snapshot.x = runtime.x;
      snapshot.z = runtime.z;
    } else {
      npcRuntime[index] = { x: runtime.x, z: runtime.z, radius: NPC_RADIUS };
    }

    if (!group.current) return;
    group.current.position.set(runtime.x, getGroundHeightAt(runtime.x, runtime.z), runtime.z);
    if (distance > 0.0005) {
      const desired = Math.atan2(dx, dz);
      group.current.rotation.y = dampAngle(group.current.rotation.y, desired, 8, dt);
    }

    // qadam ritmi: qo'l va oyoq qarama-qarshi, tizzalar bukiladi
    const cycle = t * 3.4 + phase;
    const swing = Math.sin(cycle) * 0.5;
    if (legLeft.current) legLeft.current.rotation.x = swing;
    if (legRight.current) legRight.current.rotation.x = -swing;
    if (kneeLeft.current) kneeLeft.current.rotation.x = Math.max(0, -Math.cos(cycle)) * 0.7 + 0.05;
    if (kneeRight.current) kneeRight.current.rotation.x = Math.max(0, Math.cos(cycle)) * 0.7 + 0.05;
    if (armLeft.current) armLeft.current.rotation.x = -swing * 0.7;
    if (armRight.current) armRight.current.rotation.x = swing * 0.7;
    if (elbowLeft.current) elbowLeft.current.rotation.x = 0.16 + Math.max(0, -swing) * 0.35;
    if (elbowRight.current) elbowRight.current.rotation.x = 0.16 + Math.max(0, swing) * 0.35;

    // atrofga qarab turadi — tirik odamdek
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.55 + phase) * 0.24;
      head.current.rotation.x = Math.sin(t * 0.9 + phase) * 0.03;
    }
  });

  return (
    <group ref={group} scale={config.build}>
      <Humanoid
        shadows={shadows}
        look={{
          skin: config.skin,
          hair: config.hair,
          shirt: config.jacket,
          accent: config.accent,
          pants: config.pants,
          shoes: '#1F2228',
          trim: '#C9A227',
          sleeves: config.sleeves,
          headwear: config.headwear,
        }}
        refs={{
          head,
          legLeft,
          legRight,
          kneeLeft,
          kneeRight,
          armLeft,
          armRight,
          elbowLeft,
          elbowRight,
        }}
      />
    </group>
  );
}

export function Npcs({ shadows }: { shadows: boolean }) {
  const colliders = useColliders();

  return (
    <group>
      {NPCS.map((config, index) => (
        <NpcBody key={index} config={config} shadows={shadows} index={index} colliders={colliders} />
      ))}
    </group>
  );
}
