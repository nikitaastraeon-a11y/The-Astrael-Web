import { useRef, useMemo, useState, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import {
  constellations3D,
  raDecToXYZ,
  type Constellation3D,
} from "@/data/constellation3DData";
import { PlanetMesh } from "@/components/celestial/PlanetMesh";
import { OrbitalPaths } from "@/components/celestial/EclipticPlane";
import { CosmicBackground } from "@/components/celestial/CosmicBackground";
import { CameraZoom } from "@/components/celestial/CameraZoom";
import { type PlanetPosition } from "@/hooks/usePlanetaryPositions";

const SPHERE_RADIUS = 50;

// Individual constellation star as a clickable mesh
function ConstellationStar({
  position,
  magnitude,
  bright,
  color,
  isSelected,
  name,
}: {
  position: [number, number, number];
  magnitude: number;
  bright?: boolean;
  color: string;
  isSelected: boolean;
  name?: string;
}) {
  const size = Math.max(0.15, (6 - magnitude) * 0.12) * (isSelected ? 1.4 : 1);
  const meshRef = useRef<THREE.Mesh>(null);

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[size, 8, 8]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

// Constellation lines
function ConstellationLines({
  constellation,
  isSelected,
  isVisible,
}: {
  constellation: Constellation3D;
  isSelected: boolean;
  isVisible: boolean;
}) {
  const lineGeometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    constellation.lines.forEach(([a, b]) => {
      const posA = raDecToXYZ(
        constellation.stars[a].ra,
        constellation.stars[a].dec,
        SPHERE_RADIUS
      );
      const posB = raDecToXYZ(
        constellation.stars[b].ra,
        constellation.stars[b].dec,
        SPHERE_RADIUS
      );
      points.push(new THREE.Vector3(...posA), new THREE.Vector3(...posB));
    });
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    return geo;
  }, [constellation]);

  const color = isSelected
    ? "#d4af37"
    : isVisible
    ? "rgba(100, 180, 255, 0.4)"
    : "rgba(80, 100, 140, 0.1)";

  return (
    <lineSegments geometry={lineGeometry}>
      <lineBasicMaterial
        color={isSelected ? "#d4af37" : isVisible ? "#4a7ab5" : "#2a3a50"}
        transparent
        opacity={isSelected ? 0.8 : isVisible ? 0.3 : 0.06}
        linewidth={1}
      />
    </lineSegments>
  );
}

// Constellation label
function ConstellationLabel({
  constellation,
  isSelected,
  isVisible,
}: {
  constellation: Constellation3D;
  isSelected: boolean;
  isVisible: boolean;
}) {
  // Average position of all stars
  const position = useMemo(() => {
    let x = 0, y = 0, z = 0;
    constellation.stars.forEach((s) => {
      const [sx, sy, sz] = raDecToXYZ(s.ra, s.dec, SPHERE_RADIUS);
      x += sx; y += sy; z += sz;
    });
    const n = constellation.stars.length;
    // Push label slightly outward
    const len = Math.sqrt((x/n)**2 + (y/n)**2 + (z/n)**2);
    const scale = (SPHERE_RADIUS + 3) / len;
    return [x/n * scale, y/n * scale, z/n * scale] as [number, number, number];
  }, [constellation]);

  if (!isVisible && !isSelected) return null;

  return (
    <Html position={position} center style={{ pointerEvents: "none" }}>
      <div
        className="font-mono text-center whitespace-nowrap select-none"
        style={{
          fontSize: isSelected ? "13px" : "10px",
          color: isSelected ? "#d4af37" : "rgba(150, 180, 220, 0.5)",
          fontWeight: isSelected ? 700 : 400,
          textShadow: isSelected
            ? "0 0 12px rgba(212, 175, 55, 0.4)"
            : "0 0 6px rgba(0,0,0,0.8)",
        }}
      >
        {constellation.name}
      </div>
    </Html>
  );
}

