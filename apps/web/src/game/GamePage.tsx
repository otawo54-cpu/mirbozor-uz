import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { BUILD_ITEMS, QUALITY_PRESETS, STALL_BY_ID, type Quality } from '@mirbozor/game-core';
import { GATE_BY_ID } from '@/world/foundation';
import { createHorseRide, HorseRideContext, type HorseHint } from '@/world/horse/horseRuntime';
import { CityScene } from './CityScene';
import { Player } from './Player';
import { InspectionCamera, InspectionPanel } from './CityInspection';
import { BuildGhost } from './BuildObjects';
import { BuildBar } from './BuildBar';
import { buildAim, playerRuntime } from './runtime';
import { readReloadState, writeReloadState, type InspectionPose } from './reloadState';
import { Hud } from './Hud';
import { ShopPanel } from './ShopPanel';
import { PauseMenu } from './PauseMenu';
import { pickControlAdapter } from './adapters';
import { useScene } from '@/store/scene';
import { useBuild } from '@/store/build';
import { useSettings } from '@/store/settings';
import { useAuth } from '@/store/auth';
import { useProfile } from '@/store/profile';
import { useToast } from '@/store/toast';
import { Icon } from '@/components/ui/Icon';
import { uiAudio } from '@/lib/uiAudio';
import './GameInterface.css';

interface SpawnInfo {
  position: { x: number; z: number };
  yaw: number;
}

const southGate = GATE_BY_ID.janubiy;
const southSpawn: SpawnInfo = {
  position: { x: southGate.x, z: southGate.z + 22 },
  yaw: southGate.inwardYaw - Math.PI,
};

/** `?hudud=` parametri bo'yicha sahnaga kirish nuqtasini hisoblaydi. */
function resolveSpawn(districtId: string | null, override?: string | null): SpawnInfo {
  if (override) {
    const [x, z, yaw] = override.split(',').map(Number);
    if ([x, z, yaw].every(Number.isFinite)) return { position: { x, z }, yaw };
  }
  if (districtId) {
    const stall = STALL_BY_ID[districtId];
    if (stall) {
      const yaw = Math.atan2(stall.interact.x - stall.x, stall.interact.z - stall.z);
      return { position: { x: stall.interact.x, z: stall.interact.z }, yaw };
    }
    if (districtId === 'dam') return { position: { x: 0, z: 22 }, yaw: Math.PI };
  }
  return southSpawn;
}

