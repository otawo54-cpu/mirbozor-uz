import { sitePoint, type Site } from './layout';
import { getGroundHeightAt } from '../foundation/worldConfig';

type Shape = 'box' | 'post' | 'dome' | 'leaf' | 'pot' | 'roof' | 'wheel' | 'peak';
export type Finish = 'brick' | 'wood' | 'tile' | 'plain' | 'glow';
export interface Piece {
  shape: Shape;
  finish: Finish;
  color: string;
  position: [number, number, number];
  size: [number, number, number];
  rotation: [number, number, number];
  detail: boolean;
}

const wood = '#684733';
const gold = '#ce9d48';
const stone = '#a18c73';
const teal = '#267484';
const plaster = ['#c79769', '#d2ab80', '#be8963', '#dbb28c', '#c6a481', '#b78162'];
const cloth = ['#8f483b', '#2f6e66', '#385e79', '#a57840', '#754f65', '#677b45', '#d29c55'];

export class Builder {
  readonly pieces: Piece[] = [];
  constructor(readonly solid: (x: number, z: number, w: number, d: number, h: number) => void) {}

  part(shape: Shape, finish: Finish, color: string, x: number, y: number, z: number,
    w: number, h: number, d: number, detail = false, rz = 0, rx = 0, ry = 0) {
    this.pieces.push({ shape, finish, color, position: [x, y, z], size: [w, h, d], rotation: [rx, ry, rz], detail });
  }

  box(color: string, x: number, y: number, z: number, w: number, h: number, d: number,
    finish: Finish = 'plain', detail = false) {
    this.part('box', finish, color, x, y, z, w, h, d, detail);
  }

  masonry(color: string, x: number, z: number, w: number, d: number, h: number, base = 0) {
    this.box(color, x, base + h / 2 - 0.8, z, w, h + 1.6, d, 'brick');
    this.box(stone, x, base + 0.12, z, w + 0.14, 0.37, d + 0.14, 'brick');
    this.solid(x, z, w, d, base + h);
  }

  post(x: number, z: number, h: number, y = 0, width = .23) {
    this.part('post', 'wood', wood, x, y + h / 2, z, width, h, width, true);
    this.box(stone, x, y + .1, z, width + .16, .2, width + .16, 'brick', true);
    if (y === 0) this.solid(x, z, width, width, h);
  }

  lantern(x: number, y: number, z: number) {
    this.part('post', 'plain', '#493c30', x, y, z, .31, .5, .31, true);
    this.part('post', 'glow', '#e5ad54', x, y - .04, z, .25, .3, .25, true);
    this.part('peak', 'plain', '#764c30', x, y + .23, z, .41, .2, .41, true);
  }

  tree(x: number, z: number, scale: number, type = 0, base = 0) {
    const height = (type === 1 ? 4 : 2.5) * scale;
    this.part('post', 'wood', wood, x, base + height * .45, z, .27 * scale, height, .27 * scale);
    this.part('leaf', 'plain', ['#617647', '#687f4e', '#81904e'][type], x, base + height, z,
      (type === 1 ? 1.35 : 2.8) * scale, (type === 1 ? 5 : 2.4) * scale, 2.35 * scale);
    this.part('leaf', 'plain', '#4f693e', x + .65 * scale, base + height * .86, z + .36 * scale,
      1.8 * scale, 1.55 * scale, 1.6 * scale, true);
    this.solid(x, z, .36 * scale, .36 * scale, base + height);
  }

  jar(x: number, y: number, z: number, size = .55, color = '#a75d3f') {
    this.part('pot', 'plain', color, x, y, z, size, size, size, true);
  }

  cart(x: number, z: number) {
    this.box(wood, x, .82, z, 1.6, .34, 2.5, 'wood', true);
    for (const side of [-1, 1]) {
      this.box('#8e6441', x + side * .74, 1.08, z, .13, .42, 2.5, 'wood', true);
      this.box(wood, x + side * .43, .66, z + 1.65, .12, .12, 1.43, 'wood', true);
      this.part('wheel', 'wood', wood, x + side * .88, .59, z, 1.13, 1.13, 1.13, true, 0, 0, Math.PI / 2);
    }
    this.solid(x, z, 1.95, 2.7, 1.25);
  }

