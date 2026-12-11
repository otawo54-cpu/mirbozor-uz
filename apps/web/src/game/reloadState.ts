export interface InspectionPose {
  position: number[];
  target: number[];
}

export type ReloadState =
  | { mode: 'game'; x: number; z: number; yaw: number; pitch: number; paused: boolean; stallId: string | null }
  | { mode: 'inspection'; viewId: string; pose: InspectionPose | null };

const storageKey = (entry: string) => 'mirbozor:view-on-reload:' + entry;

function vector(value: unknown): value is number[] {
  return Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
}

export function readReloadState(entry: string): ReloadState | null {
  if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type !== 'reload') return null;
  try {
    const value = JSON.parse(sessionStorage.getItem(storageKey(entry)) ?? 'null') as ReloadState | null;
    if (value?.mode === 'game' && [value.x, value.z, value.yaw, value.pitch].every(Number.isFinite)) return value;
    if (value?.mode === 'inspection' && typeof value.viewId === 'string' &&
      (value.pose === null || (vector(value.pose?.position) && vector(value.pose?.target)))) return value;
  } catch {
    // Storage can be unavailable in private or restricted contexts.
  }
  return null;
}

export function writeReloadState(entry: string, state: ReloadState | null) {
  try {
    if (state) sessionStorage.setItem(storageKey(entry), JSON.stringify(state));
    else sessionStorage.removeItem(storageKey(entry));
  } catch {
    // The scene remains usable without reload persistence.
  }
}
