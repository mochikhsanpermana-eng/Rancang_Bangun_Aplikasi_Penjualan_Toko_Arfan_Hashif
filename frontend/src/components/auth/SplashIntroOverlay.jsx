import React, { useEffect, useState } from "react";
import SwirlEmblem from "./SwirlEmblem";

export default function SplashIntroOverlay({
  visible = false,
  appVersion = "3.2.0",
  onFinish,
}) {
  // phase 0: awal | 1: logo menyatu | 2: logo geser + wordmark | 3: sapuan gelombang keluar
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!visible) return;

    setPhase(0);
    const t1 = setTimeout(() => setPhase(1), 120);
    const t2 = setTimeout(() => setPhase(2), 860);
    const t3 = setTimeout(() => setPhase(3), 1820);
    const t4 = setTimeout(() => onFinish?.(), 2450);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [visible, onFinish]);

  if (!visible) return null;

  const easeStyle = {
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-opacity duration-500 ${
        phase >= 3 ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background:
          "linear-gradient(145deg, #0B1536 0%, #1638B5 52%, #4C1D95 100%)",
      }}
    >
      {/* Cahaya latar lembut */}
      <div
        className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-35 pointer-events-none"
        style={{ background: "#EC4899" }}
      />
      <div
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-30 pointer-events-none"
        style={{ background: "#3B82F6" }}
      />

      {/* Logo & Wordmark */}
      <div
        className={`relative z-10 flex items-center justify-center transition-all duration-700 ${
          phase >= 3
            ? "-translate-y-12 scale-95 opacity-0"
            : "translate-y-0 scale-100 opacity-100"
        }`}
        style={easeStyle}
      >
        <div
          className="transition-transform duration-700"
          style={{
            ...easeStyle,
            transform: phase >= 2 ? "translateX(-8px)" : "translateX(0px)",
          }}
        >
          <SwirlEmblem size={68} assembled={phase >= 1} />
        </div>

        <div
          className={`overflow-hidden transition-all duration-700 ${
            phase >= 2
              ? "max-w-[230px] opacity-100 ml-2.5"
              : "max-w-0 opacity-0 ml-0"
          }`}
          style={easeStyle}
        >
          <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight whitespace-nowrap">
            Arfan Hashif
          </p>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-200 whitespace-nowrap mt-0.5">
            Stationery • v{appVersion}
          </p>
        </div>
      </div>

      {/* Tirai Gelombang Sapuan Bawah Saat Keluar */}
      <svg
        viewBox="0 0 480 180"
        preserveAspectRatio="none"
        className={`absolute bottom-0 left-0 right-0 w-full h-44 transition-transform duration-700 pointer-events-none ${
          phase >= 3 ? "translate-y-0" : "translate-y-full"
        }`}
        style={easeStyle}
        aria-hidden="true"
      >
        <path
          d="M 0 85 C 120 15 340 140 480 35 L 480 180 L 0 180 Z"
          fill="rgba(236, 72, 153, 0.55)"
        />
        <path
          d="M 0 105 C 150 45 310 155 480 65 L 480 180 L 0 180 Z"
          fill="rgba(139, 92, 246, 0.75)"
        />
        <path
          d="M 0 130 C 160 80 320 165 480 100 L 480 180 L 0 180 Z"
          fill="rgba(29, 78, 216, 0.85)"
        />
      </svg>

      {/* Tombol Lewati */}
      <button
        type="button"
        onClick={() => onFinish?.()}
        className="absolute bottom-7 right-7 z-20 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-[11px] font-bold backdrop-blur-sm transition cursor-pointer"
      >
        Lewati
      </button>
    </div>
  );
}