  canopy(x: number, z: number, w: number, d: number, y: number, variant: number) {
    for (const side of [-1, 1]) this.post(x + side * (w / 2 - .2), z + d / 2 - .18, y - .24);
    for (let i = 0; i < 7; i++) {
      const color = i % 3 === 1 ? '#d8be8e' : cloth[variant % cloth.length];
      this.part('box', 'plain', color, x + w * ((i + .5) / 7 - .5), y, z, w / 7 + .007, .08, d, true, 0, .12);
      this.box(color, x + w * ((i + .5) / 7 - .5), y - .26, z + d / 2, w / 7, .38, .06, 'plain', true);
    }
  }

  display(type: number, x: number, z: number, w: number) {
    this.box(wood, x, .55, z, w, 1.1, .86, 'wood', true);
    this.solid(x, z, w, .86, 1.1);
    for (let i = 0; i < 6; i++) {
      const px = x + w * ((i + .5) / 6 - .5);
      if (type === 4 || type === 3) this.jar(px, 1.35, z, .33 + i % 3 * .07, type === 4 ? teal : cloth[i]);
      else if (type === 5 || type === 6) this.part('leaf', 'plain', ['#a06a3c', '#a94132', '#708542'][i % 3],
        px, 1.28, z, .38, .34, .52, true);
      else this.box(type === 0 ? gold : cloth[(i + type) % cloth.length], px, 1.18, z, w / 8, .15 + i % 3 * .065, .6, 'plain', true);
    }
  }

  arch(x: number, z: number, span: number, spring: number, rise: number, decorated: boolean, back = false) {
    for (const side of [-1, 1]) {
      this.box(decorated ? teal : stone, x + side * (span / 2 + .21), spring / 2, z, .5, spring, .55, decorated ? 'tile' : 'brick');
      this.solid(x + side * (span / 2 + .21), z, .5, .55, spring);
    }
    for (let i = 0; i <= 14; i++) {
      const a = i * Math.PI / 14;
      const dx = span / 2 * Math.cos(a);
      const dy = rise * Math.sin(a);
      const rotation = Math.atan2(rise * Math.cos(a), -span / 2 * Math.sin(a));
      this.part('box', decorated ? 'tile' : 'brick', decorated && i % 4 === 0 ? gold : decorated ? teal : stone,
        x + dx, spring + dy, z, span * .14, .47, .56, false, rotation);
    }
    if (!back) this.lantern(x - span / 2 - .76, spring + .45, z + .29);
  }
}

