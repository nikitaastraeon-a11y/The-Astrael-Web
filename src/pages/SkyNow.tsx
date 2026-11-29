import { useRef, useState, useEffect, useMemo, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, RefreshCw, Loader2 } from "lucide-react";
import { constellations3D } from "@/data/constellation3DData";
import { usePlanetaryPositions, getPlanetColor } from "@/hooks/usePlanetaryPositions";
import type { PlanetPosition } from "@/hooks/usePlanetaryPositions";

// ── Constants ────────────────────────────────────────────────────────────────
const R = 900;

const PLANET_SYMBOLS: Record<string, string> = {
  Sun: "☉", Moon: "☽", Mars: "♂", Mercury: "☿",
  Jupiter: "♃", Venus: "♀", Saturn: "♄", Rahu: "☊", Ketu: "☋",
};
const PLANET_SIZES: Record<string, number> = {
  Sun: 20, Moon: 13, Jupiter: 8, Saturn: 7,
  Venus: 5, Mars: 5, Mercury: 4, Rahu: 3, Ketu: 3,
};

// ── Seeded RNG ───────────────────────────────────────────────────────────────
function rng32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Coordinate Math ──────────────────────────────────────────────────────────
function lstDeg(date: Date, lngDeg: number): number {
  const JD = date.getTime() / 86400000 + 2440587.5;
  const T = (JD - 2451545) / 36525;
  const gmst = ((280.46061837 + 360.98564736629 * (JD - 2451545)
    + T * T * 0.000387933 - T * T * T / 38710000) % 360 + 360) % 360;
  return (gmst + lngDeg + 360) % 360;
}

function raDecToAltAz(raH: number, decDeg: number, latDeg: number, lst: number) {
  const HA = ((lst - raH * 15 + 360) % 360) * (Math.PI / 180);
  const dec = decDeg * (Math.PI / 180);
  const lat = latDeg * (Math.PI / 180);
  const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(HA);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * (180 / Math.PI);
  const cosAlt = Math.cos(alt * (Math.PI / 180));
  if (Math.abs(cosAlt) < 1e-6) return { alt, az: 0 };
  const cosAz = (Math.sin(dec) - sinAlt * Math.sin(lat)) / (cosAlt * Math.cos(lat));
  let az = Math.acos(Math.max(-1, Math.min(1, cosAz))) * (180 / Math.PI);
  if (Math.sin(HA) > 0) az = 360 - az;
  return { alt, az };
}

function aaToXYZ(alt: number, az: number, r = R): [number, number, number] {
  const a = alt * (Math.PI / 180);
  const z = az * (Math.PI / 180);
  return [r * Math.cos(a) * Math.sin(z), r * Math.sin(a), -r * Math.cos(a) * Math.cos(z)];
}

// ── Pre-generated star data ──────────────────────────────────────────────────
const BG_STARS = (() => {
  const rand = rng32(0xdeadbeef);
  const COLORS = ["#ffffff", "#ddeeff", "#ffeedd", "#fffaee", "#aaccff", "#ffd0a0"];
  return Array.from({ length: 5000 }, () => ({
    ra: rand() * 24,
    dec: Math.asin(rand() * 2 - 1) * (180 / Math.PI),
    brightness: rand(),
    colorIdx: Math.floor(rand() * COLORS.length),
  }));
})();

const STAR_COLORS_RGB: [number, number, number][] = [
  [0.88, 0.88, 0.95], [0.75, 0.86, 1.0], [1.0, 0.95, 0.88],
  [1.0, 0.98, 0.92], [0.65, 0.80, 1.0], [1.0, 0.82, 0.63],
];

