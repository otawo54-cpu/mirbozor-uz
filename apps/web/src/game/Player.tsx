import {
  canReachHorse, findDismount, horseBounce, HORSE_RADIUS, HORSE_TROT_SPEED, HORSE_WALK_SPEED,
  MOUNT_RANGE, SADDLE_HEIGHT, SADDLE_OFFSET, updateHorseBoxes, useHorseRide, type HorseHint,
} from '@/world/horse/horseRuntime';
import { gateHorseConfig } from '@/world/horse/horseConfig';
import { getGroundHeightAt } from '@/world/foundation/worldConfig';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  PLAYER_RADIUS,
  districtAt,
  jump,
  moveWithCollision,
  nearestStall,
  resolvePenetration,
  separateFromCircles,
  stepVertical,
  type BoxCollider,
} from '@mirbozor/game-core';
import { inputState } from './input';
import { Humanoid } from './Humanoid';
import { useColliders } from './colliders';
import { npcRuntime, playerRuntime } from './runtime';
import { useScene } from '@/store/scene';
import { useBuild } from '@/store/build';
import { useProfile } from '@/store/profile';
import { useSettings } from '@/store/settings';
import { useToast } from '@/store/toast';
import { useNotifications } from '@/store/notifications';
import { WORLD } from '@/world/foundation';

const WALK_SPEED = 3.8;
const RUN_SPEED = 7.2;
const CAMERA_DISTANCE = 6.2;
const CAMERA_MIN_HEIGHT = 0.85;
const CAMERA_LOOK_UP = THREE.MathUtils.degToRad(55);
const CAMERA_LOOK_DOWN = THREE.MathUtils.degToRad(60);
/** Dunyo chegarasi — devor va darvozalardan tashqariga ham chiqish mumkin. */
const WORLD_LIMIT = WORLD.halfSize - PLAYER_RADIUS;
const cameraTarget = new THREE.Vector3();
const cameraFocus = new THREE.Vector3();
const cameraAim = new THREE.Vector3();
const cameraRay = new THREE.Ray();
const cameraBox = new THREE.Box3();
const cameraHit = new THREE.Vector3();
const CAMERA_CLEARANCE = 0.2;

function keepCameraClear(focus: THREE.Vector3, position: THREE.Vector3, colliders: BoxCollider[]) {
  cameraRay.origin.copy(focus);
  cameraRay.direction.subVectors(position, focus);
  const distance = cameraRay.direction.length();
  if (distance <= CAMERA_CLEARANCE) return;
  cameraRay.direction.divideScalar(distance);

  let allowed = distance;
  for (const box of colliders) {
    if (box.maxX < focus.x - distance || box.minX > focus.x + distance ||
        box.maxZ < focus.z - distance || box.minZ > focus.z + distance) continue;
    const height = box.height ?? Infinity;
    if (height + CAMERA_CLEARANCE < Math.min(focus.y, position.y)) continue;
    cameraBox.min.set(box.minX - CAMERA_CLEARANCE, 0, box.minZ - CAMERA_CLEARANCE);
    cameraBox.max.set(box.maxX + CAMERA_CLEARANCE, height + CAMERA_CLEARANCE, box.maxZ + CAMERA_CLEARANCE);
    if (cameraBox.containsPoint(focus)) continue;
    if (cameraRay.intersectBox(cameraBox, cameraHit)) {
      allowed = Math.min(allowed, Math.max(CAMERA_CLEARANCE, focus.distanceTo(cameraHit) - CAMERA_CLEARANCE));
    }
  }
  if (allowed < distance) cameraRay.at(allowed, position);
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function dampAngle(current: number, target: number, lambda: number, dt: number) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * dt));
}

interface PlayerProps {
  spawn: { x: number; z: number };
  initialYaw: number;
  guest?: boolean;
  initialPitch?: number;
  shadows: boolean;
  onHorseHint: (hint: HorseHint) => void;
}