function storefront(b: Builder, s: Site) {
  const { w, d, variant: v, kind, district } = s;
  const color = plaster[v % plaster.length];
  const front = d / 2;
  const house = kind === 'house';
  const shop = kind === 'shop';
  const tall = v % (district === 1 ? 2 : 3) === 1;
  const h = 3.7 + v % 4 * .33 + (tall ? 2.65 : 0);
  const bodyDepth = house ? d * .57 : d - 1.5;
  const face = bodyDepth - front;
  b.masonry(color, 0, face - bodyDepth / 2, w, bodyDepth, h);
  b.box('#af865f', 0, h + .14, face - bodyDepth / 2, w + .38, .28, bodyDepth + .35, 'brick');
  if (v % 5 === 0) b.part('roof', 'brick', '#977554', 0, h + .18, face - bodyDepth / 2, w + .35, 1.35, bodyDepth + .42);
  b.box(wood, 0, 1.14, face + .05, 1.08, 2.25, .14, 'wood');
  b.arch(0, face + .1, 1.2, 1.65, .53, shop && district === 2);
  for (const side of [-1, 1]) {
    const x = w * .29 * side;
    b.box(wood, x, 2, face + .08, .86, .94, .15, 'wood', true);
    b.box('#43372e', x, 2, face + .17, .61, .71, .06, 'plain', true);
    b.box('#a27b4b', x, 2, face + .2, .11, .72, .03, 'wood', true);
    if (tall) b.box(wood, x, h - 1.1, face + .1, .86, 1.22, .13, 'wood', true);
  }
  if (tall) {
    b.box(wood, 0, 3.62, face + .64, w * .82, .27, 1.49, 'wood');
    b.box(wood, 0, 4.46, face + 1.36, w * .82, .13, .13, 'wood', true);
    for (let i = -4; i <= 4; i++) b.post(i * w * .099, face + 1.35, .78, 3.65, .09);
    b.box(cloth[(v + district) % cloth.length], w * .16, 4.12, face + 1.43, 1.2, .72, .07, 'plain', true);
  }
  if (house) {
    for (const side of [-1, 1]) b.masonry(color, side * (w / 2 - .23), (front + face) / 2, .46, front - face, 2.15);
    b.masonry(color, -w * .32, front, w * .36, .45, 2.15);
    b.tree(w * .27, front - 1.8, .88 + v % 3 * .08, v % 3);
    b.jar(-w * .28, .38, front - 1.2, .77);
  } else {
    b.canopy(0, face + 1.28, w * .84, 2.5, 2.94, (district * 2 + v % 2) % cloth.length);
    b.display(shop ? (district * 2 + v % 3) % 7 : [0, 4, 2, 1, 5, 0][v], w * .23, face + 1.18, w * .31);
    b.lantern(-w * .38, 2.49, face + .32);
    if (shop && v % 9 === 1) b.cart(-w * .27, front + .68);
    if (!shop) {
      if (v === 0 || v === 1 || v === 4 || v === 5) {
        b.masonry('#9d634b', -w * .28, face + 1.37, 1.65, 1.6, 1.4);
        b.part('dome', 'brick', '#a86b4f', -w * .28, 1.37, face + 1.37, 1.66, .89, 1.66);
        b.box('#49352c', -w * .28, .58, face + 2.18, .86, .58, .07, 'plain', true);
        b.box('#d37941', -w * .28, .4, face + 2.24, .54, .14, .06, 'glow', true);
      } else {
        b.display(v === 2 ? 5 : 2, -w * .24, face + 1.18, w * .26);
      }
    }
  }
}

function hall(b: Builder, s: Site) {
  const { w, d, variant, kind } = s;
  const main = kind === 'market';
  const h = main ? 9.7 : 6.5;
  const span = main ? 7 : 4.8;
  const wall = (w - span) / 2 - .5;
  for (const side of [-1, 1]) {
    b.masonry('#c49b70', side * (w / 2 - .68), 0, 1.36, d, h);
    for (const end of [-1, 1]) {
      const z = end * (d / 2 - .48);
      b.masonry('#c8a17c', side * (w / 2 - wall / 2), z, wall, .96, h);
      b.box(teal, side * (w / 2 - wall / 2), h - 1.14, z + end * .5, wall * .76, .82, .15, 'tile');
      b.box(gold, side * (w / 2 - wall / 2), h - 1.68, z + end * .51, wall * .76, .12, .18, 'tile');
      b.display((variant + (main && end === 1 ? 2 : 0)) % 7, side * w * .32, z - end * 3.1, w * .18);
    }
  }
  for (const side of [-1, 1]) {
    const z = side * d / 2;
    b.arch(0, z, span, h * .42, h * .41, true, side < 0);
    b.box('#c59a71', 0, h - .51, z, span + 1.2, 1.04, 1.03, 'brick');
    for (let i = 0; i < 12; i++) {
      const t = (i + .5) / 6 - 1;
      const floor = h * (.42 + .41 * Math.sqrt(1 - t * t));
      const top = h - .98;
      b.box('#c59a71', t * span / 2, (top + floor) / 2, z - side * .32,
        span / 12 + .012, top - floor, .51, 'brick');
    }
  }
  b.box('#bd956c', 0, h + .12, 0, w + .45, .48, d + .45, 'brick');
  const dome = Math.min(w, d) * .7;
  b.part('post', 'tile', teal, 0, h + 1.06, 0, dome, 1.88, dome);
  b.part('post', 'tile', gold, 0, h + 1.9, 0, dome + .23, .2, dome + .23);
  b.part('dome', 'tile', main ? '#27748c' : cloth[variant % cloth.length], 0, h + 1.92, 0, dome, dome * .52, dome);
  b.part('post', 'plain', gold, 0, h + 2.35 + dome * .52, 0, .24, 1.18, .24);
  if (main) for (const side of [-1, 1]) {
    b.part('dome', 'tile', '#35869a', side * w * .33, h + .36, 0, 8.3, 4.6, 8.3);
    b.canopy(side * 11, d / 2 + 2, 6, 3.1, 3.1, side + 2);
    b.tree(side * 18, d / 2 + 1, 1.28, 2);
  }
}

