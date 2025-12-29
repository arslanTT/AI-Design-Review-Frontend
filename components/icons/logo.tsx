import * as React from "react";

export function Logo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 180 40"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="PixelVerdict Logo"
      {...props}
    >
      {/* Icon background */}
      <rect x="0" y="6" width="32" height="28" rx="8" fill="#22c55e" />

      {/* Camera frame */}
      <rect x="6" y="12" width="20" height="16" rx="4" fill="white" />

      {/* Lens */}
      <circle cx="16" cy="20" r="4" fill="#22c55e" />

      {/* AI spark */}
      <circle cx="26" cy="9" r="2.5" fill="#4ade80" />
      <circle cx="29" cy="6" r="1.5" fill="#16a34a" />

      {/* Brand text */}
      <text
        x="44"
        y="26"
        fontSize="20"
        fontWeight="600"
        fontFamily="Inter, system-ui, sans-serif"
        fill="currentColor"
      >
        Pixel
      </text>

      <text
        x="94"
        y="26"
        fontSize="20"
        fontWeight="600"
        fontFamily="Inter, system-ui, sans-serif"
        fill="#22c55e"
      >
        Verdict
      </text>
    </svg>
  );
}
