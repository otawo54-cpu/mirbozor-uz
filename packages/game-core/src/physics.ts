/**
 * Yengil fizika yadrosi: gravitatsiya, sakrash, doira-doira va
 * doira-quti to'qnashuvlarini hal qilish. Three.js'ga bog'liq emas.
 */
import { PLAZA, circleIntersectsBox, colliderBlocks, type BoxCollider } from './market';

export const GRAVITY = 24;
export const JUMP_VELOCITY = 7.2;
/** Sakrash cho'qqisi (m) — past to'siqlardan oshib o'tish uchun. */
export const JUMP_APEX = (JUMP_VELOCITY * JUMP_VELOCITY) / (2 * GRAVITY);

export interface VerticalState {
  y: number;
  vy: number;
  grounded: boolean;
}

export function jump(state: VerticalState): boolean {
  if (!state.grounded) return false;
  state.vy = JUMP_VELOCITY;
  state.grounded = false;
  return true;
}

/**
 * Vertikal qadam. Yerga qo'nilgan bo'lsa `true` qaytaradi —
 * qo'nish effekti uchun foydalaniladi.
 */
export function stepVertical(state: VerticalState, dt: number, groundY = 0): boolean {
  state.vy -= GRAVITY * dt;
  state.y += state.vy * dt;
  if (state.y <= groundY) {
    const landed = !state.grounded || state.vy < -1.5;
    state.y = groundY;
    state.vy = 0;
    state.grounded = true;
    return landed;
  }
  state.grounded = false;
  return false;
}

export interface CircleBody {
  x: number;
  z: number;
  radius: number;
}

/**
 * `position` ni boshqa doiralardan tashqariga suradi.
 * `others` qimirlamaydi deb hisoblanadi (odamlar, NPC'lar).
 */
export function separateFromCircles(
  position: { x: number; z: number },
  radius: number,
  others: CircleBody[],
): boolean {
  let moved = false;
  for (const other of others) {
    let dx = position.x - other.x;
    let dz = position.z - other.z;
    let distSq = dx * dx + dz * dz;
    const minDist = radius + other.radius;
    if (distSq >= minDist * minDist) continue;
    if (distSq < 1e-6) {
      // aynan ustma-ust: tasodifiy bo'lmagan yo'nalishda suramiz
      dx = 1;
      dz = 0;
      distSq = 1;
    }
    const dist = Math.sqrt(distSq);
    const push = (minDist - dist) / dist;
    position.x += dx * push;
    position.z += dz * push;
    moved = true;
  }
  return moved;
}

/**
 * Doira qutilar ichida qolib ketgan bo'lsa, eng yaqin chetga suradi.
 * Spawn/teleportdan keyin yoki jismoniy turtkidan keyin kerak bo'ladi.
 */
export function resolvePenetration(
  position: { x: number; z: number },
  radius: number,
  colliders: BoxCollider[],
  feetY = 0,
  /** Harakat chegarasi (markazdan). Dunyo kengayganda oshiriladi. */
  limit = PLAZA.halfSize - radius,
): boolean {
  let touched = false;
  for (let iteration = 0; iteration < 4; iteration += 1) {
    let moved = false;
    for (const box of colliders) {
      if (!colliderBlocks(box, feetY)) continue;
      if (!circleIntersectsBox(position.x, position.z, radius, box)) continue;

      const nearestX = Math.min(Math.max(position.x, box.minX), box.maxX);
      const nearestZ = Math.min(Math.max(position.z, box.minZ), box.maxZ);
      const dx = position.x - nearestX;
      const dz = position.z - nearestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = (radius - dist) / dist + 0.001;
        position.x += dx * push;
        position.z += dz * push;
      } else {
        // markaz quti ichida — eng yaqin tomonga chiqaramiz
        const toLeft = position.x - box.minX;
        const toRight = box.maxX - position.x;
        const toBack = position.z - box.minZ;
        const toFront = box.maxZ - position.z;
        const min = Math.min(toLeft, toRight, toBack, toFront);
        if (min === toLeft) position.x = box.minX - radius;
        else if (min === toRight) position.x = box.maxX + radius;
        else if (min === toBack) position.z = box.minZ - radius;
        else position.z = box.maxZ + radius;
      }
      moved = true;
      touched = true;
    }
    if (!moved) break;
  }

  position.x = Math.max(-limit, Math.min(limit, position.x));
  position.z = Math.max(-limit, Math.min(limit, position.z));
  return touched;
}
