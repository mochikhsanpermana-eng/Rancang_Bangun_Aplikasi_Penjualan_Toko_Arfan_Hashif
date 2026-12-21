import React, { useMemo, useState } from "react";
import {
  Calendar,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Receipt,
  Download,
  Search,
  Filter,
  Clock,
  BarChart3,
  Layers,
  AlertTriangle,
  PackageSearch,
  PlusCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import ReceiptModal from "../components/ReceiptModal";

const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const CHART_COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
];

const formatRupiah = (angka) =>
  `Rp ${Math.round(Number(angka || 0)).toLocaleString("id-ID")}`;

const getStokFisik = (product) =>
  Number(product?.stokFisik ?? product?.stok ?? 0);

const getStokSistem = (product) =>
  Number(product?.stokSistem ?? product?.stokFisik ?? product?.stok ?? 0);

const getHargaModal = (product) =>
  Number(product?.hargaBeli ?? product?.hpp ?? 0);

const toLocalDateKey = (dateInput) => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const getWeekBounds = (dateStr) => {
  const base = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
  const day = base.getDay(); // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const start = new Date(base);
  start.setDate(base.getDate() + diffToMonday);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

const formatTanggalSingkat = (dateObj) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(dateObj);

const formatWaktuLengkap = (dateInput) => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    return { tanggalLengkap: "-", jamLengkap: "-" };
  }
  const tanggalLengkap = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d);

  const jam = String(d.getHours()).padStart(2, "0");
  const menit = String(d.getMinutes()).padStart(2, "0");
  const detik = String(d.getSeconds()).padStart(2, "0");

  return {
    tanggalLengkap,
    jamLengkap: `${jam}:${menit}:${detik} WIB`,
  };
};

