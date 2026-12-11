import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { type BufferGeometry, Color, Float32BufferAttribute, CylinderGeometry, Group, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { gateHorseConfig as zone, type HorseAnchorPoint } from './horseConfig';
import { horseBounce, SADDLE_HEIGHT, SADDLE_OFFSET, useHorseRide } from './horseRuntime';

type Point = [number, number, number];

const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.94 });
const coat = '#854728';
const flank = '#925232';
const dark = '#43271e';
const mane = '#2e211b';
const hoof = '#2d2925';
const leather = '#4b3125';
const blanket = '#765944';
const up = new Vector3(0, 1, 0);

function ellipsoid(at: Point, size: Point, color: string, pitch = 0) {
  const geometry = new SphereGeometry(1, 10, 8);
  geometry.scale(...size).rotateX(pitch).translate(...at);
  return { geometry, color };
}

function taper(from: Point, to: Point, bottom: number, top: number, color: string) {
  const start = new Vector3(...from);
  const end = new Vector3(...to);
  const axis = end.clone().sub(start);
  const midpoint = start.addScaledVector(axis, 0.5);
  const geometry = new CylinderGeometry(top, bottom, axis.length(), 7);
  geometry.applyQuaternion(new Quaternion().setFromUnitVectors(up, axis.normalize()));
  geometry.translate(midpoint.x, midpoint.y, midpoint.z);
  return { geometry, color };
}

function combine(parts: { geometry: BufferGeometry; color: string }[]) {
  for (const { geometry, color } of parts) {
    const tint = new Color(color);
    const colors = new Float32Array(geometry.getAttribute('position').count * 3);
    for (let index = 0; index < colors.length; index += 3) tint.toArray(colors, index);
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  }
  const geometry = mergeGeometries(parts.map((part) => part.geometry));
  for (const part of parts) part.geometry.dispose();
  return geometry;
}

const torso = combine([
  ellipsoid([0, 1.21, -0.13], [0.375, 0.365, 0.87], coat),
  ellipsoid([0, 1.24, -0.69], [0.357, 0.378, 0.37], flank),
  ellipsoid([0, 1.22, 0.53], [0.315, 0.39, 0.34], flank),
  ellipsoid([0, 1.52, 0.64], [0.247, 0.49, 0.29], coat, 0.49),
  ellipsoid([0, 1.74, 0.53], [0.16, 0.32, 0.11], mane, 0.53),
  ellipsoid([0, 1.46, -0.12], [0.347, 0.17, 0.42], blanket),
  ellipsoid([0, 1.588, -0.1], [0.267, 0.079, 0.29], leather),
  ellipsoid([0, 1.62, 0.12], [0.24, 0.083, 0.092], leather),
  ...[-1, 1].map((side) => taper([side * .323, 1.31, .018], [side * .354, 1.04, .008], .032, .041, leather)),
]);

const head = combine([
  ellipsoid([0, -.04, .17], [.18, .198, .263], coat, .57),
  ellipsoid([0, -.17, .33], [.134, .114, .177], dark, .64),
  ellipsoid([0, -.214, .436], [.13, .093, .102], '#574035'),
  ellipsoid([0, .136, .2], [.068, .092, .094], mane, .63),
  ellipsoid([0, -.15, .385], [.141, .026, .092], '#a58657', .77),
  ...[-1, 1].flatMap((side) => [
    taper([side * .109, .092, .09], [side * .142, .286, .085], .073, .024, coat),
    taper([side * .138, -.148, .39], [side * .144, .035, .08], .014, .017, '#a58657'),
    ellipsoid([side * .165, .024, .192], [.023, .032, .039], '#251a15'),
    ellipsoid([side * .105, -.202, .49], [.025, .026, .021], mane),
  ]),
]);

function leg(isHind: boolean) {
  const knee = isHind ? -.11 : .045;
  const foot = isHind ? .034 : .055;
  return combine([
    ellipsoid([0, -.182, 0], [isHind ? .146 : .124, .249, isHind ? .193 : .117], coat, isHind ? .29 : 0),
    taper([0, -.22, 0], [0, -.54, knee], .097, .061, coat),
    ellipsoid([0, -.54, knee], [.068, .076, .068], dark),
    taper([0, -.54, knee], [0, -.889, foot], .056, .045, dark),
    taper([0, -.899, foot], [0, -.982, foot + .02], .054, .075, hoof),
  ]);
}