// Milky Way point cloud in the galactic band
const MW_STARS = (() => {
  const rand = rng32(0xabcdef01);
  // Galactic pole in equatorial coords: RA=192.85°, Dec=+27.13°
  const pRa = 192.85 * (Math.PI / 180);
  const pDec = 27.13 * (Math.PI / 180);
  const nx = Math.cos(pDec) * Math.cos(pRa);
  const ny = Math.cos(pDec) * Math.sin(pRa);
  const nz = Math.sin(pDec);
  const pts: { ra: number; dec: number }[] = [];
  for (let i = 0; i < 3000; i++) {
    const ra = rand() * 360;
    const dec = Math.asin(rand() * 2 - 1) * (180 / Math.PI);
    const rr = ra * (Math.PI / 180), dr = dec * (Math.PI / 180);
    const px = Math.cos(dr) * Math.cos(rr);
    const py = Math.cos(dr) * Math.sin(rr);
    const pz = Math.sin(dr);
    const sinB = px * nx + py * ny + pz * nz;
    const galLat = Math.abs(Math.asin(Math.max(-1, Math.min(1, sinB))) * (180 / Math.PI));
    if (rand() < Math.exp(-(galLat * galLat) / (2 * 14 * 14)))
      pts.push({ ra: ra / 15, dec });
  }
  return pts;
})();

// ── Look-Around Camera ───────────────────────────────────────────────────────
function LookAround() {
  const { camera, gl } = useThree();
  const yaw   = useRef(180); // start facing south
  const pitch = useRef(20);
  const fovR  = useRef(70);
  const drag  = useRef(false);
  const last  = useRef({ x: 0, y: 0 });

  const apply = useCallback(() => {
    camera.rotation.order = "YXZ";
    camera.rotation.y = (-yaw.current * Math.PI) / 180;
    camera.rotation.x = (pitch.current * Math.PI) / 180;
    (camera as THREE.PerspectiveCamera).fov = fovR.current;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  }, [camera]);

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => {
      drag.current = true;
      last.current = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!drag.current) return;
      const dx = e.clientX - last.current.x;
      const dy = e.clientY - last.current.y;
      last.current = { x: e.clientX, y: e.clientY };
      yaw.current = (yaw.current + dx * 0.22 + 360) % 360;
      pitch.current = Math.max(-88, Math.min(88, pitch.current - dy * 0.18));
      apply();
    };
    const up = () => { drag.current = false; el.style.cursor = "grab"; };
    const wheel = (e: WheelEvent) => {
      fovR.current = Math.max(20, Math.min(100, fovR.current + e.deltaY * 0.04));
      apply();
    };
    el.style.cursor = "grab";
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: true });
    apply();
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [gl, apply]);

  return null;
}

// ── Sky Dome & Ground ────────────────────────────────────────────────────────
function SkyEnv({ sunAlt }: { sunAlt: number }) {
  const skyColor = useMemo(() => {
    if (sunAlt < -18) return "#020508";
    if (sunAlt < 0) {
      const t = (sunAlt + 18) / 18;
      return `rgb(${Math.floor(2 + t * 18)},${Math.floor(5 + t * 15)},${Math.floor(8 + t * 40)})`;
    }
    return "#0a1830";
  }, [sunAlt]);

  // Horizon glow color shifts with sun
  const glowColor = sunAlt > -6 ? "#ff8040" : sunAlt > -12 ? "#3a4a7a" : "#1a2a4a";

  return (
    <>
      <mesh>
        <sphereGeometry args={[R, 48, 24]} />
        <meshBasicMaterial color={skyColor} side={THREE.BackSide} />
      </mesh>

      {/* ground disk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <circleGeometry args={[R * 1.02, 64]} />
        <meshBasicMaterial color="#080a05" />
      </mesh>

      {/* horizon atmospheric band */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1, 0]}>
        <ringGeometry args={[R * 0.976, R * 1.0, 128]} />
        <meshBasicMaterial color={glowColor} transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}

