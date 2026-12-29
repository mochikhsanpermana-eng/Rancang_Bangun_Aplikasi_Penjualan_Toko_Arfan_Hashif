import React from "react";

export default function SwirlEmblem({
  size = 48,
  assembled = true,
  className = "",
  primaryColor = "#FFFFFF",
  secondaryColor = "#C4B5FD",
  accentColor = "#F472B6",
}) {
  const easeStyle = {
    transformOrigin: "50px 50px",
    transition:
      "transform 780ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease",
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Potongan lengkung kiri-atas */}
      <g
        style={{
          ...easeStyle,
          opacity: assembled ? 1 : 0,
          transform: assembled
            ? "translate(0px, 0px) rotate(0deg) scale(1)"
            : "translate(-22px, -14px) rotate(-52deg) scale(0.72)",
        }}
      >
        <path
          d="M 24 65 A 30 30 0 0 1 57.8 21"
          stroke={primaryColor}
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 39.4 57.5 A 13 13 0 0 1 53.4 37.4"
          stroke={accentColor}
          strokeWidth="7.5"
          strokeLinecap="round"
        />
      </g>

      {/* Potongan lengkung kanan-bawah */}
      <g
        style={{
          ...easeStyle,
          opacity: assembled ? 1 : 0,
          transitionDelay: assembled ? "60ms" : "0ms",
          transform: assembled
            ? "translate(0px, 0px) rotate(0deg) scale(1)"
            : "translate(22px, 14px) rotate(52deg) scale(0.72)",
        }}
      >
        <path
          d="M 76 35 A 30 30 0 0 1 42.2 79"
          stroke={secondaryColor}
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 60.6 42.5 A 13 13 0 0 1 46.6 62.6"
          stroke={primaryColor}
          strokeWidth="7.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
