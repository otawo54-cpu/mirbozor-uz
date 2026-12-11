import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { useHorseRide } from './horseRuntime';
import { BoxGeometry, CatmullRomCurve3, CircleGeometry, CylinderGeometry, Float32BufferAttribute, LatheGeometry, MeshStandardMaterial,
  TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HorseEntity } from './HorseEntity';
import { gateHorseConfig as zone } from './horseConfig';

const wood = new MeshStandardMaterial({ color: '#634630', roughness: 1 });
const endgrain = new MeshStandardMaterial({ color: '#9b744e', roughness: 1 });
const rope = new MeshStandardMaterial({ color: '#b19364', roughness: 1 });
const pottery = new MeshStandardMaterial({ color: '#855945', roughness: .91 });
const water = new MeshStandardMaterial({ color: '#596c64', roughness: .3 });
const straw = new MeshStandardMaterial({ color: '#b79655', roughness: 1 });
const soil = new MeshStandardMaterial({ color: '#ae8759', roughness: 1, vertexColors: true, transparent: true, depthWrite: false });

const post = new CylinderGeometry(.089, .12, 1.19, 7);
const cap = new CylinderGeometry(.085, .089, .016, 7);
const ring = new TorusGeometry(.094, .015, 5, 12);
const basin = new LatheGeometry([[0, .018], [.22, .018], [.31, .11], [.324, .28], [.308, .35],
  [.282, .35], [.283, .27], [.24, .08], [0, .08]].map(([x, y]) => new Vector2(x, y)), 14);
const waterSurface = new CircleGeometry(.282, 14).rotateX(-Math.PI / 2);
const dirt = new CircleGeometry(1, 22).rotateX(-Math.PI / 2).scale(2.55, 1, 1.62);
const dirtColors = new Float32Array(dirt.getAttribute('position').count * 4);
for (let index = 0; index < dirtColors.length; index += 4) {
  dirtColors.set([1, 1, 1, index === 0 ? .43 : 0], index);
}
dirt.setAttribute('color', new Float32BufferAttribute(dirtColors, 4));
const feed = new BoxGeometry(.82, .035, .38);
const troughBoards = [
  new BoxGeometry(.98, .077, .49).translate(0, .195, 0),
  ...[-1, 1].flatMap((side) => [
    new BoxGeometry(1.01, .24, .065).rotateX(side * .13).translate(0, .34, side * .236),
    new BoxGeometry(.065, .24, .47).translate(side * .468, .34, 0),
    new BoxGeometry(.12, .18, .49).translate(side * .36, .09, 0),
  ]),
];
const trough = mergeGeometries(troughBoards);
troughBoards.forEach((board) => board.dispose());

const strawPieces = Array.from({ length: 55 }, (_, index) => {
  const angle = index * 2.399963;
  const radius = .17 + ((index * 31) % 53) / 56;
  const length = .09 + ((index * 13) % 17) / 90;
  return new BoxGeometry(.012, .012, length)
    .rotateX(Math.cos(index) * .14).rotateY(angle * 1.8)
    .translate(Math.cos(angle) * radius * 1.9 - .16, .018, Math.sin(angle) * radius * 1.3);
});
const strawScatter = mergeGeometries(strawPieces);
strawPieces.forEach((piece) => piece.dispose());

const lead = new TubeGeometry(new CatmullRomCurve3([
  new Vector3(zone.post.x, 1.04, zone.post.z),
  new Vector3(-1.2, .92, -.03),
  new Vector3(-.91, .99, -.015),
  new Vector3(-.71, 1.28, 0),
  new Vector3(-.47, 1.63, 0),
]), 12, .017, 5, false);

export const GateHorseArea = memo(function GateHorseArea({ shadows }: { shadows: boolean }) {
  const horse = useHorseRide();
  const tether = useRef<Mesh>(null);
  useFrame(() => {
    if (tether.current) tether.current.visible = horse?.tethered ?? true;
  });
  return (
    <group name={zone.id} position={[zone.x, zone.y, zone.z]} dispose={null}>
      <mesh position={[0, .009, 0]} geometry={dirt} material={soil} receiveShadow={shadows} />
      <mesh geometry={strawScatter} material={straw} receiveShadow={shadows} />
      <mesh ref={tether} geometry={lead} material={rope} />
      <group position={[zone.post.x, 0, zone.post.z]}>
        <mesh position={[0, .595, 0]} geometry={post} material={wood} castShadow={shadows} />
        <mesh position={[0, 1.19, 0]} geometry={cap} material={endgrain} />
        {[1.013, 1.044].map((height) => (
          <mesh key={height} position={[0, height, 0]} rotation-x={Math.PI / 2} geometry={ring} material={rope} />
        ))}
      </group>
      <group position={[zone.water.x, 0, zone.water.z]}>
        <mesh geometry={basin} material={pottery} castShadow={shadows} />
        <mesh position-y={.272} geometry={waterSurface} material={water} />
      </group>
      <group position={[zone.feeder.x, 0, zone.feeder.z]}>
        <mesh geometry={trough} material={wood} castShadow={shadows} />
        <mesh position-y={.246} geometry={feed} material={straw} />
      </group>
      {zone.horses.map((anchor) => <HorseEntity key={anchor.id} anchor={anchor} shadows={shadows} />)}
    </group>
  );
});
