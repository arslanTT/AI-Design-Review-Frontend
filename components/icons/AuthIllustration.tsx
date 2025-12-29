import * as React from "react";

export function AuthIllustration(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 420 340"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="bgLight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0fdf4" />
          <stop offset="100%" stopColor="#ecfeff" />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect width="420" height="340" rx="28" fill="url(#bgLight)" />

      {/* Image upload card */}
      <rect
        x="36"
        y="80"
        width="150"
        height="110"
        rx="16"
        fill="white"
        stroke="#d1fae5"
      />
      <rect x="54" y="98" width="114" height="74" rx="10" fill="#bbf7d0" />

      {/* Upload arrow */}
      <path
        d="M111 112v26M100 124l11-12 11 12"
        stroke="#15803d"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* AI processor */}
      <circle cx="270" cy="120" r="42" fill="#22c55e" />
      <path d="M248 120c8-18 36-18 44 0-8 18-36 18-44 0Z" fill="#dcfce7" />

      {/* Signal */}
      <line
        x1="186"
        y1="135"
        x2="228"
        y2="135"
        stroke="#22c55e"
        strokeWidth="2"
      />
      <circle cx="228" cy="135" r="4" fill="#22c55e" />

      {/* Comment card */}
      <rect
        x="210"
        y="200"
        width="170"
        height="52"
        rx="14"
        fill="white"
        stroke="#e5e7eb"
      />
      <circle cx="232" cy="226" r="8" fill="#bbf7d0" />
      <rect x="248" y="214" width="112" height="8" rx="4" fill="#d1fae5" />
      <rect x="248" y="228" width="88" height="6" rx="3" fill="#e5fef0" />

      {/* Headline */}
      <text
        x="36"
        y="48"
        fontSize="20"
        fontWeight="600"
        fontFamily="Inter, system-ui, sans-serif"
        fill="#064e3b"
      >
        AI-Powered Image Feedback
      </text>

      <text
        x="36"
        y="304"
        fontSize="14"
        fontFamily="Inter, system-ui, sans-serif"
        fill="#047857"
      >
        Upload • Analyze • Share • Improve
      </text>
    </svg>
  );
}
