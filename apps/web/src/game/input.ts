/**
 * Boshqaruv holati. Bu fayl brauzerga bog'liq, lekin sxema platformadan
 * mustaqil: mobil versiyada touch adapter xuddi shu holatni to'ldiradi.
 */
export interface InputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  run: boolean;
  /** sakrash (Space) */
  jump: boolean;
  /** mobil joystick uchun zaxira (-1..1) */
  axisX: number;
  axisY: number;
}

export const inputState: InputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  run: false,
  jump: false,
  axisX: 0,
  axisY: 0,
};

export function resetInputState() {
  inputState.forward = false;
  inputState.backward = false;
  inputState.left = false;
  inputState.right = false;
  inputState.run = false;
  inputState.jump = false;
  inputState.axisX = 0;
  inputState.axisY = 0;
}

type MoveField = 'forward' | 'backward' | 'left' | 'right';
type KeyField = MoveField | 'run' | 'jump';

const keyMap: Record<string, KeyField | undefined> = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'backward',
  ArrowDown: 'backward',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  ShiftLeft: 'run',
  ShiftRight: 'run',
  Space: 'jump',
};

/** Klaviatura adapteri. Qaytarilgan funksiya listenerlarni tozalaydi. */
export function attachKeyboardInput(): () => void {
  const onKeyDown = (event: KeyboardEvent) => {
    const field = keyMap[event.code];
    if (!field) return;
    // sahifa aylanib ketmasligi uchun
    event.preventDefault();
    if (event.repeat) return;
    if (field === 'run') inputState.run = true;
    else if (field === 'jump') inputState.jump = true;
    else inputState[field] = true;
  };

  const onKeyUp = (event: KeyboardEvent) => {
    const field = keyMap[event.code];
    if (!field) return;
    if (field === 'run') inputState.run = false;
    else if (field === 'jump') inputState.jump = false;
    else inputState[field] = false;
  };

  const onBlur = () => resetInputState();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    resetInputState();
  };
}
