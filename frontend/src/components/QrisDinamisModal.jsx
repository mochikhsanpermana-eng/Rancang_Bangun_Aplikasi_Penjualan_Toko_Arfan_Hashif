import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  decodeQrisFromImageUrl,
  generateDynamicQrisPayload,
} from "../utils/qrisDynamic";

const formatRupiah = (angka) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka || 0);

export default function QrisDinamisModal({
  isOpen,
  totalTagihan,
  onClose,
  onConfirmPaidAndPrint,
  isProcessing = false,
  qrisImagePath = `${import.meta.env.BASE_URL}images/qris-toko.jpeg`,
  merchantName = "TOKO ARFAN HASHIF STATIONERY",
  nmid = "ID1026475711903",
  rekeningTujuan = "Mandiri: 1310015617766 (a.n. E Setyadi Permana)",
}) {
  const [dynamicPayload, setDynamicPayload] = useState(null);
  const [isDecoding, setIsDecoding] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIsDecoding(true);

    decodeQrisFromImageUrl(qrisImagePath).then((staticRaw) => {
      if (!active) return;
      if (staticRaw) {
        const dynamicRaw = generateDynamicQrisPayload(staticRaw, totalTagihan);
        setDynamicPayload(dynamicRaw);
      } else {
        setDynamicPayload(null);
      }
      setIsDecoding(false);
    });

    return () => {
      active = false;
    };
  }, [isOpen, totalTagihan, qrisImagePath]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-3xl bg-[#072B61] p-5 text-white shadow-2xl border border-blue-800/60">
        <div className="text-center mb-4">
          <p className="text-[11px] uppercase tracking-widest text-blue-200 font-semibold">
            Pembayaran Non-Tunai
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight mt-0.5">
            QRIS Dinamis
          </h2>
        </div>

        <div className="rounded-2xl bg-white px-5 py-5 text-slate-900 shadow-inner text-center space-y-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 leading-snug">
              {merchantName}
            </h3>
            <p className="text-base font-bold text-blue-700 mt-1">
              Nominal : {formatRupiah(totalTagihan)}
            </p>
            <span className="inline-block mt-1 text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              Nominal otomatis terisi saat di-scan
            </span>
          </div>

          <div className="flex items-center justify-center pt-1">
            <span className="font-black tracking-widest text-xl text-slate-900 border-2 border-slate-900 px-3 py-0.5 rounded">
              QRIS
            </span>
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            {isDecoding ? (
              <div className="w-52 h-52 flex items-center justify-center bg-slate-100 rounded-xl text-xs text-slate-500">
                Menyiapkan QRIS Dinamis...
              </div>
            ) : dynamicPayload ? (
              <div className="p-3 bg-white border-2 border-slate-200 rounded-2xl shadow-sm">
                <QRCodeSVG
                  value={dynamicPayload}
                  size={200}
                  level="M"
                  includeMargin={false}
                />
              </div>
            ) : (
              <div className="p-2 bg-white border border-slate-200 rounded-xl">
                <img
                  src={qrisImagePath}
                  alt="QRIS Toko"
                  className="w-52 h-52 object-contain mx-auto"
                />
              </div>
            )}

            <p className="text-[11px] text-slate-500 mt-2">NMID : {nmid}</p>
            <p className="text-[11px] font-medium text-slate-600">
              Terhubung ke: {rekeningTujuan}
            </p>
          </div>

          {isProcessing && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center justify-center gap-2">
              <Loader2 size={15} className="animate-spin" />
              Saldo masuk! Menyelesaikan & mencetak struk...
            </div>
          )}

          <div className="pt-1 space-y-2">
            <button
              type="button"
              onClick={onConfirmPaidAndPrint}
              disabled={isProcessing || isDecoding}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-bold text-sm shadow flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <CheckCircle2 size={17} />
              <span>
                {isProcessing
                  ? "Memproses Struk..."
                  : "Saldo Masuk • Selesai & Cetak"}
              </span>
              {!isProcessing && (
                <kbd className="px-1.5 py-0.5 rounded bg-black/20 font-mono text-[10px]">
                  Enter
                </kbd>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="w-full py-2 px-4 rounded-full border-2 border-slate-800 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-900 font-semibold text-sm transition cursor-pointer"
            >
              Batal / Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
