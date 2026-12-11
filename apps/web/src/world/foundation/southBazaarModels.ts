import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, Euler, Float32BufferAttribute,
  Matrix4, Quaternion, SphereGeometry, Vector3,
} from 'three';
import { bazaarPoint, SOUTH_BAZAAR, type BazaarSite } from './southBazaarLayout';
import { getGroundHeightAt } from './worldConfig';

type Surface = 'masonry' | 'timber' | 'plain';
type Shape = 'box' | 'pot' | 'jar' | 'sack' | 'wheel';
const shapes = {
  box: new BoxGeometry(),
  pot: new CylinderGeometry(0.5, 0.32, 1, 8),
  jar: new CylinderGeometry(0.34, 0.51, 1, 9),
  sack: new SphereGeometry(0.5, 7, 5),
  wheel: new CylinderGeometry(0.5, 0.5, 1, 12),
};
interface Batch {
  positions: number[];
  normals: number[];
  colors: number[];
  uvs: number[];
  indices: number[];
}

const sand = ['#C6A47A', '#D9BE95', '#BF936A', '#DEC3A1', '#C89E73', '#D8B087'];
const plaster = ['#DEC39C', '#E1C59D', '#D5A878', '#DFC7A9'];
const cloth = ['#415B4F', '#895049', '#466078', '#B0804E', '#6B4D58', '#637666'];
const timber = '#775238';
const beam = '#916548';
const recess = '#332821';
const firedClay = ['#A86946', '#D39D69', '#8B5842', '#769283', '#BB794E'];

