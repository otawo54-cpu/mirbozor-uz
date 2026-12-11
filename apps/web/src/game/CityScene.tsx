import { memo } from 'react';
import { QUALITY_PRESETS, STALLS, type Quality } from '@mirbozor/game-core';
import { WorldFoundation } from '@/world/foundation';
import { CityFortification } from '@/world/fortification';
import { ParcelOverlay } from '@/world/foundation/ParcelOverlay';
import { SouthBazaar } from '@/world/foundation/SouthBazaar';
import { CityBuildings } from '@/world/city/CityBuildings';
import { KilnSmoke } from '@/world/city/KilnSmoke';
import { WaterAndHorizon } from '@/world/city/WaterAndHorizon';
import { GateHorseArea } from '@/world/horse/GateHorseArea';
import { Environment } from './Environment';
import { Stall } from './Stall';
import { Npcs } from './Npc';
import { PlacedObjects } from './BuildObjects';

// Both camera modes render this same city, including player-built objects.
export const CityScene = memo(function CityScene({ quality, showParcels = false, evening = false }: { quality: Quality; showParcels?: boolean; evening?: boolean }) {
  const { shadows } = QUALITY_PRESETS[quality];

  return (
    <>
      <Environment quality={quality} evening={evening} />
      <group name="MIRBOZOR shared city">
        <WorldFoundation receiveShadow={shadows} />
        {showParcels && <ParcelOverlay />}
        <SouthBazaar shadows={shadows} />
        <CityBuildings shadows={shadows} detailDistance={{ low: 230, medium: 380, high: 550 }[quality]} />
        <WaterAndHorizon shadows={shadows} />
        {quality !== "low" && <KilnSmoke />}
        <CityFortification shadows={shadows} />
        <GateHorseArea shadows={shadows} />
        {STALLS.map((stall) => <Stall key={stall.id} stall={stall} shadows={shadows} />)}
        <Npcs shadows={shadows} />
        <PlacedObjects />
      </group>
    </>
  );
});
