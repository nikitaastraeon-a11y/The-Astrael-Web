import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Nebula clouds — static colored fog patches */
function NebulaCloud({ position, color, size, opacity }: {
  position: [number, number, number];
  color: string;
  size: number;
  opacity: number;
}) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[size, 8, 8]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.BackSide} />
    </mesh>
  );
}

/** Dense star field — static instanced mesh, no per-frame updates */
function DeepStarField({ count = 4000 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const { positions, colors } = useMemo(() => {
    const pos: [number, number, number][] = [];
    const col: [number, number, number][] = [];
    const starColors: [number, number, number][] = [
      [1, 1, 1], [0.9, 0.95, 1], [1, 0.95, 0.8],
      [1, 0.85, 0.7], [0.7, 0.8, 1], [1, 0.7, 0.6],
    ];

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 140 + Math.random() * 60;
      pos.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      ]);
      col.push(starColors[Math.floor(Math.random() * starColors.length)]);
    }
    return { positions: pos, colors: col };
  }, [count]);

  useMemo(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    positions.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      const brightness = Math.random();
      const scale = brightness > 0.95 ? 0.15 : brightness > 0.8 ? 0.08 : 0.03;
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      const [r, g, b] = colors[i];
      color.setRGB(r, g, b);
      meshRef.current!.setColorAt(i, color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [positions, colors]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial vertexColors transparent opacity={0.85} />
    </instancedMesh>
  );
}

/** Twinkling stars — update only every 4th frame */
function TwinklingStars({ count = 80 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const baseScales = useRef<number[]>([]);
  const frameCount = useRef(0);

  const positions = useMemo(() => {
    const pos: [number, number, number][] = [];
    const scales: number[] = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 130 + Math.random() * 30;
      pos.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      ]);
      scales.push(0.1 + Math.random() * 0.15);
    }
    baseScales.current = scales;
    return pos;
  }, [count]);

  useMemo(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    positions.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      const s = baseScales.current[i];
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  useFrame(() => {
    frameCount.current++;
    if (frameCount.current % 4 !== 0) return; // Update every 4th frame
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    const t = Date.now() * 0.001;
    positions.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      const twinkle = 0.6 + 0.4 * Math.sin(t * (2 + i * 0.3) + i * 7.3);
      const s = baseScales.current[i] * twinkle;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#ffffff" />
    </instancedMesh>
  );
}

/** Complete cosmic background */
export function CosmicBackground() {
  const nebulae = useMemo(() => [
    { position: [80, 40, -120] as [number, number, number], color: "#1a0a2e", size: 40, opacity: 0.06 },
    { position: [-60, -30, -100] as [number, number, number], color: "#0a1a2e", size: 50, opacity: 0.05 },
    { position: [100, -50, -80] as [number, number, number], color: "#2e0a1a", size: 35, opacity: 0.04 },
  ], []);

  return (
    <group>
      <DeepStarField count={4000} />
      <TwinklingStars count={80} />
      {nebulae.map((n, i) => (
        <NebulaCloud key={i} {...n} />
      ))}
    </group>
  );
}
