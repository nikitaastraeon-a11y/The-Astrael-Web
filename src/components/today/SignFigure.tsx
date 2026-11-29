import ConstellationSVG from "@/components/ConstellationSVG";
import { zodiacSigns } from "@/data/zodiacData";

/**
 * SignFigure — renders a sign as its constellation line-art (the app's house
 * style for zodiac signs) instead of the coloured emoji glyph. Theme-aware via
 * currentColor. signId is 1..12 (Aries..Pisces).
 */
export function SignFigure({
  signId, size = 44, animate = false, className = "text-foreground",
}: { signId: number; size?: number; animate?: boolean; className?: string }) {
  const sign = zodiacSigns[signId - 1];
  if (!sign) return null;
  return (
    <ConstellationSVG
      stars={sign.stars}
      lines={sign.lines}
      size={size}
      animate={animate}
      className={className}
    />
  );
}
