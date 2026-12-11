import { useEffect, useMemo } from 'react';
import { CanvasTexture, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { buildSouthBazaar } from './southBazaarModels';

function makeTexture(kind: 'masonry' | 'timber') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  let seed = kind === 'masonry' ? 173 : 94;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

  ctx.fillStyle = kind === 'masonry' ? '#A5998A' : '#E8DED0';
  ctx.fillRect(0, 0, 256, 256);
  if (kind === 'masonry') {
    for (let row = 0; row < 12; row++) {
      for (let col = -1; col < 6; col++) {
        const x = col * 43 + (row % 2) * 21;
        const y = row * 256 / 12;
        const light = 217 + Math.floor(random() * 27);
        ctx.fillStyle = `rgb(${light},${light - 3},${light - 7})`;
        ctx.fillRect(x + 0.6, y + 0.7, 41.0 + random(), 19.8);
        ctx.fillStyle = '#FFF9EB2E';
        ctx.fillRect(x + 2, y + 1.2, 40, 2.0);
        ctx.fillStyle = '#75614E30';
        ctx.fillRect(x + 2, y + 19.2, 40, 1.45);
      }
    }
    for (let i = 0; i < 34; i++) {
      const x = random() * 256;
      const y = random() * 256;
      const radius = 12 + random() * 29;
      const fade = ctx.createRadialGradient(x, y, 1, x, y, radius);
      fade.addColorStop(0, i % 2 ? '#EFE5D570' : '#7B695435');
      fade.addColorStop(1, '#A2948000');
      ctx.fillStyle = fade;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  } else {
    for (let i = 0; i < 170; i++) {
      const x = random() * 256;
      const y = random() * 256;
      ctx.strokeStyle = i % 3 ? '#806B5234' : '#FFF9E764';
      ctx.lineWidth = 0.3 + random() * 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y - 90);
      ctx.bezierCurveTo(x - 5, y - 25, x + 6, y + 32, x - 2, y + 90);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 2300; i++) {
    ctx.fillStyle = i % 2 ? '#FFF6E43D' : '#68584738';
    ctx.fillRect(random() * 256, random() * 256, 0.5 + random() * 2, 0.6 + random() * 2);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function SouthBazaar({ shadows }: { shadows: boolean }) {
  const batches = useMemo(buildSouthBazaar, []);
  const materials = useMemo(() => ({
    masonry: new MeshStandardMaterial({ map: makeTexture('masonry'), vertexColors: true, roughness: 0.94 }),
    timber: new MeshStandardMaterial({ map: makeTexture('timber'), vertexColors: true, roughness: 0.87 }),
    plain: new MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }),
  }), []);

  useEffect(() => () => {
    batches.forEach(({ geometry }) => geometry.dispose());
    Object.values(materials).forEach(material => {
      material.map?.dispose();
      material.dispose();
    });
  }, [batches, materials]);

  return (
    <group name="south-bazaar">
      {batches.map(({ cell, surface, geometry }) => (
        <mesh key={cell + '-' + surface} geometry={geometry} material={materials[surface]}
          receiveShadow={shadows} castShadow={shadows && surface === 'masonry'} />
      ))}
    </group>
  );
}

