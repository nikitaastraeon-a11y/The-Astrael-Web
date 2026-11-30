import { motion } from "framer-motion";

interface MoonVisualizationProps {
  phase: number; // 0-1
  size?: number;
  className?: string;
  /** Fade/scale in on mount. Off for small repeated moons (calendar cells). */
  animated?: boolean;
}

export function MoonVisualization({ phase, size = 200, className = "", animated = true }: MoonVisualizationProps) {
  // Calculate the shadow position based on phase
  // phase 0 = new moon (fully dark), 0.5 = full moon (fully lit)
  const r = size / 2;

  // The terminator (shadow edge) position
  // We use two arcs to create the illuminated portion
  const getTerminatorPath = () => {
    const cx = r;
    const cy = r;

    if (phase < 0.01 || phase > 0.99) {
      // New moon - fully dark
      return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`;
    }

    if (Math.abs(phase - 0.5) < 0.01) {
      // Full moon - fully lit
      return "";
    }

    // Calculate terminator curve
    const terminatorX = Math.cos(phase * 2 * Math.PI) * r;

    if (phase < 0.5) {
      // Waxing: shadow on left, light on right
      return `M ${cx} ${cy - r} A ${r} ${r} 0 1 0 ${cx} ${cy + r} A ${Math.abs(terminatorX)} ${r} 0 0 ${phase < 0.25 ? 0 : 1} ${cx} ${cy - r}`;
    } else {
      // Waning: shadow on right, light on left
      return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${Math.abs(terminatorX)} ${r} 0 0 ${phase > 0.75 ? 1 : 0} ${cx} ${cy - r}`;
    }
  };

  return (
    <motion.div
      className={`relative ${className}`}
      initial={animated ? { scale: 0.8, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          {/* Moon surface texture gradient */}
          <radialGradient id="moonSurface" cx="40%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#F5F5DC" />
            <stop offset="40%" stopColor="#E8E4D4" />
            <stop offset="70%" stopColor="#D4CFC0" />
            <stop offset="100%" stopColor="#B8B4A8" />
          </radialGradient>
          {/* Glow effect */}
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="transparent" />
            <stop offset="100%" stopColor="rgba(255,255,240,0.15)" />
          </radialGradient>
          <filter id="moonBlur">
            <feGaussianBlur stdDeviation="1.5" />
          </filter>
          <filter id="outerGlow">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* Outer glow */}
        <circle cx={r} cy={r} r={r - 2} fill="rgba(255,255,240,0.08)" filter="url(#outerGlow)" />

        {/* Moon base (lit surface) */}
        <circle cx={r} cy={r} r={r - 4} fill="url(#moonSurface)" />

        {/* Craters (subtle) */}
        <circle cx={r * 0.65} cy={r * 0.7} r={r * 0.12} fill="rgba(0,0,0,0.06)" />
        <circle cx={r * 1.2} cy={r * 0.5} r={r * 0.08} fill="rgba(0,0,0,0.05)" />
        <circle cx={r * 0.9} cy={r * 1.3} r={r * 0.15} fill="rgba(0,0,0,0.04)" />
        <circle cx={r * 0.5} cy={r * 1.1} r={r * 0.06} fill="rgba(0,0,0,0.05)" />
        <circle cx={r * 1.3} cy={r * 1.1} r={r * 0.1} fill="rgba(0,0,0,0.04)" />

        {/* Shadow overlay */}
        {phase < 0.01 || phase > 0.99 ? (
          <circle cx={r} cy={r} r={r - 4} fill="rgba(5,5,15,0.92)" />
        ) : Math.abs(phase - 0.5) >= 0.01 ? (
          <path d={getTerminatorPath()} fill="rgba(5,5,15,0.88)" filter="url(#moonBlur)" />
        ) : null}

        {/* Subtle rim light */}
        <circle cx={r} cy={r} r={r - 5} fill="none" stroke="rgba(255,255,240,0.1)" strokeWidth="1" />
      </svg>
    </motion.div>
  );
}
