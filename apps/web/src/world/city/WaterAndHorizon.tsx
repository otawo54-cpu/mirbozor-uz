import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { terrainTexture } from '../foundation/worldTextures';
import { GATES, canalRadius, getGroundHeightAt } from '../foundation/worldConfig';

function ribbon(segments: number, sample: (t: number, side: number) => [number, number, number]) {
  const positions: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    positions.push(...sample(i / segments, -1), ...sample(i / segments, 1));
    uv.push(i / segments * 79, 0, i / segments * 79, 1);
    if (i < segments) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const horizonSize = 5400;
const horizonSegments = 96;
const horizonStep = horizonSize / horizonSegments;

function horizonHeight(x: number, z: number) {
  const edge = Math.max(Math.abs(x), Math.abs(z));
  const h = Math.max(0, Math.min(1, (edge - 1050) / 850));
  const ridge = Math.pow(.5 + .5 * Math.sin(x * .007 + Math.cos(z * .008) * 1.6), 2);
  return -8 - 6 * (1 - Math.min(1, edge / 980)) + h * (38 + 156 * ridge + 37 * Math.sin(z * .013 + x * .015));
}

function horizonMeshHeight(x: number, z: number) {
  const cellX = Math.floor((x + horizonSize / 2) / horizonStep) * horizonStep - horizonSize / 2;
  const cellZ = Math.floor((z + horizonSize / 2) / horizonStep) * horizonStep - horizonSize / 2;
  const tx = (x - cellX) / horizonStep;
  const tz = (z - cellZ) / horizonStep;
  const right = horizonHeight(cellX + horizonStep, cellZ);
  const bottom = horizonHeight(cellX, cellZ + horizonStep);
  // PlaneGeometry splits each quad along its upper-right to lower-left diagonal.
  if (tx + tz <= 1) return horizonHeight(cellX, cellZ) * (1 - tx - tz) + right * tx + bottom * tz;
  return horizonHeight(cellX + horizonStep, cellZ + horizonStep) * (tx + tz - 1) +
    right * (1 - tz) + bottom * (1 - tx);
}

function rippleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#b5c2ba';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 4) {
    ctx.strokeStyle = y % 3 ? '#d5dfd5' : '#92a7a0';
    ctx.lineWidth = y % 3 ? .75 : 1.3;
    ctx.beginPath();
    for (let x = 0; x <= 64; x += 4) {
      const wave = y + 1.15 * Math.sin((x / 32 + y / 64) * Math.PI * 2);
      if (x === 0) ctx.moveTo(x, wave);
      else ctx.lineTo(x, wave);
    }
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function WaterAndHorizon({ shadows }: { shadows: boolean }) {
  const water = useRef<THREE.MeshStandardMaterial>(null);
  const wheel = useRef<THREE.Group>(null);
  const assets = useMemo(() => {
    const channel = ribbon(480, (t, side) => {
      const a = t * Math.PI * 2;
      const r = canalRadius(a) + side * 12;
      return [r * Math.cos(a), -1.53, r * Math.sin(a)];
    });
    const streams = [-1, 1].map(sign => ribbon(50, (t, side) => {
      const x = sign * (829 + t * 103);
      const z = 392 + t * 62 + 9 * Math.sin(t * 6) + side * 1.7;
      return [x, getGroundHeightAt(x, z) + .13, z];
    }));
    const roads = GATES.map(gate => ribbon(224, (t, side) => {
      const vx = gate.x / 800;
      const vz = gate.z / 800;
      const r = 837 + 830 * t;
      const drift = Math.sin(t * 6) * Math.max(0, t - .16) * 84;
      const x = vx * r + vz * (drift + side * Math.max(2.4, 8 - 18 * t));
      const z = vz * r - vx * (drift + side * Math.max(2.4, 8 - 18 * t));
      const outer = Math.max(Math.abs(x), Math.abs(z)) - 1000;
      const terrain = getGroundHeightAt(x, z);
      const y = outer <= 0 ? terrain : Math.max(horizonMeshHeight(x, z) + .55,
        THREE.MathUtils.lerp(terrain, horizonMeshHeight(x, z) + .55, Math.min(1, outer / 34)));
      return [x, y + .094, z];
    }));
    const horizon = new THREE.PlaneGeometry(horizonSize, horizonSize, horizonSegments, horizonSegments);
    horizon.rotateX(-Math.PI / 2);
    const pos = horizon.getAttribute('position');
    const colors: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      horizon.getAttribute('uv').setXY(i, x, z);
      const edge = Math.max(Math.abs(x), Math.abs(z));
      const h = Math.max(0, Math.min(1, (edge - 1050) / 850));
      pos.setY(i, horizonHeight(x, z));
      const color = new THREE.Color().setScalar(.88 + .047 * Math.sin(x * .037 + z * .051) + .064 * Math.cos(x * .015 - z * .018)).lerp(new THREE.Color('#adbac5'), h * .55);
      colors.push(color.r, color.g, color.b);
    }
    horizon.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    horizon.computeVertexNormals();
    return { channel, streams, roads, horizon, ripples: rippleTexture() };
  }, []);
  useEffect(() => () => {
    [assets.channel, assets.horizon, ...assets.streams, ...assets.roads].forEach(shape => shape.dispose());
    assets.ripples.dispose();
  }, [assets]);
  useFrame(({ clock, camera }, delta) => {
    assets.ripples.offset.x = clock.elapsedTime * .038 % 1;
    if (water.current) water.current.roughness = .35 + Math.sin(clock.elapsedTime * 1.24) * .075;
    if (wheel.current && camera.position.distanceToSquared(wheel.current.position) < 440 ** 2) wheel.current.rotation.z -= delta * .63;
  });
  return <group name="Canal and outer landscape">
    <mesh geometry={assets.horizon}><meshStandardMaterial map={terrainTexture()} vertexColors roughness={1} /></mesh>
    <mesh geometry={assets.channel}>
      <meshStandardMaterial ref={water} map={assets.ripples} color="#528582" side={THREE.DoubleSide} metalness={.12} roughness={.36} />
    </mesh>
    {assets.streams.map((geometry, index) => <mesh key={index} geometry={geometry}>
      <meshStandardMaterial color="#577775" side={THREE.DoubleSide} roughness={.5} />
    </mesh>)}
    {assets.roads.map((geometry, index) => <mesh key={index} geometry={geometry}>
      <meshStandardMaterial color="#aa8961" side={THREE.DoubleSide} roughness={1} />
    </mesh>)}
    {GATES.map(gate => {
      const angle = Math.atan2(gate.z, gate.x);
      const r = canalRadius(angle);
      return <group key={gate.id} position={[Math.cos(angle) * r, 0, Math.sin(angle) * r]} rotation={[0, Math.PI / 2 - angle, 0]}>
        <mesh position={[0, -.55, 0]} receiveShadow={shadows}>
          <boxGeometry args={[17, 1.1, 39]} /><meshStandardMaterial color="#ad9277" roughness={.96} />
        </mesh>
        {[-1, 1].map(side => <group key={side}>
          <mesh position={[side * 8.25, .53, 0]} castShadow={shadows}>
            <boxGeometry args={[.5, 1.06, 36]} /><meshStandardMaterial color="#a68b70" roughness={.93} />
          </mesh>
          {[-17, -10, 0, 10, 17].map(z => <mesh key={z} position={[side * 8.25, .67, z]}>
            <boxGeometry args={[.77, 1.34, .68]} /><meshStandardMaterial color="#bc9e7c" roughness={.96} />
          </mesh>)}
        </group>)}
      </group>;
    })}
    <group position={[776, 0, 344]}>
      <mesh position={[0, 1.3, 0]}><boxGeometry args={[7, 4.2, 6]} /><meshStandardMaterial color="#bb9270" roughness={1} /></mesh>
      <mesh position={[0, 3.9, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[5.3, 2.3, 4]} /><meshStandardMaterial color="#8e694d" roughness={1} /></mesh>
    </group>
    <group ref={wheel} position={[779.8, -.5, 347.2]}>
      <mesh><torusGeometry args={[2.5, .16, 5, 20]} /><meshStandardMaterial color="#725239" roughness={1} /></mesh>
      {Array.from({ length: 10 }, (_, i) => <group key={i} rotation={[0, 0, i * Math.PI / 5]}>
        <mesh position={[0, 1.3, 0]}><boxGeometry args={[.12, 2.65, .24]} /><meshStandardMaterial color="#745337" /></mesh>
        <mesh position={[0, 2.49, 0]}><boxGeometry args={[.61, .17, .77]} /><meshStandardMaterial color="#8f6945" /></mesh>
      </group>)}
    </group>
  </group>;
}