export default function LaporanPage({
  transactions = [],
  products = [],
  categories = [],
  setLastReceipt,
  onOpenRestock,
  darkMode = false,
  ui = {},
}) {
  const now = new Date();
  const [activeSubMenu, setActiveSubMenu] = useState("SEMUA"); // SEMUA | KEUNTUNGAN | TRANSAKSI | KRITIS
  const [periodMode, setPeriodMode] = useState("SEMUA"); // Default SEMUA agar semua history penjualan sebelumnya langsung tampil
  const [selectedDate, setSelectedDate] = useState(() => toLocalDateKey(now));
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [paymentFilter, setPaymentFilter] = useState("SEMUA");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewReceipt, setPreviewReceipt] = useState(null);

  const surfaceClass =
    ui.surface ||
    (darkMode
      ? "bg-[#1A1D24] border-[#2A2F37] text-slate-100"
      : "bg-white border-slate-200 text-slate-900");
  const surfaceSubtleClass =
    ui.surfaceSubtle ||
    (darkMode
      ? "bg-[#121417] border-[#2A2F37] text-slate-200"
      : "bg-slate-50 border-slate-200 text-slate-700");
  const inputClass =
    ui.inputBg ||
    ui.input ||
    (darkMode
      ? "bg-[#121417] border-[#2A2F37] text-slate-100"
      : "bg-white border-slate-300 text-slate-900");
  const textMutedClass =
    ui.textMuted || (darkMode ? "text-slate-400" : "text-slate-500");

  const handleOpenReceipt = (trx) => {
    const payload = { ...trx, autoPrint: false };
    if (typeof setLastReceipt === "function") {
      setLastReceipt(payload);
    } else {
      setPreviewReceipt(payload);
    }
  };

  // Peta produk untuk lookup hargaBeli & kategori jika tidak tersimpan langsung di detail transaksi
  const productLookup = useMemo(() => {
    const byId = new Map();
    const byName = new Map();
    products.forEach((p) => {
      if (p.id != null) byId.set(p.id, p);
      if (p.namaBarang) byName.set(p.namaBarang.toLowerCase().trim(), p);
    });
    return { byId, byName };
  }, [products]);

  // Daftar produk dengan stok kritis (<= 12), diurutkan dari sisa stok paling sedikit
  const criticalProducts = useMemo(() => {
    return [...products]
      .filter((p) => getStokFisik(p) <= 12)
      .sort((a, b) => getStokFisik(a) - getStokFisik(b));
  }, [products]);

  // Daftar tahun yang tersedia dari transaksi + tahun aktif
  const availableYears = useMemo(() => {
    const years = new Set([now.getFullYear(), Number(selectedYear)]);
    transactions.forEach((t) => {
      const d = new Date(t.createdAt);
      if (!Number.isNaN(d.getTime())) {
        years.add(d.getFullYear());
      }
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [transactions, selectedYear]);

  // Hitung batas minggu aktif untuk mode MINGGUAN
  const weekBounds = useMemo(() => getWeekBounds(selectedDate), [selectedDate]);

  // Label keterangan periode aktif
  const activePeriodLabel = useMemo(() => {
    if (periodMode === "SEMUA") return "Semua Waktu";
    if (periodMode === "HARIAN") {
      const d = new Date(`${selectedDate}T00:00:00`);
      return Number.isNaN(d.getTime()) ? selectedDate : formatTanggalSingkat(d);
    }
    if (periodMode === "MINGGUAN") {
      return `${formatTanggalSingkat(weekBounds.start)} – ${formatTanggalSingkat(weekBounds.end)}`;
    }
    if (periodMode === "BULANAN") {
      return `${NAMA_BULAN[Number(selectedMonth)]} ${selectedYear}`;
    }
    return `Tahun ${selectedYear}`;
  }, [periodMode, selectedDate, weekBounds, selectedMonth, selectedYear]);

  // Filter transaksi berdasarkan periode waktu, metode bayar, dan pencarian
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((trx) => {
        const trxDate = new Date(trx.createdAt);
        if (Number.isNaN(trxDate.getTime())) return false;

        if (periodMode === "HARIAN") {
          if (toLocalDateKey(trxDate) !== selectedDate) return false;
        } else if (periodMode === "MINGGUAN") {
          if (trxDate < weekBounds.start || trxDate > weekBounds.end) {
            return false;
          }
        } else if (periodMode === "BULANAN") {
          if (
            trxDate.getMonth() !== Number(selectedMonth) ||
            trxDate.getFullYear() !== Number(selectedYear)
          ) {
            return false;
          }
        } else if (periodMode === "TAHUNAN") {
          if (trxDate.getFullYear() !== Number(selectedYear)) return false;
        }

        if (paymentFilter !== "SEMUA") {
          const method = String(trx.paymentMethod || "").toUpperCase();
          if (!method.includes(paymentFilter)) return false;
        }

        if (searchQuery.trim() !== "") {
          const q = searchQuery.toLowerCase().trim();
          const matchNota = String(trx.noNota || "")
            .toLowerCase()
            .includes(q);
          const matchKasir = String(trx.kasirName || "")
            .toLowerCase()
            .includes(q);
          const matchBarang = (trx.details || []).some((d) =>
            String(d.product?.namaBarang || "")
              .toLowerCase()
              .includes(q),
          );
          if (!matchNota && !matchKasir && !matchBarang) return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [
    transactions,
    periodMode,
    selectedDate,
    weekBounds,
    selectedMonth,
    selectedYear,
    paymentFilter,
    searchQuery,
  ]);

  // Enrich setiap transaksi dengan perhitungan Modal (HPP) dan Keuntungan (Laba)
  const enrichedTransactions = useMemo(() => {
    return filteredTransactions.map((trx) => {
      let totalModal = 0;
      let totalQty = 0;

      const enrichedDetails = (trx.details || []).map((d) => {
        const namaBarang = d.product?.namaBarang || "Produk";
        const matchedProd =
          productLookup.byId.get(d.productId ?? d.product?.id) ||
          productLookup.byName.get(namaBarang.toLowerCase().trim());

        const qty = Number(d.qty || 1);
        const hargaJual = Number(d.hargaSatuan || matchedProd?.hargaJual || 0);
        const hargaBeli = Number(
          d.hargaBeli ??
            d.product?.hargaBeli ??
            d.product?.hpp ??
            matchedProd?.hargaBeli ??
            matchedProd?.hpp ??
            0,
        );
        const subTotal = Number(d.subTotal ?? hargaJual * qty);
        const modalItem = hargaBeli * qty;
        const labaItem = subTotal - modalItem;
        const categoryName =
          d.product?.category?.nama || matchedProd?.category?.nama || "Lainnya";

        totalModal += modalItem;
        totalQty += qty;

        return {
          ...d,
          qty,
          hargaJual,
          hargaBeli,
          subTotal,
          modalItem,
          labaItem,
          categoryName,
          namaBarang,
          satuan: d.product?.satuan || matchedProd?.satuan || "pcs",
        };
      });

      const totalOmzet = Number(trx.totalHarga || 0);
      const pajak = Number(trx.pajak || 0);
      const pendapatanBersih = Math.max(0, totalOmzet - pajak);
      const totalLaba = pendapatanBersih - totalModal;

      return {
        ...trx,
        totalModal,
        totalOmzet,
        pendapatanBersih,
        totalLaba,
        totalQty,
        enrichedDetails,
        waktuInfo: formatWaktuLengkap(trx.createdAt),
      };
    });
  }, [filteredTransactions, productLookup]);

  // Ringkasan KPI Keuntungan & Penjualan
  const summaryStats = useMemo(() => {
    let omzet = 0;
    let modal = 0;
    let laba = 0;
    let itemTerjual = 0;

    enrichedTransactions.forEach((t) => {
      omzet += t.totalOmzet;
      modal += t.totalModal;
      laba += t.totalLaba;
      itemTerjual += t.totalQty;
    });

    const marginPersen = omzet > 0 ? ((laba / omzet) * 100).toFixed(1) : "0.0";

    return {
      totalTransaksi: enrichedTransactions.length,
      itemTerjual,
      omzet,
      modal,
      laba,
      marginPersen,
    };
  }, [enrichedTransactions]);

  // Data grafik & tabel keuntungan per kategori / lini bisnis
  const categoryProfitData = useMemo(() => {
    const map = new Map();
    categories.forEach((c) => {
      map.set(c.nama, {
        kategori: c.nama,
        omzet: 0,
        modal: 0,
        laba: 0,
        qty: 0,
      });
    });

    enrichedTransactions.forEach((trx) => {
      trx.enrichedDetails.forEach((d) => {
        const key = d.categoryName || "Lainnya";
        if (!map.has(key)) {
          map.set(key, { kategori: key, omzet: 0, modal: 0, laba: 0, qty: 0 });
        }
        const entry = map.get(key);
        entry.omzet += d.subTotal;
        entry.modal += d.modalItem;
        entry.laba += d.labaItem;
        entry.qty += d.qty;
      });
    });

    return Array.from(map.values()).filter(
      (row) => row.omzet > 0 || row.qty > 0,
    );
  }, [enrichedTransactions, categories]);

  // Rekap keuntungan per produk
  const productProfitRows = useMemo(() => {
    const map = new Map();
    enrichedTransactions.forEach((trx) => {
      trx.enrichedDetails.forEach((d) => {
        const key = d.namaBarang;
        if (!map.has(key)) {
          map.set(key, {
            namaBarang: d.namaBarang,
            kategori: d.categoryName,
            satuan: d.satuan,
            qty: 0,
            omzet: 0,
            modal: 0,
            laba: 0,
          });
        }
        const row = map.get(key);
        row.qty += d.qty;
        row.omzet += d.subTotal;
        row.modal += d.modalItem;
        row.laba += d.labaItem;
      });
    });

    return Array.from(map.values()).sort((a, b) => b.laba - a.laba);
  }, [enrichedTransactions]);

  // Export laporan ke file CSV
  const handleExportCsv = () => {
    const headers = [
      "No Nota",
      "Tanggal",
      "Jam",
      "Kasir",
      "Metode Bayar",
      "Total Omzet (Rp)",
      "Total Modal (Rp)",
      "Keuntungan Laba (Rp)",
    ];

    const rows = enrichedTransactions.map((t) => [
      t.noNota,
      `"${t.waktuInfo.tanggalLengkap}"`,
      t.waktuInfo.jamLengkap,
      `"${String(t.kasirName || "").replace(/owner/gi, "E Setiadi Permana")}"`,
      t.paymentMethod,
      t.totalOmzet,
      t.totalModal,
      t.totalLaba,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Laporan_Keuntungan_${periodMode}_${Date.now()}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-5">
      {/* Header Halaman & Sub-Menu Laporan */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            Laporan Penjualan, Keuntungan & Stok Kritis
          </h1>
          <p className={`text-xs mt-0.5 ${textMutedClass}`}>
            Periode aktif:{" "}
            <strong className="text-emerald-600 dark:text-emerald-400">
              {activePeriodLabel}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${surfaceSubtleClass}`}
          >
            {[
              { id: "SEMUA", label: "Semua Tampilan" },
              { id: "KEUNTUNGAN", label: "Laporan Keuntungan" },
              { id: "TRANSAKSI", label: "Riwayat Transaksi" },
              {
                id: "KRITIS",
                label: `Stok Kritis (${criticalProducts.length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubMenu(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activeSubMenu === tab.id
                    ? tab.id === "KRITIS"
                      ? "bg-amber-500 text-[#121417] shadow-xs"
                      : darkMode
                        ? "bg-amber-500 text-[#121417] shadow-xs"
                        : "bg-[#111827] text-white shadow-xs"
                    : textMutedClass
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={enrichedTransactions.length === 0}
            className="min-h-[38px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Panel Filter Periode Waktu (Semua, Per Hari, Per Minggu, Per Bulan, Per Tahun) */}
      <div
        className={`p-4 rounded-2xl border shadow-xs space-y-3 ${surfaceClass}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-emerald-600" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Filter Periode Laporan
            </span>
          </div>

          {/* Pilihan Mode Periode */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "SEMUA", label: "Semua Waktu" },
              { id: "HARIAN", label: "Per Hari" },
              { id: "MINGGUAN", label: "Per Minggu" },
              { id: "BULANAN", label: "Per Bulan" },
              { id: "TAHUNAN", label: "Per Tahun" },
            ].map((mode) => {
              const active = periodMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPeriodMode(mode.id)}
                  className={`min-h-[36px] px-3.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                      : `${surfaceSubtleClass} hover:border-emerald-500/60`
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Parameter Periode + Filter Metode & Pencarian */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-200/70 dark:border-[#2A2F37]">
          {(periodMode === "HARIAN" || periodMode === "MINGGUAN") && (
            <div>
              <label
                className={`block text-[11px] font-semibold mb-1 ${textMutedClass}`}
              >
                {periodMode === "HARIAN"
                  ? "Pilih Tanggal"
                  : "Pilih Tanggal dalam Minggu"}
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-bold focus:outline-none ${inputClass}`}
              />
            </div>
          )}

          {periodMode === "BULANAN" && (
            <div>
              <label
                className={`block text-[11px] font-semibold mb-1 ${textMutedClass}`}
              >
                Pilih Bulan
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-bold focus:outline-none ${inputClass}`}
              >
                {NAMA_BULAN.map((nama, idx) => (
                  <option key={nama} value={idx}>
                    {nama}
                  </option>
                ))}
              </select>
            </div>
          )}

          {(periodMode === "BULANAN" || periodMode === "TAHUNAN") && (
            <div>
              <label
                className={`block text-[11px] font-semibold mb-1 ${textMutedClass}`}
              >
                Pilih Tahun
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-bold focus:outline-none ${inputClass}`}
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Filter Metode Pembayaran */}
          <div>
            <label
              className={`block text-[11px] font-semibold mb-1 ${textMutedClass}`}
            >
              Metode Pembayaran
            </label>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-bold focus:outline-none ${inputClass}`}
            >
              <option value="SEMUA">Semua Metode</option>
              <option value="TUNAI">Tunai</option>
              <option value="QRIS">QRIS</option>
              <option value="TRANSFER">Transfer</option>
            </select>
          </div>

          {/* Pencarian Nota / Barang / Kasir */}
          <div className={periodMode === "SEMUA" ? "lg:col-span-3" : ""}>
            <label
              className={`block text-[11px] font-semibold mb-1 ${textMutedClass}`}
            >
              Cari Transaksi / Produk
            </label>
            <div className="relative">
              <Search
                size={15}
                className={`absolute left-3 top-3 ${textMutedClass}`}
              />
              <input
                type="text"
                placeholder="No. nota, nama barang, atau kasir..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full min-h-[40px] pl-9 pr-3 rounded-xl border text-xs font-medium focus:outline-none ${inputClass}`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 5 Kartu KPI Utama (Transaksi, Omzet, Modal, Total Keuntungan, dan Stok Kritis <= 12) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
        <div className={`p-4 rounded-2xl border shadow-xs ${surfaceClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${textMutedClass}`}>
              Total Transaksi
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <ShoppingBag size={16} />
            </div>
          </div>
          <p className="text-2xl font-black mt-2 tabular-nums">
            {summaryStats.totalTransaksi}{" "}
            <span className="text-xs font-semibold text-slate-400">
              ({summaryStats.itemTerjual} item)
            </span>
          </p>
        </div>

        <div className={`p-4 rounded-2xl border shadow-xs ${surfaceClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${textMutedClass}`}>
              Total Omzet Penjualan
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <DollarSign size={16} />
            </div>
          </div>
          <p className="text-2xl font-black mt-2 tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatRupiah(summaryStats.omzet)}
          </p>
        </div>

        <div className={`p-4 rounded-2xl border shadow-xs ${surfaceClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${textMutedClass}`}>
              Total Modal (HPP)
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Layers size={16} />
            </div>
          </div>
          <p className="text-2xl font-black mt-2 tabular-nums">
            {formatRupiah(summaryStats.modal)}
          </p>
        </div>

        <div
          className={`p-4 rounded-2xl border shadow-xs ${
            darkMode
              ? "bg-indigo-950/40 border-indigo-500/40 text-indigo-100"
              : "bg-indigo-50/80 border-indigo-200 text-indigo-950"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-300">
              Total Keuntungan (Laba)
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <TrendingUp size={16} />
            </div>
          </div>
          <p className="text-2xl font-black mt-2 tabular-nums text-indigo-700 dark:text-indigo-300">
            {formatRupiah(summaryStats.laba)}
          </p>
          <p className="text-[11px] font-semibold mt-1 text-indigo-600/80 dark:text-indigo-300/80">
            Margin Keuntungan: {summaryStats.marginPersen}%
          </p>
        </div>

        {/* Kartu Interaktif ke-5: Stok Kritis (≤ 12) */}
        <button
          type="button"
          onClick={() =>
            setActiveSubMenu(activeSubMenu === "KRITIS" ? "SEMUA" : "KRITIS")
          }
          className={`text-left p-4 rounded-2xl border shadow-xs transition cursor-pointer ${
            activeSubMenu === "KRITIS"
              ? "border-amber-500 bg-amber-500/15"
              : darkMode
                ? "bg-amber-950/25 border-amber-500/40 text-amber-100 hover:border-amber-400"
                : "bg-amber-50/80 border-amber-200 text-amber-950 hover:border-amber-400"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-amber-600 dark:text-amber-300">
              Stok Kritis (≤ 12)
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center">
              <AlertTriangle size={16} />
            </div>
          </div>
          <p className="text-2xl font-black mt-2 tabular-nums text-amber-600 dark:text-amber-300">
            {criticalProducts.length} Produk
          </p>
          <p className="text-[11px] font-semibold mt-1 text-amber-700/80 dark:text-amber-300/80">
            {activeSubMenu === "KRITIS"
              ? "Filter aktif • Klik untuk semua"
              : "Perlu segera restock ulang"}
          </p>
        </button>
      </div>

      {/* Bagian Laporan Keuntungan: Grafik Laba per Lini Bisnis & Rincian Laba per Produk */}
      {(activeSubMenu === "SEMUA" || activeSubMenu === "KEUNTUNGAN") && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Grafik Keuntungan per Kategori */}
          <div
            className={`lg:col-span-5 p-4 rounded-2xl border shadow-xs ${surfaceClass}`}
          >
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 size={17} className="text-indigo-600" />
              <h2 className="font-extrabold text-sm">
                Keuntungan per Lini Bisnis
              </h2>
            </div>

            {categoryProfitData.length === 0 ? (
              <div
                className={`h-60 flex items-center justify-center text-xs ${textMutedClass}`}
              >
                Belum ada data penjualan pada periode ini.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryProfitData}
                    margin={{ top: 10, right: 12, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={darkMode ? "#2A2F37" : "#E2E8F0"}
                    />
                    <XAxis
                      dataKey="kategori"
                      tick={{
                        fontSize: 11,
                        fill: darkMode ? "#94A3B8" : "#475569",
                      }}
                    />
                    <YAxis
                      tick={{
                        fontSize: 10,
                        fill: darkMode ? "#94A3B8" : "#475569",
                      }}
                      tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                    />
                    <Tooltip
                      formatter={(val) => formatRupiah(val)}
                      contentStyle={{
                        backgroundColor: darkMode ? "#1A1D24" : "#FFFFFF",
                        borderColor: darkMode ? "#2A2F37" : "#E2E8F0",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="laba"
                      name="Keuntungan (Laba)"
                      radius={[6, 6, 0, 0]}
                    >
                      {categoryProfitData.map((_, idx) => (
                        <Cell
                          key={`cell-${idx}`}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Tabel Rekap Keuntungan per Produk */}
          <div
            className={`lg:col-span-7 p-4 rounded-2xl border shadow-xs overflow-hidden flex flex-col ${surfaceClass}`}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-sm">
                Rincian Keuntungan per Produk ({productProfitRows.length})
              </h2>
              <span className={`text-[11px] ${textMutedClass}`}>
                Urut laba tertinggi
              </span>
            </div>

            <div className="overflow-x-auto flex-1 max-h-64">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr
                    className={`border-b text-[11px] uppercase ${
                      darkMode
                        ? "border-[#2A2F37] text-slate-400"
                        : "border-slate-200 text-slate-500"
                    }`}
                  >
                    <th className="py-2 pr-2">Produk</th>
                    <th className="py-2 px-2 text-right">Terjual</th>
                    <th className="py-2 px-2 text-right">Omzet</th>
                    <th className="py-2 px-2 text-right">Modal</th>
                    <th className="py-2 pl-2 text-right text-indigo-600 dark:text-indigo-400">
                      Laba
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#252A32] tabular-nums">
                  {productProfitRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className={`py-8 text-center ${textMutedClass}`}
                      >
                        Tidak ada produk terjual pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    productProfitRows.map((row) => (
                      <tr key={row.namaBarang}>
                        <td className="py-2 pr-2 font-bold">
                          <div>{row.namaBarang}</div>
                          <div
                            className={`text-[10px] font-normal ${textMutedClass}`}
                          >
                            {row.kategori}
                          </div>
                        </td>
                        <td className="py-2 px-2 text-right font-mono">
                          {row.qty} {row.satuan}
                        </td>
                        <td className="py-2 px-2 text-right">
                          {formatRupiah(row.omzet)}
                        </td>
                        <td
                          className={`py-2 px-2 text-right ${textMutedClass}`}
                        >
                          {formatRupiah(row.modal)}
                        </td>
                        <td className="py-2 pl-2 text-right font-extrabold text-indigo-600 dark:text-indigo-400">
                          {formatRupiah(row.laba)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Bagian Riwayat Transaksi Lengkap dengan Tanggal, Bulan, Tahun, dan Jam */}
      {(activeSubMenu === "SEMUA" || activeSubMenu === "TRANSAKSI") && (
        <div className={`p-4 rounded-2xl border shadow-xs ${surfaceClass}`}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-extrabold text-sm">
              Riwayat Transaksi & Struk ({enrichedTransactions.length})
            </h2>
            <span className={`text-[11px] ${textMutedClass}`}>
              Klik tombol Struk untuk melihat detail nota penjualan
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr
                  className={`border-b text-[11px] uppercase ${
                    darkMode
                      ? "border-[#2A2F37] text-slate-400"
                      : "border-slate-200 text-slate-500"
                  }`}
                >
                  <th className="py-2.5 pr-3">No. Nota</th>
                  <th className="py-2.5 px-3">Tanggal, Bulan, Tahun & Jam</th>
                  <th className="py-2.5 px-3">Kasir</th>
                  <th className="py-2.5 px-3">Metode</th>
                  <th className="py-2.5 px-3 text-right">Omzet</th>
                  <th className="py-2.5 px-3 text-right">Modal</th>
                  <th className="py-2.5 px-3 text-right text-indigo-600 dark:text-indigo-400">
                    Keuntungan
                  </th>
                  <th className="py-2.5 pl-3 text-center">Struk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#252A32] tabular-nums">
                {enrichedTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className={`py-10 text-center ${textMutedClass}`}
                    >
                      Belum ada transaksi pada periode{" "}
                      <strong>{activePeriodLabel}</strong>.
                    </td>
                  </tr>
                ) : (
                  enrichedTransactions.map((trx) => {
                    const kasirTampil = String(trx.kasirName || "").replace(
                      /owner/gi,
                      "E Setiadi Permana",
                    );
                    return (
                      <tr
                        key={trx.id || trx.noNota}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                      >
                        <td className="py-3 pr-3 font-mono font-bold">
                          {trx.noNota}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5 font-semibold">
                            <Calendar
                              size={12}
                              className="text-emerald-600 shrink-0"
                            />
                            <span>{trx.waktuInfo.tanggalLengkap}</span>
                          </div>
                          <div
                            className={`flex items-center gap-1.5 text-[11px] font-mono mt-0.5 ${textMutedClass}`}
                          >
                            <Clock size={11} className="shrink-0" />
                            <span>{trx.waktuInfo.jamLengkap}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3">{kasirTampil}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${surfaceSubtleClass}`}
                          >
                            {trx.paymentMethod}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-bold">
                          {formatRupiah(trx.totalOmzet)}
                        </td>
                        <td
                          className={`py-3 px-3 text-right ${textMutedClass}`}
                        >
                          {formatRupiah(trx.totalModal)}
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-indigo-600 dark:text-indigo-400">
                          {formatRupiah(trx.totalLaba)}
                        </td>
                        <td className="py-3 pl-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleOpenReceipt(trx)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${surfaceSubtleClass} hover:border-emerald-500 hover:text-emerald-600`}
                          >
                            <Receipt size={13} /> Struk
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bagian Peringatan Produk Stok Kritis (<= 12) */}
      {(activeSubMenu === "SEMUA" || activeSubMenu === "KRITIS") && (
        <div className={`p-4 rounded-2xl border shadow-xs ${surfaceClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                <PackageSearch size={18} />
              </div>
              <div>
                <h2 className="font-extrabold text-sm">
                  Daftar Produk Peringatan Stok Kritis (≤ 12)
                </h2>
                <p className={`text-[11px] mt-0.5 ${textMutedClass}`}>
                  Diurutkan dari sisa stok fisik paling sedikit agar prioritas
                  restock barang langsung terlihat.
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold text-xs tabular-nums">
              {criticalProducts.length} Produk Perlu Restock
            </span>
          </div>

          {criticalProducts.length === 0 ? (
            <div
              className={`p-6 rounded-xl border text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 ${surfaceSubtleClass}`}
            >
              Seluruh stok produk dalam kondisi aman (semua item di atas 12
              unit).
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse tabular-nums">
                <thead>
                  <tr
                    className={`border-b text-[11px] uppercase ${
                      darkMode
                        ? "border-[#2A2F37] text-slate-400"
                        : "border-slate-200 text-slate-500"
                    }`}
                  >
                    <th className="py-2.5 pr-3">Produk</th>
                    <th className="py-2.5 px-3">Kategori</th>
                    <th className="py-2.5 px-3 text-right">
                      Harga Modal (HPP)
                    </th>
                    <th className="py-2.5 px-3 text-right">Stok Sistem</th>
                    <th className="py-2.5 px-3 text-right">Sisa Stok Fisik</th>
                    <th className="py-2.5 px-3">Tingkat Urgensi</th>
                    {typeof onOpenRestock === "function" && (
                      <th className="py-2.5 pl-3 text-center">
                        Tindakan Cepat
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#252A32]">
                  {criticalProducts.map((p) => {
                    const sisaFisik = getStokFisik(p);
                    const stokSistem = getStokSistem(p);
                    const satuan = p.satuan || "pcs";
                    return (
                      <tr
                        key={p.id || p.kodeBarang || p.namaBarang}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                      >
                        <td className="py-3 pr-3">
                          {p.kodeBarang && (
                            <span
                              className={`inline-block font-mono text-[10px] font-bold px-1.5 py-0.5 rounded mr-1.5 ${surfaceSubtleClass} ${textMutedClass}`}
                            >
                              {p.kodeBarang}
                            </span>
                          )}
                          <span className="font-bold">{p.namaBarang}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${surfaceSubtleClass}`}
                          >
                            {p.category?.nama || "-"}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          {formatRupiah(getHargaModal(p))} / {satuan}
                        </td>
                        <td className="py-3 px-3 text-right">
                          {stokSistem} {satuan}
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-amber-600 dark:text-amber-400">
                          {sisaFisik} {satuan}
                        </td>
                        <td className="py-3 px-3">
                          {sisaFisik === 0 ? (
                            <span className="px-2.5 py-1 rounded-lg bg-red-600/20 text-red-600 dark:text-red-400 font-bold text-[11px]">
                              Stok Habis (0)
                            </span>
                          ) : sisaFisik <= 5 ? (
                            <span className="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-600 dark:text-red-400 font-bold text-[11px]">
                              Sangat Kritis (≤ 5)
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold text-[11px]">
                              Menipis (≤ 12)
                            </span>
                          )}
                        </td>
                        {typeof onOpenRestock === "function" && (
                          <td className="py-3 pl-3 text-center">
                            <button
                              type="button"
                              onClick={() => onOpenRestock(p)}
                              className="min-h-[34px] px-3 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 font-bold inline-flex items-center gap-1 transition cursor-pointer"
                            >
                              <PlusCircle size={14} /> + Stok
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal Struk Cadangan saat dibuka dari Riwayat Transaksi */}
      {previewReceipt && (
        <ReceiptModal
          lastReceipt={previewReceipt}
          onClose={() => setPreviewReceipt(null)}
        />
      )}
    </div>
  );
}
