/**
 * MIRBOZOR CITY — WORLD FOUNDATION (1-bosqich).
 *
 * Tashqi kod faqat shu faylga tayansin:
 *   import { WorldFoundation, BUILDING_PARCELS } from '@/world/foundation';
 */
export { WorldFoundation, default as WorldFoundationDefault } from './WorldFoundation';
export type { WorldFoundationProps } from './WorldFoundation';

export { Terrain } from './Terrain';
export type { TerrainProps } from './Terrain';

export { RoadNetwork, buildRoadGeometry } from './RoadNetwork';
export type { RoadNetworkProps } from './RoadNetwork';

export { CentralPlaza } from './CentralPlaza';
export type { CentralPlazaProps } from './CentralPlaza';

export {
  WORLD,
  CITY_CENTER,
  CITY_BOUNDS,
  CENTRAL_PLAZA,
  MAIN_ROAD,
  RING_ROAD,
  INNER_ROAD,
  GATES,
  GATE_BY_ID,
  FOUNDATION_COLLIDERS,
  createCityBoundaryColliders,
  getGroundHeightAt,
  mainRoadHalfWidth,
} from './worldConfig';
export type { CityBounds, CompassDirection, GateDef } from './worldConfig';

export { BUILDING_PARCELS, PARCEL_COLORS } from './DistrictLayout';
export type { BuildingParcel } from './DistrictLayout';

export { polygonArea } from './geometry';
export type { FlatPoint } from './geometry';
