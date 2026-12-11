/**
 * Frame'lar orasida bo'linadigan yengil holat.
 * React state emas: har kadr yangilangani uchun qayta render qilmaydi.
 */

export const playerRuntime = {
  x: 0,
  z: 0,
  y: 0,
  camYaw: Math.PI,
  camPitch: 0.22,
  ready: false,
};

export interface NpcSnapshot {
  x: number;
  z: number;
  radius: number;
}

/** NPC'lar har kadr o'z joyini shu yerga yozadi. */
export const npcRuntime: NpcSnapshot[] = [];

export const buildAim = {
  x: 0,
  z: 0,
  rotY: 0,
  valid: false,
};