function modelSite(site: BazaarSite, put: (
  shape: Shape, surface: Surface, color: string, x: number, y: number, z: number,
  width: number, height: number, depth: number, pitch?: number, yaw?: number, roll?: number,
) => void) {
  const { width: w, height: h, depth: d, variant: v } = site;
  const wall = sand[v % sand.length];
  const trim = plaster[v % plaster.length];
  const fabric = cloth[v % cloth.length];
  const box = (surface: Surface, color: string, x: number, y: number, z: number, width: number, height: number, depth: number,
    pitch = 0, yaw = 0, roll = 0) => put('box', surface, color, x, y, z, width, height, depth, pitch, yaw, roll);

  function counter(x: number, z: number, width: number, height = 0.94) {
    box('timber', timber, x, height - 0.06, z, width, 0.13, 0.78);
    box('timber', beam, x, height - 0.34, z - 0.16, width - 0.14, 0.43, 0.22);
    for (const side of [-1, 1]) {
      box('timber', timber, x + side * (width / 2 - 0.14), height * 0.48, z, 0.13, height, 0.59);
    }
    const count = Math.floor(width / 0.55);
    for (let i = 0; i < count; i++) {
      const tx = x + ((i + 0.5) / count - 0.5) * (width - 0.14);
      const tone = firedClay[(i + v) % firedClay.length];
      if (site.goods === 'pottery') {
        const size = 0.24 + (i % 3) * 0.08;
        put('jar', 'plain', tone, tx, height + size * 0.65, z, size, size * 1.3, size);
        put('pot', 'plain', recess, tx, height + size * 1.31, z, size * 0.55, 0.025, size * 0.55);
      } else if (site.goods === 'cloth') {
        box('plain', cloth[(i + v) % cloth.length], tx, height + 0.08 + (i % 2) * 0.06, z, 0.40, 0.15 + (i % 2) * 0.12, 0.45, 0, (i % 3 - 1) * 0.12);
      } else {
        put('pot', 'plain', '#A68153', tx, height + 0.065, z, 0.42, 0.13, 0.42);
        for (const shift of [-1, 0, 1]) {
          const color = site.goods === 'spice' ? ['#B37339', '#B29551', '#934838'][i % 3] : ['#9B6840', '#87904E', '#B67542'][i % 3];
          put('sack', 'plain', color, tx + shift * 0.10, height + 0.145 + (shift === 0 ? 0.05 : 0), z + shift * 0.05, 0.16, 0.15, 0.18);
        }
      }
    }
  }

  function awning(x: number, z: number, width: number, depth: number, top: number, posts: boolean) {
    const stripes = Math.max(5, Math.round(width / 0.74));
    for (let segment = 0; segment < 4; segment++) {
      const s = (segment + 0.5) / 4;
      const fall = 0.22 * s + 0.30 * s * s;
      const pitch = Math.atan((0.22 + 0.6 * s) / depth);
      for (let i = 0; i < stripes; i++) {
        const color = (i + v) % 5 === 0 ? '#B69A74' : (i + v) % 3 === 0 ? cloth[(v + 5) % cloth.length] : fabric;
        box('plain', color, x + ((i + 0.5) / stripes - 0.5) * width, top - fall, z + s * depth,
          width / stripes + 0.002, 0.028, depth / (4 * Math.cos(pitch)) + 0.007, pitch);
        if (segment === 3) {
          box('plain', color, x + ((i + 0.5) / stripes - 0.5) * width, top - 0.58, z + depth,
            width / stripes, 0.22 + (i % 2) * 0.07, 0.026);
        }
      }
    }
    if (posts) {
      const postHeight = top - 0.52;
      for (const side of [-1, 1]) {
        const px = x + side * (width / 2 - 0.17);
        box('timber', timber, px, postHeight / 2 - 0.14, z + depth - 0.1, 0.16, postHeight + 0.28, 0.16);
        box('timber', beam, px, postHeight - 0.16, z + depth - 0.1, 0.24, 0.24, 0.23);
      }
      box('timber', timber, x, postHeight - 0.04, z + depth - 0.1, width, 0.13, 0.13);
    }
  }

  function lantern(x: number, y: number, z: number) {
    box('timber', recess, x, y + 0.22, z - 0.09, 0.045, 0.12, 0.24);
    box('plain', '#D0A462', x, y, z, 0.16, 0.24, 0.15);
    put('jar', 'plain', recess, x, y + 0.15, z, 0.24, 0.11, 0.22);
    put('pot', 'plain', recess, x, y - 0.145, z, 0.21, 0.05, 0.21);
    for (const side of [-1, 1]) box('timber', recess, x + side * 0.077, y, z + 0.078, 0.024, 0.27, 0.022);
  }

  function shutters(x: number, y: number, z: number, width: number, height: number, double: boolean) {
    box('plain', recess, x, y, z, width, height, 0.06);
    box('timber', timber, x, y + height / 2, z + 0.09, width + 0.2, 0.12, 0.14);
    box('timber', beam, x, y - height / 2, z + 0.13, width + 0.27, 0.14, 0.21);
    for (const side of [-1, 1]) {
      box('timber', timber, x + side * width / 2, y, z + 0.08, 0.13, height, 0.14);
      const angle = double ? side * 0.48 : side * 0.06;
      box('timber', v % 4 === 1 ? '#757558' : beam, x + side * width * 0.69, y, z + 0.10,
        width * 0.38, height - 0.11, 0.09, 0, angle);
    }
    if (double) {
      for (let i = -2; i <= 2; i++) box('timber', beam, x + i * width / 6, y, z + 0.08, 0.06, height, 0.07);
      for (const j of [-1, 0, 1]) box('timber', beam, x, y + j * height * 0.23, z + 0.085, width, 0.07, 0.067);
    }
  }

  function building(x: number, z: number, width: number, depth: number, height: number, upstairs: boolean, wing = false) {
    const face = z + depth / 2;
    const band = upstairs ? 3.45 : height - 0.57;
    // The wall behind the open shutters gives the display bay a real recess.
    box('masonry', wall, x, (height - 0.60) / 2, z - 0.20, width, height + 0.60, depth - 0.40);
    box('masonry', trim, x, 0.10, z, width + 0.05, 0.54, depth + 0.04);
    box('masonry', wall, x, (height + band) / 2, face - 0.13, width, height - band, 0.31);
    for (const side of [-1, 1]) {
      box('masonry', trim, x + side * (width / 2 - 0.24), band / 2, face - 0.13, 0.48, band, 0.33);
    }
    const bays = wing ? 1 : width > 10.4 ? 2 : 1;
    for (let j = 0; j < bays; j++) {
      const bx = x + ((j + 0.5) / bays - 0.5) * width * 0.80;
      const opening = Math.min(2.9, width / bays * 0.62);
      shutters(bx, 1.73, face - 0.24, opening, 2.46, false);
      box('timber', beam, bx, 3.02, face - 0.12, opening + 0.40, 0.20, 0.32);
      if (upstairs) shutters(bx, 4.95, face + 0.03, Math.min(1.22, opening), 1.48, true);
      if (wing) lantern(bx, 2.37, face + 0.20);
    }
    if (!wing) {
      const doorX = x + width * 0.354 * (v % 2 ? 1 : -1);
      box('timber', timber, doorX, 1.19, face - 0.24, 0.92, 2.28, 0.12);
      for (let slat = -2; slat <= 2; slat++) {
        box('timber', beam, doorX + slat * 0.14, 1.16, face - 0.145, 0.075, 2.08, 0.035);
      }
      box('plain', '#6A543F', doorX + 0.27, 1.08, face - 0.10, 0.07, 0.10, 0.06);
      counter(x, face + 0.74, width * 0.57);
      awning(x, face + 0.04, width - 0.37, 1.86, 3.40, true);
      lantern(x + width * 0.39, 2.33, face + 0.20);
      const signX = x - width * 0.32;
      box('timber', timber, signX, 3.52, face + 0.07, 1.28, 0.43, 0.15);
      for (const i of [-1, 0, 1]) {
        const accent = site.goods === 'pottery' ? '#BC9D71' : site.goods === 'cloth' ? '#9A7772' : '#A79B6B';
        box('plain', accent, signX + i * 0.29, 3.52, face + 0.158, 0.18, 0.18, 0.035, 0, 0, Math.PI / 4);
      }
      if (site.goods === 'cloth' && !upstairs) {
        box('plain', '#8A514E', x + width * 0.34, 1.87, face + 0.20, 0.83, 1.48, 0.045);
        for (const side of [-1, 1]) box('plain', '#B59B72', x + width * 0.34 + side * 0.32, 1.87, face + 0.23, 0.046, 1.36, 0.013);
      }
    }
    if (upstairs) {
      const balcony = width * (v % 3 === 0 ? 0.83 : 0.64);
      box('timber', timber, x, 4.10, face + 0.51, balcony, 0.23, 1.20);
      box('timber', beam, x, 4.99, face + 1.08, balcony + 0.10, 0.13, 0.15);
      const posts = Math.floor(balcony / 0.42);
      for (let i = 0; i <= posts; i++) {
        box('timber', i % 4 === 0 ? timber : beam, x + (i / posts - 0.5) * balcony, 4.56, face + 1.08,
          i % 4 === 0 ? 0.13 : 0.067, 0.82, 0.125, 0, 0, i % 2 * 0.035);
      }
      for (const side of [-1, 1]) box('timber', beam, x + side * balcony / 2, 4.99, face + 0.56, 0.13, 0.13, 1.05);
      if (site.goods === 'cloth') {
        box('plain', '#834E4A', x + balcony * 0.28, 4.55, face + 1.18, 1.30, 1.08, 0.045);
        for (const side of [-1, 1]) box('plain', '#BB9A62', x + balcony * 0.28 + side * 0.53, 4.55, face + 1.21, 0.077, 1.02, 0.015);
      }
    }
    box('masonry', trim, x, height + 0.02, z, width + 0.22, 0.21, depth + 0.23);
    if (v % 5 < 3 || wing) {
      const parapet = 0.36 + (v % 4) * 0.12;
      box('masonry', wall, x, height + parapet / 2 + 0.10, face - 0.06, width + 0.05, parapet, 0.27);
      box('masonry', wall, x, height + parapet / 2 + 0.10, z - depth / 2, width, parapet, 0.25);
      for (const side of [-1, 1]) box('masonry', wall, x + side * (width / 2 - 0.08), height + parapet / 2 + 0.10, z, 0.22, parapet, depth);
      if (!wing) box('masonry', trim, x + width * 0.27, height + 0.63, z - depth * 0.28, 0.56, 1.0, 0.67);
    } else {
      for (const side of [-1, 1]) box('masonry', '#A17B5C', x, height + 0.42, z + side * depth / 4,
        width + 0.40, 0.20, depth / 2 + 0.24, side * 0.16);
    }
    for (let i = 0; i < Math.floor(width / 0.62); i++) {
      box('timber', timber, x - width * 0.48 + i * 0.62, height - 0.23, face + 0.10, 0.13, 0.15, 0.38);
    }
  }

  if (site.kind === 'shop' || site.kind === 'merchant') {
    building(0, 0, w, d, h, site.kind === 'merchant');
  } else if (site.kind === 'stall') {
    counter(0, -0.4, w - 0.65);
    awning(0, -d / 2 + 0.16, w, d - 0.17, 3.14, true);
    for (const side of [-1, 1]) box('timber', timber, side * (w / 2 - 0.17), 1.43, -d / 2 + 0.16, 0.15, 2.87, 0.15);
  } else {
    const portal = site.kind === 'portal';
    const wing = w * (portal ? 0.26 : 0.22);
    const gap = w - wing * 2;
    for (const side of [-1, 1]) building(side * (w - wing) / 2, 0, wing, d, h, portal, true);
    building(0, -(d - 2.6) / 2, gap, 2.6, h * 0.55, false, true);
    box('plain', '#9A8265', 0, -0.06, 0, gap + 0.24, 0.12, d - 0.60);
    if (portal) {
      const spring = 4.05;
      for (let i = 0; i < 13; i++) {
        const angle = (i + 0.5) * Math.PI / 13;
        box('masonry', trim, Math.cos(angle) * gap * 0.5, spring + Math.sin(angle) * gap * 0.44, d / 2 - 0.25,
          gap * 0.139, 0.51, 0.70, 0, 0, angle - Math.PI / 2);
      }
      box('masonry', wall, 0, 7.86, d / 2 - 0.28, w + 0.2, 0.41, 0.78);
      for (let i = -4; i <= 4; i++) box('plain', i % 2 ? '#4C7770' : '#6D8E83', i * 0.24, 7.86, d / 2 + 0.12,
        0.135, 0.135, 0.025, 0, 0, Math.PI / 4);
    }
  }

  // Props hug walls and counters, leaving the passage in front usable.
  if (site.kind === 'shop' || site.kind === 'merchant' || site.kind === 'stall') {
    const front = site.kind === 'stall' ? -0.66 : d / 2 + 0.31;
    const x = w * 0.29;
    if (v % 4 === 1) {
      box('timber', beam, x, 0.53, front, 0.93, 0.17, 0.63);
      for (const side of [-1, 1]) put('wheel', 'timber', timber, x + side * 0.46, 0.31, front, 0.60, 0.10, 0.60, 0, 0, Math.PI / 2);
      box('timber', timber, x, 0.62, front + 0.41, 0.16, 0.12, 0.54);
      box('timber', beam, x, 0.70, front, 0.64, 0.25, 0.47);
    } else {
      put('sack', 'plain', '#AB9067', x, 0.27, front, 0.48, 0.61, 0.55);
      box('timber', beam, x + 0.48, 0.21, front - 0.06, 0.50, 0.45, 0.54);
      put('jar', 'plain', firedClay[v % firedClay.length], -x, 0.30, front, 0.34, 0.64, 0.34);
    }
  }
}