const frontLeg = leg(false);
const hindLeg = leg(true);
const tail = combine([
  taper([0, 0, 0], [0, -.24, -.13], .074, .108, mane),
  taper([0, -.24, -.13], [.025, -.57, -.158], .108, .083, mane),
  taper([.025, -.57, -.158], [.064, -.81, -.113], .083, .018, dark),
]);

export function HorseEntity({ anchor, shadows }: { anchor: HorseAnchorPoint; shadows: boolean }) {
  const ride = useHorseRide();
  const horse = ride?.id === anchor.id ? ride : null;
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const poll = useRef<Group>(null);
  const tailRoot = useRef<Group>(null);
  const frontLeft = useRef<Group>(null!);
  const frontRight = useRef<Group>(null!);
  const hindLeft = useRef<Group>(null!);
  const hindRight = useRef<Group>(null!);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime + anchor.idlePhase;
    if (horse && root.current) {
      root.current.position.set(horse.x - zone.x, horse.y - zone.y, horse.z - zone.z);
      root.current.rotation.y = horse.yaw;
    }
    const gait = horse?.gait ?? 0;
    const phase = horse?.stride ?? 0;
    const swing = Math.sin(phase) * .43 * gait;
    body.current!.position.y = horse?.mounted ? horseBounce(horse) : Math.sin(time * 1.8) * .012;
    poll.current!.rotation.x = Math.sin(time * 1.37) * 0.075;
    poll.current!.rotation.y = Math.sin(time * .51) * 0.12;
    tailRoot.current!.rotation.z = Math.sin(time * 2.3) * (0.1 + 0.19 * Math.pow(Math.sin(time * .43), 6));
    const lift = Math.max(0, Math.sin(((time % 9) - 7.4) * Math.PI / .75));
    const pawing = time % 9 > 7.4 && time % 9 < 8.15 ? lift : 0;
    frontLeft.current.position.y = .982 + pawing * .05 * (1 - gait);
    frontLeft.current.rotation.x = swing - pawing * .16 * (1 - gait);
    frontRight.current.rotation.x = -swing;
    hindLeft.current.rotation.x = -swing;
    hindRight.current.rotation.x = swing;
    frontRight.current.position.y = .982 + Math.max(0, -Math.cos(phase)) * .11 * gait;
    hindLeft.current.position.y = .982 + Math.max(0, -Math.cos(phase)) * .11 * gait;
    hindRight.current.position.y = .982 + Math.max(0, Math.cos(phase)) * .11 * gait;
    frontLeft.current.position.y += Math.max(0, Math.cos(phase)) * .11 * gait;
  });

  return (
    <group ref={root} name={anchor.id} position={[anchor.x, 0, anchor.z]} rotation-y={anchor.yaw} dispose={null}>
      <group ref={body}>
        <mesh geometry={torso} material={material} castShadow={shadows} />
        <group ref={poll} position={[0, 1.79, .81]}>
          <mesh geometry={head} material={material} castShadow={shadows} />
        </group>
        <group ref={tailRoot} position={[0, 1.42, -.97]}>
          <mesh geometry={tail} material={material} castShadow={shadows} />
        </group>
        <object3D name="saddle-anchor" position={[0, SADDLE_HEIGHT, SADDLE_OFFSET]} />
      </group>
      <object3D name="mount-approach-anchor" position={[-.9, 0, -.13]} />
      {([
        [frontLeft, -.223, .55, frontLeg],
        [frontRight, .223, .53, frontLeg],
        [hindLeft, -.233, -.67, hindLeg],
        [hindRight, .233, -.63, hindLeg],
      ] as const).map(([ref, x, z, geometry]) => (
        <group key={z} ref={ref} position={[x, .982, z]}>
          <mesh geometry={geometry} material={material} castShadow={shadows} />
        </group>
      ))}
    </group>
  );
}
