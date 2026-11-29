import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { type PlanetPosition, getPlanetColor } from "@/hooks/usePlanetaryPositions";

const SPHERE_RADIUS = 50;
const ECLIPTIC_OBLIQUITY = 23.44 * (Math.PI / 180);
const SEGMENTS = 256;

const ZODIAC_SIGNS = [
  { name: "♈ Aries", symbol: "♈", color: "#ff4444" },
  { name: "♉ Taurus", symbol: "♉", color: "#66bb6a" },
  { name: "♊ Gemini", symbol: "♊", color: "#ffee58" },
  { name: "♋ Cancer", symbol: "♋", color: "#e0e0e0" },
  { name: "♌ Leo", symbol: "♌", color: "#ff9800" },
  { name: "♍ Virgo", symbol: "♍", color: "#8d6e63" },
  { name: "♎ Libra", symbol: "♎", color: "#ec407a" },
  { name: "♏ Scorpio", symbol: "♏", color: "#b71c1c" },
  { name: "♐ Sagittarius", symbol: "♐", color: "#7e57c2" },
  { name: "♑ Capricorn", symbol: "♑", color: "#455a64" },
  { name: "♒ Aquarius", symbol: "♒", color: "#29b6f6" },
  { name: "♓ Pisces", symbol: "♓", color: "#26a69a" },
];

export function eclipticToXYZ(lonDeg: number, radius: number): [number, number, number] {
  const lon = lonDeg * (Math.PI / 180);
  const x = radius * Math.cos(lon);
  const y = radius * Math.sin(lon) * Math.sin(ECLIPTIC_OBLIQUITY);
  const z = -radius * Math.sin(lon) * Math.cos(ECLIPTIC_OBLIQUITY);
  return [x, y, z];
}

/** Golden ecliptic ring with subtle glow */
export function EclipticRing() {
  const { geometry, material } = useMemo(() => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      const lon = (i / SEGMENTS) * 360;
      const [x, y, z] = eclipticToXYZ(lon, SPHERE_RADIUS);
      points.push(new THREE.Vector3(x, y, z));
    }
    return {
      geometry: new THREE.BufferGeometry().setFromPoints(points),
      material: new THREE.LineBasicMaterial({ color: "#d4af37", transparent: true, opacity: 0.4 }),
    };
  }, []);

  // Outer subtle glow ring
  const { geometry: glowGeo, material: glowMat } = useMemo(() => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      const lon = (i / SEGMENTS) * 360;
      const [x, y, z] = eclipticToXYZ(lon, SPHERE_RADIUS + 0.3);
      points.push(new THREE.Vector3(x, y, z));
    }
    return {
      geometry: new THREE.BufferGeometry().setFromPoints(points),
      material: new THREE.LineBasicMaterial({ color: "#d4af37", transparent: true, opacity: 0.12 }),
    };
  }, []);

  return (
    <group>
      <primitive object={new THREE.Line(geometry, material)} />
      <primitive object={new THREE.Line(glowGeo, glowMat)} />
    </group>
  );
}

/** Zodiac sign boundary markers & labels along the ecliptic */
function ZodiacBoundaries() {
  return (
    <group>
      {ZODIAC_SIGNS.map((sign, i) => {
        const boundaryDeg = i * 30;
        const midDeg = boundaryDeg + 15;

        // Boundary tick mark
        const innerPos = eclipticToXYZ(boundaryDeg, SPHERE_RADIUS - 1.5);
        const outerPos = eclipticToXYZ(boundaryDeg, SPHERE_RADIUS + 1.5);
        const tickGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(...innerPos),
          new THREE.Vector3(...outerPos),
        ]);
        const tickMat = new THREE.LineBasicMaterial({ color: "#d4af37", transparent: true, opacity: 0.5 });

        // Label position at midpoint of sign
        const labelPos = eclipticToXYZ(midDeg, SPHERE_RADIUS + 4);

        return (
          <group key={sign.name}>
            {/* Boundary tick */}
            <primitive object={new THREE.Line(tickGeo, tickMat)} />

            {/* Small dot at boundary */}
            <mesh position={eclipticToXYZ(boundaryDeg, SPHERE_RADIUS)}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshBasicMaterial color="#d4af37" />
            </mesh>

            {/* Zodiac sign label */}
            <Html position={labelPos} center style={{ pointerEvents: "none" }}>
              <div
                className="font-mono text-center whitespace-nowrap select-none"
                style={{
                  fontSize: "10px",
                  color: sign.color,
                  textShadow: `0 0 8px ${sign.color}40, 0 0 4px rgba(0,0,0,0.9)`,
                  opacity: 0.8,
                }}
              >
                <span style={{ fontSize: "14px" }}>{sign.symbol}</span>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

/** Orbital trail arc for a single planet */
function OrbitTrail({ planet }: { planet: PlanetPosition }) {
  const color = getPlanetColor(planet.name);

  const line = useMemo(() => {
    const tropicalLon = planet.tropical_degree;
    const points: THREE.Vector3[] = [];
    const trailSpan = 60;
    const trailSegments = 64;

    for (let i = 0; i <= trailSegments; i++) {
      const lon = tropicalLon - trailSpan + (i / trailSegments) * trailSpan;
      const [x, y, z] = eclipticToXYZ(lon, SPHERE_RADIUS);
      points.push(new THREE.Vector3(x, y, z));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.2 });
    return new THREE.Line(geo, mat);
  }, [planet.tropical_degree, color]);

  return <primitive object={line} />;
}

/** Renders ecliptic + zodiac boundaries + orbit trails */
export function OrbitalPaths({ planets }: { planets: PlanetPosition[] }) {
  return (
    <group>
      <EclipticRing />
      <ZodiacBoundaries />
      {planets.map((p) => (
        <OrbitTrail key={p.name} planet={p} />
      ))}
    </group>
  );
}
