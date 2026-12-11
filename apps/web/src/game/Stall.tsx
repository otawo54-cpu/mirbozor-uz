import { useMemo } from 'react';
import type { StallDef } from '@mirbozor/game-core';
import { stripeTexture, signTexture } from './textures';
import { useScene } from '@/store/scene';

interface GoodsItem {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  round?: boolean;
}

const GOODS: Record<string, GoodsItem[]> = {
  non: [
    { position: [-1.4, 1.28, 1.2], scale: [0.55, 0.18, 0.55], color: '#D9B382', round: true },
    { position: [-0.5, 1.3, 1.25], scale: [0.5, 0.2, 0.5], color: '#C99A63', round: true },
    { position: [0.5, 1.28, 1.2], scale: [0.55, 0.18, 0.55], color: '#E3C08D', round: true },
    { position: [1.5, 1.32, 1.25], scale: [0.45, 0.22, 0.45], color: '#B9854F', round: true },
  ],
  gosht: [
    { position: [-1.2, 1.22, 1.2], scale: [0.9, 0.16, 0.5], color: '#B24A44' },
    { position: [0.1, 1.22, 1.2], scale: [0.8, 0.16, 0.5], color: '#9A3B36' },
    { position: [1.4, 1.24, 1.2], scale: [0.7, 0.2, 0.5], color: '#C25B50' },
  ],
  'meva-sabzavot': [
    { position: [-1.6, 1.28, 1.2], scale: [0.4, 0.28, 0.4], color: '#C0392B', round: true },
    { position: [-0.6, 1.26, 1.25], scale: [0.34, 0.3, 0.34], color: '#E67E22', round: true },
    { position: [0.5, 1.24, 1.2], scale: [0.3, 0.3, 0.3], color: '#27AE60', round: true },
    { position: [1.5, 1.3, 1.25], scale: [0.42, 0.26, 0.42], color: '#8E44AD', round: true },
    { position: [-1.1, 1.2, 0.7], scale: [0.5, 0.24, 0.36], color: '#D4AC0D' },
  ],
  kiyim: [
    { position: [-1.4, 1.45, 1.2], scale: [0.6, 0.7, 0.14], color: '#2E86C1' },
    { position: [-0.5, 1.45, 1.2], scale: [0.6, 0.7, 0.14], color: '#8E44AD' },
    { position: [0.5, 1.45, 1.2], scale: [0.6, 0.7, 0.14], color: '#C9A227' },
    { position: [1.5, 1.3, 1.2], scale: [0.5, 0.3, 0.4], color: '#6B4A32' },
  ],
  texnika: [
    { position: [-1.3, 1.3, 1.2], scale: [0.5, 0.4, 0.2], color: '#2C3E50' },
    { position: [-0.2, 1.32, 1.2], scale: [0.36, 0.46, 0.3], color: '#1F618D' },
    { position: [0.9, 1.28, 1.2], scale: [0.55, 0.24, 0.34], color: '#34495E' },
  ],
  'uy-rozgor': [
    { position: [-1.4, 1.32, 1.2], scale: [0.34, 0.5, 0.34], color: '#A67B5B', round: true },
    { position: [-0.4, 1.28, 1.2], scale: [0.5, 0.34, 0.5], color: '#7D8F69', round: true },
    { position: [0.7, 1.3, 1.2], scale: [0.44, 0.44, 0.44], color: '#B03A2E', round: true },
    { position: [1.6, 1.26, 1.2], scale: [0.7, 0.24, 0.34], color: '#5D6D7E' },
  ],
  'oziq-ovqat': [
    { position: [-1.4, 1.34, 1.2], scale: [0.36, 0.5, 0.36], color: '#6E4B2A' },
    { position: [-0.5, 1.32, 1.2], scale: [0.4, 0.44, 0.4], color: '#C9A227' },
    { position: [0.5, 1.3, 1.2], scale: [0.32, 0.4, 0.32], color: '#E8D9B5' },
    { position: [1.5, 1.36, 1.2], scale: [0.36, 0.56, 0.36], color: '#7B3F00' },
  ],
};