export default function GamePage() {
  const navigate = useNavigate();
  const guest = useAuth((state) => !state.user);
  const restoreUnavailable = useAuth((state) => state.restoreUnavailable);
  const [searchParams] = useSearchParams();
  const districtParam = searchParams.get('hudud');
  const inspection = searchParams.get('tekshiruv') === '1';
  const [evening, setEvening] = useState(() => searchParams.get('vaqt') === 'kech');
  const location = useLocation();
  const entry = location.key + location.search;
  const restored = useMemo(() => readReloadState(entry), [entry]);
  const restoredGame = restored?.mode === 'game' ? restored : null;
  const restoredInspection = restored?.mode === 'inspection' ? restored : null;
  const [inspectionSelection, setInspectionSelection] = useState<{ entry: string; viewId: string } | null>(null);
  const viewSelected = inspectionSelection?.entry === entry;
  const [showParcels, setShowParcels] = useState(false);
  const inspectionView = viewSelected ? inspectionSelection.viewId : restoredInspection?.viewId ?? 'shahar';
  const inspectionPose = useRef<InspectionPose | null>(null);
  const skipSaveOnReload = useRef(false);
  const onInspectionPoseChange = useCallback((pose: InspectionPose) => { inspectionPose.current = pose; }, []);
  const quality = useSettings((state) => state.quality) as Quality;
  const preset = QUALITY_PRESETS[quality];
  const paused = useScene((state) => state.paused);
  const openStallId = useScene((state) => state.openStallId);
  const pointerLocked = useScene((state) => state.pointerLocked);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isTouch, setIsTouch] = useState(false);
  const [horse] = useState(createHorseRide);
  const [horseHint, setHorseHint] = useState<HorseHint>(null);

  const spawnOverride = searchParams.get('spawn');
  const spawn = restoredGame
    ? { position: { x: restoredGame.x, z: restoredGame.z }, yaw: restoredGame.yaw }
    : resolveSpawn(districtParam, spawnOverride);
  const pitchParam = searchParams.get('pitch');
  const urlPitch = pitchParam === null ? undefined : Number(pitchParam);
  const initialPitch = restoredGame?.pitch ?? (Number.isFinite(urlPitch) ? urlPitch : undefined);

  useEffect(() => {
    if (inspection || !restoredGame) return;
    const scene = useScene.getState();
    if (!guest && typeof restoredGame.stallId === 'string' && STALL_BY_ID[restoredGame.stallId]) scene.openStall(restoredGame.stallId);
    scene.setPaused(restoredGame.paused === true);
  }, [guest, inspection, restoredGame]);

  useEffect(() => {
    const save = () => {
      if (skipSaveOnReload.current) return;
      if (inspection) {
        writeReloadState(entry, { mode: 'inspection', viewId: inspectionView, pose: inspectionPose.current });
      } else if (playerRuntime.ready) {
        const { x, z, camYaw, camPitch } = playerRuntime;
        const { paused, openStallId } = useScene.getState();
        writeReloadState(entry, { mode: 'game', x, z, yaw: camYaw, pitch: camPitch, paused, stallId: openStallId });
      }
    };
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [entry, inspection, inspectionView]);

  const restart = () => {
    skipSaveOnReload.current = true;
    writeReloadState(entry, null);
    window.location.reload();
  };

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  const getCanvas = useCallback(
    () => containerRef.current?.querySelector('canvas') ?? null,
    [],
  );

  const requestLock = useCallback(() => {
    const canvas = getCanvas();
    if (!canvas || document.pointerLockElement === canvas) return;
    try {
      const result = canvas.requestPointerLock() as unknown;
      if (result instanceof Promise) result.catch(() => undefined);
    } catch {
      // brauzer ruxsat bermasa — sichqoncha bilan kamera ishlamaydi, o'yin davom etadi
    }
  }, [getCanvas]);

  const releaseLock = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock();
  }, []);

  // Klaviatura adapteri (mobil uchun touch adapter keyingi bosqichda)
  useEffect(() => {
    if (inspection) return;
    const adapter = pickControlAdapter();
    return adapter.attach();
  }, [inspection]);

  // Pointer lock holati va tozalash
  useEffect(() => {
    const handleChange = () => {
      const canvas = getCanvas();
      useScene.getState().setPointerLocked(Boolean(canvas) && document.pointerLockElement === canvas);
    };
    document.addEventListener('pointerlockchange', handleChange);

    return () => {
      document.removeEventListener('pointerlockchange', handleChange);
      if (document.pointerLockElement) document.exitPointerLock();
      const scene = useScene.getState();
      scene.setPaused(false);
      scene.closeStall();
      scene.setActiveStall(null);
      scene.setPointerLocked(false);
      useBuild.getState().setMode(false);
    };
  }, [getCanvas, inspection]);

  const openStall = useCallback(
    (stallId: string) => {
      const scene = useScene.getState();
      if (scene.openStallId) return;
      scene.openStall(stallId);
      scene.setPaused(false);
      releaseLock();

      const profile = useProfile.getState();
      profile.registerInteraction();
      profile.grantXp(10);
      const stall = STALL_BY_ID[stallId];
      useToast.getState().push(stall ? stall.name : "Do'kon", "Do'kon peshtaxtasi ochildi · +10 XP", 'info');
    },
    [releaseLock],
  );

  // Escape / E
  useEffect(() => {
    if (inspection) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const scene = useScene.getState();

      const build = useBuild.getState();

      if (event.code === 'Escape') {
        if (event.repeat) return;
        uiAudio.playBack();
        event.preventDefault();
        if (build.mode) {
          build.setMode(false);
          return;
        }
        if (scene.openStallId) {
          scene.closeStall();
          return;
        }
        scene.setPaused(!scene.paused);
        if (!scene.paused) releaseLock();
        return;
      }

      if (event.code === 'KeyF' && !build.mode && !scene.paused && !scene.openStallId) {
        if (!event.repeat) horse.requested = true;
        event.preventDefault();
        return;
      }

      if (horse.mounted && ['KeyB', 'KeyE'].includes(event.code)) {
        event.preventDefault();
        return;
      }

      if (guest) {
        if (event.code === 'KeyB' || event.code === 'KeyE') {
          event.preventDefault();
          if (!event.repeat) {
            releaseLock();
            navigate('/kirish?rejim=royxat');
          }
        }
        return;
      }

      if (event.code === 'KeyB') {
        if (scene.paused || scene.openStallId) return;
        event.preventDefault();
        build.toggleMode();
        return;
      }

      if (build.mode && event.code.startsWith('Digit')) {
        const slot = Number(event.code.slice(5)) - 1;
        if (slot >= 0 && slot < BUILD_ITEMS.length) {
          event.preventDefault();
          build.select(BUILD_ITEMS[slot].id);
        }
        return;
      }

      if (build.mode) {
        if (event.code === 'KeyR') {
          event.preventDefault();
          build.rotate();
          return;
        }
        if (event.code === 'KeyF' || event.code === 'Enter') {
          event.preventDefault();
          build.place(buildAim.x, buildAim.z);
          return;
        }
        if (event.code === 'KeyX') {
          event.preventDefault();
          build.removeNear(buildAim.x, buildAim.z);
          return;
        }
      }

      if (event.code === 'KeyE') {
        if (scene.paused || scene.openStallId || build.mode) return;
        if (scene.activeStallId) openStall(scene.activeStallId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [guest, horse, inspection, navigate, openStall, releaseLock]);

  const resume = useCallback(() => {
    useScene.getState().setPaused(false);
    requestLock();
  }, [requestLock]);

  const closeShop = useCallback(() => {
    useScene.getState().closeStall();
  }, []);

  return (
    <div ref={containerRef} className="game-interface signature-world relative h-[100dvh] w-screen overflow-hidden bg-navy-950">
      <Canvas
        shadows={preset.shadows ? 'soft' : false}
        dpr={preset.dpr}
        camera={{ fov: 60, near: 0.1, far: 3600, position: [spawn.position.x + Math.sin(spawn.yaw) * 6.2, 3, spawn.position.z + Math.cos(spawn.yaw) * 6.2] }}
        gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
        performance={{ min: 0.5 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
        }}
        onPointerDown={() => {
          if (!inspection && !useScene.getState().paused && !useScene.getState().openStallId) requestLock();
        }}
      >
        <HorseRideContext.Provider value={horse}>
        <Suspense fallback={null}>
          <CityScene quality={quality} evening={evening} showParcels={inspection && showParcels} />
          {inspection ? <InspectionCamera viewId={inspectionView} restoredPose={viewSelected ? null : restoredInspection?.pose ?? null} onPoseChange={onInspectionPoseChange} /> : (
            <>
              {!guest && <BuildGhost />}
              <Player key={districtParam ?? 'south'} spawn={spawn.position} initialYaw={spawn.yaw} initialPitch={initialPitch} shadows={preset.shadows} guest={guest} onHorseHint={setHorseHint} />
            </>
          )}
        </Suspense>
        </HorseRideContext.Provider>
      </Canvas>

      {inspection ? <InspectionPanel evening={evening} onEveningChange={setEvening} viewId={inspectionView} showParcels={showParcels} onParcelsChange={setShowParcels} onSelect={(viewId) => setInspectionSelection({ entry, viewId })} /> : (
        <>
      {!guest ? <Hud onPause={() => useScene.getState().setPaused(true)} /> : (
        <nav className="game-surface absolute left-3 top-3 z-20 flex flex-wrap items-center gap-2 p-2 text-xs" aria-label="Mehmon boshqaruvi">
          {restoreUnavailable && <button type="button" className="signature-control" onClick={() => void useAuth.getState().restore()}>Sessiyani qayta tekshirish</button>}
          <Link className="signature-control" to="/oyin?tekshiruv=1">Shaharni ko‘zdan kechirish</Link>
          <Link className="signature-control" to="/kirish?rejim=royxat">Ro‘yxatdan o‘tish</Link>
          <Link className="signature-control" to="/kirish?admin=1">Admin sifatida kirish</Link>
        </nav>
      )}
      {!guest && <BuildBar />}
      {horseHint && !paused && !openStallId && (
        <div className="pointer-events-none absolute inset-x-0 top-20 z-10 flex justify-center px-4">
          <p aria-live="polite" className="game-surface px-4 py-2 text-center text-xs text-slate-100">
            {horseHint === 'near' ? 'F · Otga minish' : horseHint === 'blocked'
              ? "Tushish uchun joy tor. Otni ochiq joyga olib boring."
              : 'WASD · Otni boshqarish / Shift · Tez yurish / F · Tushish'}
          </p>
        </div>
      )}

      {!guest && openStallId && <ShopPanel stallId={openStallId} onClose={closeShop} />}

      {paused && (guest ? (
        <div className="game-shade absolute inset-0 z-30 grid place-items-center p-4">
          <section className="game-surface grid w-full max-w-xs gap-2 p-5">
            <h2 className="font-display text-xl">Mehmon rejimi</h2>
            <button className="signature-control" data-ui-sound="back" onClick={resume}>Yurishni davom ettirish</button>
            <Link className="signature-control" to="/oyin?tekshiruv=1">Shaharni ko‘zdan kechirish</Link>
            <Link className="signature-control" to="/kirish?rejim=royxat">Ro‘yxatdan o‘tish</Link>
            <Link className="signature-control" to="/kirish?admin=1">Admin sifatida kirish</Link>
          </section>
        </div>
      ) : (
        <PauseMenu onResume={resume} onRestart={restart} onExit={() => navigate('/')} />
      ))}

      {!pointerLocked && !paused && !openStallId && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-10 flex justify-center px-4 sm:bottom-28">
          <div className="game-surface pointer-events-auto flex flex-col items-center gap-2 px-5 py-3 text-center">
            <p className="text-xs font-semibold text-slate-100">Sichqoncha bilan kamerani boshqarish uchun bosing</p>
            <button type="button" onClick={requestLock} className="game-primary btn-primary px-4 py-2 text-xs">
              <Icon name="play" size={14} />
              Boshqarishni yoqish
            </button>
            <Link className="signature-control text-xs" to="/oyin?tekshiruv=1">Shaharni ko‘zdan kechirish</Link>
            <p className="text-[10px] text-slate-500">{guest ? "W A S D · yurish · Esc · pauza" : "W A S D · yurish · Shift · yugurish · E · rasta · Esc · pauza"}</p>
          </div>
        </div>
      )}

      {isTouch && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-10 flex justify-center px-4">
          <p className="game-surface px-3 py-2 text-[10px]">
            Mobil sensorli boshqaruv hali qo'shilmagan — hozircha klaviatura va sichqoncha kerak.
          </p>
        </div>
      )}
        </>
      )}
    </div>
  );
}
