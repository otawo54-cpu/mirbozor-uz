import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { cityModels } from './cityModels';
import { crafts, goods, sitePoint } from './layout';
import { districtSignTexture } from '@/game/textures';
import { Builder, type Finish, type Piece } from './models';
import { getGroundHeightAt } from '../foundation/worldConfig';
import { streetClearance } from '../foundation/streetLayout';

function makeGeometries() {
  const dome = new THREE.SphereGeometry(.5, 20, 9, 0, Math.PI * 2, 0, Math.PI / 2);
  dome.scale(1, 2, 1);
  const pot = new THREE.LatheGeometry([[.1, -.5], [.32, -.45], [.49, -.12], [.45, .16], [.25, .37], [.27, .5]]
    .map(([x, y]) => new THREE.Vector2(x, y)), 10);
  const roof = new THREE.CylinderGeometry(.5, .5, 1, 3);
  roof.rotateX(Math.PI / 2);
  roof.scale(1.155, 1.333, 1);
  roof.translate(0, .333, 0);
  return { box: new THREE.BoxGeometry(), post: new THREE.CylinderGeometry(.5, .51, 1, 10),
    dome, pot, roof, leaf: new THREE.IcosahedronGeometry(.54, 0),
    wheel: new THREE.TorusGeometry(.42, .07, 4, 12), peak: new THREE.ConeGeometry(.53, 1, 5) };
}

function makeAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#dad3bd';
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = -1; col < 4; col++) {
    const shade = 182 + ((row * 31 + col * 17 + 48) % 47);
    ctx.fillStyle = 'rgb(' + shade + ',' + (shade - 6) + ',' + (shade - 13) + ')';
    ctx.fillRect(col * 32 + row % 2 * 16, row * 16, 31, 15);
  }
  ctx.fillStyle = '#c6b9a0';
  ctx.fillRect(128, 0, 128, 128);
  for (let i = 0; i < 100; i++) {
    ctx.fillStyle = i % 3 ? '#b6a98e' : '#e0cfb0';
    ctx.fillRect(128 + (i * 37) % 126, (i * 19) % 43, 1, 82);
  }
  ctx.fillStyle = '#e5ddc6';
  ctx.fillRect(0, 128, 128, 128);
  for (let y = 140; y < 255; y += 16) for (let x = 12; x < 125; x += 16) {
    ctx.fillStyle = '#a49e90';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4, -4, 8, 8);
    ctx.fillStyle = '#fff3d4';
    ctx.fillRect(-1.8, -1.8, 3.6, 3.6);
    ctx.restore();
  }
  const atlas = new THREE.CanvasTexture(canvas);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 4;
  return atlas;
}

const tiles = { brick: [0, .5], wood: [.5, .5], tile: [0, 0] } as const;
function textureGeometry(geometry: THREE.BufferGeometry, finish: keyof typeof tiles) {
  const copy = geometry.clone();
  const uv = copy.getAttribute('uv');
  const [u, v] = tiles[finish];
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u + .015 + uv.getX(i) * .47, v + .015 + uv.getY(i) * .47);
  return copy;
}

type Instance = { matrix: THREE.Matrix4; color: string };
type Lod = 'all' | 'near' | 'far';
type Batch = {
  shape: Piece['shape']; finish: Finish; detail: boolean; lod: Lod; x: number; z: number; instances: Instance[];
};

function batchCity() {
  const batches = new Map<string, Batch>();
  const transform = new THREE.Object3D();
  function add(pieces: Piece[], x: number, y: number, z: number, yaw: number, lod: Lod = 'all') {
    const cell = 180;
    const cx = Math.floor(x / cell) * cell + cell / 2;
    const cz = Math.floor(z / cell) * cell + cell / 2;
    for (const piece of pieces) {
      const [px, py, pz] = piece.position;
      const point = sitePoint({ x, z, yaw }, px, pz);
      transform.position.set(point.x, y + py, point.z);
      transform.rotation.set(...piece.rotation);
      transform.rotateOnWorldAxis(THREE.Object3D.DEFAULT_UP, yaw);
      transform.scale.set(...piece.size);
      transform.updateMatrix();
      const key = [cx, cz, piece.shape, piece.finish, piece.detail, lod].join(':');
      let batch = batches.get(key);
      if (!batch) {
        batch = { shape: piece.shape, finish: piece.finish, detail: piece.detail, lod, x: cx, z: cz, instances: [] };
        batches.set(key, batch);
      }
      batch.instances.push({ matrix: transform.matrix.clone(), color: piece.color });
    }
  }

  for (const { site, pieces } of cityModels) {
    const hasLod = site.kind === 'house' || site.kind === 'shop' || site.kind === 'workshop';
    add(pieces, site.x, site.y, site.z, site.yaw, hasLod ? 'near' : 'all');
    if (hasLod) {
      // The first piece is the masonry shell. Center, height and roof stay aligned at both levels.
      const shell: Piece = { ...pieces[0], finish: 'plain' };
      const roof = pieces.find(piece => piece.shape === 'roof');
      const silhouette: Piece[] = roof ? [shell, { ...roof, finish: 'plain' }] : [shell];
      add(silhouette, site.x, site.y, site.z, site.yaw, 'far');
    }
  }
  for (let i = 0; i < 480; i++) {
    const angle = i * 2.399963;
    const r = i % 3 === 0 ? 884 + i % 89 : 125 + (i * 137 % 619);
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    if (streetClearance({ x, z }) < 4 || cityModels.some(({ site }) =>
      Math.hypot(x - site.x, z - site.z) < site.radius + 4)) continue;
    if (r > 850 && Math.min(Math.abs(x), Math.abs(z)) < 19) continue;
    const builder = new Builder(() => {});
    builder.tree(0, 0, .65 + (i * 7 % 15) / 17, i % 3);
    builder.part('leaf', 'plain', '#917b5e', 2.3, .2, -1.4, 1.5, .64, .94, true);
    add(builder.pieces, x, getGroundHeightAt(x, z), z, angle);
  }
  for (const [x, z] of [[-660, 720], [700, -716], [740, 685]]) {
    for (let row = 0; row < 9; row++) {
      const builder = new Builder(() => {});
      builder.box(row % 2 ? '#816344' : '#717648', 0, .16, 0, 2, .35, 32, 'plain');
      for (let i = 0; i < 9; i++) builder.part('leaf', 'plain', '#76844c', 0, .47, (i - 4) * 3.5, .76, .82, .67, true);
      add(builder.pieces, x + row * 2.35, getGroundHeightAt(x + row * 2.35, z), z, 0);
    }
  }
  return [...batches.entries()];
}

