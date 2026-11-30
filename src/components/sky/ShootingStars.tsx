import type { CSSProperties } from "react";

// A few rare meteors for night and dusk scenes. Pure CSS; each streak waits most of its cycle.
const METEORS = [
  { top: "12%", left: "62%", dur: "9s", delay: "1.5s", len: "140px" },
  { top: "26%", left: "84%", dur: "13s", delay: "6s", len: "110px" },
  { top: "6%", left: "38%", dur: "17s", delay: "10s", len: "170px" },
];

export default function ShootingStars({ count = 3 }: { count?: number }) {
  return (
    <div className="al-meteors" aria-hidden="true">
      {METEORS.slice(0, count).map((m, i) => (
        <span key={i} style={{ top: m.top, left: m.left, "--dur": m.dur, "--delay": m.delay, "--len": m.len } as CSSProperties} />
      ))}
    </div>
  );
}