export function buildSouthBazaar() {
  const cells = new Map<number, Map<Surface, Batch>>();
  const matrix = new Matrix4();
  const position = new Vector3();
  const normal = new Vector3();
  const rotation = new Quaternion();
  const orientation = new Quaternion();
  const scale = new Vector3();
  const euler = new Euler();
  const color = new Color();

  for (const site of SOUTH_BAZAAR) {
    const cell = Math.floor(site.center.z / 92);
    let materials = cells.get(cell);
    if (!materials) cells.set(cell, materials = new Map());
    const bins = materials;
    orientation.setFromEuler(euler.set(0, site.yaw, 0));
    modelSite(site, (shape, surface, tint, x, y, z, w, h, d, pitch = 0, yaw = 0, roll = 0) => {
      let batch = bins.get(surface);
      if (!batch) bins.set(surface, batch = { positions: [], normals: [], colors: [], uvs: [], indices: [] });
      const primitive = shapes[shape];
      const vertices = primitive.getAttribute('position');
      const normals = primitive.getAttribute('normal');
      const uvs = primitive.getAttribute('uv');
      const indices = primitive.index!;
      const ground = bazaarPoint(site, x, z);
      const aboveGrade = surface !== 'masonry' && y < 1.35 && !['court', 'portal'].includes(site.kind);
      const floor = aboveGrade ? getGroundHeightAt(ground.x, ground.z) : site.level;
      position.set(ground.x, floor + y, ground.z);
      rotation.setFromEuler(euler.set(pitch, yaw, roll)).premultiply(orientation);
      scale.set(w, h, d);
      matrix.compose(position, rotation, scale);
      color.set(tint);
      const base = batch.positions.length / 3;
      for (let i = 0; i < vertices.count; i++) {
        position.fromBufferAttribute(vertices, i).applyMatrix4(matrix);
        normal.fromBufferAttribute(normals, i).divide(scale).applyQuaternion(rotation).normalize();
        batch.positions.push(position.x, position.y, position.z);
        batch.normals.push(normal.x, normal.y, normal.z);
        batch.colors.push(color.r, color.g, color.b);
        const horizontal = shape === 'box' && i < 8 ? d : w;
        const vertical = shape === 'box' && i >= 8 && i < 16 ? d : h;
        const repeat = surface === 'masonry' ? 0.50 : 0.75;
        batch.uvs.push(uvs.getX(i) * horizontal * repeat, uvs.getY(i) * vertical * repeat);
      }
      for (let i = 0; i < indices.count; i++) batch.indices.push(base + indices.getX(i));
    });
  }

  return Array.from(cells, ([cell, materials]) => Array.from(materials, ([surface, batch]) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(batch.positions, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(batch.normals, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(batch.colors, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(batch.uvs, 2));
    geometry.setIndex(batch.indices);
    geometry.computeBoundingSphere();
    return { cell, surface, geometry };
  })).flat();
}

