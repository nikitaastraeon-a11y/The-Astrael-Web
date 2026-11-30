import React from "react";
import { HumanDesignChartData, CENTER_MEANINGS, GATE_NAMES } from "./humanDesignData";

interface HumanDesignBodyGraphProps {
  data: HumanDesignChartData;
  selectedCenter: string | null;
  selectedGate: number | null;
  onHoverCenter: (e: React.MouseEvent, centerName: string) => void;
  onHoverGate: (e: React.MouseEvent, gateNum: number) => void;
  onMouseLeave: () => void;
  onClickCenter?: (centerName: string) => void;
  onClickGate?: (gateNum: number) => void;
  svgRef?: React.RefObject<SVGSVGElement>;
  className?: string;
}

export const HumanDesignBodyGraph: React.FC<HumanDesignBodyGraphProps> = ({
  data,
  selectedCenter,
  selectedGate,
  onHoverCenter,
  onHoverGate,
  onMouseLeave,
  onClickCenter,
  onClickGate,
  svgRef,
  className = "",
}) => {
  const definedSet = new Set(data.definedCenters || []);
  const activeGates = data.activeGates || {};

  // Vibrant center colors matching user's image
  const VIBRANT_COLORS: Record<string, string> = {
    Head: "#F2DA78", // Solar Gold
    Ajna: "#6EBA92", // Sage Emerald
    Throat: "#D8A680", // Warm Terracotta Peach
    "G-Center": "#DDB075", // Golden Ochre Mustard
    Heart: "#C86A62", // Coral Terracotta Red
    Spleen: "#D2A17E", // Warm Amber
    "Solar Plexus": "#D8A680", // Warm Terracotta Peach
    Sacral: "#D06E66", // Vibrant Rose Terracotta
    Root: "#D2A17E", // Warm Grounded Clay
  };

  const UNDEFINED_FILL = "#F5F4EC";
  const UNDEFINED_STROKE = "#2C3B33";

  const getCenterFill = (name: string) => {
    return definedSet.has(name) ? VIBRANT_COLORS[name] : UNDEFINED_FILL;
  };

  const getCenterStroke = (name: string) => {
    return definedSet.has(name) ? "none" : UNDEFINED_STROKE;
  };

  const getCenterStrokeWidth = (name: string) => {
    return definedSet.has(name) ? "0" : "1.5";
  };

  // Gate badge renderer
  const renderGateBadge = (num: number, cx: number, cy: number) => {
    const act = activeGates[num];
    const isSelected = selectedGate === num;

    if (!act) {
      return (
        <g
          key={`gate-${num}`}
          className="cursor-pointer transition-transform duration-200 hover:scale-125"
          onMouseEnter={(e) => onHoverGate(e, num)}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickGate && onClickGate(num)}
        >
          <circle cx={cx} cy={cy} r={7} fill="transparent" />
          <text
            x={cx}
            y={cy + 3}
            fontSize="8"
            fill={isSelected ? "#141414" : "#4A5D54"}
            fontFamily="'Inter', -apple-system, sans-serif"
            fontWeight={isSelected ? "800" : "600"}
            textAnchor="middle"
          >
            {num}
          </text>
        </g>
      );
    }

    // Personality (Black), Design (Crimson Red #C4384B), Both (Dual Layered)
    const isDesign = act === "design";
    const isBoth = act === "both";
    const badgeFill = isDesign ? "#C4384B" : isBoth ? "#C4384B" : "#141414";

    return (
      <g
        key={`gate-${num}`}
        className="cursor-pointer transition-all duration-200 hover:scale-125 drop-shadow-md"
        onMouseEnter={(e) => onHoverGate(e, num)}
        onMouseLeave={onMouseLeave}
        onClick={() => onClickGate && onClickGate(num)}
      >
        {isBoth ? (
          // Dual color badge: Half red, half black
          <g>
            <circle cx={cx} cy={cy} r={8} fill="#141414" stroke="#F5F4EC" strokeWidth="1" />
            <path
              d={`M ${cx} ${cy - 8} A 8 8 0 0 1 ${cx} ${cy + 8} Z`}
              fill="#C4384B"
            />
          </g>
        ) : (
          <circle
            cx={cx}
            cy={cy}
            r={8}
            fill={badgeFill}
            stroke="#F5F4EC"
            strokeWidth="1"
          />
        )}
        <text
          x={cx}
          y={cy + 2.8}
          fontSize="7.5"
          fill="#FFFFFF"
          fontFamily="'Inter', -apple-system, sans-serif"
          fontWeight="700"
          textAnchor="middle"
        >
          {num}
        </text>
      </g>
    );
  };

  // Active channel renderer
  const renderActiveChannels = () => {
    if (!data.activeChannels || !data.activeChannels.length) return null;

    return data.activeChannels.map(([ga, gb], idx) => {
      // Find matching coordinate path
      const key = `${Math.min(ga, gb)}-${Math.max(ga, gb)}`;

      if (key === "1-8") {
        return (
          <line
            key={`ch-${idx}`}
            x1="400"
            y1="295"
            x2="400"
            y2="348"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "2-14") {
        return (
          <line
            key={`ch-${idx}`}
            x1="400"
            y1="442"
            x2="400"
            y2="485"
            stroke="#C4384B"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "37-40") {
        return (
          <line
            key={`ch-${idx}`}
            x1="485"
            y1="422"
            x2="465"
            y2="510"
            stroke="#C4384B"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "25-51") {
        return (
          <line
            key={`ch-${idx}`}
            x1="446"
            y1="395"
            x2="452"
            y2="405"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "10-20") {
        return (
          <path
            key={`ch-${idx}`}
            d="M 354,395 C 330,360 330,300 362,275"
            fill="none"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "20-57") {
        return (
          <path
            key={`ch-${idx}`}
            d="M 362,275 C 330,350 310,420 320,490"
            fill="none"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "19-49") {
        return (
          <line
            key={`ch-${idx}`}
            x1="445"
            y1="650"
            x2="505"
            y2="550"
            stroke="#C4384B"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "5-15") {
        return (
          <line
            key={`ch-${idx}`}
            x1="375"
            y1="422"
            x2="375"
            y2="485"
            stroke="#C4384B"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "12-22") {
        return (
          <line
            key={`ch-${idx}`}
            x1="438"
            y1="268"
            x2="480"
            y2="490"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "7-31") {
        return (
          <line
            key={`ch-${idx}`}
            x1="420"
            y1="295"
            x2="375"
            y2="370"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "34-57") {
        return (
          <line
            key={`ch-${idx}`}
            x1="355"
            y1="525"
            x2="320"
            y2="490"
            stroke="#141414"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      if (key === "3-60") {
        return (
          <line
            key={`ch-${idx}`}
            x1="400"
            y1="575"
            x2="400"
            y2="620"
            stroke="#C4384B"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
      }
      return null;
    });
  };

  return (
    <svg
      ref={svgRef}
      id="astraeon-human-design-svg"
      viewBox="0 0 800 1020"
      className={`block w-full h-auto select-none transition-all duration-300 ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Soft Drop Shadow for the Linen Body */}
        <filter id="bodyShadow" x="-10%" y="-5%" width="120%" height="115%">
          <feDropShadow dx="0" dy="12" stdDeviation="22" floodColor="#0B1528" floodOpacity="0.55" />
        </filter>

        {/* Glow filter for selected/hovered centers */}
        <filter id="centerGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* CANVAS BACKGROUND (brand night blue, same as --al-night; artwork keeps its own ground so exports match) */}
      <rect width="800" height="1020" fill="#203452" />

      {/* ── 1. HUMAN SILHOUETTE BODY (Warm Linen Cream #F5F4EC) ── */}
      <g filter="url(#bodyShadow)">
        <path
          d="
            M 400,25
            C 445,25 460,58 460,98
            C 460,138 440,165 425,180
            C 420,188 422,198 430,208
            C 450,216 512,234 540,265
            C 564,292 576,350 580,415
            C 584,475 580,540 572,595
            C 564,622 542,628 530,612
            C 518,590 522,535 520,470
            C 518,415 506,360 488,330
            C 484,370 480,435 484,500
            C 488,565 492,630 492,695
            C 492,748 476,770 456,770
            C 440,770 432,740 432,700
            C 432,665 420,640 400,640
            C 380,640 368,665 368,700
            C 368,740 360,770 344,770
            C 324,770 308,748 308,695
            C 308,630 312,565 316,500
            C 320,435 316,370 312,330
            C 294,360 282,415 280,470
            C 278,535 282,590 270,612
            C 258,628 236,622 228,595
            C 220,540 216,475 220,415
            C 224,350 236,292 260,265
            C 288,234 350,216 370,208
            C 378,198 380,188 375,180
            C 360,165 340,138 340,98
            C 340,58 355,25 400,25 Z
          "
          fill="#F5F4EC"
        />
      </g>

      {/* ── 2. CHANNELS (Inactivated Spine & Arm Channels) ── */}
      <g id="channelsGroup" opacity="0.85">
        {/* Head to Ajna */}
        <line x1="400" y1="105" x2="400" y2="120" stroke="#DCDACF" strokeWidth="2.5" />
        {/* Ajna to Throat */}
        <line x1="400" y1="175" x2="400" y2="225" stroke="#DCDACF" strokeWidth="2.5" />
        {/* Throat to G-Center */}
        <line x1="400" y1="295" x2="400" y2="348" stroke="#DCDACF" strokeWidth="2.5" />
        {/* G-Center to Sacral */}
        <line x1="400" y1="442" x2="400" y2="485" stroke="#DCDACF" strokeWidth="2.5" />
        {/* Sacral to Root */}
        <line x1="400" y1="575" x2="400" y2="620" stroke="#DCDACF" strokeWidth="2.5" />

        {/* Diagonal Crossings */}
        {/* Throat to Heart/Ego */}
        <line x1="438" y1="268" x2="465" y2="385" stroke="#DCDACF" strokeWidth="2" />
        {/* G-Center to Heart */}
        <line x1="446" y1="395" x2="452" y2="405" stroke="#DCDACF" strokeWidth="2" />
        {/* Heart to Solar Plexus */}
        <line x1="485" y1="422" x2="465" y2="510" stroke="#DCDACF" strokeWidth="2" />

        {/* Left Arm & Spleen Channels */}
        <path d="M 362,248 C 310,255 255,300 240,465" fill="none" stroke="#DCDACF" strokeWidth="2" />
        <line x1="320" y1="490" x2="355" y2="525" stroke="#DCDACF" strokeWidth="2" />
        <line x1="295" y1="550" x2="355" y2="650" stroke="#DCDACF" strokeWidth="2" />

        {/* Right Arm & Solar Plexus Channels */}
        <path d="M 438,248 C 490,255 545,300 562,465" fill="none" stroke="#DCDACF" strokeWidth="2" />
        <line x1="480" y1="530" x2="445" y2="535" stroke="#DCDACF" strokeWidth="2" />
        <line x1="505" y1="550" x2="445" y2="650" stroke="#DCDACF" strokeWidth="2" />

        {/* ── Active Channels (Black / Crimson Red) ── */}
        {renderActiveChannels()}
      </g>

      {/* ── 3. 9 CENTERS (Vibrant Color Blocks) ── */}
      <g id="centersGroup">
        {/* HEAD CENTER */}
        <g
          className="cursor-pointer transition-all duration-200"
          filter={selectedCenter === "Head" ? "url(#centerGlow)" : undefined}
          onMouseEnter={(e) => onHoverCenter(e, "Head")}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickCenter && onClickCenter("Head")}
        >
          <polygon
            points="400,45 365,105 435,105"
            fill={getCenterFill("Head")}
            stroke={getCenterStroke("Head")}
            strokeWidth={getCenterStrokeWidth("Head")}
            strokeLinejoin="round"
          />
          <text
            x="400"
            y="86"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="1"
            fill="#1F2633"
            textAnchor="middle"
          >
            HEAD
          </text>
        </g>

        {/* AJNA CENTER */}
        <g
          className="cursor-pointer transition-all duration-200"
          filter={selectedCenter === "Ajna" ? "url(#centerGlow)" : undefined}
          onMouseEnter={(e) => onHoverCenter(e, "Ajna")}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickCenter && onClickCenter("Ajna")}
        >
          <polygon
            points="365,120 435,120 400,175"
            fill={getCenterFill("Ajna")}
            stroke={getCenterStroke("Ajna")}
            strokeWidth={getCenterStrokeWidth("Ajna")}
            strokeLinejoin="round"
          />
          <text
            x="400"
            y="142"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="1"
            fill="#1F2633"
            textAnchor="middle"
          >
            AJNA
          </text>
        </g>

        {/* THROAT CENTER (Vibrant Peach/Terracotta) */}
        <g
          className="cursor-pointer transition-all duration-200"
          filter={selectedCenter === "Throat" ? "url(#centerGlow)" : undefined}
          onMouseEnter={(e) => onHoverCenter(e, "Throat")}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickCenter && onClickCenter("Throat")}
        >
          <rect
            x="362"
            y="225"
            width="76"
            height="70"
            rx="4"
            fill={getCenterFill("Throat")}
            stroke={getCenterStroke("Throat")}
            strokeWidth={getCenterStrokeWidth("Throat")}
          />
          <text
            x="400"
            y="264"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="9"
            fontWeight="700"
            letterSpacing="1"
            fill="#FFFFFF"
            textAnchor="middle"
          >
            THROAT
          </text>
        </g>

        {/* G-CENTER (Vibrant Golden Ochre Mustard) */}
        <g
          className="cursor-pointer transition-all duration-200"
          filter={selectedCenter === "G-Center" ? "url(#centerGlow)" : undefined}
          onMouseEnter={(e) => onHoverCenter(e, "G-Center")}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickCenter && onClickCenter("G-Center")}
        >
          <polygon
            points="400,345 448,395 400,445 352,395"
            fill={getCenterFill("G-Center")}
            stroke={getCenterStroke("G-Center")}
            strokeWidth={getCenterStrokeWidth("G-Center")}
            strokeLinejoin="round"
          />
          <text
            x="400"
            y="399"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="11"
            fontWeight="700"
            fill="#FFFFFF"
            textAnchor="middle"
          >
            G
          </text>
        </g>

        {/* HEART / EGO (Coral Terracotta Red) */}
        <g
          className="cursor-pointer transition-all duration-200"
          filter={selectedCenter === "Heart" ? "url(#centerGlow)" : undefined}
          onMouseEnter={(e) => onHoverCenter(e, "Heart")}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickCenter && onClickCenter("Heart")}
        >
          <polygon
            points="448,380 495,410 448,435"
            fill={getCenterFill("Heart")}
            stroke={getCenterStroke("Heart")}
            strokeWidth={getCenterStrokeWidth("Heart")}
            strokeLinejoin="round"
          />
          <text
            x="466"
            y="413"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="7.5"
            fontWeight="700"
            fill="#FFFFFF"
            textAnchor="middle"
          >
            EGO
          </text>
        </g>

        {/* SPLEEN CENTER (Left Flank) */}
        <g
          className="cursor-pointer transition-all duration-200"
          filter={selectedCenter === "Spleen" ? "url(#centerGlow)" : undefined}
          onMouseEnter={(e) => onHoverCenter(e, "Spleen")}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickCenter && onClickCenter("Spleen")}
        >
          <polygon
            points="275,445 275,565 338,505"
            fill={getCenterFill("Spleen")}
            stroke={getCenterStroke("Spleen")}
            strokeWidth={getCenterStrokeWidth("Spleen")}
            strokeLinejoin="round"
          />
          <text
            x="296"
            y="510"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="0.8"
            fill="#1F2633"
            textAnchor="middle"
          >
            SPLEEN
          </text>
        </g>

        {/* SOLAR PLEXUS (Right Flank) */}
        <g
          className="cursor-pointer transition-all duration-200"
          filter={selectedCenter === "Solar Plexus" ? "url(#centerGlow)" : undefined}
          onMouseEnter={(e) => onHoverCenter(e, "Solar Plexus")}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickCenter && onClickCenter("Solar Plexus")}
        >
          <polygon
            points="525,445 525,565 462,505"
            fill={getCenterFill("Solar Plexus")}
            stroke={getCenterStroke("Solar Plexus")}
            strokeWidth={getCenterStrokeWidth("Solar Plexus")}
            strokeLinejoin="round"
          />
          <text
            x="502"
            y="504"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="7.5"
            fontWeight="700"
            letterSpacing="0.5"
            fill="#FFFFFF"
            textAnchor="middle"
          >
            SOLAR
          </text>
          <text
            x="502"
            y="514"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="7.5"
            fontWeight="700"
            letterSpacing="0.5"
            fill="#FFFFFF"
            textAnchor="middle"
          >
            PLEXUS
          </text>
        </g>

        {/* SACRAL CENTER (Vibrant Rose Terracotta) */}
        <g
          className="cursor-pointer transition-all duration-200"
          filter={selectedCenter === "Sacral" ? "url(#centerGlow)" : undefined}
          onMouseEnter={(e) => onHoverCenter(e, "Sacral")}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickCenter && onClickCenter("Sacral")}
        >
          <rect
            x="355"
            y="485"
            width="90"
            height="90"
            rx="4"
            fill={getCenterFill("Sacral")}
            stroke={getCenterStroke("Sacral")}
            strokeWidth={getCenterStrokeWidth("Sacral")}
          />
          <text
            x="400"
            y="534"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="10"
            fontWeight="700"
            letterSpacing="1.2"
            fill="#FFFFFF"
            textAnchor="middle"
          >
            SACRAL
          </text>
        </g>

        {/* ROOT CENTER */}
        <g
          className="cursor-pointer transition-all duration-200"
          filter={selectedCenter === "Root" ? "url(#centerGlow)" : undefined}
          onMouseEnter={(e) => onHoverCenter(e, "Root")}
          onMouseLeave={onMouseLeave}
          onClick={() => onClickCenter && onClickCenter("Root")}
        >
          <rect
            x="355"
            y="620"
            width="90"
            height="80"
            rx="4"
            fill={getCenterFill("Root")}
            stroke={getCenterStroke("Root")}
            strokeWidth={getCenterStrokeWidth("Root")}
          />
          <text
            x="400"
            y="665"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontSize="9"
            fontWeight="700"
            letterSpacing="1"
            fill="#1F2633"
            textAnchor="middle"
          >
            ROOT
          </text>
        </g>
      </g>

      {/* ── 4. GATES AND BADGES (All 64 Human Design Gate Nodes) ── */}
      <g id="gatesGroup">
        {/* Head */}
        {renderGateBadge(64, 375, 105)}
        {renderGateBadge(61, 400, 105)}
        {renderGateBadge(63, 425, 105)}

        {/* Ajna */}
        {renderGateBadge(47, 375, 120)}
        {renderGateBadge(24, 400, 120)}
        {renderGateBadge(4, 425, 120)}
        {renderGateBadge(17, 380, 155)}
        {renderGateBadge(43, 400, 172)}
        {renderGateBadge(11, 420, 155)}

        {/* Throat */}
        {renderGateBadge(62, 380, 225)}
        {renderGateBadge(23, 400, 225)}
        {renderGateBadge(56, 420, 225)}
        {renderGateBadge(16, 362, 248)}
        {renderGateBadge(20, 362, 275)}
        {renderGateBadge(35, 438, 248)}
        {renderGateBadge(12, 438, 268)}
        {renderGateBadge(45, 438, 288)}
        {renderGateBadge(33, 380, 295)}
        {renderGateBadge(8, 400, 295)}
        {renderGateBadge(31, 420, 295)}

        {/* G-Center */}
        {renderGateBadge(1, 400, 348)}
        {renderGateBadge(7, 375, 370)}
        {renderGateBadge(13, 425, 370)}
        {renderGateBadge(10, 354, 395)}
        {renderGateBadge(25, 446, 395)}
        {renderGateBadge(15, 375, 422)}
        {renderGateBadge(46, 425, 422)}
        {renderGateBadge(2, 400, 442)}

        {/* Heart / Ego */}
        {renderGateBadge(21, 458, 385)}
        {renderGateBadge(51, 452, 405)}
        {renderGateBadge(26, 458, 425)}
        {renderGateBadge(40, 485, 422)}

        {/* Spleen */}
        {renderGateBadge(48, 238, 465)}
        {renderGateBadge(57, 320, 490)}
        {renderGateBadge(44, 335, 510)}
        {renderGateBadge(50, 320, 530)}
        {renderGateBadge(32, 295, 550)}
        {renderGateBadge(28, 280, 565)}
        {renderGateBadge(18, 240, 580)}

        {/* Solar Plexus */}
        {renderGateBadge(36, 562, 465)}
        {renderGateBadge(22, 480, 490)}
        {renderGateBadge(37, 465, 510)}
        {renderGateBadge(6, 480, 530)}
        {renderGateBadge(49, 505, 550)}
        {renderGateBadge(55, 520, 565)}
        {renderGateBadge(30, 560, 580)}

        {/* Sacral */}
        {renderGateBadge(5, 375, 485)}
        {renderGateBadge(14, 400, 485)}
        {renderGateBadge(29, 425, 485)}
        {renderGateBadge(34, 355, 525)}
        {renderGateBadge(27, 355, 555)}
        {renderGateBadge(59, 445, 535)}
        {renderGateBadge(42, 375, 575)}
        {renderGateBadge(3, 400, 575)}
        {renderGateBadge(9, 425, 575)}

        {/* Root */}
        {renderGateBadge(53, 375, 620)}
        {renderGateBadge(60, 400, 620)}
        {renderGateBadge(52, 425, 620)}
        {renderGateBadge(54, 355, 650)}
        {renderGateBadge(38, 355, 675)}
        {renderGateBadge(58, 355, 700)}
        {renderGateBadge(19, 445, 650)}
        {renderGateBadge(39, 445, 675)}
        {renderGateBadge(41, 445, 700)}
      </g>

      {/* ── 5. BOTTOM EDITORIAL TYPOGRAPHY (Faithful to Reference Image) ── */}
      <g id="bottomTypography">
        {/* Giant Roman Profile Numeral (e.g. 2/5) */}
        <text
          x="400"
          y="855"
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="82"
          fontWeight="400"
          fill="#FFFFFF"
          textAnchor="middle"
        >
          {data.profile || "2/5"}
        </text>

        {/* Tracked Uppercase Energy Type */}
        <text
          x="400"
          y="902"
          fontFamily="'Inter', -apple-system, sans-serif"
          fontSize="13"
          fontWeight="700"
          letterSpacing="3"
          fill="#FFFFFF"
          textAnchor="middle"
        >
          {(data.type || "MANIFESTING GENERATOR").toUpperCase()}
        </text>

        {/* Authority / Definition Subtitle */}
        <text
          x="400"
          y="928"
          fontFamily="'Inter', -apple-system, sans-serif"
          fontSize="10.5"
          fontWeight="500"
          letterSpacing="2"
          fill="#C9D4EA"
          textAnchor="middle"
        >
          {`${(data.authority || "EMOTIONAL").toUpperCase()} / ${(
            data.definition || "SPLIT DEFINITION"
          ).toUpperCase()}`}
        </text>
      </g>
    </svg>
  );
};

export default HumanDesignBodyGraph;