// Clickable constellation group
function ConstellationGroup({
  constellation,
  isSelected,
  isVisible,
  onClick,
}: {
  constellation: Constellation3D;
  isSelected: boolean;
  isVisible: boolean;
  onClick: () => void;
}) {
  const starColor = isSelected
    ? "#f0d060"
    : isVisible
    ? "#b0c8e8"
    : "#2a3a50";

  const brightColor = isSelected
    ? "#ffe080"
    : isVisible
    ? "#d0e0ff"
    : "#3a4a60";

  return (
    <group onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <ConstellationLines
        constellation={constellation}
        isSelected={isSelected}
        isVisible={isVisible}
      />
      {constellation.stars.map((star, i) => (
        <ConstellationStar
          key={i}
          position={raDecToXYZ(star.ra, star.dec, SPHERE_RADIUS)}
          magnitude={star.mag}
          bright={star.bright}
          color={star.bright ? brightColor : starColor}
          isSelected={isSelected}
          name={star.name}
        />
      ))}
      <ConstellationLabel
        constellation={constellation}
        isSelected={isSelected}
        isVisible={isVisible}
      />
    </group>
  );
}

// Background star field as instanced mesh for performance
// Removed old BackgroundStarField — replaced by CosmicBackground

// Slow auto-rotation
function AutoRotate() {
  const { camera } = useThree();
  const angleRef = useRef(0);

  useFrame((_, delta) => {
    angleRef.current += delta * 0.02;
    // Only rotate if user isn't interacting (orbit controls will override)
  });

  return null;
}

// Scene content
function Scene({
  selectedId,
  visibleIds,
  onSelect,
  planets,
  selectedPlanet,
  onSelectPlanet,
}: {
  selectedId: string | null;
  visibleIds: Set<string>;
  onSelect: (id: string | null) => void;
  planets: PlanetPosition[];
  selectedPlanet: string | null;
  onSelectPlanet: (name: string | null) => void;
}) {
  return (
    <>
      {/* Single ambient light only — all materials are MeshBasicMaterial */}
      <ambientLight intensity={0.3} />

      {/* Cosmic background with nebulae, twinkling stars */}
      <CosmicBackground />

      {/* Celestial grid (equatorial) — lower segments */}
      <mesh>
        <sphereGeometry args={[SPHERE_RADIUS - 0.5, 24, 12]} />
        <meshBasicMaterial
          color="#1a2a40"
          wireframe
          transparent
          opacity={0.04}
        />
      </mesh>

      {/* Constellations */}
      {constellations3D.map((c) => (
        <ConstellationGroup
          key={c.id}
          constellation={c}
          isSelected={c.id === selectedId}
          isVisible={visibleIds.has(c.id)}
          onClick={() => onSelect(c.id === selectedId ? null : c.id)}
        />
      ))}

      {/* Ecliptic plane & orbit trails */}
      <OrbitalPaths planets={planets} />

      {/* Planets */}
      {planets.map((p) => (
        <PlanetMesh
          key={p.name}
          planet={p}
          isSelected={p.name === selectedPlanet}
          onClick={() => onSelectPlanet(p.name === selectedPlanet ? null : p.name)}
        />
      ))}

      {/* Camera zoom to selected planet */}
      <CameraZoom selectedPlanet={selectedPlanet} planets={planets} />

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={12}
        maxDistance={120}
        autoRotate={!selectedPlanet}
        autoRotateSpeed={0.15}
        zoomSpeed={0.8}
        rotateSpeed={0.5}
        enableDamping
        dampingFactor={0.05}
      />
    </>
  );
}

interface CelestialSphereProps {
  selectedId: string | null;
  visibleIds: Set<string>;
  onSelect: (id: string | null) => void;
  planets?: PlanetPosition[];
  selectedPlanet?: string | null;
  onSelectPlanet?: (name: string | null) => void;
}

const CelestialSphere = ({ selectedId, visibleIds, onSelect, planets = [], selectedPlanet = null, onSelectPlanet }: CelestialSphereProps) => {
  return (
    <Canvas
      camera={{ position: [0, 20, 80], fov: 50, near: 0.1, far: 500 }}
      style={{ background: "radial-gradient(ellipse at center, #0d1520 0%, #060810 100%)" }}
      gl={{ antialias: true }}
      onPointerMissed={() => { onSelect(null); onSelectPlanet?.(null); }}
    >
      <Scene
        selectedId={selectedId}
        visibleIds={visibleIds}
        onSelect={onSelect}
        planets={planets}
        selectedPlanet={selectedPlanet}
        onSelectPlanet={onSelectPlanet || (() => {})}
      />
    </Canvas>
  );
};

export default CelestialSphere;
