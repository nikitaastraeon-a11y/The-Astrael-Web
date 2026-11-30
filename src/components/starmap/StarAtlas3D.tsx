import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Compass, Earth, Feather, Globe2, List as ListIcon, Grid3x3, Minus, Plus, RotateCcw, Spline, Sunset, Type, X } from "lucide-react";
import { ascendantMc, eclipticCurvePoints, eclipticPointRaDec, lstDeg, skyBodies, type SkyBody } from "@/lib/birthsky/astro";
import { degreeInSign, moonPhaseName, signFromLon, siderealLongitude } from "@/lib/birthsky/zodiac";
import {
  CONSTELLATIONS, FIGURES, LAND_BOTTOM, LAND_TOP, SPHERE_R as R, STARS, STAR_NAMES,
  CON_MEANING, eqVec, graticule, landscapeCanvas, starColor, starColourName,
} from "./skyData";
import BodyIcon, { type IconSpec } from "./BodyIcon";
import { clockTime, riseSet } from "./riseSet";
import { PLATES, plateGeometry } from "./plateArt";
import "./StarAtlas3D.css";

export type ViewMode = "earth" | "globe";
export interface SkyMoment { date: Date; lat: number; lon: number; timeZone?: string }
interface Selected { name: string; kind: string; subtitle?: string; detail?: string; facts?: string; alt: number; az: number; icon?: IconSpec; times?: TimesText }
interface TimesText { up: boolean; text: string }

const D2R = Math.PI / 180;
const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
const BODY_COLOR: Record<string, [number, number, number]> = {
  Sun: [1, 0.95, 0.82], Mercury: [0.92, 0.88, 0.82], Venus: [1, 0.98, 0.9], Mars: [1, 0.7, 0.55],
  Jupiter: [0.98, 0.92, 0.8], Saturn: [0.95, 0.88, 0.7], Uranus: [0.78, 0.93, 0.95], Neptune: [0.68, 0.78, 1], Pluto: [0.9, 0.85, 0.8],
};
const KIND_LABEL: Record<SkyBody["kind"], string> = { luminary: "Luminary", planet: "Planet", dwarf: "Dwarf planet", node: "Lunar node" };
const ZODIAC_IDS = new Set(["Ari", "Tau", "Gem", "Cnc", "Leo", "Vir", "Lib", "Sco", "Sgr", "Cap", "Aqr", "Psc"]);
const BODY_SUBTITLE: Record<string, string> = {
  Sun: "Our star", Moon: "Earth's moon", Mercury: "1st planet", Venus: "2nd planet", Mars: "4th planet",
  Jupiter: "5th planet", Saturn: "6th planet", Uranus: "7th planet", Neptune: "8th planet", Pluto: "Dwarf planet",
  Rahu: "Lunar north node", Ketu: "Lunar south node",
};
const constellationSubtitle = (id: string, name: string) => {
  const meaning = CON_MEANING[id];
  const what = !meaning || meaning.toLowerCase() === name.toLowerCase() ? "" : `the ${meaning.toLowerCase()}`;
  return [ZODIAC_IDS.has(id) ? "Zodiac" : "", what].filter(Boolean).join(" · ") || "Constellation";
};
const signText = (lon: number, date: Date) => {
  const sid = siderealLongitude(lon, date);
  return `Tropical ${signFromLon(lon).name} ${Math.floor(degreeInSign(lon))}° · Sidereal ${signFromLon(sid).name} ${Math.floor(degreeInSign(sid))}°`;
};

/** The Moon as a lit disc: real phase, terminator turned toward the Sun, faint earthshine on the dark limb. */
function moonMaterial(shared: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...shared, uAngle: { value: 0 }, uElong: { value: Math.PI }, uLit: { value: 1 }, uMoonPx: { value: 20 } },
    vertexShader: /* glsl */ `
      ${VIS_GLSL}
      uniform float uScale; uniform float uPixel; uniform float uMoonPx;
      varying float vVis;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vVis = sphereVis(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
        gl_PointSize = uMoonPx * max(uScale, 0.7) * uPixel * 2.6;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAngle; uniform float uElong; uniform float uLit; uniform float uStarDim;
      varying float vVis;
      void main() {
        vec2 c = (gl_PointCoord * 2.0 - 1.0) * 2.6;
        float d = length(c);
        float ca = cos(uAngle), sa = sin(uAngle);
        float x = c.x * ca + c.y * sa, y = -c.x * sa + c.y * ca;
        float disc = 1.0 - smoothstep(0.9, 1.0, d);
        float s = sqrt(max(0.0, 1.0 - y * y));
        float lit = smoothstep(-0.07, 0.07, x - s * cos(uElong));
        float limb = 0.8 + 0.2 * sqrt(max(0.0, 1.0 - d * d));
        float maria = 0.92 - 0.13 * smoothstep(0.15, 0.7, sin(c.x * 3.1 + 1.3) * sin(c.y * 2.7 - 0.4) + 0.35 * sin(c.x * 7.0 + c.y * 5.0));
        vec3 surface = vec3(0.98, 0.96, 0.9) * limb * maria * mix(0.075, 1.0, lit);
        float halo = (1.0 - disc) * exp(-(d - 1.0) * 2.0) * 0.28 * uLit;
        float a = clamp(disc + halo, 0.0, 1.0) * vVis * mix(0.6, 1.0, uStarDim);
        if (a < 0.004) discard;
        vec3 col = (surface * disc + vec3(0.86, 0.89, 0.96) * halo) / max(disc + halo, 1e-3);
        gl_FragColor = vec4(col, a);
      }`,
  });
}
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const norm360 = (a: number) => ((a % 360) + 360) % 360;
const FOV_MIN = 18, FOV_MAX = 110, DIST_MIN = 1.45 * R, DIST_MAX = 4.2 * R;

// Shared fade for the far side of the globe, so the sphere reads as solid from outside.
const VIS_GLSL = /* glsl */ `
  uniform float uOutside; uniform float uR;
  float sphereVis(vec3 wp) {
    if (uOutside < 0.5) return 1.0;
    float facing = dot(normalize(wp), normalize(cameraPosition));
    float limb = uR / length(cameraPosition);
    return mix(0.0, 1.0, smoothstep(limb - 0.02, limb + 0.06, facing));
  }`;

/** Stars and planets: soft gaussian cores with a wide halo for the bright ones, additive like real light. */
function starMaterial(shared: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: shared,
    vertexShader: /* glsl */ `
      ${VIS_GLSL}
      uniform float uScale; uniform float uPixel; uniform float uTime; uniform float uTwinkle; uniform float uStarDim;
      attribute float aSize; attribute float aGain; attribute float aPhase; attribute vec3 aColor;
      varying vec3 vColor; varying float vGain; varying float vHalo;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        // Extinction: stars dim and redden as they sink toward the horizon.
        float alt = (1.0 - uOutside) * normalize(wp.xyz).y;
        float ext = uOutside > 0.5 ? 1.0 : smoothstep(-0.02, 0.22, alt) * 0.75 + 0.25 * step(0.0, alt);
        float tw = 1.0 + uTwinkle * 0.18 * sin(uTime * (2.0 + fract(aPhase * 7.3) * 3.0) + aPhase * 40.0) * (1.0 - smoothstep(0.0, 0.5, alt));
        vGain = aGain * sphereVis(wp.xyz) * ext * tw * uStarDim;
        vColor = mix(aColor, aColor * vec3(1.0, 0.86, 0.72), (1.0 - uOutside) * (1.0 - smoothstep(0.0, 0.25, alt)));
        vHalo = smoothstep(4.0, 10.0, aSize);
        gl_Position = projectionMatrix * viewMatrix * wp;
        gl_PointSize = max(2.0, aSize * uScale) * uPixel * (1.0 + vHalo * 2.2);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor; varying float vGain; varying float vHalo;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float d2 = dot(c, c);
        if (d2 > 1.0) discard;
        float k = mix(1.0, 3.2, vHalo);            // halo sprites are larger, so shrink the core to match
        float core = exp(-d2 * 6.5 * k * k);
        float halo = vHalo * 0.22 * exp(-sqrt(d2) * 4.5) * (1.0 - d2);
        float a = (core + halo) * vGain;
        gl_FragColor = vec4(vColor * a, a);
      }`,
  });
}

