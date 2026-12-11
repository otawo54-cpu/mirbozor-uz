/**
 * Qurilmaga bog'liq adapterlar.
 * Hozir faqat klaviatura + sichqoncha adapteri faol.
 * Mobil bosqichda `touchControls` shu interfeys asosida qo'shiladi va
 * o'yin logikasi (game-core) o'zgartirilmaydi.
 */
import { attachKeyboardInput } from './input';

export type ControlMode = 'keyboard' | 'touch';

export interface ControlAdapter {
  mode: ControlMode;
  attach: () => () => void;
}

export const keyboardControls: ControlAdapter = {
  mode: 'keyboard',
  attach: attachKeyboardInput,
};

export function pickControlAdapter(): ControlAdapter {
  // Kelajakda: window.matchMedia('(pointer: coarse)') bo'lsa touchControls qaytariladi.
  return keyboardControls;
}
