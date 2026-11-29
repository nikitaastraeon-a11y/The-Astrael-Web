import React from "react";

/**
 * Hand-drawn astrological graha glyphs — clean, monochrome, stroke-based.
 * Rendered in currentColor so they inherit the B&W theme. Built so the same
 * paths can be used standalone (<PlanetGlyph/>) or embedded inside another SVG
 * via the GLYPH map.
 */

export const GLYPH: Record<string, React.ReactNode> = {
  Sun: (
    <>
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  Moon: (
    <path
      d="M14.8 4.2 a8.4 8.4 0 1 0 0 15.6 a6.6 6.6 0 0 1 0 -15.6 z"
      fill="currentColor"
      stroke="none"
    />
  ),
  Mars: (
    <>
      <circle cx="10" cy="14" r="5" />
      <line x1="13.6" y1="10.4" x2="19.5" y2="4.5" />
      <path d="M14.5 4.5 H19.5 V9.5" />
    </>
  ),
  Mercury: (
    <>
      <path d="M8.5 3.5 a3.5 3.5 0 0 0 7 0" />
      <circle cx="12" cy="11" r="4" />
      <line x1="12" y1="15" x2="12" y2="21" />
      <line x1="9" y1="18.2" x2="15" y2="18.2" />
    </>
  ),
  Jupiter: (
    <>
      <path d="M7 8.5 C7 4.5 12.5 4.5 12.5 9 L12.5 19.5" />
      <line x1="9" y1="19.5" x2="16.5" y2="19.5" />
    </>
  ),
  Venus: (
    <>
      <circle cx="12" cy="8.5" r="5" />
      <line x1="12" y1="13.5" x2="12" y2="21" />
      <line x1="8.6" y1="17.8" x2="15.4" y2="17.8" />
    </>
  ),
  Saturn: (
    <>
      <line x1="9" y1="4.5" x2="9" y2="14" />
      <line x1="6" y1="7.5" x2="12.2" y2="7.5" />
      <path d="M9 14 C9 19.5 16.5 19 15 12.5" />
    </>
  ),
  Rahu: (
    <>
      <path d="M6 17.5 A7 7 0 1 1 18 17.5" />
      <circle cx="6" cy="18.5" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="18" cy="18.5" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  Ketu: (
    <>
      <path d="M6 6.5 A7 7 0 1 0 18 6.5" />
      <circle cx="6" cy="5.5" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="18" cy="5.5" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  Uranus: (
    <>
      <circle cx="12" cy="18" r="2.4" />
      <line x1="12" y1="4" x2="12" y2="15.6" />
      <line x1="7" y1="6" x2="7" y2="11" />
      <line x1="17" y1="6" x2="17" y2="11" />
      <line x1="7" y1="8.5" x2="17" y2="8.5" />
    </>
  ),
  Neptune: (
    <>
      <path d="M6 5 V10 A6 6 0 0 0 18 10 V5" />
      <line x1="12" y1="8" x2="12" y2="21" />
      <line x1="8.5" y1="18" x2="15.5" y2="18" />
    </>
  ),
  Pluto: (
    <>
      <path d="M7 8.5 A5 5 0 0 0 17 8.5" />
      <circle cx="12" cy="7.5" r="2.1" />
      <line x1="12" y1="13.5" x2="12" y2="21" />
      <line x1="8.5" y1="17.5" x2="15.5" y2="17.5" />
    </>
  ),
};

interface Props {
  name: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

const PlanetGlyph = ({ name, size = 20, className = "", strokeWidth = 1.5 }: Props) => {
  const paths = GLYPH[name];
  if (!paths) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths}
    </svg>
  );
};

export default PlanetGlyph;
