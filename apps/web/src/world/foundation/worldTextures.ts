import * as THREE from 'three';

/**
 * Poydevor uchun Canvas teksturalari. Tashqi rasm fayllariga bog'liq emas —
 * offline ishlaydi va faqat bir marta yaratiladi (cache).
 *
 * UV koordinatalari metrlarda, shuning uchun texture.repeat plitka
 * o'lchamini belgilaydi: repeat = 1 / (metrdagi o'lcham).
 */

const cache = new Map<string, THREE.Texture>();

function canvasTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const cached = cache.get(key);
  if (cached) return cached as THREE.CanvasTexture;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  cache.set(key, texture);
  return texture;
}

/** Deterministik tasodifiy generator — har yuklanishda bir xil naqsh. */
function makeRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Tabiiy tuproq: quruq, iliq jigarrang, mayda toshlar va dog'lar. */
export function terrainTexture() {
  const texture = canvasTexture('foundation-terrain', 512, 512, (ctx) => {
    const rand = makeRandom(90210);

    ctx.fillStyle = '#8B7152';
    ctx.fillRect(0, 0, 512, 512);

    // katta yumshoq dog'lar — tuproq notekisligi
    for (let i = 0; i < 90; i += 1) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 24 + rand() * 74;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
      const light = rand() > 0.5;
      gradient.addColorStop(0, light ? 'rgba(163,132,96,0.32)' : 'rgba(108,86,62,0.3)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // mayda donadorlik
    for (let i = 0; i < 2600; i += 1) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 0.6 + rand() * 1.9;
      ctx.fillStyle = rand() > 0.55 ? 'rgba(196,169,128,0.22)' : 'rgba(70,55,38,0.2)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // mayda shag'al
    for (let i = 0; i < 220; i += 1) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 1.6 + rand() * 3.2;
      ctx.fillStyle = rand() > 0.5 ? '#9A907E' : '#6E6555';
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.6 + rand() * 0.5), rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // qurigan o't tutamlari
    for (let i = 0; i < 60; i += 1) {
      const x = rand() * 512;
      const y = rand() * 512;
      ctx.strokeStyle = 'rgba(122,124,80,0.35)';
      ctx.lineWidth = 1;
      for (let j = 0; j < 4; j += 1) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rand() - 0.5) * 10, y - 3 - rand() * 7);
        ctx.stroke();
      }
    }
  });

  texture.repeat.setScalar(1 / 26);
  return texture;
}

/** Eski tosh yo'l (cobblestone) — notekis, ishqalangan toshlar. */
export function cobblestoneTexture() {
  const texture = canvasTexture('foundation-cobble', 512, 512, (ctx) => {
    const rand = makeRandom(424242);

    ctx.fillStyle = '#57503F';
    ctx.fillRect(0, 0, 512, 512);

    const rows = 12;
    const columns = 12;
    const cell = 512 / rows;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        const x = (col + 0.5 + (row % 2) * 0.5 + (rand() - 0.5) * 0.20) * cell;
        const y = (row + 0.5 + (rand() - 0.5) * 0.16) * cell;
        const a = cell * (0.34 + rand() * 0.15);
        const b = cell * (0.29 + rand() * 0.16);
        const corners = Array.from({ length: 7 }, (_, index) => {
          const angle = (index + (rand() - 0.5) * 0.42) * Math.PI * 2 / 7;
          const scale = 0.88 + rand() * 0.27;
          return [Math.cos(angle) * a * scale, Math.sin(angle) * b * scale];
        });
        const shade = 118 + Math.floor(rand() * 42);
        for (const ox of [-512, 0, 512]) {
          for (const oy of [-512, 0, 512]) {
            if (x + ox < -cell || x + ox > 512 + cell || y + oy < -cell || y + oy > 512 + cell) continue;
            ctx.save();
            ctx.translate(x + ox, y + oy);
            ctx.beginPath();
            corners.forEach(([px, py], index) => index ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
            ctx.closePath();
            const light = ctx.createLinearGradient(-a, -b, a, b);
            light.addColorStop(0, 'rgb(' + (shade + 15) + ',' + (shade + 9) + ',' + (shade - 1) + ')');
            light.addColorStop(1, 'rgb(' + shade + ',' + (shade - 8) + ',' + (shade - 20) + ')');
            ctx.fillStyle = light;
            ctx.fill();
            ctx.clip();
            for (let i = 0; i < 32; i += 1) {
              ctx.fillStyle = i % 2 ? '#F4EAD435' : '#352F2928';
              ctx.fillRect(Math.sin(i * 12.7) * a, Math.cos(i * 8.3) * b, 1.5, 1);
            }
            ctx.restore();
          }
        }
      }
    }

    // umuman eskirgan joylar
    for (let i = 0; i < 40; i += 1) {
      const gradient = ctx.createRadialGradient(rand() * 512, rand() * 512, 0, rand() * 512, rand() * 512, 40);
      gradient.addColorStop(0, 'rgba(90,80,64,0.16)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 512);
    }
  });

  texture.repeat.set(1 / 6, 1 / 6);
  return texture;
}