/** Anti-aliased screen-space ribbons: soft hairlines instead of hard 1px GL lines. */
function ribbonMaterial(shared: Record<string, THREE.IUniform>, color: string, opacity: number, width: number, dash = 0) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { ...shared, uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uWidth: { value: width }, uDash: { value: dash } },
    vertexShader: /* glsl */ `
      ${VIS_GLSL}
      uniform vec2 uRes; uniform float uWidth;
      attribute vec3 aA; attribute vec3 aB; attribute float aEnd; attribute float aSide; attribute float aDist;
      varying float vSide; varying float vDist; varying float vVis; varying float vHW;
      void main() {
        vec4 wa = modelMatrix * vec4(aA, 1.0), wb = modelMatrix * vec4(aB, 1.0);
        vVis = sphereVis(aEnd < 0.5 ? wa.xyz : wb.xyz);
        vec4 va = viewMatrix * wa, vb = viewMatrix * wb;
        const float nearZ = -0.5;
        if (va.z > nearZ && vb.z > nearZ) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        if (va.z > nearZ) va = mix(va, vb, (nearZ - va.z) / (vb.z - va.z));
        if (vb.z > nearZ) vb = mix(vb, va, (nearZ - vb.z) / (va.z - vb.z));
        vec4 ca = projectionMatrix * va, cb = projectionMatrix * vb;
        vec2 half_ = uRes * 0.5;
        vec2 sa = ca.xy / ca.w * half_, sb = cb.xy / cb.w * half_;
        vec2 dir = sb - sa; float len = length(dir); dir = len > 1e-4 ? dir / len : vec2(1.0, 0.0);
        vec2 nrm = vec2(-dir.y, dir.x);
        vec4 c = aEnd < 0.5 ? ca : cb;
        vHW = uWidth * 0.5 + 1.2;
        c.xy += nrm * aSide * vHW / half_ * c.w;
        gl_Position = c;
        vSide = aSide; vDist = aDist;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity; uniform float uWidth; uniform float uDash;
      varying float vSide; varying float vDist; varying float vVis; varying float vHW;
      void main() {
        if (uDash > 0.0 && mod(vDist, uDash) > uDash * 0.5) discard;
        float px = abs(vSide) * vHW;
        float a = 1.0 - smoothstep(uWidth * 0.5 - 0.4, uWidth * 0.5 + 0.9, px);
        a *= uOpacity * vVis;
        if (a < 0.003) discard;
        gl_FragColor = vec4(uColor, a);
      }`,
  });
}

