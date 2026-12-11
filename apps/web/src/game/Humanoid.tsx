import type { Ref } from 'react';
import * as THREE from 'three';

/**
 * Bozordagi barcha odamlar uchun umumiy tana modeli.
 * Past poligonli, lekin inson proporsiyasiga yaqin: elka, ko'krak, bel,
 * tizza, tirsak, panja, yuz (ko'z, qosh, burun, lab, quloq) va soch.
 */

export type Headwear = 'none' | 'doppi' | 'cap';

export interface HumanoidLook {
  skin: string;
  hair: string;
  shirt: string;
  accent: string;
  pants: string;
  shoes: string;
  /** Yoqa / belbog' aksenti uchun ixtiyoriy rang */
  trim?: string;
  sleeves?: 'long' | 'short';
  headwear?: Headwear;
}

export interface HumanoidRefs {
  body?: Ref<THREE.Group>;
  head?: Ref<THREE.Group>;
  legLeft?: Ref<THREE.Group>;
  legRight?: Ref<THREE.Group>;
  kneeLeft?: Ref<THREE.Group>;
  kneeRight?: Ref<THREE.Group>;
  armLeft?: Ref<THREE.Group>;
  armRight?: Ref<THREE.Group>;
  elbowLeft?: Ref<THREE.Group>;
  elbowRight?: Ref<THREE.Group>;
}

interface HumanoidProps {
  look: HumanoidLook;
  shadows: boolean;
  refs?: HumanoidRefs;
}

const SKIN_ROUGHNESS = 0.66;

