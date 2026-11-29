import React from "react";

/**
 * High-precision vector SVG glyphs for all 12 Zodiac signs and 16 celestial bodies/points.
 * Standardized on 24x24 viewBox, stroke-based with clean geometry.
 */

export const PLANET_SVG_GLYPHS: Record<string, (strokeColor?: string) => React.ReactNode> = {
  Sun: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none">
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="1.6" fill={c} stroke="none" />
    </g>
  ),
  Moon: (c = "currentColor") => (
    <path
      d="M15.5 4.5 A7.8 7.8 0 1 0 15.5 19.5 A6.2 6.2 0 0 1 15.5 4.5 Z"
      fill={c}
      stroke="none"
    />
  ),
  Mercury: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 4.2 A3.5 3.5 0 0 0 15.5 4.2" />
      <circle cx="12" cy="10.8" r="3.8" />
      <line x1="12" y1="14.6" x2="12" y2="20.5" />
      <line x1="9" y1="17.6" x2="15" y2="17.6" />
    </g>
  ),
  Venus: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8.6" r="4.8" />
      <line x1="12" y1="13.4" x2="12" y2="20.5" />
      <line x1="8.6" y1="17" x2="15.4" y2="17" />
    </g>
  ),
  Mars: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="14" r="4.8" />
      <line x1="13.4" y1="10.6" x2="19.2" y2="4.8" />
      <path d="M14.5 4.8 H19.2 V9.5" />
    </g>
  ),
  Jupiter: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 8 C7 4.5 12 4.5 12.2 9 L12.2 19.5" />
      <line x1="8.5" y1="15" x2="16.5" y2="15" />
    </g>
  ),
  Saturn: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8.5" y1="4.5" x2="8.5" y2="14.5" />
      <line x1="5.5" y1="7.5" x2="11.5" y2="7.5" />
      <path d="M8.5 14 C8.5 19.5 16 19 14.8 12.8" />
    </g>
  ),
  Uranus: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="18" r="2.2" />
      <line x1="12" y1="4.5" x2="12" y2="15.8" />
      <line x1="7" y1="6.5" x2="7" y2="11.5" />
      <line x1="17" y1="6.5" x2="17" y2="11.5" />
      <line x1="7" y1="9" x2="17" y2="9" />
    </g>
  ),
  Neptune: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 5.5 V10.5 A5.5 5.5 0 0 0 17.5 10.5 V5.5" />
      <line x1="12" y1="8.5" x2="12" y2="20.5" />
      <line x1="8.5" y1="17" x2="15.5" y2="17" />
    </g>
  ),
  Pluto: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 8.5 A5 5 0 0 0 17 8.5" />
      <circle cx="12" cy="7.2" r="2.1" />
      <line x1="12" y1="13.5" x2="12" y2="20.5" />
      <line x1="8.5" y1="17" x2="15.5" y2="17" />
    </g>
  ),
  Chiron: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="17.2" r="3.8" />
      <line x1="12" y1="13.4" x2="12" y2="4.5" />
      <line x1="12" y1="8" x2="16.5" y2="4.5" />
      <line x1="12" y1="9.5" x2="16.5" y2="13" />
    </g>
  ),
  "North Node": (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 17 A6 6 0 1 1 17.5 17" />
      <circle cx="6.5" cy="18" r="1.6" fill={c} stroke="none" />
      <circle cx="17.5" cy="18" r="1.6" fill={c} stroke="none" />
    </g>
  ),
  "South Node": (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 7 A6 6 0 1 0 17.5 7" />
      <circle cx="6.5" cy="6" r="1.6" fill={c} stroke="none" />
      <circle cx="17.5" cy="6" r="1.6" fill={c} stroke="none" />
    </g>
  ),
  "Black Moon Lilith": (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M13.5 3.5 A6.8 6.8 0 0 1 13.5 15.5 A5.2 5.2 0 0 0 13.5 3.5 Z"
        fill={c}
        stroke="none"
      />
      <line x1="12" y1="15.5" x2="12" y2="21.5" />
      <line x1="9" y1="18.5" x2="15" y2="18.5" />
    </g>
  ),
  "Part of Fortune": (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="7.5" />
      <line x1="6.7" y1="6.7" x2="17.3" y2="17.3" />
      <line x1="17.3" y1="6.7" x2="6.7" y2="17.3" />
    </g>
  ),
  Vertex: (c = "currentColor") => (
    <g stroke={c} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 6 L10 18 L15 6" />
      <path d="M14 13 L19 18 M19 13 L14 18" strokeWidth="1.5" />
    </g>
  ),
};