function BatchMesh({ batch, geometry, material, shadows, distance }: {
  batch: Batch; geometry: THREE.BufferGeometry; material: THREE.Material; shadows: boolean; distance: number;
}) {
  const mesh = useMemo(() => {
    const instance = new THREE.InstancedMesh(geometry, material, batch.instances.length);
    const color = new THREE.Color();
    batch.instances.forEach(({ matrix, color: value }, index) => {
      instance.setMatrixAt(index, matrix);
      instance.setColorAt(index, color.set(value));
    });
    instance.computeBoundingSphere();
    return instance;
  }, [batch, geometry, material]);
  useEffect(() => () => { mesh.dispose(); }, [mesh]);
  const ref = useRef<THREE.InstancedMesh>(null);
  useFrame(({ camera }) => {
    if (!ref.current) return;
    const planar = (camera.position.x - batch.x) ** 2 + (camera.position.z - batch.z) ** 2;
    const squaredDistance = planar + camera.position.y ** 2;
    const shellDistance = distance + 16;
    const near = squaredDistance < shellDistance ** 2;
    const far = shadows ? 1050 : 810;
    const withinView = camera.position.y > 180 || planar < far ** 2;
    ref.current.visible = batch.lod === 'far' ? !near && withinView :
      (batch.lod === 'all' || near) && (batch.detail ? squaredDistance < distance ** 2 : withinView);
    ref.current.castShadow = batch.lod !== 'far' && shadows && planar < 285 ** 2 && camera.position.y < 250;
  });
  return <primitive ref={ref} object={mesh} receiveShadow={shadows} />;
}

function LandmarkSigns() {
  const landmarks = cityModels.filter(({ site }) =>
    site.kind === 'market' || site.kind === 'hall' || site.kind === 'tea' ||
    (site.kind === 'workshop' && site.variant < crafts.length &&
      cityModels.find(model => model.site.kind === 'workshop' && model.site.variant === site.variant)?.site === site));
  return <group name="District signboards">{landmarks.map(({ site }) => {
    const workshop = site.kind === 'workshop';
    const hall = site.kind === 'hall';
    const name = site.kind === 'market' ? 'MIRBOZOR' : hall ? goods[site.variant] :
      workshop ? crafts[site.variant] : 'Choyxona';
    const position = sitePoint(site, 0, workshop ? site.d / 2 - 1.32 : site.d / 2 + .51);
    const height = site.kind === 'market' ? 8.9 : hall ? 5.94 : workshop ? 3.19 : 2.75;
    return <mesh key={site.id} position={[position.x, site.y + height, position.z]} rotation={[0, site.yaw, 0]}>
      <planeGeometry args={[workshop ? 2.8 : 4.4, workshop ? .7 : 1.1]} />
      <meshBasicMaterial map={districtSignTexture(name)} />
    </mesh>;
  })}</group>;
}

export function CityBuildings({ shadows, detailDistance }: { shadows: boolean; detailDistance: number }) {
  const batches = useMemo(batchCity, []);
  const assets = useMemo(() => {
    const shapes = makeGeometries();
    const atlas = makeAtlas();
    const textureShapes = new Map<string, THREE.BufferGeometry>();
    for (const [, batch] of batches) {
      const { shape, finish } = batch;
      const key = shape + finish;
      if (!textureShapes.has(key)) textureShapes.set(key, finish in tiles
        ? textureGeometry(shapes[shape], finish as keyof typeof tiles) : shapes[shape]);
    }
    const patterned = new THREE.MeshStandardMaterial({ map: atlas, roughness: .92 });
    const plain = new THREE.MeshStandardMaterial({ roughness: .91, flatShading: true });
    const glow = new THREE.MeshStandardMaterial({ roughness: .58, emissive: '#e49a38', emissiveIntensity: .55 });
    return { shapes, atlas, textureShapes, patterned, plain, glow };
  }, [batches]);
  useEffect(() => () => {
    new Set([...Object.values(assets.shapes), ...assets.textureShapes.values()]).forEach(geometry => geometry.dispose());
    assets.atlas.dispose();
    assets.patterned.dispose();
    assets.plain.dispose();
    assets.glow.dispose();
  }, [assets]);
  return <group name="City districts"><LandmarkSigns />{batches.map(([key, batch]) => (
    <BatchMesh key={key} batch={batch} geometry={assets.textureShapes.get(batch.shape + batch.finish)!}
      material={batch.finish === 'plain' ? assets.plain : batch.finish === 'glow' ? assets.glow : assets.patterned}
      shadows={shadows} distance={detailDistance} />
  ))}</group>;
}