export function Stall({ stall, shadows }: { stall: StallDef; shadows: boolean }) {
  const active = useScene((state) => state.activeStallId === stall.id);
  const open = useScene((state) => state.openStallId === stall.id);
  const sign = useMemo(() => signTexture(stall.name, stall.category.toUpperCase()), [stall.name, stall.category]);
  const awning = useMemo(() => stripeTexture(stall.awning[0], stall.awning[1]), [stall.awning]);
  const goods = GOODS[stall.category] ?? GOODS.texnika;

  return (
    <group position={[stall.x, 0, stall.z]} rotation={[0, stall.rotY, 0]}>
      {/* poydevor */}
      <mesh position={[0, 0.09, 0]} receiveShadow castShadow={shadows}>
        <boxGeometry args={[5.8, 0.18, 3.6]} />
        <meshStandardMaterial color="#6B665C" roughness={0.95} />
      </mesh>

      {/* orqa devor */}
      <mesh position={[0, 1.35, -1.55]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[5.4, 2.5, 0.14]} />
        <meshStandardMaterial color={stall.bodyColor} roughness={0.85} />
      </mesh>

      {/* tokchalar */}
      <mesh position={[0, 1.8, -1.32]} castShadow={shadows}>
        <boxGeometry args={[5.2, 0.08, 0.42]} />
        <meshStandardMaterial color="#5C4630" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.25, -1.32]} castShadow={shadows}>
        <boxGeometry args={[5.2, 0.07, 0.36]} />
        <meshStandardMaterial color="#5C4630" roughness={0.9} />
      </mesh>

      {/* peshtaxta */}
      <mesh position={[0, 0.6, 1.25]} castShadow={shadows} receiveShadow>
        <boxGeometry args={[5.2, 0.9, 0.6]} />
        <meshStandardMaterial color="#7A5A3A" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.07, 1.25]} castShadow={shadows}>
        <boxGeometry args={[5.3, 0.08, 0.72]} />
        <meshStandardMaterial color="#8B6A45" roughness={0.7} />
      </mesh>

      {/* ustunlar */}
      {[-2.7, 2.7].map((x) => (
        <mesh key={`post-${x}`} position={[x, 1.7, 1.5]} castShadow={shadows}>
          <boxGeometry args={[0.16, 3.3, 0.16]} />
          <meshStandardMaterial color="#4E3A26" roughness={0.9} />
        </mesh>
      ))}
      {[-2.7, 2.7].map((x) => (
        <mesh key={`post-back-${x}`} position={[x, 1.7, -1.6]} castShadow={shadows}>
          <boxGeometry args={[0.18, 3.3, 0.18]} />
          <meshStandardMaterial color="#4E3A26" roughness={0.9} />
        </mesh>
      ))}

      {/* tom */}
      <mesh position={[0, 3.35, 0]} castShadow={shadows}>
        <boxGeometry args={[6.2, 0.14, 3.9]} />
        <meshStandardMaterial color="#3A4048" roughness={0.8} />
      </mesh>

      {/* quyoshdanlik (awning) */}
      <mesh position={[0, 3.02, 1.95]} rotation={[-0.34, 0, 0]} castShadow={shadows}>
        <boxGeometry args={[6.2, 0.06, 1.7]} />
        <meshStandardMaterial map={awning} roughness={0.9} />
      </mesh>

      {/* peshtaxta soyaboni ustki qismi */}
      <mesh position={[0, 2.62, 1.55]}>
        <boxGeometry args={[6.1, 0.08, 0.1]} />
        <meshStandardMaterial color="#C9A227" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* belgi */}
      <mesh position={[0, 2.55, 1.58]}>
        <planeGeometry args={[3.9, 0.98]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>

      {/* mahsulotlar */}
      {goods.map((item, index) => (
        <mesh
          key={`${stall.id}-good-${index}`}
          position={item.position}
          scale={item.scale}
          castShadow={shadows}
        >
          {item.round ? <sphereGeometry args={[0.5, 12, 10]} /> : <boxGeometry args={[1, 1, 1]} />}
          <meshStandardMaterial color={item.color} roughness={0.75} />
        </mesh>
      ))}

      {/* faol rasta halqasi */}
      {(active || open) && (
        <mesh position={[0, 0.03, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.15, 1.32, 40]} />
          <meshBasicMaterial color="#E4C892" transparent opacity={open ? 0.95 : 0.7} toneMapped={false} />
        </mesh>
      )}

      {/* osma chiroq */}
      <mesh position={[0, 3.18, 0.6]}>
        <sphereGeometry args={[0.13, 12, 10]} />
        <meshStandardMaterial color="#FFF2CC" emissive="#FFE9B0" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}
