import { useLayoutEffect, useRef, type ComponentRef } from 'react';
import { SignatureLink } from '@/components/ui/SignatureControl';
import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Fog } from 'three';
import { GATES, WORLD, PARCEL_COLORS } from '@/world/foundation';
import { CITY_SITES } from '@/world/city/layout';
import { TRADE_STREETS } from '@/world/foundation/streetLayout';
import { gateHorseConfig } from '@/world/horse/horseConfig';
import type { InspectionPose } from './reloadState';

function districtView(id: string, name: string, siteId: string, distance: number) {
  const site = CITY_SITES.find(s => s.id === siteId)!;
  return { id, name, target: [site.x, site.y + 2, site.z],
    position: [site.x + Math.sin(site.yaw) * distance + Math.cos(site.yaw) * distance * .52,
      site.y + distance * .69, site.z + Math.cos(site.yaw) * distance - Math.sin(site.yaw) * distance * .52] };
}

const views = [
  { id: 'shahar', name: 'Butun shahar', target: [0, 0, 0], position: [0, 1450, 950] },
  { id: 'markaz', name: 'Markaziy bozor', target: [0, 3, -35], position: [53, 61, 56] },
  { id: 'yuqori', name: 'Yuqoridan', target: [0, 0, 0], position: [0, 1650, 12] },
  ...TRADE_STREETS.map((street, index) => {
    const point = street.samples[38];
    const outward = GATES[index];
    return { id: 'savdo-' + street.id, name: ['Janubiy', 'Shimoliy', 'Sharqiy', 'G‘arbiy'][index] + ' savdo ko‘chasi',
      target: [point.x, 3, point.z], position: [point.x + outward.x * .09 + outward.z * .014, 19, point.z + outward.z * .09 - outward.x * .014] };
  }),
  districtView('mahalla', 'Turar joy mahallalari', CITY_SITES.find(s => s.kind === 'house')!.id, 47),
  districtView('ustaxona', 'Hunarmandlar hududi', CITY_SITES.find(s => s.kind === 'workshop')!.id, 34),
  districtView('karvonsaroy', 'Sharqiy karvonsaroy', 'karvon-sharq', 62),
  districtView('karvonsaroy-garb', 'G‘arbiy karvonsaroy', 'karvon-garb', 62),
  districtView('citadel', 'Qal’a', 'qala', 85),
  districtView('choyxona', 'Choyxona', 'choyxona', 31),
  districtView('bog', 'Bog‘lar', 'bog', 42),
  districtView('savdo-gumbazi', 'Savdo gumbazlari', 'toq-0', 32),
  { id: 'kanal', name: 'Suv kanali va ko‘prik', target: [0, 0, 852], position: [54, 40, 897] },
  { id: gateHorseConfig.id, name: 'Janubiy darvoza · Ot joyi',
    target: [gateHorseConfig.x - .5, gateHorseConfig.y + 1.1, gateHorseConfig.z],
    position: [gateHorseConfig.x - 7, gateHorseConfig.y + 4.4, gateHorseConfig.z - 6] },
  ...GATES.map(({ id, name, x, z }) => ({
    id,
    name,
    target: [x, 8, z],
    position: [x + (x / WORLD.cityRadius) * 48, 29, z + (z / WORLD.cityRadius) * 48],
  })),
];

export function InspectionCamera({ viewId, restoredPose, onPoseChange }: {
  viewId: string;
  restoredPose: InspectionPose | null;
  onPoseChange: (pose: InspectionPose) => void;
}) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, scene, gl } = useThree();
  const initialized = useRef<{ camera: typeof camera; viewId: string } | null>(null);

  useLayoutEffect(() => {
    const fog = scene.fog;
    const far = camera.far;
    const near = camera.near;
    scene.fog = new Fog('#C3D2DA', 1300, 3500);
    camera.far = 4000;
    camera.updateProjectionMatrix();
    return () => {
      scene.fog = fog;
      camera.far = far;
      camera.near = near;
      camera.updateProjectionMatrix();
    };
  }, [camera, scene]);

  useLayoutEffect(() => {
    if (initialized.current?.camera === camera && initialized.current.viewId === viewId) return;
    initialized.current = { camera, viewId };
    const view = views.find(({ id }) => id === viewId) ?? views[0];
    camera.position.fromArray(restoredPose?.position ?? view.position);
    controls.current?.target.fromArray(restoredPose?.target ?? view.target);
    controls.current?.update();
    onPoseChange({ position: camera.position.toArray(), target: controls.current?.target.toArray() ?? view.target });
  }, [camera, onPoseChange, restoredPose, viewId]);

  return (
    <OrbitControls
      ref={controls}
      domElement={gl.domElement}
      minDistance={8}
      maxDistance={2300}
      maxPolarAngle={Math.PI * 0.48}
      screenSpacePanning={false}
      onChange={() => {
        if (!controls.current) return;
        const target = controls.current.target;
        const near = Math.max(0.1, camera.position.distanceTo(target) / 110);
        if (Math.abs(camera.near - near) > 0.01) {
          camera.near = near;
          camera.updateProjectionMatrix();
        }
        onPoseChange({ position: camera.position.toArray(), target: target.toArray() });
      }}
    />
  );
}

export function InspectionPanel({ viewId, onSelect, showParcels, onParcelsChange, evening, onEveningChange }: {
  viewId: string;
  onSelect: (id: string) => void;
  showParcels: boolean;
  evening: boolean;
  onEveningChange: (value: boolean) => void;
  onParcelsChange: (value: boolean) => void;
}) {
  return (
    <aside aria-label="Shahar tekshiruvi" className="game-surface game-inspection-panel absolute left-3 top-3 z-20 w-[min(20rem,calc(100%-1.5rem))] p-3 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-sm font-semibold">Shahar tekshiruvi</h1>
        <SignatureLink className="!min-h-9 text-xs" to="/oyin" icon="back" sound="back">O‘yinga qaytish</SignatureLink>
      </div>
      <label className="mt-3 block text-xs" htmlFor="inspection-view">Ko‘rish nuqtasi</label>
      <select
        id="inspection-view"
        className="field mt-1 w-full text-sm"
        value={viewId}
        onChange={(event) => onSelect(event.target.value)}
      >
        {views.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
      <label className="mt-2 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={showParcels} onChange={(event) => onParcelsChange(event.target.checked)} />
        Qurilish uchun ajratilgan joylar
      </label>
      <label className="mt-2 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={evening} onChange={(event) => onEveningChange(event.target.checked)} />
        Kechki yoritish
      </label>
      {showParcels && (
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs">
          <span style={{ color: PARCEL_COLORS.trade }}>Savdo</span>
          <span style={{ color: PARCEL_COLORS.workshop }}>Ustaxona</span>
          <span style={{ color: PARCEL_COLORS.housing }}>Turar joy</span>
        </div>
      )}
      <p className="mt-2 text-xs leading-relaxed text-slate-300">
        Chap tugma bilan torting, o‘ng tugma bilan suring. G‘ildirak yaqinlashtiradi.
      </p>
    </aside>
  );
}
