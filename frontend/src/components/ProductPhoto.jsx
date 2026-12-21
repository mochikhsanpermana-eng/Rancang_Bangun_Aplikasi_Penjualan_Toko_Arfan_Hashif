import React, { useState, useEffect } from "react";
import { getRealProductPhoto } from "../data/fallbackData";

export default function ProductPhoto({ product, darkMode, size = "card" }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [product.id, product.imageUrl, product.kodeBarang]);

  const sources = [
    product.imageUrl,
    `/images/${product.kodeBarang}.jpg`,
    getRealProductPhoto(product),
  ].filter(Boolean);

  const currentSrc = sources[step];
  const heightClass =
    size === "thumb"
      ? "w-11 h-11 rounded-md shrink-0"
      : "w-full h-24 rounded-md";

  if (!currentSrc) {
    return (
      <div
        className={`${heightClass} flex flex-col items-center justify-center border text-center px-1 ${
          darkMode
            ? "bg-[#121417] border-[#2A2F37] text-slate-400"
            : "bg-[#F1F3F6] border-[#E2E6EC] text-slate-500"
        }`}
      >
        <span className="font-mono text-[10px] font-bold">
          {product.kodeBarang}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${heightClass} overflow-hidden border relative ${
        darkMode
          ? "border-[#2A2F37] bg-[#121417]"
          : "border-[#E5E7EB] bg-[#F1F3F6]"
      }`}
    >
      <img
        src={currentSrc}
        alt={product.namaBarang}
        loading="lazy"
        onError={() => setStep((prev) => prev + 1)}
        className="w-full h-full object-cover"
      />
      {size === "card" && (
        <span
          className={`absolute top-1.5 left-1.5 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${
            darkMode
              ? "bg-[#121417]/85 text-slate-200 border border-[#2A2F37]"
              : "bg-white/90 text-slate-700 border border-slate-200"
          }`}
        >
          {product.kodeBarang}
        </span>
      )}
    </div>
  );
}
