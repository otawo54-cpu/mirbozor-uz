import * as THREE from 'three';
import { getTerrainHeightAt } from './worldConfig';

export interface FlatPoint {
  x: number;
  z: number;
}

interface SurfacePoint extends FlatPoint {
  y?: number;
  shade?: number;
}

export function polygonArea(points: readonly FlatPoint[]): number {
  let area = 0;
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    area += a.x * b.z - b.x * a.z;
  }
  return area / 2;
}

/** Batches road ribbons and courts by shared material. Textures use metre-based UVs. */
export class FlatSurfaceBuilder {
  private positions: number[] = [];
  private colors: number[] = [];
  private uvs: number[] = [];
  private indices: number[] = [];

  addPolygon(points: readonly SurfacePoint[]): void {
    const ordered = polygonArea(points) > 0 ? [...points].reverse() : points;
    const base = this.positions.length / 3;
    for (const { x, z, y = 0, shade = 1 } of ordered) {
      this.positions.push(x, y, z);
      this.colors.push(shade, shade, shade);
      this.uvs.push(x, z);
    }
    for (let i = 1; i < ordered.length - 1; i += 1) {
      this.indices.push(base, base + i, base + i + 1);
    }
  }

  build(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }
}

export function buildGroundChunk(minX: number, minZ: number, size: number): THREE.BufferGeometry {
  const steps = Math.ceil(size / 6.25);
  const geometry = new THREE.PlaneGeometry(size, size, steps, steps);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(minX + size / 2, 0, minZ + size / 2);
  const positions = geometry.getAttribute('position');
  const uvs = geometry.getAttribute('uv');
  const normals = geometry.getAttribute('normal');
  const colors: number[] = [];
  const normal = new THREE.Vector3();
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    positions.setY(i, getTerrainHeightAt(x, z));
    uvs.setXY(i, x, z);
    normal.set(
      getTerrainHeightAt(x - 0.5, z) - getTerrainHeightAt(x + 0.5, z),
      1,
      getTerrainHeightAt(x, z - 0.5) - getTerrainHeightAt(x, z + 0.5),
    ).normalize();
    normals.setXYZ(i, normal.x, normal.y, normal.z);
    const shade = 0.88 + 0.047 * Math.sin(x * 0.037 + z * 0.051) + 0.064 * Math.cos(x * 0.015 - z * 0.018);
    colors.push(shade, shade, shade);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

