"use client";
import React from "react";

export type MockupType = "mug" | "tshirt" | "cap" | "cushion" | "phonecase" | "mousepad" | "jersey" | "kids";

export function ProductMockup({
  type,
  color = "#ffffff",
  logoUrl,
  text,
  className = "",
}: {
  type: string;
  color?: string;
  logoUrl?: string | null;
  text?: string;
  className?: string;
}) {
  const t = (type || "mug") as MockupType;
  const isDark = isColorDark(color);
  const ink = isDark ? "#f8fafc" : "#1f2937";
  const subInk = isDark ? "rgba(248,250,252,0.7)" : "rgba(31,41,55,0.55)";
  const accent = shiftColor(color, isDark ? 30 : -18);

  const common = { width: "100%", height: "100%", viewBox: "0 0 400 400", xmlns: "http://www.w3.org/2000/svg" } as const;

  const overlay = (x: number, y: number, w: number, h: number, r = 6) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke={subInk} strokeDasharray="6 4" strokeWidth="1.5" />
      {logoUrl ? (
        <image href={logoUrl} x={x + 4} y={y + 4} width={w - 8} height={h - 8} preserveAspectRatio="xMidYMid meet" />
      ) : (
        <g>
          <circle cx={x + w / 2} cy={y + h / 2 - 8} r={Math.min(w, h) * 0.18} fill="none" stroke={subInk} strokeWidth="1.5" />
          <path d={`M ${x + w / 2 - 10} ${y + h / 2 - 8} l 10 -10 l 10 10 m -10 -10 v 20`} fill="none" stroke={subInk} strokeWidth="1.5" />
          <text x={x + w / 2} y={y + h / 2 + 28} textAnchor="middle" fontSize="11" fill={subInk} fontFamily="Arial">LOGO</text>
        </g>
      )}
      {text ? (
        <text x={x + w / 2} y={y + h + 22} textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} fontFamily="Arial" style={{ letterSpacing: 0.5 }}>
          {text.length > 22 ? text.slice(0, 22) + "…" : text}
        </text>
      ) : null}
    </g>
  );

  const shadow = <ellipse cx="200" cy="350" rx="120" ry="16" fill="rgba(0,0,0,0.10)" />;

  return (
    <div className={className} style={{ width: "100%", height: "100%" }}>
      <svg {...common}>
        <defs>
          <linearGradient id={`g-${t}`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0%" stopColor={lighten(color, 18)} />
            <stop offset="100%" stopColor={shiftColor(color, -20)} />
          </linearGradient>
          <filter id="softShadow" x="-10%" y="-10%" width="130%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.18" />
          </filter>
          <pattern id="fabric" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 6 L6 0" stroke="rgba(0,0,0,0.03)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="400" rx="24" fill="#f8faf9" />
        <g opacity="0.5">
          <circle cx="320" cy="70" r="60" fill="#dcfce7" />
          <circle cx="70" cy="320" r="50" fill="#fef9c3" />
        </g>
        {shadow}

        {t === "mug" && (
          <g filter="url(#softShadow)">
            <path d="M115 120 h140 v140 a35 35 0 0 1-35 35 h-70 a35 35 0 0 1-35-35 z" fill={`url(#g-${t})`} stroke={accent} strokeWidth="2" />
            <ellipse cx="185" cy="120" rx="70" ry="14" fill={lighten(color, 25)} stroke={accent} strokeWidth="2" />
            <ellipse cx="185" cy="120" rx="58" ry="8" fill={isDark ? "#334155" : "#f1f5f9"} />
            <path d="M255 150 h28 a32 32 0 0 1 0 90 h-28" fill="none" stroke={accent} strokeWidth="10" />
            <path d="M255 150 h22 a26 26 0 0 1 0 90 h-22" fill="none" stroke={lighten(color, 10)} strokeWidth="4" />
            {overlay(140, 165, 90, 90, 8)}
          </g>
        )}

        {(t === "tshirt" || t === "jersey" || t === "kids") && (
          <g filter="url(#softShadow)">
            <path d="M95 110 L155 85 L175 105 Q200 125 225 105 L245 85 L305 110 L285 165 L265 155 L265 320 L135 320 L135 155 L115 165 Z"
              fill={`url(#g-${t})`} stroke={accent} strokeWidth="2" />
            <path d="M95 110 L155 85 L175 105 Q200 125 225 105 L245 85 L305 110 L285 165 L265 155 L265 320 L135 320 L135 155 L115 165 Z" fill="url(#fabric)" />
            <path d="M175 105 Q200 140 225 105 Q200 125 175 105" fill={shiftColor(color, -30)} opacity="0.35" />
            {t === "jersey" && (
              <g opacity="0.35">
                <line x1="165" y1="130" x2="165" y2="320" stroke={ink} strokeWidth="2" />
                <line x1="235" y1="130" x2="235" y2="320" stroke={ink} strokeWidth="2" />
                <circle cx="200" cy="285" r="18" fill="none" stroke={ink} strokeWidth="1.5" />
              </g>
            )}
            {t === "kids" && <text x="200" y="305" textAnchor="middle" fontSize="11" fill={subInk} fontFamily="Arial">KIDS</text>}
            {overlay(155, 165, 90, 90, 8)}
          </g>
        )}

        {t === "cap" && (
          <g filter="url(#softShadow)">
            <path d="M110 210 Q115 140 200 130 Q285 140 290 210 Z" fill={`url(#g-${t})`} stroke={accent} strokeWidth="2" />
            <path d="M100 210 Q200 235 300 210 L310 235 Q200 265 90 235 Z" fill={shiftColor(color, -25)} stroke={accent} strokeWidth="2" />
            <path d="M200 130 L200 210" stroke={accent} strokeWidth="1.5" opacity="0.5" />
            <path d="M150 145 Q200 125 250 145" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.5" />
            <circle cx="200" cy="132" r="5" fill={accent} />
            <rect x="175" y="210" width="50" height="10" rx="3" fill={shiftColor(color, -15)} />
            {overlay(160, 155, 80, 55, 6)}
          </g>
        )}

        {t === "cushion" && (
          <g filter="url(#softShadow)">
            <rect x="85" y="100" width="230" height="220" rx="36" fill={`url(#g-${t})`} stroke={accent} strokeWidth="2" />
            <rect x="100" y="115" width="200" height="190" rx="28" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.5" />
            <path d="M85 136 Q70 150 85 164" fill="none" stroke={accent} strokeWidth="2" />
            <path d="M315 136 Q330 150 315 164" fill="none" stroke={accent} strokeWidth="2" />
            <path d="M85 256 Q70 270 85 284" fill="none" stroke={accent} strokeWidth="2" />
            <path d="M315 256 Q330 270 315 284" fill="none" stroke={accent} strokeWidth="2" />
            {overlay(145, 150, 110, 110, 10)}
          </g>
        )}

        {t === "phonecase" && (
          <g filter="url(#softShadow)">
            <rect x="135" y="70" width="130" height="260" rx="28" fill={`url(#g-${t})`} stroke={accent} strokeWidth="2.5" />
            <rect x="142" y="78" width="116" height="244" rx="22" fill="none" stroke={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.08)"} strokeWidth="1.5" />
            <rect x="175" y="85" width="50" height="14" rx="7" fill={shiftColor(color, -35)} />
            <circle cx="235" cy="92" r="5" fill="#1e293b" />
            <circle cx="235" cy="92" r="2.5" fill="#475569" />
            {overlay(155, 140, 90, 120, 10)}
          </g>
        )}

        {t === "mousepad" && (
          <g filter="url(#softShadow)">
            <rect x="65" y="130" width="270" height="170" rx="18" fill={`url(#g-${t})`} stroke={accent} strokeWidth="2" />
            <rect x="75" y="140" width="250" height="150" rx="12" fill="none" stroke={isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)"} strokeWidth="1.5" />
            {overlay(145, 160, 110, 80, 8)}
          </g>
        )}
      </svg>
    </div>
  );
}

function isColorDark(hex: string): boolean {
  const c = hex.replace("#", "");
  if (c.length < 6) return false;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}
function clamp(n: number) { return Math.max(0, Math.min(255, Math.round(n))); }
function lighten(hex: string, amt: number) { return shiftColor(hex, amt); }
function shiftColor(hex: string, amt: number) {
  const c = hex.replace("#", "");
  if (c.length < 6) return hex;
  const r = clamp(parseInt(c.slice(0, 2), 16) + amt);
  const g = clamp(parseInt(c.slice(2, 4), 16) + amt);
  const b = clamp(parseInt(c.slice(4, 6), 16) + amt);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}