function courtyard(b: Builder, s: Site) {
  const { w, d, variant, kind } = s;
  const citadel = kind === 'citadel';
  const gap = citadel ? 9 : 7;
  const h = citadel ? 6.4 : 4.5;
  for (const side of [-1, 1]) {
    const sideThickness = citadel ? 5.2 : 1.25;
    b.masonry('#b99573', side * (w / 2 - sideThickness / 2), 0, sideThickness, d, h);
    if (!citadel) {
      const sideRoom = side * (w / 2 - 3.5);
      b.box('#c39a73', sideRoom, h - .13, 0, 7, .37, d, 'brick');
      for (let bay = 0; bay < 7; bay++) {
        const z = d * (bay / 7 - .5);
        b.masonry('#b5906d', sideRoom, z, 6.5, .55, h - .31);
        if (bay < 5) {
          b.box(wood, sideRoom, .46, z + 1.25, 2.05, .91, 1.08, 'wood', true);
          b.solid(sideRoom, z + 1.25, 2.05, 1.08, .92);
        } else {
          b.box('#ab8e58', sideRoom, .48, z + 1.42, 2.75, .95, 1.65, 'plain', true);
          b.solid(sideRoom, z + 1.42, 2.75, 1.65, .96);
        }
      }
    }
    const wing = (w - gap) / 2;
    b.masonry('#c29b72', side * (w - wing) / 2, d / 2 - 1.4, wing, 2.8, h);
    for (let i = 0; i < 5; i++) {
      const z = d * (i / 5 - .4);
      b.post(side * (w / 2 - 8), z, 3.2);
      b.box(wood, side * (w / 2 - 5.15), 1.25, z, .18, 2.5, 1.8, 'wood', true);
      b.box('#bc986e', side * (w / 2 - 6.8), 3.32, z, 3.8, .26, d / 5, 'brick');
    }
    if (citadel) {
      for (const z of [-d / 2 + 3, d / 2 - 3]) {
        b.part('post', 'brick', '#ac835f', side * (w / 2 - 2.8), 5.5, z, 8.6, 11, 8.6);
        b.part('post', 'brick', '#c2a07a', side * (w / 2 - 2.8), 10.8, z, 9.1, 1, 9.1);
        b.solid(side * (w / 2 - 2.8), z, 7.4, 7.4, 11);
      }
      b.part('post', 'wood', wood, side * w * .32, h + 2.1, d / 2 - 1.4, .13, 4.2, .13);
      b.box('#a74d40', side * w * .32 + .9, h + 3.5, d / 2 - 1.4, 1.8, .92, .08, 'plain');
    } else {
      b.cart(side * (w / 2 - 12), -d * .13 + variant * 3);
      b.box(stone, side * 6.4, .43, -d * .27, 3.8, .86, 1.24, 'brick');
      b.box('#437d79', side * 6.4, .872, -d * .27, 3.25, .08, .82);
      b.solid(side * 6.4, -d * .27, 3.8, 1.24, .91);
    }
  }
  b.masonry('#bc9875', 0, -d / 2 + 3.6, w - 10.4, 7.2, h + (citadel ? 2.4 : 0));
  if (citadel) {
    b.box('#bb9775', 0, h + 3.23, -d / 2 + 4.4, w * .47, 1.65, 6.2, 'brick');
    b.box('#a98c71', 0, h + 4.13, -d / 2 + 4.4, w * .5, .26, 6.5, 'brick');
    b.arch(0, -d / 2 + 7.44, 4.3, 3.62, 1.9, true);
    for (let x = -2; x <= 2; x++) b.box('#564334', x * 5.25, h + 3.1, -d / 2 + 7.54, 1.08, 1, .14, 'wood', true);
  }
  b.arch(0, d / 2, gap - 1, 3.4, 2.7, citadel);
  b.box('#c6a178', 0, 7.1, d / 2 - .8, gap + .12, 1.18, 2.3, 'brick');
  b.tree(-w * .18, -d * .25, 1.4, 0);
  b.tree(w * .2, d * .19, 1.25, 1);
  if (citadel) {
    for (let i = 0; i < 19; i++) {
      const z = d / 2 + .5 + i;
      const world = sitePoint(s, 0, z);
      const y = getGroundHeightAt(world.x, world.z) - s.y;
      b.box('#bc9b7b', 0, y - .17, z, 5.9 - i * .075, .52, .98, 'brick');
    }
    for (const x of [-w * .26, w * .26]) {
      b.box('#c4a17d', x, .14, d * .26, 8, .29, 7, 'brick');
      b.lantern(x, 1.87, d * .33);
    }
  }
}