/** [ra, dec] polylines → ribbon quads. `trimDeg` leaves a gap around each star, as planetarium charts do. */
function ribbonGeometry(lines: [number, number][][], radius = R, trimDeg = 0) {
  const A: number[] = [], B: number[] = [], end: number[] = [], side: number[] = [], dist: number[] = [], pos: number[] = [], idx: number[] = [];
  let v = 0;
  const va = new THREE.Vector3(), vb = new THREE.Vector3();
  for (const line of lines) {
    let run = 0;
    for (let i = 1; i < line.length; i++) {
      va.set(...eqVec(line[i - 1][0], line[i - 1][1], radius));
      vb.set(...eqVec(line[i][0], line[i][1], radius));
      const ang = va.angleTo(vb) / D2R;
      if (trimDeg > 0) {
        if (ang < trimDeg * 2.6) continue;
        const t = trimDeg / ang;
        const a2 = va.clone().lerp(vb, t).setLength(radius), b2 = vb.clone().lerp(va, t).setLength(radius);
        va.copy(a2); vb.copy(b2);
      }
      const len = va.distanceTo(vb);
      for (const [e, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
        A.push(va.x, va.y, va.z); B.push(vb.x, vb.y, vb.z); end.push(e); side.push(s);
        dist.push(run + e * len);
        pos.push(...(e ? [vb.x, vb.y, vb.z] : [va.x, va.y, va.z]));
      }
      idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3);
      v += 4; run += len;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aA", new THREE.Float32BufferAttribute(A, 3));
  g.setAttribute("aB", new THREE.Float32BufferAttribute(B, 3));
  g.setAttribute("aEnd", new THREE.Float32BufferAttribute(end, 1));
  g.setAttribute("aSide", new THREE.Float32BufferAttribute(side, 1));
  g.setAttribute("aDist", new THREE.Float32BufferAttribute(dist, 1));
  g.setIndex(idx);
  return g;
}

function ribbon(geo: THREE.BufferGeometry, mat: THREE.ShaderMaterial, order = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  m.renderOrder = order;
  return m;
}

function pointGeometry(items: { pos: [number, number, number]; size: number; gain: number; color: [number, number, number] }[]) {
  const n = items.length;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n), gain = new Float32Array(n), phase = new Float32Array(n);
  items.forEach((s, i) => {
    pos.set(s.pos, i * 3); col.set(s.color, i * 3); size[i] = s.size; gain[i] = s.gain; phase[i] = (i * 0.6180339) % 1;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  g.setAttribute("aGain", new THREE.BufferAttribute(gain, 1));
  g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  return g;
}

/** Equatorial → observer frame: +X east, +Y zenith, −Z north. */
function horizonMatrix(lat: number, lst: number) {
  const p = lat * D2R, t = lst * D2R;
  const east = [-Math.sin(t), Math.cos(t), 0];
  const zen = [Math.cos(p) * Math.cos(t), Math.cos(p) * Math.sin(t), Math.sin(p)];
  const north = [-Math.sin(p) * Math.cos(t), -Math.sin(p) * Math.sin(t), Math.cos(p)];
  return new THREE.Matrix4().set(
    east[0], east[1], east[2], 0,
    zen[0], zen[1], zen[2], 0,
    -north[0], -north[1], -north[2], 0,
    0, 0, 0, 1,
  );
}

// Sky dome: atmosphere gradient, twilight glow toward the Sun, and the Gaia Milky Way.
const SKY_FRAG = /* glsl */ `
  uniform sampler2D uMW; uniform mat3 uWorldToEq; uniform vec3 uSunDir;
  uniform float uDay; uniform float uTwilight; uniform float uAtm; uniform float uOutside; uniform float uHasMW;
  varying vec3 vW;
  const float PI = 3.14159265;
  vec3 galactic(vec3 eq) {
    return vec3(
      dot(vec3(-0.0548755604, -0.8734370902, -0.4838350155), eq),
      dot(vec3(0.4941094279, -0.4448296300, 0.7469822445), eq),
      dot(vec3(-0.8676661490, -0.1980763734, 0.4559837762), eq));
  }
  void main() {
    vec3 n = normalize(vW);
    vec3 g = galactic(uWorldToEq * n);
    vec2 uv = vec2(fract(atan(g.y, g.x) / (2.0 * PI)), 0.5 + asin(clamp(g.z, -1.0, 1.0)) / PI);
    vec3 mw = uHasMW * texture2D(uMW, uv).rgb;
    if (uOutside > 0.5) {
      // Seen from outside: a dark glassy globe with the galaxy painted on it and a soft blue rim.
      float rim = pow(1.0 - abs(dot(n, normalize(cameraPosition - vW))), 3.0);
      vec3 col = vec3(0.012, 0.02, 0.045) + mw * 0.78 + vec3(0.22, 0.36, 0.62) * rim * 0.55;
      gl_FragColor = vec4(col, 1.0);
      return;
    }
    float alt = n.y;
    float h = clamp(alt, 0.0, 1.0);
    vec3 nightZen = vec3(0.012, 0.022, 0.055), nightHor = vec3(0.10, 0.135, 0.22);
    vec3 dayZen = vec3(0.16, 0.33, 0.62), dayHor = vec3(0.55, 0.68, 0.84);
    vec3 night = mix(nightHor, nightZen, pow(h, 0.42));
    vec3 day = mix(dayHor, dayZen, pow(h, 0.55));
    float day_ = uDay * uAtm;
    vec3 col = mix(night, day, day_);
    // Twilight: a warm band on the horizon under the Sun, cooling upward.
    float toward = max(dot(normalize(vec2(n.x, n.z) + 1e-5), normalize(vec2(uSunDir.x, uSunDir.z) + 1e-5)), 0.0);
    float band = exp(-max(alt, 0.0) * 7.0) * (0.35 + 0.65 * pow(toward, 3.0));
    col += uTwilight * uAtm * band * vec3(0.85, 0.42, 0.22) * 0.75;
    col += uTwilight * uAtm * exp(-max(alt, 0.0) * 2.5) * vec3(0.18, 0.12, 0.2) * 0.4;
    // Glow around the Sun itself when it is up.
    float sunAng = acos(clamp(dot(n, uSunDir), -1.0, 1.0));
    col += uAtm * smoothstep(-0.05, 0.05, uSunDir.y) * (exp(-sunAng * 5.0) * 0.35 + exp(-sunAng * 40.0) * 0.6) * vec3(1.0, 0.92, 0.78);
    if (uAtm < 0.5) col = vec3(0.008, 0.014, 0.035);
    // The galaxy fades with daylight and in the thick air near the horizon.
    float mwFade = (1.0 - day_ * 0.92) * (uAtm > 0.5 ? smoothstep(-0.02, 0.3, alt) * 0.85 + 0.15 : 1.0);
    col += mw * 0.55 * mwFade;
    gl_FragColor = vec4(col, 1.0);
  }`;

type LabelKind = "con" | "star" | "planet" | "point" | "hour" | "dec" | "card";
interface Label {
  el: HTMLElement; kind: LabelKind; name: string; detail?: string; facts?: string; type?: string; rank?: number;
  icon?: IconSpec; subtitle?: string; ra?: number; dec?: number; h0?: number; moving?: string; mag?: number;
  eq?: THREE.Vector3; world: THREE.Vector3; shown: boolean; sx: number; sy: number;
}

interface Engine {
  scene: THREE.Scene; celestial: THREE.Group; earth: THREE.Group;
  shared: Record<string, THREE.IUniform>; sky: THREE.Mesh; skyMat: THREE.ShaderMaterial; groundMat: THREE.ShaderMaterial;
  ecliptic: THREE.Mesh; figures: THREE.Object3D; grid: THREE.Object3D[]; planets: THREE.Points;
  moon: THREE.Points; moonMat: THREE.ShaderMaterial; moonWorld: THREE.Vector3; sunWorld: THREE.Vector3;
  labels: Label[]; planetLabels: Label[]; layer: HTMLElement;
  plates: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; constellations: string[]; center: THREE.Vector3; selected: boolean }[];
}

export interface StarAtlas3DProps {
  moment: SkyMoment;
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  onSunAltitude?: (alt: number) => void;
}

export default function StarAtlas3D({ moment, mode, onModeChange, onSunAltitude }: StarAtlas3DProps) {
  const host = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const view = useRef({ heading: moment.lat >= 0 ? 180 : 0, pitch: 22, fov: 72, dist: 3.1 * R, vh: 0, vp: 0, idle: 0, target: null as null | { heading: number; pitch: number } });
  const modeRef = useRef(mode);
  const toggles = useRef({ names: true, grid: false, lines: true, atmosphere: true, earth: false, art: true });
  const selectedRef = useRef<Label | null>(null);
  const [names, setNames] = useState(true);
  const [grid, setGrid] = useState(false);
  const [lines, setLines] = useState(true);
  const [atmosphere, setAtmosphere] = useState(true);
  const [showEarth, setShowEarth] = useState(false);
  const [art, setArt] = useState(true);
  const [listOpen, setListOpen] = useState(false);
  const [listTab, setListTab] = useState<"bodies" | "stars" | "constellations">("bodies");
  const [listVersion, setListVersion] = useState(0);
  const [fading, setFading] = useState(false);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [heading, setHeading] = useState(view.current.heading);
  const reducedMotion = useMemo(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, []);
  const onModeChangeRef = useRef(onModeChange);
  onModeChangeRef.current = onModeChange;
  const zoomRef = useRef<(f: number) => void>(() => {});
  const momentRef = useRef(moment);
  momentRef.current = moment;

  // ---------- One-time scene construction ----------
  useEffect(() => {
    const el = host.current, labelLayer = layer.current;
    if (!el || !labelLayer) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      el.dataset.nogl = "true";
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    el.prepend(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(72, 1, 0.1, 2000);
    const shared: Record<string, THREE.IUniform> = {
      uOutside: { value: 0 }, uR: { value: R }, uScale: { value: 1 }, uPixel: { value: renderer.getPixelRatio() },
      uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uTwinkle: { value: reducedMotion ? 0 : 1 }, uStarDim: { value: 1 },
    };

    // Sky dome (world-fixed; the Milky Way is looked up through the inverse sky rotation).
    const mwTex = new THREE.TextureLoader().load("/sky/milkyway.jpg", () => { skyMat.uniforms.uHasMW.value = 1; });
    mwTex.colorSpace = THREE.NoColorSpace;
    mwTex.generateMipmaps = false;
    mwTex.minFilter = THREE.LinearFilter;
    mwTex.wrapS = THREE.RepeatWrapping;
    const skyMat = new THREE.ShaderMaterial({
      depthWrite: false, side: THREE.BackSide,
      uniforms: {
        ...shared, uMW: { value: mwTex }, uHasMW: { value: 0 }, uWorldToEq: { value: new THREE.Matrix3() },
        uSunDir: { value: new THREE.Vector3(0, -1, 0) }, uDay: { value: 0 }, uTwilight: { value: 0 }, uAtm: { value: 1 },
      },
      vertexShader: `varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW,1.0); }`,
      fragmentShader: SKY_FRAG,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(R * 1.01, 128, 64), skyMat);
    sky.renderOrder = -10;
    sky.frustumCulled = false;
    scene.add(sky);

    const celestial = new THREE.Group();
    celestial.matrixAutoUpdate = false;
    scene.add(celestial);

    // Grid (warm, faint), equator, constellation figures (soft teal with gaps at the stars), dashed ecliptic.
    const g = graticule();
    const gridLines = ribbon(ribbonGeometry(g.lines), ribbonMaterial(shared, "#c98a62", 0.2, 0.9));
    const equator = ribbon(ribbonGeometry([g.equator]), ribbonMaterial(shared, "#d99a6c", 0.38, 1.1));
    const figures = ribbon(ribbonGeometry(FIGURES, R * 0.999, 0.55), ribbonMaterial(shared, "#79b8d2", 0.5, 1.25), 1);

    // Engraved constellation figures (Urania's Mirror, 1824), each warped onto its real stars.
    const plates = PLATES.map(p => {
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { ...shared, map: { value: null }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color("#e8dcc0") } },
        vertexShader: /* glsl */ `
          ${VIS_GLSL}
          varying vec2 vUv; varying float vVis;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vUv = uv; vVis = sphereVis(wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D map; uniform float uOpacity; uniform vec3 uColor; uniform float uStarDim;
          varying vec2 vUv; varying float vVis;
          void main() {
            float ink = texture2D(map, vUv).r;
            float a = ink * uOpacity * vVis * mix(0.5, 1.0, uStarDim);
            if (a < 0.004) discard;
            gl_FragColor = vec4(uColor, a);
          }`,
      });
      const mesh = new THREE.Mesh(plateGeometry(p, R * 0.9985), mat);
      mesh.renderOrder = -1;
      mesh.frustumCulled = false;
      mesh.visible = false;
      celestial.add(mesh);
      return { mesh, mat, constellations: p.constellations, file: p.file, center: new THREE.Vector3(...eqVec(p.center[0], p.center[1], 1)), selected: false };
    });
    // Load the engravings after the sky is up, a few at a time, fading each in as it arrives.
    const artLoader = new THREE.TextureLoader();
    let artQueue = [...plates];
    const loadNextArt = () => {
      const batch = artQueue.splice(0, 4);
      if (!batch.length) return;
      let pending = batch.length;
      for (const pl of batch) {
        artLoader.load(pl.file, tex => {
          tex.colorSpace = THREE.NoColorSpace;
          tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          pl.mat.uniforms.map.value = tex;
          pl.mesh.visible = true;
          if (--pending === 0) loadNextArt();
        }, undefined, () => { if (--pending === 0) loadNextArt(); });
      }
    };
    const artTimer = window.setTimeout(loadNextArt, 600);
    const ecliptic = ribbon(new THREE.BufferGeometry(), ribbonMaterial(shared, "#e0b070", 0.42, 1.1, 2.2), 1);
    celestial.add(gridLines, equator, figures, ecliptic);

    // Stars, drawn after the lines so they sit in the gaps.
    const starItems = STARS.map(s => ({
      pos: eqVec(s.ra, s.dec, R * 0.998),
      size: clamp(2.8 + (6.5 - s.mag) * 1.45, 2.8, 15),
      gain: clamp(Math.pow(10, -0.4 * (s.mag - 3.6)) * 0.6, 0.34, 1.5),
      color: starColor(s.bv),
    }));
    const stars = new THREE.Points(pointGeometry(starItems), starMaterial(shared));
    stars.renderOrder = 2;
    celestial.add(stars);
    const planets = new THREE.Points(new THREE.BufferGeometry(), starMaterial(shared));
    planets.renderOrder = 3;
    celestial.add(planets);
    const moonMat = moonMaterial(shared);
    const moon = new THREE.Points(new THREE.BufferGeometry(), moonMat);
    moon.renderOrder = 4;
    moon.frustumCulled = false;
    celestial.add(moon);
    const moonWorld = new THREE.Vector3(), sunWorld = new THREE.Vector3();

    // Landscape band and ground for the "from Earth" view.
    const landTex = new THREE.CanvasTexture(landscapeCanvas());
    landTex.wrapS = THREE.RepeatWrapping;
    landTex.colorSpace = THREE.NoColorSpace;
    const groundMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, side: THREE.BackSide,
      uniforms: { uLand: { value: landTex }, uDay: { value: 0 }, uTwilight: { value: 0 }, uAtm: { value: 1 }, uSunDir: skyMat.uniforms.uSunDir },
      vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uLand; uniform float uDay; uniform float uTwilight; uniform float uAtm; uniform vec3 uSunDir;
        varying vec3 vP;
        const float PI = 3.14159265;
        void main() {
          float alt = asin(clamp(vP.y, -1.0, 1.0)) * 180.0 / PI;
          float az = atan(vP.x, -vP.z) / (2.0 * PI);
          float v = (alt - ${LAND_BOTTOM.toFixed(1)}) / ${(LAND_TOP - LAND_BOTTOM).toFixed(1)};
          vec4 land = texture2D(uLand, vec2(fract(az), v));
          float shape = v < 0.0 ? 1.0 : v > 1.0 ? 0.0 : land.a * step(0.001, land.a);
          float farLayer = v < 0.0 ? 0.0 : land.r;
          float light = uAtm * uDay;
          vec3 near_ = mix(vec3(0.012, 0.018, 0.032), vec3(0.06, 0.08, 0.075), light);
          vec3 far_ = mix(vec3(0.05, 0.07, 0.11), vec3(0.32, 0.4, 0.48), light);
          vec3 col = mix(near_, far_, clamp(farLayer * 2.6, 0.0, 1.0));
          // Warm rim on the side of the twilight.
          float toward = max(dot(normalize(vec2(vP.x, vP.z) + 1e-5), normalize(vec2(uSunDir.x, uSunDir.z) + 1e-5)), 0.0);
          col += uAtm * uTwilight * farLayer * pow(toward, 3.0) * vec3(0.25, 0.12, 0.08);
          col *= 1.0 - smoothstep(-2.0, -40.0, alt) * 0.5;
          gl_FragColor = vec4(col, shape);
        }`,
    });
    const ground = new THREE.Mesh(new THREE.SphereGeometry(R * 0.96, 96, 48), groundMat);
    ground.renderOrder = 10;
    scene.add(ground);

    // Globe view: horizon ring + plane and a small Earth with the observer's pin.
    const horizonRing = new THREE.Group();
    const ringPts: number[] = [];
    for (let i = 0; i <= 240; i++) { const a = (i / 240) * Math.PI * 2; ringPts.push(Math.cos(a) * R * 1.012, 0, Math.sin(a) * R * 1.012); }
    const ringGeo = new THREE.BufferGeometry();
    ringGeo.setAttribute("position", new THREE.Float32BufferAttribute(ringPts, 3));
    horizonRing.add(new THREE.Line(ringGeo, new THREE.LineBasicMaterial({ color: "#e0703f", transparent: true, opacity: 0.85 })));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshBasicMaterial({ color: "#7d93c4", transparent: true, opacity: 0.045, side: THREE.DoubleSide, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2;
    horizonRing.add(disc);
    scene.add(horizonRing);
    // Optional: the Earth at the centre, seen faintly through the glass of the sky globe.
    const inner = new THREE.Group();
    const innerMats: { mat: THREE.Material & { opacity: number }; base: number }[] = [];
    const fadeMat = <T extends THREE.Material & { opacity: number }>(mat: T, base: number) => {
      mat.transparent = true; mat.opacity = base; innerMats.push({ mat, base }); return mat;
    };
    const earth = new THREE.Group();
    earth.matrixAutoUpdate = false;
    const er = R * 0.07;
    const earthBody = new THREE.Mesh(new THREE.SphereGeometry(er, 48, 24), fadeMat(new THREE.MeshBasicMaterial({ color: "#16264a" }), 0.85));
    earthBody.renderOrder = -5;
    earth.add(earthBody);
    const net: [number, number][][] = [];
    for (let lat = -60; lat <= 60; lat += 30) { const r: [number, number][] = []; for (let lo = 0; lo <= 360; lo += 6) r.push([lo, lat]); net.push(r); }
    for (let lo = 0; lo < 360; lo += 30) { const m: [number, number][] = []; for (let la = -90; la <= 90; la += 6) m.push([lo, la]); net.push(m); }
    const netPos: number[] = [];
    for (const line of net) for (let i = 1; i < line.length; i++) netPos.push(...eqVec(line[i - 1][0], line[i - 1][1], er * 1.01), ...eqVec(line[i][0], line[i][1], er * 1.01));
    const netGeo = new THREE.BufferGeometry();
    netGeo.setAttribute("position", new THREE.Float32BufferAttribute(netPos, 3));
    const netLines = new THREE.LineSegments(netGeo, fadeMat(new THREE.LineBasicMaterial({ color: "#a9c2ea" }), 0.4));
    netLines.renderOrder = -4;
    earth.add(netLines);
    inner.add(earth);
    // Soft atmospheric glow so it reads as a planet inside the sphere, not a sticker on it.
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = glowCanvas.height = 128;
    const gctx = glowCanvas.getContext("2d")!;
    const grad = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(140,180,240,0.55)"); grad.addColorStop(0.35, "rgba(110,150,220,0.22)"); grad.addColorStop(1, "rgba(80,110,180,0)");
    gctx.fillStyle = grad; gctx.fillRect(0, 0, 128, 128);
    const glowTex = new THREE.CanvasTexture(glowCanvas);
    const glow = new THREE.Sprite(fadeMat(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false }), 0.9));
    glow.scale.setScalar(er * 5);
    glow.renderOrder = -6;
    inner.add(glow);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(er * 0.09, 12, 8), fadeMat(new THREE.MeshBasicMaterial({ color: "#e0703f" }), 1));
    pin.position.set(0, er * 1.02, 0);
    const zenith = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, er, 0), new THREE.Vector3(0, R, 0)]),
      fadeMat(new THREE.LineBasicMaterial({ color: "#e0703f" }), 0.3));
    inner.add(pin, zenith);
    scene.add(inner);

    // ---------- Labels (DOM, so type stays crisp at any zoom) ----------
    const labels: Label[] = [];
    const addLabel = (kind: LabelKind, text: string, eq: THREE.Vector3 | null, world?: THREE.Vector3, extra?: Partial<Label>) => {
      const node = document.createElement("div");
      node.className = `sm3d-label sm3d-label--${kind}` + (extra?.rank ? ` sm3d-rank-${extra.rank}` : "");
      const span = document.createElement("span");
      span.textContent = text;
      node.appendChild(span);
      node.style.visibility = "hidden";
      labelLayer.appendChild(node);
      const label: Label = { el: node, kind, name: text, eq: eq ?? undefined, world: world ?? new THREE.Vector3(), shown: false, sx: 0, sy: 0, ...extra };
      labels.push(label);
      return label;
    };
    for (const c of CONSTELLATIONS) addLabel("con", c.name, new THREE.Vector3(...eqVec(c.ra, c.dec)), undefined, {
      rank: c.rank, ra: c.ra, dec: c.dec, subtitle: constellationSubtitle(c.id, c.name), icon: { type: "constellation", id: c.id, ra: c.ra, dec: c.dec },
    });
    for (const s of STARS) {
      const name = STAR_NAMES[s.id];
      if (name) addLabel("star", name, new THREE.Vector3(...eqVec(s.ra, s.dec)), undefined, {
        ra: s.ra, dec: s.dec, mag: s.mag, subtitle: `${starColourName(s.bv)} star · magnitude ${s.mag.toFixed(1)}`,
        icon: { type: "star", bv: s.bv, mag: s.mag },
      });
    }
    for (let h = 0; h < 24; h++) addLabel("hour", `${h}h`, new THREE.Vector3(...eqVec(h * 15, 1.6)));
    for (let d = -80; d <= 80; d += 20) if (d) addLabel("dec", `${d > 0 ? "+" : "−"}${Math.abs(d)}°`, new THREE.Vector3(...eqVec(22.5, d)));
    const cards: [string, number][] = [["N", 0], ["NE", 45], ["E", 90], ["SE", 135], ["S", 180], ["SW", 225], ["W", 270], ["NW", 315]];
    for (const [t, az] of cards) addLabel("card", t, null, new THREE.Vector3(Math.sin(az * D2R) * R, -R * 0.035, -Math.cos(az * D2R) * R), { rank: t.length === 1 ? 1 : 2 });

    engine.current = { scene, celestial, earth, shared, sky, skyMat, groundMat, ecliptic, figures, grid: [gridLines, equator], planets, moon, moonMat, moonWorld, sunWorld, labels, planetLabels: [], layer: labelLayer, plates };

    // ---------- Sizing ----------
    let w = 1, h = 1;
    const resize = () => {
      w = el.clientWidth || 1; h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      (shared.uRes.value as THREE.Vector2).set(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // ---------- Frame loop ----------
    const tmp = new THREE.Vector3(), fwd = new THREE.Vector3();
    let raf = 0, lastHeadingShown = -1;
    const clock = new THREE.Clock();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      shared.uTime.value = clock.getElapsedTime();
      const v = view.current, outside = modeRef.current === "globe";
      if (!dragging) {
        if (v.target) {
          // Glide toward a chosen object along the shortest way round.
          const dh = ((v.target.heading - v.heading + 540) % 360) - 180, dp = v.target.pitch - v.pitch;
          v.heading += dh * 0.1; v.pitch += dp * 0.1; v.idle = 0;
          if (Math.abs(dh) < 0.05 && Math.abs(dp) < 0.05) v.target = null;
        }
        v.heading += v.vh; v.pitch += v.vp; v.vh *= 0.92; v.vp *= 0.92;
        v.idle++;
        if (outside && !reducedMotion && v.idle > 150) v.heading += 0.035;
      }
      v.heading = norm360(v.heading);
      v.pitch = outside ? clamp(v.pitch, -85, 85) : clamp(v.pitch, -12, 89);
      const hd = v.heading * D2R, pt = v.pitch * D2R;
      const dir = new THREE.Vector3(Math.sin(hd) * Math.cos(pt), Math.sin(pt), -Math.cos(hd) * Math.cos(pt));
      if (outside) {
        camera.fov = 45;
        camera.position.copy(dir).multiplyScalar(v.dist);
        camera.lookAt(0, 0, 0);
        shared.uScale.value = Math.pow((2.7 * R) / v.dist, 0.8) * 0.8;
      } else {
        camera.fov = v.fov;
        camera.position.set(0, 0, 0);
        camera.lookAt(dir);
        shared.uScale.value = Math.pow(72 / v.fov, 0.5);
      }
      camera.updateProjectionMatrix();
      shared.uOutside.value = outside ? 1 : 0;
      skyMat.side = outside ? THREE.FrontSide : THREE.BackSide;
      ground.visible = !outside && toggles.current.atmosphere;
      horizonRing.visible = outside;
      // The inner Earth fades out as you zoom toward the sphere, so it never crowds the sky.
      const innerFade = outside && toggles.current.earth ? THREE.MathUtils.smoothstep(v.dist, 1.9 * R, 2.7 * R) : 0;
      inner.visible = innerFade > 0.01;
      for (const m of innerMats) m.mat.opacity = m.base * innerFade * 0.8;
      for (const o of engine.current!.grid) o.visible = toggles.current.grid;
      // Engravings only appear where you are looking closely (zoomed in near them) or for the chosen constellation.
      const zoomedIn = outside
        ? 1 - THREE.MathUtils.smoothstep(v.dist, 1.8 * R, 2.4 * R)
        : 1 - THREE.MathUtils.smoothstep(v.fov, 38, 58);
      const reach = outside ? 26 : v.fov * 0.42;          // degrees from the centre of view
      for (const pl of plates) {
        let goal = 0;
        if (toggles.current.art) {
          if (pl.selected) goal = 0.85;
          else if (zoomedIn > 0.01) {
            tmp.copy(pl.center).applyMatrix4(celestial.matrix);
            const off = tmp.angleTo(dir) / D2R;
            goal = 0.6 * zoomedIn * (1 - THREE.MathUtils.smoothstep(off, reach * 0.55, reach));
          }
        }
        const cur = pl.mat.uniforms.uOpacity.value as number;
        pl.mat.uniforms.uOpacity.value = cur + (goal - cur) * 0.08;
      }
      engine.current!.figures.visible = toggles.current.lines;

      // Turn the Moon's lit limb toward the Sun as seen on screen.
      if (moonWorld.lengthSq() > 0) {
        const toward = sunWorld.clone().sub(moonWorld.clone().multiplyScalar(sunWorld.dot(moonWorld) / moonWorld.lengthSq()));
        if (toward.lengthSq() > 1e-8) {
          const p1 = moonWorld.clone().multiplyScalar(R).project(camera);
          const p2 = moonWorld.clone().multiplyScalar(R).add(toward.setLength(R * 0.02)).project(camera);
          moonMat.uniforms.uAngle.value = Math.atan2(-(p2.y - p1.y) * h, (p2.x - p1.x) * w);
        }
      }
      moonMat.uniforms.uMoonPx.value = outside ? 14 : 20;

      renderer.render(scene, camera);

      // Labels follow their world positions.
      camera.getWorldDirection(fwd);
      const camLen = camera.position.length();
      const limb = outside ? R / camLen + 0.04 : 0;
      const all = [...labels, ...engine.current!.planetLabels];
      for (const L of all) {
        let show = true;
        if (L.kind === "con") show = toggles.current.names && toggles.current.lines;
        if (L.kind === "star" || L.kind === "point") show = toggles.current.names;
        if (L.kind === "hour" || L.kind === "dec") show = toggles.current.grid;
        if (L.kind === "con" && L.rank === 3) show = show && (outside ? v.dist < 2.2 * R : v.fov < 80);
        if (show) {
          if (outside) show = L.kind !== "card" && L.world.dot(camera.position) / (R * camLen) > limb;
          else show = (L.kind === "card" || L.world.y > R * 0.03) && tmp.copy(L.world).sub(camera.position).dot(fwd) > 0;
        }
        if (show) {
          tmp.copy(L.world).project(camera);
          if (Math.abs(tmp.x) > 1.1 || Math.abs(tmp.y) > 1.1) show = false;
          else {
            L.sx = (tmp.x + 1) / 2 * w; L.sy = (1 - tmp.y) / 2 * h;
            L.el.style.transform = `translate3d(${L.sx.toFixed(1)}px,${L.sy.toFixed(1)}px,0)`;
          }
        }
        if (show !== L.shown) { L.el.style.visibility = show ? "visible" : "hidden"; L.shown = show; }
      }
      const sel = selectedRef.current, m = marker.current;
      if (m) {
        const on = !!sel && sel.shown;
        m.style.visibility = on ? "visible" : "hidden";
        if (on && sel) m.style.transform = `translate3d(${sel.sx.toFixed(1)}px,${sel.sy.toFixed(1)}px,0)`;
      }
      const hRounded = Math.round(v.heading);
      if (hRounded !== lastHeadingShown) { lastHeadingShown = hRounded; setHeading(hRounded); }
    };

    // ---------- Pointer, wheel, pinch, keys ----------
    let dragging = false, moved = 0, lastX = 0, lastY = 0, switchLock = 0, pinchStart = 0;
    const pointers = new Map<number, { x: number; y: number }>();
    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", "Three-dimensional star map. Drag or use arrow keys to look around, scroll or press plus and minus to zoom.");
    const zoomBy = (factor: number) => {
      const v = view.current;
      v.idle = 0;
      const now = performance.now();
      if (modeRef.current === "earth") {
        if (v.fov >= FOV_MAX - 0.5 && factor > 1 && now > switchLock) { switchLock = now + 900; onModeChangeRef.current("globe"); return; }
        v.fov = clamp(v.fov * factor, FOV_MIN, FOV_MAX);
      } else {
        if (v.dist <= DIST_MIN + 0.5 && factor < 1 && now > switchLock) { switchLock = now + 900; onModeChangeRef.current("earth"); return; }
        v.dist = clamp(v.dist * factor, DIST_MIN, DIST_MAX);
      }
    };
    zoomRef.current = zoomBy;
    const degPerPx = () => modeRef.current === "earth" ? view.current.fov / h : 0.28 * (view.current.dist / (2.7 * R));
    const onDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchStart = Math.hypot(a.x - b.x, a.y - b.y); }
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
      view.current.vh = 0; view.current.vp = 0; view.current.idle = 0; view.current.target = null;
    };
    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchStart > 0 && d > 0) zoomBy(pinchStart / d);
        pinchStart = d; moved += 10;
        return;
      }
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      const k = degPerPx(), v = view.current, sign = modeRef.current === "earth" ? -1 : 1;
      v.vh = sign * dx * k; v.vp = dy * k;
      v.heading += v.vh; v.pitch += v.vp;
    };
    const onUp = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size) return;
      dragging = false; pinchStart = 0;
      if (moved < 6) pick(e);
    };
    const pick = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      let best: Label | null = null, bestD = 30;
      for (const L of [...labels, ...engine.current!.planetLabels]) {
        if (!L.shown || !(L.kind === "con" || L.kind === "star" || L.kind === "planet" || L.kind === "point")) continue;
        const d = Math.hypot(L.sx - x, L.sy - y) * (L.kind === "con" ? 1.5 : 1);
        if (d < bestD) { bestD = d; best = L; }
      }
      choose(best);
    };
    const onWheel = (e: WheelEvent) => { e.preventDefault(); zoomBy(Math.exp(clamp(e.deltaY, -60, 60) * 0.0025)); };
    const onKey = (e: KeyboardEvent) => {
      const v = view.current, step = modeRef.current === "earth" ? v.fov / 12 : 6, sign = modeRef.current === "earth" ? 1 : -1;
      const keys: Record<string, () => void> = {
        ArrowLeft: () => { v.heading -= step * sign; }, ArrowRight: () => { v.heading += step * sign; },
        ArrowUp: () => { v.pitch += step; }, ArrowDown: () => { v.pitch -= step; },
        "+": () => zoomBy(1 / 1.2), "=": () => zoomBy(1 / 1.2), "-": () => zoomBy(1.2),
        Escape: () => choose(null),
      };
      if (keys[e.key]) { e.preventDefault(); v.idle = 0; keys[e.key](); }
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("keydown", onKey);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKey);
      scene.traverse(obj => {
        const o = obj as THREE.Mesh;
        o.geometry?.dispose();
        const mat = o.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach(m => m.dispose()); else mat?.dispose();
      });
      mwTex.dispose(); landTex.dispose(); glowTex.dispose();
      window.clearTimeout(artTimer); artQueue = [];
      for (const pl of plates) (pl.mat.uniforms.map.value as THREE.Texture | null)?.dispose();
      renderer.dispose();
      canvas.remove();
      labelLayer.replaceChildren();
      engine.current = null;
    };
    // The scene is built once; moment/mode/toggle changes are applied by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function describe(L: Label): Selected {
    const alt = Math.asin(clamp(L.world.y / R, -1, 1)) / D2R;
    const az = norm360(Math.atan2(L.world.x, -L.world.z) / D2R);
    const kind = L.type ?? (L.kind === "con" ? "Constellation" : "Star");
    return { name: L.name, kind, subtitle: L.subtitle, detail: L.detail, facts: L.facts, alt, az, icon: L.icon, times: timesFor(L) };
  }
  /** "↑ 17:19 · ↓ 01:26" around the birth moment, in the birthplace's own clock. */
  function timesFor(L: Label): TimesText | undefined {
    if (L.ra === undefined || L.dec === undefined) return undefined;
    const { date, lat, lon, timeZone } = momentRef.current;
    const mover = L.moving;
    const rs = riseSet(L.ra, L.dec, lat, lon, date, L.h0 ?? -0.5667,
      mover ? d => skyBodies(d).find(b => b.name === mover) ?? { ra: L.ra!, dec: L.dec! } : undefined);
    if (rs.kind === "circumpolar") return { up: true, text: "Never sets from here" };
    if (rs.kind === "never") return { up: false, text: "Never rises from here" };
    const r = clockTime(rs.rise, timeZone), st = clockTime(rs.set, timeZone);
    return rs.up ? { up: true, text: `Rose ${r} · sets ${st}` } : { up: false, text: `Set ${st} · rises ${r}` };
  }
  function altitudeOf(L: Label) { return Math.asin(clamp(L.world.y / R, -1, 1)) / D2R; }
  function flyTo(L: Label) {
    const alt = altitudeOf(L), az = norm360(Math.atan2(L.world.x, -L.world.z) / D2R);
    const v = view.current;
    v.vh = v.vp = 0;
    v.target = modeRef.current === "earth" ? { heading: az, pitch: clamp(alt, 4, 80) } : { heading: az, pitch: clamp(alt, -80, 80) };
    choose(L);
  }

  function choose(L: Label | null) {
    // Brighten the engraving that holds the chosen constellation.
    const conId = L?.icon?.type === "constellation" ? L.icon.id : null;
    for (const pl of engine.current?.plates ?? []) pl.selected = !!conId && pl.constellations.includes(conId);
    selectedRef.current = L;
    for (const l of engine.current?.labels ?? []) l.el.classList.toggle("is-selected", l === L);
    for (const l of engine.current?.planetLabels ?? []) l.el.classList.toggle("is-selected", l === L);
    setSelected(L ? describe(L) : null);
  }

  // ---------- Apply the birth moment ----------
  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    const { date, lat, lon } = moment;
    const M = horizonMatrix(lat, lstDeg(date, lon));
    e.celestial.matrix.copy(M);
    e.celestial.matrixWorldNeedsUpdate = true;
    e.earth.matrix.copy(M).multiply(new THREE.Matrix4().makeRotationZ(lstDeg(date, 0) * D2R));
    e.earth.matrixWorldNeedsUpdate = true;
    (e.skyMat.uniforms.uWorldToEq.value as THREE.Matrix3).setFromMatrix4(M).transpose();

    e.ecliptic.geometry.dispose();
    e.ecliptic.geometry = ribbonGeometry([eclipticCurvePoints(date, 2)], R * 1.001);
    for (const L of e.labels) if (L.eq) L.world.copy(L.eq).applyMatrix4(M);

    // Sun → daylight and twilight.
    const bodies = skyBodies(date);
    const sun = bodies.find(b => b.name === "Sun")!;
    const sunDir = new THREE.Vector3(...eqVec(sun.ra, sun.dec, 1)).applyMatrix4(M).normalize();
    const sunAlt = Math.asin(clamp(sunDir.y, -1, 1)) / D2R;
    const day = THREE.MathUtils.smoothstep(sunAlt, -12, 6) * 0.62;   // capped: a birth sky should still show its stars
    const twilight = THREE.MathUtils.smoothstep(sunAlt, -18, -5) * (1 - THREE.MathUtils.smoothstep(sunAlt, 2, 14));
    (e.skyMat.uniforms.uSunDir.value as THREE.Vector3).copy(sunDir);
    e.skyMat.uniforms.uDay.value = day; e.groundMat.uniforms.uDay.value = day;
    e.skyMat.uniforms.uTwilight.value = twilight; e.groundMat.uniforms.uTwilight.value = twilight;
    e.shared.uStarDim.value = toggles.current.atmosphere ? 1 - day * 0.75 : 1;
    onSunAltitude?.(sunAlt);

    // Sun and planets as points sized by their real brightness; the Moon as a phased disc.
    for (const L of e.planetLabels) L.el.remove();
    const lights = bodies.filter(b => b.kind === "planet" || b.kind === "dwarf" || b.name === "Sun");
    e.planets.geometry.dispose();
    e.planets.geometry = pointGeometry(lights.map(b => ({
      pos: eqVec(b.ra, b.dec, R * 0.997),
      size: b.name === "Sun" ? 26 : clamp(4.6 + (1.5 - b.mag) * 1.6, 3.2, 14),
      gain: b.name === "Sun" ? 1.8 : clamp(1.25 - (b.mag - 1) * 0.12, 0.32, 1.45),
      color: BODY_COLOR[b.name] ?? [1, 1, 1],
    })));
    const moonBody = bodies.find(b => b.name === "Moon")!;
    e.moon.geometry.dispose();
    e.moon.geometry = new THREE.BufferGeometry();
    e.moon.geometry.setAttribute("position", new THREE.Float32BufferAttribute(eqVec(moonBody.ra, moonBody.dec, R * 0.996), 3));
    e.moonWorld.set(...eqVec(moonBody.ra, moonBody.dec, 1)).applyMatrix4(M).normalize();
    e.sunWorld.copy(sunDir);
    e.moonMat.uniforms.uElong.value = (moonBody.elongation ?? 180) * D2R;
    e.moonMat.uniforms.uLit.value = moonBody.illumination ?? 1;

    const makeLabel = (kind: "planet" | "point", name: string, ra: number, dec: number, type: string, detail: string, facts?: string, extra = "", glyph = "", more: Partial<Label> = {}) => {
      const node = document.createElement("div");
      node.className = `sm3d-label sm3d-label--${kind}` + extra;
      if (glyph) { const i = document.createElement("i"); i.textContent = glyph; node.appendChild(i); }
      const span = document.createElement("span");
      span.textContent = name;
      node.appendChild(span);
      node.style.visibility = "hidden";
      e.layer.appendChild(node);
      const eq = new THREE.Vector3(...eqVec(ra, dec));
      return { el: node, kind, name, type, detail, facts, eq, world: eq.clone().applyMatrix4(M), shown: false, sx: 0, sy: 0, subtitle: BODY_SUBTITLE[name], ...more } as Label;
    };
    const km = (au: number) => `${Math.round(au * 149597870.7).toLocaleString("en-GB")} km`;
    const waxing = ((moonBody.lon - sun.lon + 360) % 360) < 180;
    e.planetLabels = bodies.map(b => {
      if (b.kind === "node") {
        return makeLabel("point", b.name, b.ra, b.dec, KIND_LABEL.node, signText(b.lon, date),
          "Always retrograde", "", b.name === "Rahu" ? "☊" : "☋", { icon: { type: "node", name: b.name as "Rahu" | "Ketu" } });
      }
      const facts = b.name === "Moon"
        ? `${moonPhaseName(b.illumination ?? 0, waxing)} · ${Math.round((b.illumination ?? 0) * 100)}% lit · ${km(b.distanceAu)}`
        : b.name === "Sun" ? `${b.distanceAu.toFixed(3)} AU away`
        : `Magnitude ${b.mag.toFixed(1)} · ${b.distanceAu.toFixed(2)} AU${b.retrograde ? " · Retrograde ℞" : ""}${b.mag > 6.5 ? " · too faint for the naked eye" : ""}`;
      const icon: IconSpec = b.name === "Moon" ? { type: "moon", illumination: b.illumination ?? 0, waxing } : { type: "planet", name: b.name };
      const lbl = makeLabel("planet", b.name, b.ra, b.dec, KIND_LABEL[b.kind], signText(b.lon, date), facts,
        (b.kind === "luminary" ? " is-luminary" : "") + (b.mag > 6.5 ? " is-faint" : ""), "", {
          icon, ra: b.ra, dec: b.dec, mag: b.mag, moving: b.name === "Moon" ? "Moon" : undefined,
          h0: b.name === "Sun" ? -0.833 : b.name === "Moon" ? 0.125 : -0.5667,
          subtitle: b.name === "Moon" ? `Earth's moon · ${moonPhaseName(b.illumination ?? 0, waxing).toLowerCase()}` : BODY_SUBTITLE[b.name],
        });
      if (b.retrograde) { const r = document.createElement("sup"); r.textContent = "℞"; lbl.el.querySelector("span")!.appendChild(r); }
      return lbl;
    });
    // The chart angles, where the ecliptic meets the eastern horizon and the meridian.
    const { asc, mc } = ascendantMc(date, lat, lon);
    for (const [name, l, short] of [["Ascendant", asc, "ASC"], ["Midheaven", mc, "MC"]] as const) {
      const p = eclipticPointRaDec(l, date);
      e.planetLabels.push(makeLabel("point", name, p.ra, p.dec, "Chart angle", signText(l, date), undefined, " is-angle", short, {
        icon: { type: "angle", short }, subtitle: name === "Ascendant" ? "Where the zodiac was rising" : "The zodiac's highest point",
      }));
    }
    choose(null);
    setListVersion(n => n + 1);
    view.current.heading = lat >= 0 ? 180 : 0;
    view.current.pitch = 22;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moment]);

  // ---------- Mode switching with a soft crossfade ----------
  useEffect(() => {
    if (modeRef.current === mode) return;
    setFading(true);
    const t = window.setTimeout(() => {
      modeRef.current = mode;
      const v = view.current;
      if (mode === "globe") { v.dist = 3.1 * R; v.pitch = 18; }
      else { v.fov = 72; v.pitch = 22; v.heading = momentRef.current.lat >= 0 ? 180 : 0; }
      v.vh = v.vp = 0; v.idle = 0;
      setFading(false);
    }, 260);
    return () => window.clearTimeout(t);
  }, [mode]);

  useEffect(() => { toggles.current.names = names; }, [names]);
  useEffect(() => { toggles.current.grid = grid; }, [grid]);
  useEffect(() => { toggles.current.lines = lines; }, [lines]);
  useEffect(() => { toggles.current.earth = showEarth; }, [showEarth]);
  useEffect(() => { toggles.current.art = art; }, [art]);
  useEffect(() => {
    toggles.current.atmosphere = atmosphere;
    const e = engine.current;
    if (!e) return;
    e.skyMat.uniforms.uAtm.value = atmosphere ? 1 : 0;
    e.groundMat.uniforms.uAtm.value = atmosphere ? 1 : 0;
    e.shared.uStarDim.value = atmosphere ? 1 - (e.skyMat.uniforms.uDay.value as number) * 0.75 : 1;
  }, [atmosphere]);

  const reset = () => {
    Object.assign(view.current, { heading: moment.lat >= 0 ? 180 : 0, pitch: mode === "globe" ? 18 : 22, fov: 72, dist: 3.1 * R, vh: 0, vp: 0, idle: 0 });
    choose(null);
  };
  const facing = COMPASS[Math.round(heading / 22.5) % 16];

  const listRows = useMemo(() => {
    const e = engine.current;
    if (!e || !listOpen) return { above: [] as Label[], below: [] as Label[] };
    let rows: Label[];
    if (listTab === "bodies") rows = e.planetLabels;
    else if (listTab === "stars") rows = e.labels.filter(l => l.kind === "star").sort((a, b) => (a.mag ?? 9) - (b.mag ?? 9));
    else rows = e.labels.filter(l => l.kind === "con").sort((a, b) => altitudeOf(b) - altitudeOf(a));
    return { above: rows.filter(l => altitudeOf(l) >= 0), below: rows.filter(l => altitudeOf(l) < 0) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listOpen, listTab, listVersion]);
  const row = (L: Label) => {
    const alt = altitudeOf(L), t = timesFor(L);
    return (
      <li key={L.kind + L.name}>
        <button type="button" className="sm3d-item" onClick={() => { flyTo(L); if (window.innerWidth <= 760) setListOpen(false); }}>
          {L.icon && <BodyIcon spec={L.icon} size={48} />}
          <span className="sm3d-row-text">
            <span className="sm3d-row-name">{L.name}{L.facts?.includes("Retrograde") && <sup>℞</sup>}</span>
            {L.subtitle && <span className="sm3d-row-sub">{L.subtitle}</span>}
            <span className="sm3d-row-meta">
              <span title="Altitude above the horizon">∡ {alt.toFixed(1)}°</span>
              {t && <span>{t.text}</span>}
            </span>
          </span>
        </button>
      </li>
    );
  };

  return (
    <div className={"sm3d-stage" + (fading ? " is-fading" : "") + (mode === "globe" ? " is-globe" : "")} ref={host} data-lenis-prevent>
      <div className="sm3d-labels" ref={layer} aria-hidden="true" />
      <div className="sm3d-marker" ref={marker} aria-hidden="true" />
      <p className="sm3d-nogl">This star map needs WebGL, which this browser has turned off.</p>

      <div className="sm3d-tools sm3d-glass" role="toolbar" aria-label="Map controls">
        <button type="button" aria-label="Zoom in" onClick={() => zoomRef.current(1 / 1.25)}><Plus size={18} /></button>
        <button type="button" aria-label="Zoom out" onClick={() => zoomRef.current(1.25)}><Minus size={18} /></button>
        <span className="sm3d-tools-rule" />
        <button type="button" aria-pressed={mode === "earth"} aria-label="View from Earth" title="From Earth" onClick={() => onModeChange("earth")}><Compass size={18} /></button>
        <button type="button" aria-pressed={mode === "globe"} aria-label="View the celestial globe" title="Celestial globe" onClick={() => onModeChange("globe")}><Globe2 size={18} /></button>
        <span className="sm3d-tools-rule" />
        <button type="button" aria-pressed={lines} aria-label="Show constellation lines" title="Constellations" onClick={() => setLines(!lines)}><Spline size={17} /></button>
        <button type="button" aria-pressed={names} aria-label="Show names" title="Names" onClick={() => setNames(!names)}><Type size={17} /></button>
        <button type="button" aria-pressed={grid} aria-label="Show coordinate grid" title="Grid" onClick={() => setGrid(!grid)}><Grid3x3 size={17} /></button>
        <button type="button" aria-pressed={art} aria-label="Show constellation illustrations" title="Illustrations" onClick={() => setArt(!art)}><Feather size={17} /></button>
        <button type="button" aria-pressed={atmosphere} aria-label="Show atmosphere and landscape" title="Atmosphere" onClick={() => setAtmosphere(!atmosphere)}><Sunset size={17} /></button>
        {mode === "globe" && <button type="button" aria-pressed={showEarth} aria-label="Show Earth at the centre" title="Earth at the centre" onClick={() => setShowEarth(!showEarth)}><Earth size={17} /></button>}
        <button type="button" aria-label="Reset view" title="Reset view" onClick={reset}><RotateCcw size={17} /></button>
        <span className="sm3d-tools-rule" />
        <button type="button" aria-pressed={listOpen} aria-controls="sm3d-list" aria-label="In your sky: list of objects" title="In your sky" onClick={() => setListOpen(!listOpen)}><ListIcon size={17} /></button>
      </div>

      {listOpen && <aside className="sm3d-list sm3d-glass" id="sm3d-list" aria-label="In your sky">
        <div className="sm3d-list-head">
          <p className="sm3d-list-title">In your sky</p>
          <button type="button" className="sm3d-readout-close" aria-label="Close list" onClick={() => setListOpen(false)}><X size={15} /></button>
        </div>
        <div className="sm3d-list-tabs" role="tablist">
          {([["bodies", "Planets"], ["stars", "Stars"], ["constellations", "Constellations"]] as const).map(([k, label]) =>
            <button key={k} type="button" role="tab" aria-selected={listTab === k} onClick={() => setListTab(k)}>{label}</button>)}
        </div>
        <div className="sm3d-list-scroll">
          <p className="sm3d-list-group">Above the horizon · {listRows.above.length}</p>
          <ul>{listRows.above.map(row)}</ul>
          {listRows.below.length > 0 && <details className="sm3d-list-below">
            <summary>Below the horizon · {listRows.below.length}</summary>
            <ul>{listRows.below.map(row)}</ul>
          </details>}
        </div>
      </aside>}

      {mode === "earth" && <div className="sm3d-heading sm3d-glass" aria-hidden="true">Facing {facing} · {heading}°</div>}

      <div className="sm3d-readout sm3d-glass" aria-live="polite" hidden={!selected}>
        {selected && <>
          <button type="button" className="sm3d-readout-close" aria-label="Close" onClick={() => choose(null)}><X size={15} /></button>
          <div className="sm3d-readout-top">
            {selected.icon && <BodyIcon spec={selected.icon} size={64} />}
            <div>
              <p className="sm3d-readout-kind">{selected.kind}</p>
              <p className="sm3d-readout-name">{selected.name}</p>
              {selected.subtitle && <p className="sm3d-readout-sub">{selected.subtitle}</p>}
            </div>
          </div>
          <p className="sm3d-readout-meta">
            <span>∡ {selected.alt.toFixed(1)}° {selected.alt >= 0 ? "up" : "below"} · {COMPASS[Math.round(selected.az / 22.5) % 16]}</span>
            {selected.times && <span>{selected.times.text}</span>}
          </p>
          {selected.detail && <p className="sm3d-readout-detail">{selected.detail}</p>}
          {selected.facts && <p className="sm3d-readout-facts">{selected.facts}</p>}
        </>}
      </div>
    </div>
  );
}
