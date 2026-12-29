import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import SwirlEmblem from "./SwirlEmblem";

const lerp = (a, b, t) => a + (b - a) * t;
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const mixRgb = (c1, c2, t) => {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
};

// State 0 = Login (Navy gelap), State 1 = Register (Royal Cobalt)
const PRESETS = {
  base: {
    login: [11, 21, 54], // #0B1536
    register: [22, 56, 181], // #1638B5
  },
  ribbons: [
    {
      // Pita 1: Royal Blue
      login: { y0: 150, cx1: 130, cy1: 66, cx2: 305, cy2: 182, y3: 62 },
      register: { y0: 98, cx1: 125, cy1: 162, cx2: 315, cy2: 46, y3: 136 },
      colorLogin: [29, 78, 216], // #1D4ED8
      colorReg: [37, 99, 235], // #2563EB
      bulge: [-38, 32],
    },
    {
      // Pita 2: Deep Violet
      login: { y0: 180, cx1: 155, cy1: 112, cx2: 335, cy2: 208, y3: 104 },
      register: { y0: 136, cx1: 145, cy1: 194, cx2: 325, cy2: 86, y3: 170 },
      colorLogin: [91, 33, 182], // #5B21B6
      colorReg: [124, 58, 237], // #7C3AED
      bulge: [30, -40],
    },
    {
      // Pita 3: Soft Lavender
      login: { y0: 204, cx1: 150, cy1: 148, cx2: 340, cy2: 230, y3: 144 },
      register: { y0: 168, cx1: 165, cy1: 220, cx2: 345, cy2: 132, y3: 196 },
      colorLogin: [139, 92, 246], // #8B5CF6
      colorReg: [167, 139, 250], // #A78BFA
      bulge: [-24, 28],
    },
    {
      // Pita 4: Pink Blush
      login: { y0: 222, cx1: 175, cy1: 184, cx2: 350, cy2: 244, y3: 176 },
      register: { y0: 194, cx1: 165, cy1: 238, cx2: 355, cy2: 166, y3: 212 },
      colorLogin: [236, 72, 153], // #EC4899
      colorReg: [244, 114, 182], // #F472B6
      bulge: [20, -24],
    },
  ],
  cutout: {
    // Potongan bawah menyatu dengan warna kartu
    login: { y0: 238, cx1: 160, cy1: 262, cx2: 330, cy2: 206, y3: 222 },
    register: { y0: 220, cx1: 150, cy1: 204, cx2: 335, cy2: 258, y3: 236 },
  },
};

function buildCurvePath(p0, p1, t, bulge = 0) {
  const y0 = lerp(p0.y0, p1.y0, t);
  const cx1 = lerp(p0.cx1, p1.cx1, t);
  const cy1 = lerp(p0.cy1, p1.cy1, t) + bulge * (Array.isArray(bulge) ? 0 : 1);
  const cx2 = lerp(p0.cx2, p1.cx2, t);
  const cy2 = lerp(p0.cy2, p1.cy2, t);
  const y3 = lerp(p0.y3, p1.y3, t);
  return `M -20 ${y0.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)} ${cx2.toFixed(1)} ${cy2.toFixed(1)} 500 ${y3.toFixed(1)} L 500 280 L -20 280 Z`;
}

function buildRibbonPath(ribbon, t, waveFactor) {
  const p0 = ribbon.login;
  const p1 = ribbon.register;
  const y0 = lerp(p0.y0, p1.y0, t);
  const cx1 = lerp(p0.cx1, p1.cx1, t);
  const cy1 = lerp(p0.cy1, p1.cy1, t) + ribbon.bulge[0] * waveFactor;
  const cx2 = lerp(p0.cx2, p1.cx2, t);
  const cy2 = lerp(p0.cy2, p1.cy2, t) + ribbon.bulge[1] * waveFactor;
  const y3 = lerp(p0.y3, p1.y3, t);
  return `M -20 ${y0.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)} ${cx2.toFixed(1)} ${cy2.toFixed(1)} 500 ${y3.toFixed(1)} L 500 280 L -20 280 Z`;
}

