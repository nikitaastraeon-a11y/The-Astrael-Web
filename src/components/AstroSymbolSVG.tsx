import { zodiacSymbolPaths } from "@/data/astroSymbols";

interface AstroSymbolSVGProps {
  signId: string;
  size?: number;
  className?: string;
}

const AstroSymbolSVG = ({ signId, size = 24, className = "" }: AstroSymbolSVGProps) => {
  const path = zodiacSymbolPaths[signId];
  if (!path) return null;

  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
};

export default AstroSymbolSVG;