function garden(b: Builder, s: Site) {
  const { w, d, kind, variant } = s;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) b.tree(side * w * .38, d * (i * .31 - .3), 1 + i % 2 * .27, i);
    b.box(wood, side * w * .26, .46, .9, 3.9, .88, 1.7, 'wood');
    b.box(cloth[variant + 2], side * w * .26, .94, .9, 3.35, .09, 1.44, 'plain', true);
    b.jar(side * w * .26, 1.12, 1.02, .28, teal);
    b.solid(side * w * .26, .9, 3.9, 1.7, .98);
    if (kind === 'tea') b.canopy(side * w * .25, -2.3, w * .35, 7.2, 3.2, variant + 3);
  }
  b.part('post', 'brick', stone, 0, .37, -d * .29, 5.7, .74, 5.7);
  b.part('post', 'plain', '#3f807e', 0, .754, -d * .29, 4.67, .05, 4.67);
  b.part('post', 'brick', stone, 0, .88, -d * .29, .43, 1.76, .43);
  b.solid(0, -d * .29, 5.3, 5.3, .8);
  if (kind === 'garden') {
    b.box('#8d785d', 0, .09, d * .31, w * .82, .18, 2.05, 'brick');
    b.box('#4c7975', 0, .195, d * .31, w * .79, .045, 1.42);
    for (const x of [-w * .23, w * .23]) b.box('#b79c7e', x, .26, d * .31, 2.6, .28, 2.3, 'brick');
  }
}

export function buildSite(b: Builder, site: Site) {
  switch (site.kind) {
    case 'shop': case 'house': case 'workshop': storefront(b, site); break;
    case 'hall': case 'market': hall(b, site); break;
    case 'citadel': case 'caravan': courtyard(b, site); break;
    case 'tea': case 'garden': garden(b, site); break;
    case 'stall':
      b.canopy(0, 0, site.w, site.d, 2.97, site.variant);
      b.post(-site.w / 2 + .21, -site.d / 2 + .21, 3.15);
      b.post(site.w / 2 - .21, -site.d / 2 + .21, 3.15);
      b.display(site.variant, 0, .12, site.w * .82);
      b.lantern(-site.w / 2 + .4, 2.51, site.d / 2 - .15);
      break;
  }
}