export function Humanoid({ look, shadows, refs = {} }: HumanoidProps) {
  const { skin, hair, shirt, accent, pants, shoes } = look;
  const trim = look.trim ?? accent;
  const longSleeves = look.sleeves !== 'short';
  const forearmColor = longSleeves ? shirt : skin;
  const headwear = look.headwear ?? 'none';

  return (
    <group ref={refs.body}>
      {/* ---------------- oyoqlar ---------------- */}
      {([
        ['left', -0.105, refs.legLeft, refs.kneeLeft],
        ['right', 0.105, refs.legRight, refs.kneeRight],
      ] as const).map(([side, x, hipRef, kneeRef]) => (
        <group key={side} ref={hipRef} position={[x, 0.92, 0]}>
          {/* son */}
          <mesh position={[0, -0.21, 0]} castShadow={shadows}>
            <capsuleGeometry args={[0.083, 0.26, 4, 10]} />
            <meshStandardMaterial color={pants} roughness={0.88} />
          </mesh>

          <group ref={kneeRef} position={[0, -0.42, 0]}>
            {/* tizza bo'g'imi */}
            <mesh castShadow={shadows}>
              <sphereGeometry args={[0.072, 10, 8]} />
              <meshStandardMaterial color={pants} roughness={0.88} />
            </mesh>
            {/* boldir */}
            <mesh position={[0, -0.19, 0]} castShadow={shadows}>
              <capsuleGeometry args={[0.063, 0.25, 4, 10]} />
              <meshStandardMaterial color={pants} roughness={0.88} />
            </mesh>
            {/* tufli / etik */}
            <mesh position={[0, -0.4, 0.035]} castShadow={shadows}>
              <boxGeometry args={[0.1, 0.085, 0.2]} />
              <meshStandardMaterial color={shoes} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.405, 0.145]} castShadow={shadows}>
              <sphereGeometry args={[0.05, 10, 8]} />
              <meshStandardMaterial color={shoes} roughness={0.72} />
            </mesh>
          </group>
        </group>
      ))}

      {/* ---------------- chanoq ---------------- */}
      <mesh position={[0, 0.99, 0]} scale={[1, 1, 0.78]} castShadow={shadows}>
        <cylinderGeometry args={[0.155, 0.148, 0.24, 14]} />
        <meshStandardMaterial color={pants} roughness={0.88} />
      </mesh>

      {/* ---------------- tana (ko'krak torayib belga o'tadi) ---------------- */}
      <mesh position={[0, 1.26, 0]} scale={[1, 1, 0.64]} castShadow={shadows}>
        <cylinderGeometry args={[0.188, 0.138, 0.45, 16]} />
        <meshStandardMaterial color={shirt} roughness={0.82} />
      </mesh>

      {/* yelka chizig'ini yumshatuvchi sayoz gumbaz */}
      <mesh position={[0, 1.483, 0]} scale={[1, 0.4, 0.64]} castShadow={shadows}>
        <sphereGeometry args={[0.185, 16, 10]} />
        <meshStandardMaterial color={shirt} roughness={0.82} />
      </mesh>

      {/* ko'ylak yoqasi / ko'krak aksenti */}
      <mesh position={[0, 1.28, 0.101]} scale={[1, 1, 1]} castShadow={shadows}>
        <boxGeometry args={[0.1, 0.3, 0.024]} />
        <meshStandardMaterial color={accent} roughness={0.6} />
      </mesh>

      {/* belbog' */}
      <mesh position={[0, 1.055, 0]} castShadow={shadows}>
        <boxGeometry args={[0.3, 0.05, 0.196]} />
        <meshStandardMaterial color="#2A2118" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.055, 0.1]}>
        <boxGeometry args={[0.055, 0.04, 0.014]} />
        <meshStandardMaterial color={trim} roughness={0.4} metalness={0.45} />
      </mesh>

      {/* ---------------- qo'llar ---------------- */}
      {([
        ['left', -0.196, refs.armLeft, refs.elbowLeft],
        ['right', 0.196, refs.armRight, refs.elbowRight],
      ] as const).map(([side, x, shoulderRef, elbowRef]) => (
        <group key={side} ref={shoulderRef} position={[x, 1.43, 0]} rotation={[0, 0, side === 'left' ? 0.07 : -0.07]}>
          {/* elka bo'g'imi */}
          <mesh castShadow={shadows}>
            <sphereGeometry args={[0.056, 12, 10]} />
            <meshStandardMaterial color={shirt} roughness={0.82} />
          </mesh>
          {/* yelka */}
          <mesh position={[0, -0.13, 0]} castShadow={shadows}>
            <capsuleGeometry args={[0.055, 0.16, 4, 8]} />
            <meshStandardMaterial color={shirt} roughness={0.82} />
          </mesh>

          <group ref={elbowRef} position={[0, -0.27, 0]} rotation={[0.14, 0, 0]}>
            {/* tirsak bo'g'imi */}
            <mesh castShadow={shadows}>
              <sphereGeometry args={[0.052, 10, 8]} />
              <meshStandardMaterial color={longSleeves ? shirt : skin} roughness={longSleeves ? 0.82 : SKIN_ROUGHNESS} />
            </mesh>
            {/* bilak */}
            <mesh position={[0, -0.11, 0]} castShadow={shadows}>
              <capsuleGeometry args={[0.05, 0.15, 4, 8]} />
              <meshStandardMaterial color={forearmColor} roughness={longSleeves ? 0.82 : SKIN_ROUGHNESS} />
            </mesh>
            {/* panja */}
            <mesh position={[0, -0.225, 0.005]} rotation={[0.06, 0, 0]} castShadow={shadows}>
              <boxGeometry args={[0.062, 0.088, 0.046]} />
              <meshStandardMaterial color={skin} roughness={SKIN_ROUGHNESS} />
            </mesh>
            {/* bosh barmoq */}
            <mesh position={[side === 'left' ? 0.032 : -0.032, -0.2, 0.022]} castShadow={shadows}>
              <capsuleGeometry args={[0.014, 0.03, 2, 6]} />
              <meshStandardMaterial color={skin} roughness={SKIN_ROUGHNESS} />
            </mesh>
          </group>
        </group>
      ))}

      {/* ---------------- bo'yin va bosh ---------------- */}
      <group ref={refs.head} position={[0, 1.52, 0]}>
        <mesh position={[0, 0.06, 0]} castShadow={shadows}>
          <cylinderGeometry args={[0.052, 0.06, 0.12, 10]} />
          <meshStandardMaterial color={skin} roughness={SKIN_ROUGHNESS} />
        </mesh>
        {/* yoqa */}
        <mesh position={[0, 0.045, 0]}>
          <cylinderGeometry args={[0.072, 0.078, 0.035, 14, 1, true]} />
          <meshStandardMaterial color={trim} roughness={0.55} metalness={0.15} side={THREE.DoubleSide} />
        </mesh>

        {/* kalla */}
        <mesh position={[0, 0.19, 0]} scale={[0.92, 1.12, 0.98]} castShadow={shadows}>
          <sphereGeometry args={[0.1, 18, 14]} />
          <meshStandardMaterial color={skin} roughness={SKIN_ROUGHNESS} />
        </mesh>
        {/* jag' / iyak */}
        <mesh position={[0, 0.145, 0.012]} scale={[0.78, 0.7, 0.82]} castShadow={shadows}>
          <sphereGeometry args={[0.095, 14, 10]} />
          <meshStandardMaterial color={skin} roughness={SKIN_ROUGHNESS} />
        </mesh>

        {/* quloqlar */}
        {[-1, 1].map((dir) => (
          <mesh key={`ear-${dir}`} position={[dir * 0.094, 0.188, -0.005]} scale={[0.45, 1, 0.75]} castShadow={shadows}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshStandardMaterial color={skin} roughness={SKIN_ROUGHNESS} />
          </mesh>
        ))}

        {/* burun */}
        <mesh position={[0, 0.176, 0.097]} rotation={[Math.PI / 2.1, 0, 0]} castShadow={shadows}>
          <coneGeometry args={[0.019, 0.045, 8]} />
          <meshStandardMaterial color={skin} roughness={SKIN_ROUGHNESS} />
        </mesh>

        {/* ko'zlar */}
        {[-1, 1].map((dir) => (
          <group key={`eye-${dir}`} position={[dir * 0.037, 0.213, 0.079]}>
            <mesh scale={[1, 0.92, 0.62]}>
              <sphereGeometry args={[0.017, 10, 8]} />
              <meshStandardMaterial color="#F2EDE6" roughness={0.28} />
            </mesh>
            <mesh position={[dir * 0.001, 0, 0.011]} scale={[1, 1, 0.5]}>
              <sphereGeometry args={[0.0085, 8, 8]} />
              <meshStandardMaterial color="#20170F" roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* qoshlar */}
        {[-1, 1].map((dir) => (
          <mesh key={`brow-${dir}`} position={[dir * 0.038, 0.238, 0.085]} rotation={[0, 0, dir * 0.1]}>
            <boxGeometry args={[0.042, 0.009, 0.012]} />
            <meshStandardMaterial color={hair} roughness={0.9} />
          </mesh>
        ))}

        {/* lab */}
        <mesh position={[0, 0.132, 0.088]}>
          <boxGeometry args={[0.034, 0.0065, 0.01]} />
          <meshStandardMaterial color="#A26854" roughness={0.5} />
        </mesh>

        {/* soch yoki bosh kiyim */}
        {headwear === 'doppi' && (
          <>
            <mesh position={[0, 0.272, -0.004]} scale={[0.98, 0.9, 1]} castShadow={shadows}>
              <cylinderGeometry args={[0.082, 0.093, 0.062, 14]} />
              <meshStandardMaterial color={accent} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.241, -0.004]}>
              <cylinderGeometry args={[0.094, 0.094, 0.012, 14]} />
              <meshStandardMaterial color={trim} roughness={0.45} metalness={0.2} />
            </mesh>
          </>
        )}

        {headwear === 'cap' && (
          <>
            <mesh position={[0, 0.235, -0.008]} scale={[1, 0.72, 1.02]} castShadow={shadows}>
              <sphereGeometry args={[0.104, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color={accent} roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.223, 0.098]} rotation={[0.12, 0, 0]} castShadow={shadows}>
              <boxGeometry args={[0.15, 0.014, 0.085]} />
              <meshStandardMaterial color={accent} roughness={0.78} />
            </mesh>
          </>
        )}

        {headwear === 'none' && (
          <>
            {/* tepa qismi — peshonani ochib turadi */}
            <mesh position={[0, 0.196, -0.002]} scale={[0.97, 1, 1.01]} castShadow={shadows}>
              <sphereGeometry args={[0.107, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.34]} />
              <meshStandardMaterial color={hair} roughness={0.92} />
            </mesh>
            {/* peshona sochlari */}
            <mesh position={[0, 0.256, 0.055]} rotation={[0.2, 0, 0]} castShadow={shadows}>
              <boxGeometry args={[0.135, 0.032, 0.05]} />
              <meshStandardMaterial color={hair} roughness={0.92} />
            </mesh>
            {/* ensa va yon sochlar (yuzga tushmaydi) */}
            <mesh position={[0, 0.178, -0.042]} scale={[0.97, 0.92, 0.8]} castShadow={shadows}>
              <sphereGeometry args={[0.101, 12, 10]} />
              <meshStandardMaterial color={hair} roughness={0.92} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}
