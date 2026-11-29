import type { KeyboardEvent } from "react";
import { SIGN_NAMES } from "@/lib/vedic";

export type ChartLayout = "diamond" | "square" | "circular";

export function ChartLayoutPicker({ value, onChange }: {
  value: ChartLayout;
  onChange: (value: ChartLayout) => void;
}) {
  return (
    <label className="inline-flex items-center gap-3 text-sm font-medium">
      Chart view
      <select className="rounded border border-current/30 bg-background text-foreground px-3 py-2"
        value={value} onChange={event => onChange(event.target.value as ChartLayout)}>
        <option value="diamond">Diamond</option>
        <option value="square">Square</option>
        <option value="circular">Circular</option>
      </select>
    </label>
  );
}

export interface ChartPlacement {
  name: string;
  sign_id: number;
  degree_in_sign?: number;
  is_retrograde?: boolean;
}

type Point = [number, number];

const diamondPolygons: Point[][] = [
  [[180, 0], [270, 90], [180, 180], [90, 90]],
  [[0, 0], [180, 0], [90, 90]], [[0, 0], [90, 90], [0, 180]],
  [[0, 180], [90, 90], [180, 180], [90, 270]],
  [[0, 180], [90, 270], [0, 360]], [[0, 360], [90, 270], [180, 360]],
  [[90, 270], [180, 180], [270, 270], [180, 360]],
  [[180, 360], [270, 270], [360, 360]], [[360, 180], [360, 360], [270, 270]],
  [[180, 180], [270, 90], [360, 180], [270, 270]],
  [[360, 0], [360, 180], [270, 90]], [[180, 0], [360, 0], [270, 90]],
];

// The square keeps signs fixed. Aries is the second cell in the top row.
const squareCells: Point[] = [
  [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3],
  [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0],
];

const planetLabels: Record<string, string> = {
  Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me", Jupiter: "Ju", Venus: "Ve",
  Saturn: "Sa", Rahu: "Ra", Ketu: "Ke", Ascendant: "Asc",
};

function polar(angle: number, radius: number): Point {
  const rad = angle * Math.PI / 180;
  return [180 + radius * Math.cos(rad), 180 + radius * Math.sin(rad)];
}

function cellGeometry(layout: ChartLayout, houseIndex: number, signIndex: number) {
  if (layout === "circular") {
    const angle = -90 - 30 * houseIndex;
    const start = angle + 15;
    const end = angle - 15;
    const outer = 176;
    const inner = 72;
    const path = `M${polar(start, outer)} A${outer},${outer} 0 0 0 ${polar(end, outer)} L${polar(end, inner)} A${inner},${inner} 0 0 1 ${polar(start, inner)} Z`;
    return { path, center: polar(angle, 126) };
  }
  let points = diamondPolygons[houseIndex];
  if (layout === "square") {
    const [col, row] = squareCells[signIndex];
    const x = col * 90;
    const y = row * 90;
    points = [[x, y], [x + 90, y], [x + 90, y + 90], [x, y + 90]];
  }
  const center: Point = [
    points.reduce((sum, [x]) => sum + x, 0) / points.length,
    points.reduce((sum, [, y]) => sum + y, 0) / points.length,
  ];
  return { path: "M" + points.join(" L") + " Z", center };
}

interface DiagramProps {
  layout: ChartLayout;
  planets: ChartPlacement[];
  ascendantSignId?: number;
  title: string;
  id?: string;
  size?: number | string;
  ink?: string;
  paper?: string;
  activeHouse?: number | null;
  spotlight?: string | null;
  onSelectHouse?: (house: number) => void;
}

/** All three geometries group the input placements by the same sidereal sign. */
export function RashiDiagram({
  layout, planets, ascendantSignId, title, id, size = "100%", ink = "currentColor",
  paper = "none", activeHouse, spotlight, onSelectHouse,
}: DiagramProps) {
  const rising = ascendantSignId ?? 1;
  const activate = (event: KeyboardEvent<SVGGElement>, house: number) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelectHouse?.(house);
    }
  };
  return (
    <svg id={id} viewBox="-3 -3 366 366" width={size} height={size}
      xmlns="http://www.w3.org/2000/svg" style={{ display: "block", maxWidth: "100%", height: "auto" }}
      role={onSelectHouse ? "group" : "img"} aria-label={`${title}, ${layout} chart`}>
      <title>{title}</title>
      <rect x="-3" y="-3" width="366" height="366" fill={paper} />
      {Array.from({ length: 12 }, (_, i) => {
        const house = i + 1;
        const signIndex = (rising - 1 + i) % 12;
        const sign = SIGN_NAMES[signIndex + 1];
        const placed = planets.filter(p => p.sign_id === signIndex + 1);
        const { path, center: [x, y] } = cellGeometry(layout, i, signIndex);
        const tokens = placed.map(p => (planetLabels[p.name] ?? p.name.slice(0, 2)) + (p.is_retrograde ? "℞" : ""));
        const rows = Array.from({ length: Math.ceil(tokens.length / 3) }, (_, row) => tokens.slice(row * 3, row * 3 + 3).join(" "));
        const heading = ascendantSignId ? `House ${house}, ${sign}` : sign;
        const detail = placed.map(p => p.name + (p.degree_in_sign != null ? ` ${p.degree_in_sign.toFixed(1)} degrees` : ""));
        const label = [heading, ...detail].join(", ");
        const active = house === activeHouse || placed.some(p => p.name === spotlight);
        const startY = y - rows.length * 5.5;
        return (
          <g key={house} role={onSelectHouse ? "button" : undefined} aria-label={label}
            tabIndex={onSelectHouse ? 0 : undefined} onClick={onSelectHouse ? () => onSelectHouse(house) : undefined}
            onKeyDown={onSelectHouse ? event => activate(event, house) : undefined}
            style={{ cursor: onSelectHouse ? "pointer" : undefined }}>
            <title>{label}</title>
            <path d={path} fill={ink} fillOpacity={active ? 0.17 : 0.015}
              stroke={ink} strokeOpacity={0.55} strokeWidth={1} />
            <text x={x} y={startY} textAnchor="middle" fill={ink} fontSize="11" fontFamily="Georgia, serif">
              {sign.slice(0, 3)}{ascendantSignId && house === 1 ? " · Asc" : ""}
            </text>
            {rows.map((row, index) => (
              <text key={index} x={x} y={startY + (index + 1) * 12} textAnchor="middle"
                fill={ink} fontSize="10" fontWeight="600" fontFamily="monospace">{row}</text>
            ))}
          </g>
        );
      })}
      {layout !== "diamond" && (
        <text x="180" y="184" textAnchor="middle" fill={ink} fontSize="13" fontFamily="Georgia, serif">
          {title}
        </text>
      )}
    </svg>
  );
}
