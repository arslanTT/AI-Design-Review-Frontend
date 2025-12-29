import * as React from "react";

export function UserIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="bgGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>

      <circle cx="50" cy="50" r="50" fill="url(#bgGradient)" />

      <circle cx="50" cy="38" r="16" fill="#E5E7EB" />

      <path d="M20 88C20 70 34 58 50 58C66 58 80 70 80 88" fill="#E5E7EB" />
    </svg>
  );
}
