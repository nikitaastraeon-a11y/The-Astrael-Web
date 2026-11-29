// Shared engraving-style ornaments for the poster family: the corner
// flourish, the radial paper/ink vignette, and the 4-point "compass
// star" mark used both for the brightest catalog stars and as a
// title-plate divider. This is what keeps a rendered chart from
// reading like a flat UI screenshot.

export function sparklePath(cx: number, cy: number, r: number): string {
  const k = r * 0.16;
  return `M${cx},${cy - r} L${cx + k},${cy - k} L${cx + r},${cy} L${cx + k},${cy + k} L${cx},${cy + r} L${cx - k},${cy + k} L${cx - r},${cy} L${cx - k},${cy - k} Z`;
}

export function Sparkle({
  cx,
  cy,
  r,
  color,
  opacity = 1,
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
  opacity?: number;
}) {
  return <path d={sparklePath(cx, cy, r)} fill={color} opacity={opacity} />;
}

export function CornerFlourish({
  x,
  y,
  w,
  h,
  inset,
  color,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  inset: number;
  color: string;
}) {
  const corners: [number, number, number, number][] = [
    [x + inset, y + inset, 1, 1],
    [x + w - inset, y + inset, -1, 1],
    [x + inset, y + h - inset, 1, -1],
    [x + w - inset, y + h - inset, -1, -1],
  ];
  return (
    <g stroke={color} strokeWidth={0.9} fill="none" opacity={0.85}>
      {corners.map(([cx, cy, dx, dy], i) => (
        <g key={i}>
          <line x1={cx} y1={cy} x2={cx + dx * 22} y2={cy} />
          <line x1={cx} y1={cy} x2={cx} y2={cy + dy * 22} />
          <path d={sparklePath(cx + dx * 9, cy + dy * 9, 4.5)} fill={color} stroke="none" opacity={0.9} />
        </g>
      ))}
    </g>
  );
}

/** A radial multiply-vignette: reads as a printed/photographed plate, not a UI gradient. */
export function Vignette({
  id,
  w,
  h,
  color,
  opacity = 0.5,
}: {
  id: string;
  w: number;
  h: number;
  color: string;
  opacity?: number;
}) {
  return (
    <>
      <defs>
        <radialGradient id={id} cx="50%" cy="42%" r="72%">
          <stop offset="55%" stopColor={color} stopOpacity="0" />
          <stop offset="100%" stopColor={color} stopOpacity={opacity} />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id})`} style={{ mixBlendMode: "multiply" }} />
    </>
  );
}

/** Small flourish rule used above a title/eyebrow: —✦— */
export function RuleFlourish({
  cx,
  cy,
  width,
  color,
}: {
  cx: number;
  cy: number;
  width: number;
  color: string;
}) {
  const half = width / 2;
  return (
    <g stroke={color} strokeWidth={0.8} opacity={0.85}>
      <line x1={cx - half} y1={cy} x2={cx - 7} y2={cy} />
      <line x1={cx + 7} y1={cy} x2={cx + half} y2={cy} />
      <path d={sparklePath(cx, cy, 4)} fill={color} stroke="none" />
    </g>
  );
}
