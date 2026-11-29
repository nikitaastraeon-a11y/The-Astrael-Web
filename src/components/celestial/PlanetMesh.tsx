import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { type PlanetPosition, getPlanetColor } from "@/hooks/usePlanetaryPositions";
import { eclipticToXYZ } from "@/components/celestial/EclipticPlane";

const SPHERE_RADIUS = 50;

const PLANET_SYMBOLS: Record<string, string> = {
  Sun: "☉", Moon: "☽", Mars: "♂", Mercury: "☿",
  Jupiter: "♃", Venus: "♀", Saturn: "♄", Rahu: "☊", Ketu: "☋",
};

const PLANET_SIZES: Record<string, number> = {
  Sun: 1.4, Moon: 0.5, Jupiter: 0.9, Saturn: 0.8,
  Mars: 0.4, Venus: 0.45, Mercury: 0.35, Rahu: 0.3, Ketu: 0.3,
};

const HAS_RINGS = new Set(["Saturn"]);

export function PlanetMesh({ planet, isSelected, onClick }: {
  planet: PlanetPosition;
  isSelected: boolean;
  onClick: () => void;
}) {
  const glowRef = useRef<THREE.Mesh>(null);
  const frameCount = useRef(0);
  const color = getPlanetColor(planet.name);
  const position = eclipticToXYZ(planet.tropical_degree, SPHERE_RADIUS);
  const size = PLANET_SIZES[planet.name] || 0.5;

  const planetMaterial = useMemo(() => {
    if (planet.name === "Sun") {
      return new THREE.MeshBasicMaterial({ color: "#FFD700" });
    }
    return new THREE.MeshBasicMaterial({
      color,
    });
  }, [color, planet.name]);

  useFrame(() => {
    frameCount.current++;
    if (frameCount.current % 6 !== 0) return;
    if (glowRef.current) {
      const scale = 1 + Math.sin(Date.now() * 0.002) * 0.1;
      glowRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group onClick={(e) => { e.stopPropagation(); onClick(); }}>
      {/* Sun glow — no pointLight, just visual */}
      {planet.name === "Sun" && (
        <>
          <mesh position={position}>
            <sphereGeometry args={[size * 2.5, 12, 12]} />
            <meshBasicMaterial color="#FFD700" transparent opacity={0.04} />
          </mesh>
          <mesh position={position}>
            <sphereGeometry args={[size * 1.8, 12, 12]} />
            <meshBasicMaterial color="#FFA500" transparent opacity={0.08} />
          </mesh>
        </>
      )}

      {/* Subtle glow for other planets */}
      {planet.name !== "Sun" && (
        <mesh ref={glowRef} position={position}>
          <sphereGeometry args={[size * 2, 8, 8]} />
          <meshBasicMaterial color={color} transparent opacity={isSelected ? 0.08 : 0.03} />
        </mesh>
      )}

      {/* Planet body */}
      <mesh position={position} material={planetMaterial}>
        <sphereGeometry args={[size, 12, 12]} />
      </mesh>

      {/* Saturn rings */}
      {HAS_RINGS.has(planet.name) && (
        <mesh position={position} rotation={[Math.PI / 4, 0, 0]}>
          <ringGeometry args={[size * 1.4, size * 2.2, 24]} />
          <meshBasicMaterial color="#c8b070" transparent opacity={0.35} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Label */}
      <Html position={[position[0], position[1] + size * 3.5, position[2]]} center style={{ pointerEvents: "none" }}>
        <div className="text-center whitespace-nowrap select-none" style={{
          fontSize: isSelected ? "13px" : "11px",
          fontFamily: "monospace",
          color,
          fontWeight: isSelected ? 700 : 500,
          textShadow: `0 0 10px ${color}60, 0 0 4px rgba(0,0,0,0.9)`,
        }}>
          <span style={{ fontSize: isSelected ? "18px" : "14px" }}>{PLANET_SYMBOLS[planet.name] || "●"}</span>
          <br />
          {planet.name}
          {planet.is_retrograde && <span style={{ color: "#ff6b6b" }}> ℞</span>}
        </div>
      </Html>
    </group>
  );
}
