import React, { useEffect, useRef } from "react";
import { CheckCircle2, Printer } from "lucide-react";

const LINE_WIDTH = 32; // Lebar standar karakter kertas thermal 58mm (MTP-2)

const formatRp = (angka) => `Rp ${Number(angka || 0).toLocaleString("id-ID")}`;

const centerText = (text, width = LINE_WIDTH) => {
  const str = String(text || "").slice(0, width);
  const padLeft = Math.max(0, Math.floor((width - str.length) / 2));
  return " ".repeat(padLeft) + str;
};

const formatRow = (left, right, width = LINE_WIDTH) => {
  const r = String(right || "");
  const maxLeft = Math.max(1, width - r.length - 1);
  const l = String(left || "").slice(0, maxLeft);
  const spaces = Math.max(1, width - l.length - r.length);
  return l + " ".repeat(spaces) + r;
};

const wrapText = (text, width = LINE_WIDTH) => {
  const words = String(text || "").split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      current = word.slice(0, width);
    } else if (current.length + 1 + word.length <= width) {
      current += " " + word;
    } else {
      lines.push(current);
      current = word.slice(0, width);
    }
  }
  if (current) lines.push(current);
  return lines;
};

export default function ReceiptModal({ lastReceipt, onClose }) {
  const printedNotaRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Cetak struk otomatis saat transaksi QRIS sukses & tutup modal setelah cetak selesai
  useEffect(() => {
    if (!lastReceipt || !lastReceipt.autoPrint) return;
    if (printedNotaRef.current === lastReceipt.noNota) return;

    printedNotaRef.current = lastReceipt.noNota;

    const handleAfterPrint = () => {
      onCloseRef.current?.();
    };

    window.addEventListener("afterprint", handleAfterPrint);

    const timer = setTimeout(() => {
      window.print();
    }, 350);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [lastReceipt?.noNota, lastReceipt?.autoPrint]);

  if (!lastReceipt) return null;

  const divider = "-".repeat(LINE_WIDTH);
  const metodeCetak = (lastReceipt.paymentMethod || "TUNAI").replace(
    " (Mandiri)",
    "",
  );
  const namaKasirTampil = String(lastReceipt.kasirName || "").replace(
    /owner/gi,
    "E Setiadi Permana",
  );

  const buildThermalLines = () => {
    const lines = [
      "\u00A0",
      "\u00A0",
      centerText("TOKO ARFAN HASHIF STATIONERY"),
      centerText(lastReceipt.noNota),
      ...wrapText(`Kasir: ${namaKasirTampil}`).map((line) => centerText(line)),
      centerText("Contact Person: 089647079898"),
      centerText(`Metode: ${lastReceipt.paymentMethod}`),
      divider,
    ];

    lastReceipt.details?.forEach((d) => {
      const nama = d.product?.namaBarang || "Produk";
      const hargaSatuan = Number(d.hargaSatuan || 0).toLocaleString("id-ID");
      const subTotal = formatRp(
        d.subTotal || Number(d.hargaSatuan) * Number(d.qty || 1),
      );

      wrapText(nama).forEach((line) => lines.push(line));
      lines.push(formatRow(`  ${d.qty} x ${hargaSatuan}`, subTotal));
    });

    lines.push(divider);
    lines.push(
      formatRow(
        "Subtotal",
        formatRp(lastReceipt.subtotalHarga || lastReceipt.totalHarga),
      ),
    );

    if (Number(lastReceipt.diskon) > 0) {
      lines.push(formatRow("Diskon", `- ${formatRp(lastReceipt.diskon)}`));
    }

    if (Number(lastReceipt.pajak) > 0) {
      lines.push(formatRow("PPN (11%)", `+ ${formatRp(lastReceipt.pajak)}`));
    }

    lines.push(formatRow("Total Bayar", formatRp(lastReceipt.totalHarga)));
    lines.push(
      formatRow(`Diterima (${metodeCetak})`, formatRp(lastReceipt.uangBayar)),
    );
    lines.push(formatRow("Kembalian", formatRp(lastReceipt.uangKembali)));
    lines.push(divider);
    lines.push(centerText("Terima Kasih"));
    lines.push(centerText("Telah Berbelanja"));
    lines.push("\u00A0");
    lines.push("\u00A0");
    lines.push("\u00A0");
    lines.push("\u00A0");

    return lines.join("\n");
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div
        id="printable-receipt"
        className="bg-white text-[#111827] rounded-xl max-w-sm w-full p-6 border border-slate-200 text-xs tabular-nums"
      >
        {/* Tampilan Struk di Layar Web */}
        <div className="print:hidden">
          {lastReceipt.autoPrint && (
            <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold text-center">
              Pembayaran QRIS Berhasil • Mencetak Struk Otomatis...
            </div>
          )}

          <div className="text-center border-b border-dashed border-slate-300 pb-3 mb-3">
            <CheckCircle2 className="mx-auto text-emerald-600 mb-1" size={32} />
            <h3 className="font-extrabold text-sm tracking-tight">
              TOKO ARFAN HASHIF STATIONERY
            </h3>
            <p className="text-[11px] text-slate-500 font-mono mt-0.5">
              {lastReceipt.noNota}
            </p>
            <p className="text-[11px] text-slate-500">
              Kasir: {namaKasirTampil} • {lastReceipt.paymentMethod}
            </p>
            <p className="text-[11px] text-slate-500">
              Contact Person: 089647079898
            </p>
          </div>

          <div className="space-y-1.5 border-b border-dashed border-slate-300 pb-3 mb-3">
            {lastReceipt.details?.map((d, idx) => (
              <div key={d.id || idx} className="flex justify-between gap-2">
                <span>
                  {d.product?.namaBarang} x{d.qty}
                </span>
                <span className="font-semibold">
                  {formatRp(
                    d.subTotal || Number(d.hargaSatuan) * Number(d.qty || 1),
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>
                {formatRp(lastReceipt.subtotalHarga || lastReceipt.totalHarga)}
              </span>
            </div>
            {Number(lastReceipt.diskon) > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Diskon</span>
                <span>- {formatRp(lastReceipt.diskon)}</span>
              </div>
            )}
            {Number(lastReceipt.pajak) > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>PPN (11%)</span>
                <span>+ {formatRp(lastReceipt.pajak)}</span>
              </div>
            )}
            <div className="flex justify-between font-extrabold text-sm pt-1 border-t border-slate-200">
              <span>Total Bayar</span>
              <span>{formatRp(lastReceipt.totalHarga)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Diterima ({lastReceipt.paymentMethod})</span>
              <span>{formatRp(lastReceipt.uangBayar)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-emerald-600 pt-1">
              <span>Kembalian</span>
              <span>{formatRp(lastReceipt.uangKembali)}</span>
            </div>
          </div>

          <div className="flex gap-2 mt-5">
            <button
              onClick={() => window.print()}
              className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 border border-slate-300 rounded-lg hover:bg-slate-100 font-semibold"
            >
              <Printer size={15} /> Cetak Ulang
            </button>
            <button
              onClick={onClose}
              className="flex-1 min-h-[44px] bg-[#111827] text-white rounded-lg hover:bg-slate-800 font-semibold"
            >
              Selesai
            </button>
          </div>
        </div>

        {/* Format Cetak Khusus Printer Thermal 58mm (MTP-2) */}
        <pre className="hidden print:block font-mono text-[11px] leading-[1.35] whitespace-pre m-0 p-0 text-black">
          {buildThermalLines()}
        </pre>
      </div>
    </div>
  );
}
