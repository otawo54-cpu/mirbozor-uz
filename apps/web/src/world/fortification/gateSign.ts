import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace } from 'three';

export const SIGN_WIDTH = 16.45;
export const SIGN_HEIGHT = 2.52;

const W = 1024;
const H = 256;

const BLUE = '#0B4F6C';
const TURQUOISE = '#138A9E';
const GOLD = '#D8B25A';
const CREAM = '#F2DFB2';

interface Palette {
  bgTop: string;
  bgBottom: string;
  seam: string;
  gold: string;
  turquoise: string;
  cream: string;
  speck: string;
}

const COLOR: Palette = {
  bgTop: '#0B5E86',
  bgBottom: BLUE,
  seam: 'rgba(3, 30, 45, 0.28)',
  gold: GOLD,
  turquoise: TURQUOISE,
  cream: CREAM,
  speck: 'rgba(2, 20, 30, 0.22)',
};

const BUMP: Palette = {
  bgTop: '#7A7A7A',
  bgBottom: '#7A7A7A',
  seam: '#585858',
  gold: '#C8C8C8',
  turquoise: '#9E9E9E',
  cream: '#FFFFFF',
  speck: '#6E6E6E',
};

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

/** Lavha yuzasi: koshin qatorlari va eskirgan dog'lar. */
function paintBacking(ctx: CanvasRenderingContext2D, palette: Palette) {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, palette.bgTop);
  gradient.addColorStop(0.55, palette.bgBottom);
  gradient.addColorStop(1, palette.bgTop);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = palette.seam;
  ctx.lineWidth = 2;
  const row = 28;
  for (let y = row; y < H; y += row) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();

    const offset = (Math.floor(y / row) % 2) * 47;
    for (let x = offset; x < W; x += 94) {
      ctx.beginPath();
      ctx.moveTo(x, y - row);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }

  const rand = seededRandom(1863);
  for (let i = 0; i < 420; i += 1) {
    ctx.fillStyle = palette.speck;
    ctx.globalAlpha = 0.15 + rand() * 0.25;
    const size = 1 + rand() * 3;
    ctx.fillRect(rand() * W, rand() * H, size, size);
  }
  ctx.globalAlpha = 1;
}

function diamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, fill: string) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx + size, cy);
  ctx.lineTo(cx, cy + size);
  ctx.lineTo(cx - size, cy);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, outer: number, inner: number, color: string) {
  ctx.beginPath();
  for (let i = 0; i < 16; i += 1) {
    const angle = (i * Math.PI) / 8 - Math.PI / 2;
    const radius = i % 2 === 0 ? outer : inner;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** Atrofdagi ramka va milliy geometrik naqsh. */
function paintBorder(ctx: CanvasRenderingContext2D, palette: Palette) {
  // tashqi oltin chiziq
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, W - 28, H - 28);

  // firuza koshin tasma
  ctx.fillStyle = palette.turquoise;
  ctx.fillRect(30, 30, W - 60, 26);
  ctx.fillRect(30, H - 56, W - 60, 26);
  ctx.fillRect(30, 56, 26, H - 112);
  ctx.fillRect(W - 56, 56, 26, H - 112);

  // firuza tasma ustidagi oltin romblar
  for (let x = 58; x < W - 50; x += 56) {
    diamond(ctx, x, 43, 9, palette.gold);
    diamond(ctx, x + 28, H - 43, 9, palette.gold);
  }
  for (let y = 84; y < H - 76; y += 56) {
    diamond(ctx, 43, y, 9, palette.gold);
    diamond(ctx, W - 43, y, 9, palette.gold);
  }

  // ichki nozik oltin hoshiya
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // burchak yulduzlari
  for (const [cx, cy] of [
    [80, 80],
    [W - 80, 80],
    [80, H - 80],
    [W - 80, H - 80],
  ]) {
    star(ctx, cx, cy, 14, 6, palette.gold);
    star(ctx, cx, cy, 7, 3, palette.turquoise);
  }
}

function paintSidePanels(ctx: CanvasRenderingContext2D, palette: Palette) {
  for (const x of [86, W - 86]) {
    star(ctx, x, H / 2, 24, 12, palette.gold);
    star(ctx, x, H / 2, 14, 6, palette.turquoise);
    diamond(ctx, x, H / 2, 5, palette.cream);
  }
}

function paint(canvas: HTMLCanvasElement, palette: Palette) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  paintBacking(ctx, palette);
  paintBorder(ctx, palette);
  paintSidePanels(ctx, palette);
}

let signMaterial: MeshStandardMaterial | undefined;

export function createGateSignMaterial() {
  if (signMaterial) return signMaterial;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  paint(colorCanvas, COLOR);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  paint(bumpCanvas, BUMP);

  const map = new CanvasTexture(colorCanvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;

  const bump = new CanvasTexture(bumpCanvas);
  bump.anisotropy = 1;

  signMaterial = new MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.13, roughness: 0.79 });
  return signMaterial;
}
