import { motion } from "framer-motion";
import type { ZodiacStar } from "@/data/zodiacData";

interface ConstellationSVGProps {
  stars: ZodiacStar[];
  lines: [number, number][];
  size?: number;
  animate?: boolean;
  className?: string;
  glowColor?: string;
}

const ConstellationSVG = ({
  stars,
  lines,
  size = 130,
  animate = true,
  className = "",
}: ConstellationSVGProps) => {
  return (
    <svg
      viewBox="0 0 130 100"
      width={size}
      height={(size * 100) / 130}
      className={className}
      fill="none"
    >
      <defs>
        <filter id="star-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="line-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Connection lines */}
      {lines.map(([a, b], i) => (
        <motion.line
          key={`line-${i}`}
          x1={stars[a].cx}
          y1={stars[a].cy}
          x2={stars[b].cx}
          y2={stars[b].cy}
          stroke="currentColor"
          strokeWidth="0.5"
          strokeOpacity={0.4}
          filter="url(#line-glow)"
          className="text-foreground"
          initial={animate ? { pathLength: 0, opacity: 0 } : undefined}
          animate={animate ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.8, delay: 0.3 + i * 0.08 }}
        />
      ))}

      {/* Star dots */}
      {stars.map((star, i) => (
        <motion.circle
          key={`star-${i}`}
          cx={star.cx}
          cy={star.cy}
          r={star.r}
          className="fill-foreground"
          filter={star.bright ? "url(#star-glow)" : undefined}
          initial={animate ? { scale: 0, opacity: 0 } : undefined}
          animate={animate ? { scale: 1, opacity: star.bright ? 1 : 0.6 } : undefined}
          transition={{ duration: 0.3, delay: 0.2 + i * 0.06 }}
        />
      ))}
    </svg>
  );
};

export default ConstellationSVG;