export default function AnimatedWaveHeader({
  mode = "login", // "login" | "register"
  darkMode = false,
  appVersion = "3.2.0",
  onBackToLogin,
}) {
  const isRegister = mode === "register";
  const target = isRegister ? 1 : 0;

  const [anim, setAnim] = useState({ t: target, bulge: 0 });
  const currentRef = useRef(target);
  const rafRef = useRef(null);

  useEffect(() => {
    const startVal = currentRef.current;
    const endVal = target;
    if (Math.abs(startVal - endVal) < 0.001) {
      setAnim({ t: endVal, bulge: 0 });
      return;
    }

    const duration = 740;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const rawProgress = Math.min(elapsed / duration, 1);
      const eased = easeInOutCubic(rawProgress);
      const nextT = lerp(startVal, endVal, eased);
      const bulge = Math.sin(Math.PI * rawProgress);

      currentRef.current = nextT;
      setAnim({ t: nextT, bulge });

      if (rawProgress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setAnim({ t: endVal, bulge: 0 });
      }
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target]);

  const cardBg = darkMode ? "#1A1D24" : "#FFFFFF";
  const baseFill = mixRgb(PRESETS.base.login, PRESETS.base.register, anim.t);

  const easeStyle = {
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return (
    <div
      className={`relative w-full overflow-hidden select-none transition-[height] duration-700 ${
        isRegister ? "h-[208px] sm:h-[218px]" : "h-[234px] sm:h-[248px]"
      }`}
      style={easeStyle}
    >
      {/* Lapisan 5 Pita Gelombang SVG */}
      <svg
        viewBox="0 0 480 265"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full block"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="480" height="265" fill={baseFill} />
        {PRESETS.ribbons.map((ribbon, idx) => (
          <path
            key={idx}
            d={buildRibbonPath(ribbon, anim.t, anim.bulge)}
            fill={mixRgb(ribbon.colorLogin, ribbon.colorReg, anim.t)}
            opacity={0.92}
          />
        ))}
        {/* Potongan kurva kartu bawah */}
        <path
          d={buildCurvePath(
            PRESETS.cutout.login,
            PRESETS.cutout.register,
            anim.t,
          )}
          fill={cardBg}
        />
      </svg>

      {/* Scrim lembut agar teks putih selalu tajam terbaca */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(7,16,43,0.40) 0%, rgba(7,16,43,0.16) 55%, rgba(7,16,43,0.0) 85%)",
        }}
      />

      {/* Konten Overlay di Atas Gelombang */}
      <div className="relative z-10 h-full px-6 pt-5 pb-12 sm:px-7 sm:pb-14 flex flex-col justify-between">
        {/* Baris Atas: Logo Toko <-> Tombol Kembali */}
        <div className="relative h-10 flex items-center">
          {/* Logo Arfan Hashif (muncul saat mode login) */}
          <div
            className={`absolute inset-y-0 left-0 flex items-center gap-2.5 transition-all duration-500 ${
              isRegister
                ? "opacity-0 -translate-x-4 pointer-events-none"
                : "opacity-100 translate-x-0"
            }`}
            style={easeStyle}
          >
            <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-sm">
              <SwirlEmblem size={24} assembled={!isRegister} />
            </div>
            <div className="leading-tight">
              <p className="text-[13px] font-extrabold text-white tracking-tight drop-shadow-sm">
                Arfan Hashif
              </p>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-white/15 text-[9px] font-bold uppercase tracking-wider text-indigo-100">
                POS • v{appVersion}
              </span>
            </div>
          </div>

          {/* Tombol Kembali (muncul saat mode register) */}
          <button
            type="button"
            onClick={onBackToLogin}
            tabIndex={isRegister ? 0 : -1}
            className={`absolute inset-y-0 left-0 inline-flex items-center gap-2 px-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-bold shadow-sm transition-all duration-500 cursor-pointer ${
              isRegister
                ? "opacity-100 translate-x-0"
                : "opacity-0 translate-x-4 pointer-events-none"
            }`}
            style={easeStyle}
          >
            <ArrowLeft size={15} />
            <span>Kembali</span>
          </button>
        </div>

        {/* Judul & Subjudul */}
        <div className="relative min-h-[54px]">
          <div
            className={`transition-all duration-500 ${
              isRegister
                ? "opacity-0 -translate-y-3 pointer-events-none absolute inset-0"
                : "opacity-100 translate-y-0"
            }`}
            style={easeStyle}
          >
            <h1 className="text-[22px] sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-sm">
              Selamat Datang
            </h1>
            <p className="text-xs text-indigo-100/90 mt-0.5 drop-shadow-sm">
              Masuk untuk melanjutkan operasional kasir
            </p>
          </div>

          <div
            className={`transition-all duration-500 ${
              isRegister
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-3 pointer-events-none absolute inset-0"
            }`}
            style={easeStyle}
          >
            <h1 className="text-[22px] sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-sm">
              Daftar Akun Kasir
            </h1>
            <p className="text-xs text-blue-100/90 mt-0.5 drop-shadow-sm">
              Buat akses operator baru ke sistem POS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
