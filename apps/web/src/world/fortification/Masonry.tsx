import { useLayoutEffect, useRef } from 'react';
import { BoxGeometry, CylinderGeometry, MeshStandardMaterial, Object3D, Color, SphereGeometry, type BufferGeometry, type InstancedMesh } from 'three';

export const boxGeometry = new BoxGeometry();
export const towerGeometry = new CylinderGeometry(0.91, 1, 1, 18);
export const domeGeometry = new SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);

export function masonryMaterial(color: string) {
  const material = new MeshStandardMaterial({ color, roughness: 0.92 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMasonryPosition;\nvarying vec3 vMasonryNormal;')
      .replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vMasonryPosition = position;
        vMasonryNormal = normal;
        #ifdef USE_INSTANCING
          vMasonryPosition *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        #endif
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMasonryPosition;\nvarying vec3 vMasonryNormal;')
      .replace('#include <map_fragment>', `
        #include <map_fragment>
        vec3 masonryNormal = abs(vMasonryNormal);
        float along = masonryNormal.x > masonryNormal.z ? vMasonryPosition.z : vMasonryPosition.x;
        float vertical = masonryNormal.y > 0.8 ? vMasonryPosition.z : vMasonryPosition.y;
        vec2 brick = vec2(along / 0.7, vertical / 0.28);
        brick.x += 0.5 * mod(floor(brick.y), 2.0);
        vec2 brickCell = floor(brick);
        vec2 seam = min(fract(brick), 1.0 - fract(brick));
        float pixel = max(fwidth(brick.x), fwidth(brick.y));
        float mortar = 1.0 - smoothstep(0.035, 0.06 + pixel, min(seam.x, seam.y));
        float variation = fract(sin(dot(brickCell, vec2(12.9898, 78.233))) * 43758.5453);
        float tone = mix(0.86 + 0.20 * variation, 0.72, mortar);
        diffuseColor.rgb *= mix(tone, 0.93, smoothstep(0.17, 0.6, pixel));
      `);
  };
  return material;
}

export const masonry = masonryMaterial('#ffffff');
export const ceramic = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.64 });

export type Piece = [x: number, y: number, z: number, width: number, height: number, depth: number, color: string, yaw?: number, roll?: number];

export function MasonryBatch({ pieces, geometry = boxGeometry, material = masonry, shadows = false }: {
  pieces: Piece[];
  geometry?: BufferGeometry;
  material?: MeshStandardMaterial;
  shadows?: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null!);
  useLayoutEffect(() => {
    const transform = new Object3D();
    const color = new Color();
    pieces.forEach(([x, y, z, width, height, depth, tone, yaw = 0, roll = 0], index) => {
      transform.position.set(x, y, z);
      transform.rotation.set(0, yaw, roll, 'YXZ');
      transform.scale.set(width, height, depth);
      transform.updateMatrix();
      mesh.current.setMatrixAt(index, transform.matrix);
      mesh.current.setColorAt(index, color.set(tone));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [pieces]);

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, material, pieces.length]}
      castShadow={shadows}
      receiveShadow={shadows}
      dispose={null}
    />
  );
}
