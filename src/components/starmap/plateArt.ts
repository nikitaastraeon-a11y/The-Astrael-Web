import * as THREE from "three";
import starArt from "@/data/starArt.json";

/** One Urania's Mirror plate, fitted to the sky: texture uv → azimuthal-equidistant plane → sphere. */
export interface PlateArt {
  id: string; file: string; size: number[]; center: number[]; order: number;
  cx: number[]; cy: number[]; constellations: string[]; rmsDeg: number;
}
export const PLATES = starArt.plates as PlateArt[];
export const ART_CREDIT = starArt.credit;

const D2R = Math.PI / 180;
const basis = (u: number, v: number, order: number) => order === 1 ? [1, u, v] : [1, u, v, u * u, u * v, v * v];
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);

/** Inverse azimuthal equidistant (x east, y north, radians) → equatorial unit vector. */
function aeqdToEq(x: number, y: number, ra0: number, dec0: number): THREE.Vector3 {
  const rho = Math.hypot(x, y), d0 = dec0 * D2R, a0 = ra0 * D2R;
  let dec = d0, ra = a0;
  if (rho > 1e-9) {
    const c = rho;
    dec = Math.asin(Math.cos(c) * Math.sin(d0) + (y * Math.sin(c) * Math.cos(d0)) / rho);
    ra = a0 + Math.atan2(x * Math.sin(c), rho * Math.cos(d0) * Math.cos(c) - y * Math.sin(d0) * Math.sin(c));
  }
  return new THREE.Vector3(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec));
}

/** A curved mesh in the equatorial frame that carries the plate's texture onto the sphere. */
export function plateGeometry(p: PlateArt, radius: number, segments = 28): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= segments; j++) {
    for (let i = 0; i <= segments; i++) {
      const u = i / segments, v = j / segments;
      const b = basis(u, v, p.order);
      const dir = aeqdToEq(dot(b, p.cx), dot(b, p.cy), p.center[0], p.center[1]).multiplyScalar(radius);
      pos.push(dir.x, dir.y, dir.z);
      uv.push(u, 1 - v);                     // image rows run top-down; texture t runs bottom-up
    }
  }
  const row = segments + 1;
  for (let j = 0; j < segments; j++) for (let i = 0; i < segments; i++) {
    const a = j * row + i;
    idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