export function Player({ spawn, initialYaw, initialPitch, shadows, guest = false, onHorseHint }: PlayerProps) {
  const group = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const legLeft = useRef<THREE.Group>(null!);
  const legRight = useRef<THREE.Group>(null!);
  const kneeLeft = useRef<THREE.Group>(null!);
  const kneeRight = useRef<THREE.Group>(null!);
  const armLeft = useRef<THREE.Group>(null!);
  const armRight = useRef<THREE.Group>(null!);
  const elbowLeft = useRef<THREE.Group>(null!);
  const elbowRight = useRef<THREE.Group>(null!);
  const { camera, gl } = useThree();
  const nearbyColliders = useColliders();
  const horse = useHorseRide();
  const hint = useRef<HorseHint>(null);
  const dismountWarningUntil = useRef(0);

  const runtime = useRef({
    x: spawn.x,
    z: spawn.z,
    y: getGroundHeightAt(spawn.x, spawn.z),
    vy: 0,
    grounded: true,
    air: 0,
    land: 0,
    camYaw: initialYaw,
    camPitch: clamp(initialPitch ?? 0.22, -CAMERA_LOOK_UP, CAMERA_LOOK_DOWN),
    phase: 0,
    speed: 0,
    currentDistrict: null as string | null,
    frames: 0,
    elapsed: 0,
    time: 0,
    resolved: false,
  });

  // Sichqoncha bilan kamerani aylantirish (pointer lock faol bo'lganda)
  useEffect(() => {
    const canvas = gl.domElement;

    const handleMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return;
      const settings = useSettings.getState();
      const state = runtime.current;
      state.camYaw -= event.movementX * 0.0024 * settings.sensitivity;
      state.camPitch = clamp(
        state.camPitch + (settings.inversion ? -1 : 1) * event.movementY * 0.00155 * settings.sensitivity,
        -CAMERA_LOOK_UP,
        CAMERA_LOOK_DOWN,
      );
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [gl]);

  // Boshlang'ich kamera joylashuvi
  useEffect(() => {
    const state = runtime.current;
    camera.position.set(
      state.x + Math.sin(state.camYaw) * CAMERA_DISTANCE,
      state.y + 2.9,
      state.z + Math.cos(state.camYaw) * CAMERA_DISTANCE,
    );
    camera.lookAt(state.x, state.y + 1.55, state.z);
    if (group.current) group.current.rotation.y = state.camYaw + Math.PI;

    playerRuntime.x = state.x;
    playerRuntime.z = state.z;
    playerRuntime.y = state.y;
    playerRuntime.camYaw = state.camYaw;
    playerRuntime.camPitch = state.camPitch;
    return () => {
      playerRuntime.ready = false;
      if (horse) {
        horse.mounted = false;
        horse.requested = false;
        horse.gait = 0;
      }
      hint.current = null;
      onHorseHint(null);
    };
  }, [camera, horse, onHorseHint]);

  useFrame((frame, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = runtime.current;
    let colliders = nearbyColliders(state.x, state.z, horse?.mounted);
    state.time += dt;
    const sceneState = useScene.getState();
    const buildMode = useBuild.getState().mode;
    const blocked = sceneState.paused || sceneState.openStallId !== null;

    // spawn'dagi eski qurilgan buyumga tiqilib qolmaslik
    if (!state.resolved) {
      state.resolved = true;
      const start = { x: state.x, z: state.z };
      resolvePenetration(start, PLAYER_RADIUS, colliders, state.y, WORLD_LIMIT);
      state.x = start.x;
      state.z = start.z;
    }

    const canMount = horse && !horse.mounted && !blocked && !buildMode && state.grounded &&
      Math.hypot(state.x - horse.x, state.z - horse.z) <= MOUNT_RANGE &&
      canReachHorse(state, horse, nearbyColliders(state.x, state.z, true));
    if (horse?.requested) {
      horse.requested = false;
      if (!blocked && !buildMode) {
        if (horse.mounted) {
          const landing = findDismount(horse, colliders, npcRuntime);
          if (landing) {
            Object.assign(state, landing);
            horse.mounted = false;
            horse.gait = 0;
            state.speed = 0;
          } else {
            dismountWarningUntil.current = state.time + 2.5;
          }
        } else if (canMount) {
          horse.mounted = true;
          if (horse.tethered) horse.yaw = gateHorseConfig.departureYaw;
          horse.tethered = false;
          state.x = horse.x;
          state.z = horse.z;
          state.y = horse.y;
          state.vy = 0;
          state.speed = 0;
          state.camYaw = horse.yaw + Math.PI;
        }
        colliders = nearbyColliders(state.x, state.z, horse.mounted);
      }
    }
    const riding = horse?.mounted === true;
    const radius = riding ? HORSE_RADIUS : PLAYER_RADIUS;
    const limit = WORLD.halfSize - radius;
    const nextHint: HorseHint = riding
      ? state.time < dismountWarningUntil.current ? 'blocked' : 'mounted'
      : canMount ? 'near' : null;
    if (hint.current !== nextHint) {
      hint.current = nextHint;
      onHorseHint(nextHint);
    }

    // --- harakat yo'nalishi ---
    let inputX = 0;
    let inputZ = 0;
    if (!blocked) {
      if (inputState.forward) inputZ += 1;
      if (inputState.backward) inputZ -= 1;
      if (inputState.left) inputX -= 1;
      if (inputState.right) inputX += 1;
      inputX += inputState.axisX;
      inputZ += inputState.axisY;
    }

    const magnitude = Math.hypot(inputX, inputZ);
    if (magnitude > 1) {
      inputX /= magnitude;
      inputZ /= magnitude;
    }

    const running = !blocked && inputState.run;
    const pace = riding ? (running ? HORSE_TROT_SPEED : HORSE_WALK_SPEED) : (running ? RUN_SPEED : WALK_SPEED);
    const targetSpeed = magnitude > 0.01 ? pace : 0;
    state.speed += (targetSpeed - state.speed) * (1 - Math.exp(-14 * dt));

    const forwardX = -Math.sin(state.camYaw);
    const forwardZ = -Math.cos(state.camYaw);
    const rightX = -forwardZ;
    const rightZ = forwardX;

    const dx = (forwardX * inputZ + rightX * inputX) * state.speed * dt;
    const dz = (forwardZ * inputZ + rightZ * inputX) * state.speed * dt;

    const previousX = state.x;
    const previousZ = state.z;
    if (magnitude > 0.01) {
      const next = moveWithCollision(
        { x: state.x, z: state.z },
        { x: dx, z: dz },
        radius,
        colliders,
        state.y,
        limit,
      );
      const pedestrianBlocks = riding && npcRuntime.some(npc => {
        const distance = Math.hypot(next.x - npc.x, next.z - npc.z);
        return distance < radius + npc.radius && distance < Math.hypot(state.x - npc.x, state.z - npc.z);
      });
      if (!pedestrianBlocks) {
        state.x = next.x;
        state.z = next.z;
      }
    }

    // --- boshqa odamlar bilan to'qnashuv ---
    if (!riding && npcRuntime.length > 0) {
      const position = { x: state.x, z: state.z };
      if (separateFromCircles(position, PLAYER_RADIUS, npcRuntime)) {
        resolvePenetration(position, PLAYER_RADIUS, colliders, state.y, WORLD_LIMIT);
        state.x = position.x;
        state.z = position.z;
      }
    }

    state.x = clamp(state.x, -limit, limit);
    state.z = clamp(state.z, -limit, limit);

    const floor = getGroundHeightAt(state.x, state.z);
    if (state.grounded) state.y = floor;
    if (!blocked && !riding && inputState.jump) jump(state);
    if (stepVertical(state, dt, floor)) state.land = 1;
    state.land *= Math.exp(-9 * dt);
    state.air += ((state.grounded ? 0 : 1) - state.air) * (1 - Math.exp(-14 * dt));

    if (riding && horse) {
      const movedX = state.x - previousX;
      const movedZ = state.z - previousZ;
      const traveled = Math.hypot(movedX, movedZ);
      if (traveled > .001) horse.yaw = dampAngle(horse.yaw, Math.atan2(movedX, movedZ), 9, dt);
      horse.x = state.x;
      horse.y = state.y;
      horse.z = state.z;
      horse.stride += traveled * 4.6;
      horse.gait = Math.min(1, traveled / (Math.max(dt, .001) * HORSE_WALK_SPEED));
      updateHorseBoxes(horse);
    }

    // --- personajni yo'naltirish ---
    if (group.current) {
      if (riding && horse) {
        group.current.rotation.y = horse.yaw;
      } else if (magnitude > 0.01) {
        const desired = Math.atan2(dx === 0 ? 0 : dx, dz === 0 ? 0 : dz);
        if (Number.isFinite(desired)) {
          group.current.rotation.y = dampAngle(group.current.rotation.y, desired, 12, dt);
        }
      }
      group.current.position.x = state.x;
      group.current.position.y = state.y;
      group.current.position.z = state.z;
      if (riding && horse) {
        group.current.position.x += Math.sin(horse.yaw) * SADDLE_OFFSET;
        group.current.position.z += Math.cos(horse.yaw) * SADDLE_OFFSET;
        group.current.position.y += SADDLE_HEIGHT - .92 + horseBounce(horse);
      }
      const targetLean = state.air > 0.4 ? 0.06 : running && magnitude > 0 ? 0.1 : 0;
      group.current.rotation.x = dampAngle(group.current.rotation.x, targetLean, 8, dt);
    }

    // --- yurish animatsiyasi (tizza va tirsak bukilishi bilan) ---
    const speedFactor = Math.min(1, state.speed / RUN_SPEED);
    const walk = riding ? 0 : Math.min(1, speedFactor * 1.9);
    state.phase += dt * (2.4 + speedFactor * 20);
    const swing = Math.sin(state.phase) * walk;
    const legAmplitude = 0.8;
    const armAmplitude = 0.62;
    const air = state.air;
    const ground = 1 - air;

    if (legLeft.current) legLeft.current.rotation.x = swing * legAmplitude * ground - 0.5 * air;
    if (legRight.current) legRight.current.rotation.x = -swing * legAmplitude * ground + 0.34 * air;

    // tizza oldinga chiqayotganda bukiladi, orqaga ketayotganda to'g'rilanadi
    if (kneeLeft.current) {
      kneeLeft.current.rotation.x = (Math.max(0, -Math.cos(state.phase)) * 0.95 * walk + 0.05) * ground + 1.0 * air;
    }
    if (kneeRight.current) {
      kneeRight.current.rotation.x = (Math.max(0, Math.cos(state.phase)) * 0.95 * walk + 0.05) * ground + 0.55 * air;
    }

    if (armLeft.current) armLeft.current.rotation.x = -swing * armAmplitude * ground - 0.55 * air;
    if (armRight.current) armRight.current.rotation.x = swing * armAmplitude * ground - 0.55 * air;

    // qo'l oldinga kelganda tirsak ko'proq bukiladi
    if (elbowLeft.current) {
      elbowLeft.current.rotation.x = (0.14 + Math.max(0, -swing) * 0.45) * ground + 0.5 * air;
    }
    if (elbowRight.current) {
      elbowRight.current.rotation.x = (0.14 + Math.max(0, swing) * 0.45) * ground + 0.5 * air;
    }

    legLeft.current.rotation.z = riding ? -.59 : 0;
    legRight.current.rotation.z = riding ? .59 : 0;
    if (riding) {
      legLeft.current.rotation.x = -.59;
      legRight.current.rotation.x = -.59;
      kneeLeft.current.rotation.x = .85;
      kneeRight.current.rotation.x = .85;
      armLeft.current.rotation.x = -.65;
      armRight.current.rotation.x = -.65;
      elbowLeft.current.rotation.x = -.52;
      elbowRight.current.rotation.x = -.52;
    }

    const idle = 1 - walk;
    if (body.current) {
      const bob = Math.abs(Math.sin(state.phase)) * 0.035 * walk * ground;
      const breath = Math.sin(state.time * 2.2) * 0.008 * idle;
      body.current.position.y = bob + breath;
      body.current.rotation.z = Math.sin(state.phase) * 0.018 * walk * ground;
      body.current.rotation.y = Math.sin(state.phase) * 0.055 * walk * ground;
      const squash = state.land * 0.09;
      body.current.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
    }
    if (head.current) {
      // qadam ritmida bosh qarshi buriladi — harakat tabiiy ko'rinadi
      head.current.rotation.y = -Math.sin(state.phase) * 0.04 * walk * ground;
      head.current.rotation.z = Math.sin(state.phase * 2) * 0.012 * walk * ground;
      head.current.rotation.x = -0.02 * idle + 0.03 * walk + 0.05 * air;
    }

    // --- kamera ---
    cameraFocus.set(state.x, (riding ? 2.4 : 1.55) + floor + (state.y - floor) * 0.9, state.z);
    const cameraDistance = riding ? 7.6 : CAMERA_DISTANCE;
    const horizontal = cameraDistance * Math.cos(state.camPitch);
    const idealHeight = cameraFocus.y + cameraDistance * Math.sin(state.camPitch);
    const cameraX = state.x + Math.sin(state.camYaw) * horizontal;
    const cameraZ = state.z + Math.cos(state.camYaw) * horizontal;
    const height = Math.max(getGroundHeightAt(cameraX, cameraZ) + CAMERA_MIN_HEIGHT, idealHeight);
    cameraTarget.set(cameraX, height, cameraZ);
    camera.position.lerp(cameraTarget, 1 - Math.exp(-9 * dt));
    keepCameraClear(cameraFocus, camera.position, colliders);

    // Aim above the player when the ground limits how far the camera can drop.
    cameraAim.copy(cameraFocus);
    const distance = Math.hypot(camera.position.x - state.x, camera.position.z - state.z);
    cameraAim.y += (height - idealHeight) * Math.min(1, distance / horizontal);
    camera.lookAt(cameraAim);

    // --- rasta bilan o'zaro ta'sir ---
    const stall = guest || buildMode || riding ? null : nearestStall({ x: state.x, z: state.z });
    const nextActive = stall?.id ?? null;
    if (nextActive !== sceneState.activeStallId) {
      sceneState.setActiveStall(nextActive);
    }

    // --- hududni kashf qilish ---
    const district = districtAt({ x: state.x, z: state.z });
    const districtId = district?.id ?? null;
    if (districtId !== state.currentDistrict) {
      state.currentDistrict = districtId;
      if (district) {
        sceneState.setDistrict(district.name);
        const profile = useProfile.getState();
        if (!guest && profile.visitDistrict(district.id)) {
          profile.grantXp(15);
          useToast.getState().push('Yangi hudud kashf qilindi', `${district.name} · +15 XP`, 'success');
          useNotifications
            .getState()
            .push('Kashfiyot', `Siz "${district.name}" hududiga yetib keldingiz.`, 'vazifa');
        }
      }
    }

    // --- FPS o'lchovi ---
    state.frames += 1;
    state.elapsed += delta;
    if (state.elapsed >= 0.5) {
      sceneState.setFps(Math.round(state.frames / state.elapsed));
      state.frames = 0;
      state.elapsed = 0;
    }

    // --- boshqa komponentlar uchun holat ---
    playerRuntime.x = state.x;
    playerRuntime.z = state.z;
    playerRuntime.y = state.y;
    playerRuntime.camYaw = state.camYaw;
    playerRuntime.camPitch = state.camPitch;
    playerRuntime.ready = true;
  }, -1);

  return (
    <group ref={group} position={[spawn.x, getGroundHeightAt(spawn.x, spawn.z), spawn.z]}>
      <Humanoid
        shadows={shadows}
        look={{
          skin: '#C99B73',
          hair: '#1C2430',
          shirt: '#1F3A4E',
          accent: '#17A39B',
          pants: '#2C3A46',
          shoes: '#1A222A',
          trim: '#C9A227',
          sleeves: 'long',
        }}
        refs={{
          body,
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
