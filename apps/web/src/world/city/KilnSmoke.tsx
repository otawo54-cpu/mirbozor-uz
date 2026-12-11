import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { Float32BufferAttribute, type ShaderMaterial } from 'three';
import { CITY_SITES, sitePoint } from './layout';

const vertex = `
  uniform float time;
  attribute float phase;
  varying float opacity;
  void main() {
    float age = fract(phase + time * .19);
    vec3 p = position + vec3(age * age * 2.3, age * 3.5, sin(phase * 6.283 + age * 3.0) * age);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp((.8 + age * 2.0) * 360.0 / max(1.0, -view.z), 1.0, 30.0);
    opacity = (.19 * sin(age * 3.14159)) * (1.0 - smoothstep(90.0, 220.0, -view.z)) * step(0.0, -view.z);
  }
`;
const fragment = `
  varying float opacity;
  void main() {
    float edge = 1.0 - smoothstep(.11, .49, length(gl_PointCoord - .5));
    gl_FragColor = vec4(.55, .51, .47, opacity * edge);
  }
`;

export function KilnSmoke() {
  const data = useMemo(() => {
    const positions: number[] = [];
    const starts: number[] = [];
    CITY_SITES.filter(s => s.kind === 'workshop' && [0, 1, 4, 5].includes(s.variant)).forEach((site, i) => {
      const point = sitePoint(site, -site.w * .28, site.d / 2 - .13);
      for (let p = 0; p < 5; p++) {
        positions.push(point.x, site.y + 2.36, point.z);
        starts.push((i * .37 + p / 5) % 1);
      }
    });
    return { position: new Float32BufferAttribute(positions, 3), phase: new Float32BufferAttribute(starts, 1),
      uniforms: { time: { value: 0 } } };
  }, []);
  useFrame(({ clock }) => { data.uniforms.time.value = clock.elapsedTime; });
  return <points name="Kiln smoke" frustumCulled={false}>
    <bufferGeometry>
      <primitive object={data.position} attach="attributes-position" />
      <primitive object={data.phase} attach="attributes-phase" />
    </bufferGeometry>
    <shaderMaterial uniforms={data.uniforms} vertexShader={vertex} fragmentShader={fragment}
      transparent depthWrite={false} ref={(material: ShaderMaterial | null) => {
        if (material) material.uniforms.time = data.uniforms.time;
      }} />
  </points>;
}