export const ZODIAC_SVG_GLYPHS: Record<string, (strokeColor?: string) => React.ReactNode> = {
  Aries: (c = "currentColor") => (
    <path
      d="M8 20 L8 11 C8 6 12 5 12 9 M16 20 L16 11 C16 6 12 5 12 9"
      fill="none"
      stroke={c}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  Taurus: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="14" r="5" />
      <path d="M6 7 C8 11 16 11 18 7" />
    </g>
  ),
  Gemini: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" y1="5" x2="18" y2="5" />
      <line x1="6" y1="19" x2="18" y2="19" />
      <line x1="9.5" y1="5" x2="9.5" y2="19" />
      <line x1="14.5" y1="5" x2="14.5" y2="19" />
    </g>
  ),
  Cancer: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="10" r="2.8" />
      <circle cx="16" cy="14" r="2.8" />
      <path d="M10.8 10 C16 10 18 12 18 14" />
      <path d="M13.2 14 C8 14 6 12 6 10" />
    </g>
  ),
  Leo: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="14" r="2.8" />
      <path d="M10.8 14 C10.8 8 16 6 16.5 10 C17 14 15 16 17 19" />
    </g>
  ),
  Virgo: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 6 V16 C6 16 9 16 9 12 V6 C9 6 12 6 12 11 V16 C12 16 15 16 15 12 V6" />
      <path d="M15 12 L18.5 19 M17.5 17 L19.5 14" />
    </g>
  ),
  Libra: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="18" x2="19" y2="18" />
      <path d="M5 14 H9 A3 3 0 1 1 15 14 H19" />
    </g>
  ),
  Scorpio: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 6 V16 C6 16 9 16 9 12 V6 C9 6 12 6 12 11 V16 C12 16 15 16 15 12 V6" />
      <path d="M15 12 V18 L19 15 M17 19 L19 15" />
    </g>
  ),
  Sagittarius: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" y1="18" x2="18" y2="6" />
      <path d="M12 6 H18 V12" />
      <line x1="9" y1="15" x2="15" y2="9" />
    </g>
  ),
  Capricorn: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 5 V15 C6 18 9 19 11 16 C13 13 12 10 15 10 C18 10 19 13 19 16 A2.5 2.5 0 1 1 16.5 16" />
    </g>
  ),
  Aquarius: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 10 L8 7 L12 11 L16 7 L19 10" />
      <path d="M5 16 L8 13 L12 17 L16 13 L19 16" />
    </g>
  ),
  Pisces: (c = "currentColor") => (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 5 C5 9 5 15 8 19" />
      <path d="M16 5 C19 9 19 15 16 19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </g>
  ),
};

export const ASPECT_SVG_ICONS: Record<string, (strokeColor?: string) => React.ReactNode> = {
  Conjunction: (c = "#D4AF37") => (
    <circle cx="12" cy="12" r="3.5" fill={c} stroke="none" />
  ),
  Sextile: (c = "#38BDF8") => (
    <g stroke={c} strokeWidth="1.8" strokeLinecap="round">
      <line x1="12" y1="6" x2="12" y2="18" />
      <line x1="6.8" y1="9" x2="17.2" y2="15" />
      <line x1="6.8" y1="15" x2="17.2" y2="9" />
    </g>
  ),
  Square: (c = "#E11D48") => (
    <rect x="7" y="7" width="10" height="10" fill="none" stroke={c} strokeWidth="1.8" />
  ),
  Trine: (c = "#10B981") => (
    <polygon points="12,6 18,17 6,17" fill="none" stroke={c} strokeWidth="1.8" strokeLinejoin="round" />
  ),
  Opposition: (c = "#A855F7") => (
    <g stroke={c} strokeWidth="1.8" fill="none">
      <circle cx="8" cy="12" r="2.8" />
      <circle cx="16" cy="12" r="2.8" />
      <line x1="10.8" y1="12" x2="13.2" y2="12" />
    </g>
  ),
};