/** Markaziy maydon: yirik tosh plitalar, aylana (radial) naqsh bilan. */
export function plazaTexture() {
  const texture = canvasTexture('foundation-plaza', 1024, 1024, (ctx) => {
    const rand = makeRandom(777001);
    const center = 512;

    ctx.fillStyle = '#9C907C';
    ctx.fillRect(0, 0, 1024, 1024);

    // konsentrik halqalar
    const rings = 9;
    for (let i = rings; i >= 0; i -= 1) {
      const radius = (i / rings) * 520;
      const tone = i % 2 === 0 ? '#A79B86' : '#9A8E79';
      ctx.fillStyle = tone;
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // halqalar orasidagi bo'g'inlar
    ctx.strokeStyle = 'rgba(74,68,56,0.4)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i <= rings; i += 1) {
      ctx.beginPath();
      ctx.arc(center, center, (i / rings) * 520, 0, Math.PI * 2);
      ctx.stroke();
    }

    // radial bo'g'inlar
    const spokes = 48;
    for (let i = 0; i < spokes; i += 1) {
      const angle = (i / spokes) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(center + Math.cos(angle) * 46, center + Math.sin(angle) * 46);
      ctx.lineTo(center + Math.cos(angle) * 520, center + Math.sin(angle) * 520);
      ctx.stroke();
    }

    // markaziy medal
    ctx.fillStyle = '#8D826E';
    ctx.beginPath();
    ctx.arc(center, center, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,96,52,0.7)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(center, center, 40, 0, Math.PI * 2);
    ctx.stroke();

    // tosh donadorligi
    for (let i = 0; i < 4200; i += 1) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,250,235,0.05)' : 'rgba(60,52,38,0.07)';
      ctx.fillRect(x, y, 1 + rand() * 3, 1 + rand() * 3);
    }

    // eskirish dog'lari
    for (let i = 0; i < 70; i += 1) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      const r = 18 + rand() * 60;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, 'rgba(88,78,60,0.14)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // maydon tashqi chegarasidan tashqarisi ko'rinmasin
    ctx.strokeStyle = 'rgba(70,62,48,0.65)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(center, center, 512, 0, Math.PI * 2);
    ctx.stroke();
  });

  // maydon UV 0…1 oralig'ida — chekka piksel aylanib ketmasligi uchun clamp
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(1, 1);
  return texture;
}

/** Dust, exposed worn brick and grit, with seeded markings baked into a small tile. */
export function streetEarthTexture(kind: 'local' | 'lane') {
  const texture = canvasTexture('foundation-earth-' + kind, 256, 256, (ctx) => {
    const rand = makeRandom(kind === 'local' ? 40516 : 21021);
    ctx.fillStyle = kind === 'local' ? '#A18368' : '#AD916C';
    ctx.fillRect(0, 0, 256, 256);
    const count = kind === 'local' ? 1050 : 760;
    for (let i = 0; i < count; i += 1) {
      const x = rand() * 256;
      const y = rand() * 256;
      const exposed = kind === 'local' && Math.sin(x / 21) * Math.cos(y / 23) > 0.34;
      const shade = rand();
      ctx.fillStyle = exposed ? (shade < 0.5 ? '#A46F56' : '#B19579') :
        (shade < 0.5 ? '#8B765B88' : '#D2B39488');
      ctx.beginPath();
      ctx.ellipse(x, y, exposed ? 3 + rand() * 6 : 0.5 + rand() * 2.2,
        exposed ? 1.5 + rand() * 2.8 : 0.5 + rand() * 1.4, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  texture.repeat.setScalar(1 / (kind === 'local' ? 5 : 7));
  return texture;
}