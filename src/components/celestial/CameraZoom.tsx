import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { type PlanetPosition } from "@/hooks/usePlanetaryPositions";
import { eclipticToXYZ } from "@/components/celestial/EclipticPlane";

const SPHERE_RADIUS = 50;
const ZOOM_DISTANCE = 25;
const LERP_SPEED = 2.5;
const SETTLE_THRESHOLD = 0.05;

const _target = new THREE.Vector3(0, 20, 80);
const _look = new THREE.Vector3(0, 0, 0);
const _tmpVec = new THREE.Vector3();

export function CameraZoom({ selectedPlanet, planets }: {
  selectedPlanet: string | null;
  planets: PlanetPosition[];
}) {
  const { camera } = useThree();
  const settledRef = useRef(false);
  const prevPlanetRef = useRef<string | null>(null);

  useFrame((_, delta) => {
    // Reset settled flag when selection changes
    if (selectedPlanet !== prevPlanetRef.current) {
      settledRef.current = false;
      prevPlanetRef.current = selectedPlanet;
    }

    // Skip if already settled
    if (settledRef.current) return;

    const planet = selectedPlanet ? planets.find(p => p.name === selectedPlanet) : null;

    if (planet) {
      const pos = eclipticToXYZ(planet.tropical_degree, SPHERE_RADIUS);
      _tmpVec.set(pos[0], pos[1], pos[2]);
      const dir = _tmpVec.clone().normalize();
      _target.copy(dir.multiplyScalar(ZOOM_DISTANCE));
      _target.y += 5;
      _look.set(pos[0], pos[1], pos[2]);
    } else {
      _target.set(0, 20, 80);
      _look.set(0, 0, 0);
    }

    const t = Math.min(1, delta * LERP_SPEED);
    camera.position.lerp(_target, t);
    camera.lookAt(_look);

    // Check if close enough to stop animating
    if (camera.position.distanceTo(_target) < SETTLE_THRESHOLD) {
      camera.position.copy(_target);
      camera.lookAt(_look);
      settledRef.current = true;
    }
  });

  return null;
}
