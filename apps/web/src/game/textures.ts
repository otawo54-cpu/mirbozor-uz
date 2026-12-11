import * as THREE from 'three';

/**
 * Canvas asosidagi protsedural teksturalar — tashqi rasm fayllariga bog'liq emas,
 * shu sababli loyiha offline ham ishlaydi va poligon/obyekt soni kam qoladi.
 */

const cache = new Map<string, THREE.Texture>();

function canvasTexture(key: string, width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const cached = cache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  cache.set(key, texture);
  return texture;
}

export function groundTexture() {
  return canvasTexture(
    'ground',
    512,
    512,
    (ctx) => {
      ctx.fillStyle = '#8A8C82';
      ctx.fillRect(0, 0, 512, 512);

      // mayda donadorlik
      let seed = 1337;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };
      for (let i = 0; i < 1400; i += 1) {
        const x = rand() * 512;
        const y = rand() * 512;
        const r = rand() * 1.6 + 0.4;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(40,44,40,0.07)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // plita bo'g'inlari
      ctx.strokeStyle = 'rgba(60,62,58,0.35)';
      ctx.lineWidth = 3;
      for (let i = 0; i <= 512; i += 128) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
    },
    [24, 24],
  );
}

export function plazaTexture() {
  return canvasTexture(
    'plaza',
    512,
    512,
    (ctx) => {
      ctx.fillStyle = '#9A9689';
      ctx.fillRect(0, 0, 512, 512);

      let seed = 2026;
      const rand = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
      };

      for (let i = 0; i < 800; i += 1) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(70,68,60,0.06)';
        ctx.fillRect(rand() * 512, rand() * 512, rand() * 5 + 1, rand() * 5 + 1);
      }

      // diagonal tosh naqsh
      ctx.strokeStyle = 'rgba(80,76,66,0.28)';
      ctx.lineWidth = 2.5;
      for (let i = -512; i < 1024; i += 96) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 512, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + 512, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
      }
    },
    [18, 18],
  );
}

export function stripeTexture(colorA: string, colorB: string) {
  return canvasTexture(
    `stripe-${colorA}-${colorB}`,
    256,
    128,
    (ctx) => {
      ctx.fillStyle = colorA;
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = colorB;
      const stripe = 256 / 8;
      for (let i = 0; i < 8; i += 2) {
        ctx.fillRect(i * stripe, 0, stripe, 128);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, 108, 256, 20);
    },
    [2, 1],
  );
}

export function signTexture(title: string, subtitle?: string) {
  return canvasTexture(`sign-${title}-${subtitle ?? ''}`, 1024, 256, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, '#0E243A');
    gradient.addColorStop(1, '#071320');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 256);

    ctx.strokeStyle = '#C9A227';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 996, 228);

    ctx.fillStyle = '#E4C892';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (subtitle) {
      ctx.font = '600 96px Manrope, Arial, sans-serif';
      ctx.fillText(title, 512, 112);
      ctx.fillStyle = 'rgba(142,220,213,0.85)';
      ctx.font = '500 38px Manrope, Arial, sans-serif';
      ctx.fillText(subtitle.toUpperCase(), 512, 190);
    } else {
      ctx.font = '600 108px Manrope, Arial, sans-serif';
      ctx.fillText(title, 512, 132);
    }
  });
}

export function gateTexture() {
  return canvasTexture('gate-sign', 1024, 256, (ctx) => {
    ctx.fillStyle = '#071320';
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#C9A227';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 1004, 236);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F0DDB6';
    ctx.font = '700 104px "Playfair Display", Georgia, serif';
    ctx.fillText('MIRBOZOR', 512, 118);
    ctx.fillStyle = '#4CC3BA';
    ctx.font = '500 34px Manrope, Arial, sans-serif';
    ctx.fillText('MARKAZIY BOZOR · 1-HUDUD', 512, 200);
  });
}

export function districtSignTexture(title: string) {
  return canvasTexture(`district-${title}`, 512, 128, (ctx) => {
    ctx.fillStyle = '#0E243A';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = 'rgba(201,162,39,0.7)';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = '#E4C892';
    ctx.font = '600 44px Manrope, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 68);
  });
}
