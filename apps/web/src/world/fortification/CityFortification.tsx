import { CityWalls } from './CityWalls';
import { MainGate } from './MainGate';
import { SecondaryGates } from './SecondaryGates';
import { WatchTowers } from './WatchTowers';

export function CityFortification({ shadows = false }: { shadows?: boolean } = {}) {
  return (
    <group name="MIRBOZOR city fortification">
      <CityWalls />
      <MainGate shadows={shadows} />
      <SecondaryGates shadows={shadows} />
      <WatchTowers />
    </group>
  );
}