// ── Background Stars ─────────────────────────────────────────────────────────
function BGStars({ lat, lst }: { lat: number; lst: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dirty   = useRef(true);
  const prevLat = useRef<number | null>(null);
  const prevLst = useRef<number | null>(null);

  useFrame(() => {
    if (!meshRef.current) return;
    if (!dirty.current && prevLat.current === lat && prevLst.current === lst) return;
    dirty.current = false;
    prevLat.current = lat;
    prevLst.current = lst;

    const dummy = new THREE.Object3D();
    const col   = new THREE.Color();
    BG_STARS.forEach((s, i) => {
      const { alt, az } = raDecToAltAz(s.ra, s.dec, lat, lst);
      if (alt < -3) {
        dummy.scale.setScalar(0.0001);
        dummy.position.set(0, -10, 0);
      } else {
        const [x, y, z] = aaToXYZ(alt, az);
        dummy.position.set(x, y, z);
        const b = s.brightness;
        const sz = b > 0.95 ? 2.2 : b > 0.82 ? 1.2 : b > 0.62 ? 0.6 : b > 0.42 ? 0.3 : 0.13;
        dummy.scale.setScalar(sz);
        const [cr, cg, cb] = STAR_COLORS_RGB[s.colorIdx];
        col.setRGB(cr, cg, cb);
        meshRef.current!.setColorAt(i, col);
      }
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  // twinkle bright stars
  const phases = useRef(BG_STARS.map(() => Math.random() * Math.PI * 2));
  const frame  = useRef(0);
  useFrame(() => {
    if (!meshRef.current || ++frame.current % 6 !== 0) return;
    const dummy = new THREE.Object3D();
    const t = Date.now() * 0.0008;
    BG_STARS.forEach((s, i) => {
      if (s.brightness < 0.82) return;
      const { alt, az } = raDecToAltAz(s.ra, s.dec, lat, lst);
      if (alt < -3) return;
      const [x, y, z] = aaToXYZ(alt, az);
      dummy.position.set(x, y, z);
      const base = s.brightness > 0.95 ? 2.2 : 1.2;
      const tw = 0.65 + 0.35 * Math.sin(t * 3 + phases.current[i]);
      dummy.scale.setScalar(base * tw);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, BG_STARS.length]} frustumCulled={false}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial vertexColors transparent opacity={0.92} />
    </instancedMesh>
  );
}

// ── Milky Way ────────────────────────────────────────────────────────────────
function MilkyWay({ lat, lst }: { lat: number; lst: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dirty   = useRef(true);
  const prevKey = useRef("");

  useFrame(() => {
    if (!meshRef.current) return;
    const key = `${lat.toFixed(2)}_${lst.toFixed(1)}`;
    if (!dirty.current && prevKey.current === key) return;
    dirty.current = false;
    prevKey.current = key;

    const dummy = new THREE.Object3D();
    let idx = 0;
    MW_STARS.forEach((s) => {
      if (idx >= MW_STARS.length) return;
      const { alt, az } = raDecToAltAz(s.ra, s.dec, lat, lst);
      if (alt < -5) {
        dummy.scale.setScalar(0.0001);
        dummy.position.set(0, -10, 0);
      } else {
        const [x, y, z] = aaToXYZ(alt, az, R * 0.994);
        dummy.position.set(x, y, z);
        dummy.scale.setScalar(0.12 + Math.random() * 0.22);
      }
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(idx++, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MW_STARS.length]} frustumCulled={false}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#8898cc" transparent opacity={0.13} />
    </instancedMesh>
  );
}

// ── Constellation Lines ──────────────────────────────────────────────────────
function CLines({ c, altazs, isSelected }: {
  c: typeof constellations3D[0];
  altazs: { alt: number; az: number }[];
  isSelected: boolean;
}) {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    c.lines.forEach(([a, b]) => {
      if (altazs[a]?.alt < -3 || altazs[b]?.alt < -3) return;
      const p1 = aaToXYZ(altazs[a].alt, altazs[a].az, R * 0.997);
      const p2 = aaToXYZ(altazs[b].alt, altazs[b].az, R * 0.997);
      pts.push(new THREE.Vector3(...p1), new THREE.Vector3(...p2));
    });
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [c, altazs]);

  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial
        color={isSelected ? "#d4af37" : "#3a5a8a"}
        transparent
        opacity={isSelected ? 0.8 : 0.2}
      />
    </lineSegments>
  );
}

// ── Constellation Layer ──────────────────────────────────────────────────────
function ConstellationLayer({ lat, lst, selectedId, onSelect }: {
  lat: number; lst: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <>
      {constellations3D.map((c) => {
        const altazs = c.stars.map((s) => raDecToAltAz(s.ra, s.dec, lat, lst));
        const visCount = altazs.filter((p) => p.alt > 0).length;
        if (visCount < 1) return null;
        const isSel = c.id === selectedId;

        const visAltAz = altazs.filter((p) => p.alt > 5);
        const avgAlt = visAltAz.length > 0 ? visAltAz.reduce((s, p) => s + p.alt, 0) / visAltAz.length : -1;
        const avgAz  = visAltAz.length > 0 ? visAltAz.reduce((s, p) => s + p.az, 0) / visAltAz.length : 0;

        return (
          <group key={c.id} onClick={(e) => { e.stopPropagation(); onSelect(c.id === selectedId ? null : c.id); }}>
            <CLines c={c} altazs={altazs} isSelected={isSel} />
            {c.stars.map((s, i) => {
              if (altazs[i].alt < -2) return null;
              const [x, y, z] = aaToXYZ(altazs[i].alt, altazs[i].az);
              const sz = Math.max(0.5, (6 - s.mag) * 1.4) * (isSel ? 1.6 : 1);
              return (
                <mesh key={i} position={[x, y, z]}>
                  <sphereGeometry args={[sz, 6, 6]} />
                  <meshBasicMaterial color={isSel ? "#f0d060" : s.bright ? "#c8dcff" : "#6878a0"} />
                </mesh>
              );
            })}
            {avgAlt > 8 && visAltAz.length >= 2 && (
              <Html position={aaToXYZ(avgAlt + 4, avgAz, R + 15)} center style={{ pointerEvents: "none" }}>
                <span style={{
                  fontFamily: "monospace", whiteSpace: "nowrap",
                  fontSize: isSel ? "13px" : "9px",
                  color: isSel ? "#f0d060" : "rgba(140,170,220,0.4)",
                  textShadow: "0 0 8px rgba(0,0,0,0.95)",
                  fontWeight: isSel ? 700 : 400,
                  letterSpacing: "0.07em",
                }}>
                  {c.name}
                </span>
              </Html>
            )}
          </group>
        );
      })}
    </>
  );
}

// ── Planet in Sky ────────────────────────────────────────────────────────────
function SkyPlanet({ p, lat, lst, isSel, onClick }: {
  p: PlanetPosition; lat: number; lst: number; isSel: boolean; onClick: () => void;
}) {
  const glowRef = useRef<THREE.Mesh>(null);
  const { alt, az } = raDecToAltAz(p.ra, p.dec, lat, lst);
  if (alt < -4) return null;

  const [x, y, z] = aaToXYZ(alt, az);
  const color  = getPlanetColor(p.name);
  const size   = PLANET_SIZES[p.name] ?? 5;
  const isSun  = p.name === "Sun";
  const isMoon = p.name === "Moon";

  useFrame(() => {
    if (!glowRef.current) return;
    const t = Date.now() * 0.001;
    glowRef.current.scale.setScalar(1 + Math.sin(t * 1.4) * 0.07);
  });

  return (
    <group onClick={(e) => { e.stopPropagation(); onClick(); }}>
      {/* outer glow */}
      <mesh ref={glowRef} position={[x, y, z]}>
        <sphereGeometry args={[size * (isSun ? 3.8 : isMoon ? 2.6 : 2.0), 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={isSun ? 0.14 : isSel ? 0.12 : 0.04} />
      </mesh>
      {/* mid glow for sun/moon */}
      {(isSun || isMoon) && (
        <mesh position={[x, y, z]}>
          <sphereGeometry args={[size * 2.0, 12, 12]} />
          <meshBasicMaterial color={color} transparent opacity={isSun ? 0.22 : 0.1} />
        </mesh>
      )}
      {/* body */}
      <mesh position={[x, y, z]}>
        <sphereGeometry args={[size, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Saturn rings */}
      {p.name === "Saturn" && (
        <mesh position={[x, y, z]} rotation={[0.4, 0, 0.3]}>
          <ringGeometry args={[size * 1.6, size * 2.6, 32]} />
          <meshBasicMaterial color="#c8b070" transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* label */}
      <Html position={[x, y + size * 3.5, z]} center style={{ pointerEvents: "none" }}>
        <div style={{ fontFamily: "monospace", textAlign: "center", whiteSpace: "nowrap", color, textShadow: `0 0 14px ${color}, 0 0 5px rgba(0,0,0,0.95)` }}>
          <div style={{ fontSize: isSel ? "22px" : "15px", lineHeight: 1 }}>{PLANET_SYMBOLS[p.name] ?? "●"}</div>
          <div style={{ fontSize: "9px", opacity: 0.85, marginTop: 2 }}>
            {p.name}{p.is_retrograde ? " ℞" : ""}
          </div>
        </div>
      </Html>
    </group>
  );
}

// ── Horizon Grid & Cardinals ─────────────────────────────────────────────────
function HorizonGrid() {
  const cardinals = [
    { az: 0, label: "N", big: true, color: "#ff6060" },
    { az: 45,  label: "NE", big: false, color: "#7090a8" },
    { az: 90,  label: "E",  big: true,  color: "#90b0e0" },
    { az: 135, label: "SE", big: false, color: "#7090a8" },
    { az: 180, label: "S",  big: true,  color: "#9090a0" },
    { az: 225, label: "SW", big: false, color: "#7090a8" },
    { az: 270, label: "W",  big: true,  color: "#90b0e0" },
    { az: 315, label: "NW", big: false, color: "#7090a8" },
  ];

  // altitude circle points as segment pairs
  const makeCircle = (alt: number, segments = 96) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < segments; i++) {
      const az1 = (i / segments) * 360;
      const az2 = ((i + 1) / segments) * 360;
      pts.push(new THREE.Vector3(...aaToXYZ(alt, az1, R * 0.993)));
      pts.push(new THREE.Vector3(...aaToXYZ(alt, az2, R * 0.993)));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  };

  const circle30 = useMemo(() => makeCircle(30), []);
  const circle60 = useMemo(() => makeCircle(60), []);

  // Azimuth ticks at horizon
  const ticks = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 36; i++) {
      const az = i * 10;
      const isMajor = az % 90 === 0;
      pts.push(new THREE.Vector3(...aaToXYZ(-1, az, R * 0.994)));
      pts.push(new THREE.Vector3(...aaToXYZ(isMajor ? 4 : 2, az, R * 0.994)));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  // Horizon ring
  const horizonRing = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 128; i++) {
      pts.push(new THREE.Vector3(...aaToXYZ(0, (i / 128) * 360, R * 0.995)));
      pts.push(new THREE.Vector3(...aaToXYZ(0, ((i + 1) / 128) * 360, R * 0.995)));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  return (
    <>
      <lineSegments geometry={horizonRing}>
        <lineBasicMaterial color="#2a5080" transparent opacity={0.5} />
      </lineSegments>
      <lineSegments geometry={circle30}>
        <lineBasicMaterial color="#182a40" transparent opacity={0.25} />
      </lineSegments>
      <lineSegments geometry={circle60}>
        <lineBasicMaterial color="#182a40" transparent opacity={0.18} />
      </lineSegments>
      <lineSegments geometry={ticks}>
        <lineBasicMaterial color="#1a3555" transparent opacity={0.4} />
      </lineSegments>

      {cardinals.map(({ az, label, big, color }) => {
        const [x, y, z] = aaToXYZ(2, az, R * 0.968);
        return (
          <Html key={label} position={[x, y + 10, z]} center style={{ pointerEvents: "none" }}>
            <span style={{
              fontFamily: "monospace",
              fontSize: big ? "15px" : "10px",
              fontWeight: big ? 700 : 400,
              color,
              textShadow: "0 0 10px rgba(0,0,0,1), 0 0 4px rgba(0,0,0,0.8)",
              letterSpacing: "0.08em",
            }}>{label}</span>
          </Html>
        );
      })}

      {/* altitude labels */}
      {[30, 60].map((alt) => {
        const [x, y, z] = aaToXYZ(alt, 90, R * 0.993);
        return (
          <Html key={alt} position={[x, y, z]} center style={{ pointerEvents: "none" }}>
            <span style={{ fontFamily: "monospace", fontSize: "8px", color: "rgba(80,120,180,0.35)", letterSpacing: "0.1em" }}>
              {alt}°
            </span>
          </Html>
        );
      })}
    </>
  );
}

// ── Scene ────────────────────────────────────────────────────────────────────
interface SceneProps {
  lat: number; lng: number; time: Date;
  planets: PlanetPosition[];
  selectedCon: string | null; selectedPlanet: string | null;
  onSelectCon: (id: string | null) => void;
  onSelectPlanet: (name: string | null) => void;
}

function Scene({ lat, lng, time, planets, selectedCon, selectedPlanet, onSelectCon, onSelectPlanet }: SceneProps) {
  const lst = useMemo(() => lstDeg(time, lng), [time, lng]);
  const sun = planets.find((p) => p.name === "Sun");
  const sunAlt = sun ? raDecToAltAz(sun.ra, sun.dec, lat, lst).alt : -30;

  return (
    <>
      <LookAround />
      <SkyEnv sunAlt={sunAlt} />
      <BGStars lat={lat} lst={lst} />
      <MilkyWay lat={lat} lst={lst} />
      <ConstellationLayer lat={lat} lst={lst} selectedId={selectedCon} onSelect={onSelectCon} />
      {planets.map((p) => (
        <SkyPlanet key={p.name} p={p} lat={lat} lst={lst}
          isSel={p.name === selectedPlanet}
          onClick={() => onSelectPlanet(p.name === selectedPlanet ? null : p.name)} />
      ))}
      <HorizonGrid />
    </>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function SkyNow() {
  const { planets, loading, lastUpdated, refetch } = usePlanetaryPositions();
  const [loc, setLoc]               = useState({ lat: 28.6, lng: 77.2, name: "New Delhi, IN" });
  const [locating, setLocating]     = useState(false);
  const [time, setTime]             = useState(new Date());
  const [selectedCon, setSelectedCon]       = useState<string | null>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const geolocate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, name: `${pos.coords.latitude.toFixed(1)}°, ${pos.coords.longitude.toFixed(1)}°` });
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 }
    );
  };

  const selConObj     = selectedCon ? constellations3D.find((c) => c.id === selectedCon) : null;
  const selPlanetObj  = selectedPlanet ? planets.find((p) => p.name === selectedPlanet) : null;

  const handleCon = (id: string | null) => { setSelectedCon(id); if (id) setSelectedPlanet(null); };
  const handlePlanet = (name: string | null) => { setSelectedPlanet(name); if (name) setSelectedCon(null); };

  return (
    <div className="relative w-screen h-screen overflow-hidden" style={{ background: "#020508" }}>
      <Canvas
        camera={{ position: [0, 0, 0.001], fov: 70, near: 0.1, far: R * 1.5 }}
        gl={{ antialias: true }}
        onPointerMissed={() => { setSelectedCon(null); setSelectedPlanet(null); }}
      >
        <Scene
          lat={loc.lat} lng={loc.lng} time={time} planets={planets}
          selectedCon={selectedCon} selectedPlanet={selectedPlanet}
          onSelectCon={handleCon} onSelectPlanet={handlePlanet}
        />
      </Canvas>

      {/* ── Top bar ── */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 py-4 pointer-events-none"
        style={{ background: "linear-gradient(to bottom, rgba(2,5,8,0.88) 0%, transparent 100%)" }}>
        <div className="flex items-center gap-4 pointer-events-auto">
          <Link to="/"
            className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase"
            style={{ color: "rgba(160,185,220,0.55)" }}>
            <ArrowLeft size={14} />Back
          </Link>
          <div style={{ width: 1, height: 16, background: "rgba(100,140,200,0.12)" }} />
          <div>
            <p className="font-display text-lg tracking-wide leading-none" style={{ color: "#d4af37" }}>Sky Now</p>
            <p className="font-mono text-[9px] tracking-[0.22em] uppercase mt-0.5" style={{ color: "rgba(130,155,200,0.38)" }}>
              Real-time Virtual Observatory
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button onClick={geolocate}
            className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase px-3 py-1.5 transition-colors"
            style={{ color: "rgba(140,190,255,0.65)", border: "1px solid rgba(80,130,200,0.18)", background: "rgba(2,8,22,0.55)" }}>
            {locating ? <Loader2 size={11} className="animate-spin" /> : <MapPin size={11} />}
            {loc.name}
          </button>
          <button onClick={() => refetch()}
            className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase px-3 py-1.5 transition-colors"
            style={{ color: "rgba(140,190,255,0.45)", border: "1px solid rgba(80,130,200,0.14)", background: "rgba(2,8,22,0.55)" }}>
            {loading ? <Loader2 size={11} className="animate-spin" /> : <RefreshCw size={11} />}
            {lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Live"}
          </button>
        </div>
      </div>

      {/* ── Info panel — constellation ── */}
      {selConObj && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-5 w-[90vw] max-w-lg pointer-events-auto"
          style={{ background: "rgba(2,6,16,0.95)", border: "1px solid rgba(212,175,55,0.16)", backdropFilter: "blur(20px)" }}>
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="font-mono text-[9px] tracking-[0.22em] uppercase mb-1" style={{ color: "rgba(212,175,55,0.45)" }}>
                Constellation{selConObj.isZodiac ? " · Zodiac" : ""}
              </p>
              <h3 className="font-display text-2xl" style={{ color: "#d4af37" }}>{selConObj.name}</h3>
            </div>
            <button onClick={() => setSelectedCon(null)}
              style={{ fontFamily: "monospace", fontSize: "18px", lineHeight: 1, color: "rgba(150,170,200,0.4)" }}>×</button>
          </div>
          <p className="font-body text-sm leading-relaxed mb-2" style={{ color: "rgba(175,195,220,0.7)" }}>{selConObj.description}</p>
          <p className="font-body text-xs mb-3" style={{ color: "rgba(140,160,195,0.42)" }}>{selConObj.mythology}</p>
          <div className="flex gap-5 font-mono text-[10px]" style={{ color: "rgba(110,140,180,0.42)" }}>
            <span>Stars: {selConObj.stars.length}</span>
            <span>Best season: {selConObj.bestSeason}</span>
          </div>
        </div>
      )}

      {/* ── Info panel — planet ── */}
      {selPlanetObj && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-5 w-[90vw] max-w-lg pointer-events-auto"
          style={{ background: "rgba(2,6,16,0.95)", border: `1px solid ${getPlanetColor(selPlanetObj.name)}22`, backdropFilter: "blur(20px)" }}>
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <span style={{ fontSize: "30px", lineHeight: 1, color: getPlanetColor(selPlanetObj.name) }}>
                {PLANET_SYMBOLS[selPlanetObj.name]}
              </span>
              <div>
                <p className="font-mono text-[9px] tracking-[0.22em] uppercase mb-0.5" style={{ color: "rgba(140,160,200,0.4)" }}>Planet</p>
                <h3 className="font-display text-2xl" style={{ color: getPlanetColor(selPlanetObj.name) }}>
                  {selPlanetObj.name}
                  {selPlanetObj.is_retrograde && <span style={{ color: "#ff6b6b", fontSize: "14px" }}> ℞</span>}
                </h3>
              </div>
            </div>
            <button onClick={() => setSelectedPlanet(null)}
              style={{ fontFamily: "monospace", fontSize: "18px", lineHeight: 1, color: "rgba(150,170,200,0.4)" }}>×</button>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3">
            {[
              ["Sign (Vedic)", selPlanetObj.sign],
              ["Nakshatra",   selPlanetObj.nakshatra],
              ["Degree",      `${selPlanetObj.degree_in_sign.toFixed(1)}°`],
              ["Status",      selPlanetObj.is_retrograde ? "Retrograde ℞" : "Direct"],
            ].map(([k, v]) => (
              <div key={k}>
                <p style={{ fontFamily: "monospace", fontSize: "9px", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(130,155,200,0.35)", marginBottom: 2 }}>{k}</p>
                <p style={{ fontFamily: "monospace", fontSize: "12px", color: "rgba(215,225,240,0.88)" }}>{v}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── No selection hint ── */}
      {!selConObj && !selPlanetObj && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-center" style={{ color: "rgba(100,130,175,0.38)" }}>
            Drag to look around · Scroll to zoom · Click to explore
          </p>
        </div>
      )}

      {/* ── Time ── */}
      <div className="absolute bottom-6 right-6 text-right pointer-events-none">
        <p className="font-display text-3xl leading-none" style={{ color: "rgba(190,210,235,0.45)" }}>
          {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </p>
        <p className="font-mono text-[10px] tracking-[0.1em] mt-1" style={{ color: "rgba(130,155,200,0.28)" }}>
          {time.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })}
        </p>
      </div>

      {/* ── Loading overlay ── */}
      {loading && planets.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ background: "rgba(2,5,8,0.75)", backdropFilter: "blur(6px)" }}>
          <Loader2 size={26} className="animate-spin mb-4" style={{ color: "#d4af37" }} />
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "rgba(170,195,225,0.55)" }}>
            Loading planetary positions…
          </p>
        </div>
      )}
    </div>
  );
}
