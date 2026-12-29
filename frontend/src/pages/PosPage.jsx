import React, { useState, useEffect, useRef } from "react";
import {
  ShoppingCart,
  Search,
  Receipt,
  Minus,
  Plus,
  Tag,
  Percent,
  Banknote,
  QrCode,
  Building2,
} from "lucide-react";
import ProductPhoto from "../components/ProductPhoto";
import QrisDinamisModal from "../components/QrisDinamisModal";
import api from "../services/api";

export default function PosPage({
  currentUser,
  products,
  setProducts,
  categories,
  setTransactions,
  setLastReceipt,
  hasOpenModal,
  fetchAllData,
  darkMode,
  ui,
}) {
  const [searchPos, setSearchPos] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [cart, setCart] = useState([]);
  const [discountType, setDiscountType] = useState("NOMINAL");
  const [discountValue, setDiscountValue] = useState("");
  const [taxEnabled, setTaxEnabled] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("TUNAI");
  const [uangKonsumen, setUangKonsumen] = useState("");
  const [showQrisModal, setShowQrisModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedInfo, setCopiedInfo] = useState("");

  const searchInputRef = useRef(null);
  const cashInputRef = useRef(null);

  const subtotalBelanja = cart.reduce(
    (sum, item) => sum + Number(item.hargaJual) * item.qty,
    0,
  );
  const rawDisc = Number(discountValue) || 0;
  const nilaiDiskon =
    discountType === "PERCENT"
      ? Math.min(
          subtotalBelanja,
          Math.round((subtotalBelanja * Math.min(rawDisc, 100)) / 100),
        )
      : Math.min(subtotalBelanja, Math.max(0, rawDisc));
  const setelahDiskon = Math.max(0, subtotalBelanja - nilaiDiskon);
  const nilaiPajak = taxEnabled ? Math.round(setelahDiskon * 0.11) : 0;
  const grandTotal = setelahDiskon + nilaiPajak;

  const nominalBayar =
    paymentMethod === "TUNAI" ? Number(uangKonsumen) || 0 : grandTotal;
  const selisihBayar = nominalBayar - grandTotal;
  const isCheckoutReady =
    cart.length > 0 &&
    (paymentMethod !== "TUNAI" ||
      (uangKonsumen !== "" && nominalBayar >= grandTotal));

  const addToCart = (product) => {
    if (product.stokFisik <= 0) return;
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      if (existing.qty + 1 > product.stokFisik) return;
      setCart(
        cart.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        ),
      );
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const updateCartQty = (productId, delta) => {
    const product = products.find((p) => p.id === productId);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== productId) return item;
          const nextQty = item.qty + delta;
          if (nextQty > (product?.stokFisik ?? 0)) return item;
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0),
    );
  };

  // Fungsi utama untuk menyimpan transaksi ke database & membuka struk
  const executeCheckout = async () => {
    if (!isCheckoutReady || isSubmitting) return;

    setIsSubmitting(true);

    const isQrisPayment = paymentMethod === "QRIS";
    const recordedPaymentMethod =
      paymentMethod === "TRANSFER" ? "TRANSFER (Mandiri)" : paymentMethod;

    const receiptPayload = {
      noNota: `TRX-${Date.now().toString().slice(-8)}`,
      kasirName: currentUser.nama,
      paymentMethod: recordedPaymentMethod,
      subtotalHarga: subtotalBelanja,
      diskon: nilaiDiskon,
      pajak: nilaiPajak,
      totalHarga: grandTotal,
      uangBayar: nominalBayar,
      uangKembali: paymentMethod === "TUNAI" ? nominalBayar - grandTotal : 0,
      createdAt: new Date().toISOString(),
      autoPrint: isQrisPayment,
      details: cart.map((item, idx) => ({
        id: idx + 1,
        qty: item.qty,
        hargaSatuan: Number(item.hargaJual),
        subTotal: Number(item.hargaJual) * item.qty,
        product: { namaBarang: item.namaBarang, satuan: item.satuan },
      })),
    };

    try {
      const res = await api.post("/transactions", {
        cart,
        uangBayar: nominalBayar,
        kasirName: currentUser.nama,
        paymentMethod: recordedPaymentMethod,
        subtotalHarga: subtotalBelanja,
        diskon: nilaiDiskon,
        pajak: nilaiPajak,
        totalHarga: grandTotal,
      });
      setLastReceipt({
        ...receiptPayload,
        noNota: res.data.transaction?.noNota || receiptPayload.noNota,
        stockChanges: res.data.stockChanges || [],
        autoPrint: isQrisPayment,
      });
      await fetchAllData();
    } catch {
      const stockChanges = [];
      setProducts((prev) =>
        prev.map((p) => {
          const sold = cart.find((c) => c.id === p.id);
          if (!sold) return p;
          const nextFisik = Math.max(0, p.stokFisik - sold.qty);
          stockChanges.push({
            id: p.id,
            namaBarang: p.namaBarang,
            qtyTerjual: sold.qty,
            sisaStokFisik: nextFisik,
            satuan: p.satuan,
          });
          return {
            ...p,
            stokSistem: Math.max(0, p.stokSistem - sold.qty),
            stokFisik: nextFisik,
          };
        }),
      );
      setTransactions((prev) => [
        { id: Date.now(), ...receiptPayload },
        ...prev,
      ]);
      setLastReceipt({
        ...receiptPayload,
        stockChanges,
        autoPrint: isQrisPayment,
      });
    } finally {
      setIsSubmitting(false);
    }

    setShowQrisModal(false);
    setCart([]);
    setUangKonsumen("");
    setDiscountValue("");
  };

  // Handler saat tombol "Selesaikan & Cetak Struk" atau F8 ditekan
  const handleCheckout = async () => {
    if (!isCheckoutReady) return;

    // Jika metode pembayaran QRIS, tampilkan pop-up QRIS Dinamis terlebih dahulu
    if (paymentMethod === "QRIS") {
      setShowQrisModal(true);
      return;
    }

    // Jika Tunai atau Transfer, langsung simpan transaksi & tampilkan struk
    await executeCheckout();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showQrisModal) {
        if (e.key === "Escape" && !isSubmitting) {
          e.preventDefault();
          setShowQrisModal(false);
        } else if ((e.key === "Enter" || e.key === "F8") && !isSubmitting) {
          e.preventDefault();
          executeCheckout();
        }
        return;
      }

      if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === "F4") {
        e.preventDefault();
        setPaymentMethod("TUNAI");
        setTimeout(() => {
          cashInputRef.current?.focus();
          cashInputRef.current?.select();
        }, 30);
      } else if (e.key === "F8") {
        e.preventDefault();
        if (isCheckoutReady) {
          handleCheckout();
        } else if (cart.length > 0 && paymentMethod === "TUNAI") {
          cashInputRef.current?.focus();
        }
      } else if (
        e.key === "Escape" &&
        !hasOpenModal &&
        document.activeElement === searchInputRef.current &&
        searchPos
      ) {
        setSearchPos("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const filteredPosProducts = products.filter((p) => {
    const matchCat =
      selectedCategory === "Semua" || p.category?.nama === selectedCategory;
    const matchSearch =
      p.namaBarang.toLowerCase().includes(searchPos.toLowerCase()) ||
      p.kodeBarang.toLowerCase().includes(searchPos.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
      {/* Kiri: Katalog Produk */}
      <section className="flex-1 flex flex-col p-4 lg:p-5 overflow-hidden">
        {/* Bilah Pencarian & Filter Kategori Modern */}
        <div
          className={`p-3 rounded-2xl border mb-4 shrink-0 flex flex-col sm:flex-row gap-2.5 shadow-sm ${ui.surface}`}
        >
          <div className="relative flex-1">
            <Search
              className={`absolute left-3.5 top-3.5 ${ui.textMuted}`}
              size={17}
            />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Cari nama barang atau kode SKU..."
              value={searchPos}
              onChange={(e) => setSearchPos(e.target.value)}
              className={`w-full min-h-[44px] pl-10 pr-16 rounded-xl border text-sm focus:outline-none transition duration-150 ${ui.inputBg}`}
            />
            <kbd
              className={`absolute right-2.5 top-2.5 px-2 py-1 text-[11px] font-mono font-semibold rounded-md border ${ui.badgeKbd}`}
            >
              F2
            </kbd>
          </div>

          <div
            className={`flex items-center gap-1 p-1 rounded-xl border overflow-x-auto ${
              darkMode
                ? "bg-[#121417]/70 border-[#2A2F37]"
                : "bg-slate-100/90 border-slate-200/80"
            }`}
          >
            {["Semua", ...categories.map((c) => c.nama)].map((catName) => {
              const active = selectedCategory === catName;
              return (
                <button
                  key={catName}
                  onClick={() => setSelectedCategory(catName)}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all duration-150 ${
                    active
                      ? `${ui.accentPill} shadow-sm`
                      : `${ui.textMuted} hover:opacity-100`
                  }`}
                >
                  {catName}
                </button>
              );
            })}
          </div>
        </div>

        {/* Info Jumlah Item Terfilter */}
        <div className="flex items-center justify-between px-1 mb-2.5 shrink-0">
          <span className={`text-xs font-medium ${ui.textMuted}`}>
            Menampilkan{" "}
            <strong className="font-mono">{filteredPosProducts.length}</strong>{" "}
            produk tersedia
          </span>
          <span className={`text-[11px] font-mono ${ui.textMuted}`}>
            Klik kartu untuk masuk struk
          </span>
        </div>

        {/* Grid Katalog Kartu POS */}
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5 pb-2">
            {filteredPosProducts.map((p) => {
              const inCart = cart.find((c) => c.id === p.id);
              const outOfStock = p.stokFisik <= 0;
              const lowStock = p.stokFisik > 0 && p.stokFisik <= 12;

              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => addToCart(p)}
                  disabled={outOfStock}
                  className={`group text-left rounded-2xl border p-3 flex flex-col justify-between transition-all duration-150 ease-out active:scale-[0.98] ${
                    outOfStock
                      ? `${ui.surface} opacity-45 cursor-not-allowed`
                      : inCart
                        ? `${ui.cardActive} shadow-md ring-1 ${
                            darkMode
                              ? "ring-amber-400/50"
                              : "ring-emerald-500/40"
                          }`
                        : `${ui.surface} ${ui.cardHover} hover:-translate-y-0.5 hover:shadow-md`
                  }`}
                >
                  <div>
                    <div className="relative">
                      <ProductPhoto
                        product={p}
                        darkMode={darkMode}
                        size="card"
                      />
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold backdrop-blur-md ${
                          darkMode
                            ? "bg-black/65 text-slate-200 border border-white/10"
                            : "bg-white/90 text-slate-700 border border-slate-200/80 shadow-xs"
                        }`}
                      >
                        {p.kodeBarang}
                      </span>
                      {inCart && (
                        <span
                          className={`absolute top-2 right-2 min-w-[28px] h-7 px-2 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center tabular-nums shadow-sm ${
                            darkMode
                              ? "bg-amber-500 text-[#121417]"
                              : "bg-emerald-600 text-white"
                          }`}
                        >
                          {inCart.qty}x
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-[10px] font-semibold uppercase tracking-wider mt-2.5 ${ui.textMuted}`}
                    >
                      {p.category?.nama}
                    </p>
                    <h3 className="font-bold text-[13px] leading-snug line-clamp-2 mt-0.5">
                      {p.namaBarang}
                    </h3>
                  </div>

                  <div
                    className={`mt-3 pt-2.5 border-t flex items-center justify-between gap-1 ${
                      darkMode ? "border-[#252A32]" : "border-slate-100"
                    }`}
                  >
                    <span
                      className={`font-extrabold text-sm tabular-nums ${ui.priceText}`}
                    >
                      Rp {Number(p.hargaJual).toLocaleString("id-ID")}
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tabular-nums ${
                        outOfStock
                          ? "bg-red-500/15 text-red-500"
                          : lowStock
                            ? "bg-amber-500/15 text-amber-500"
                            : darkMode
                              ? "bg-white/5 text-slate-400"
                              : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {outOfStock ? "Habis" : `${p.stokFisik} ${p.satuan}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Kanan: Keranjang & Pembayaran */}
      <aside
        className={`w-full lg:w-[440px] xl:w-[470px] border-t lg:border-t-0 lg:border-l flex flex-col shrink-0 shadow-lg ${ui.surface}`}
      >
        {/* Header Panel Struk */}
        <div
          className={`px-4 py-3.5 border-b flex items-center justify-between ${
            darkMode
              ? "border-[#2A2F37] bg-[#16191E]"
              : "border-[#E2E6EC] bg-slate-50/80"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                darkMode
                  ? "bg-amber-500/15 text-amber-400"
                  : "bg-emerald-600/10 text-emerald-700"
              }`}
            >
              <Receipt size={17} />
            </div>
            <div>
              <h2 className="font-extrabold text-sm leading-none">
                Struk & Pembayaran
              </h2>
              <p className={`text-[11px] mt-1 ${ui.textMuted}`}>
                Kasir:{" "}
                <strong className="font-semibold">{currentUser.nama}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border tabular-nums ${ui.surfaceSubtle}`}
            >
              {cart.reduce((s, i) => s + i.qty, 0)} item
            </span>

            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCart([]);
                  setUangKonsumen("");
                  setDiscountValue("");
                }}
                className="min-h-[34px] px-2.5 rounded-lg text-xs font-bold text-red-500 hover:bg-red-500/10 transition duration-150"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Daftar Item Keranjang */}
        <div className="flex-1 overflow-y-auto px-4 py-2">
          {cart.length === 0 ? (
            <div
              className={`h-full flex flex-col items-center justify-center text-center py-10 ${ui.textMuted}`}
            >
              <div
                className={`w-14 h-14 rounded-2xl border flex items-center justify-center mb-3 ${ui.surfaceSubtle}`}
              >
                <ShoppingCart size={24} className="opacity-50" />
              </div>
              <p className="text-sm font-bold">Keranjang masih kosong</p>
              <p className="text-xs mt-1 max-w-[240px]">
                Pilih produk di katalog kiri atau tekan{" "}
                <kbd
                  className={`px-1.5 py-0.5 rounded border font-mono text-[10px] ${ui.badgeKbd}`}
                >
                  F2
                </kbd>{" "}
                untuk mencari cepat
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className={`py-3 flex items-center justify-between gap-2.5 border-b last:border-none ${
                  darkMode ? "border-[#252A32]" : "border-slate-100"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate">
                    {item.namaBarang}
                  </p>
                  <p
                    className={`text-[11px] tabular-nums mt-0.5 ${ui.textMuted}`}
                  >
                    Rp {Number(item.hargaJual).toLocaleString("id-ID")} /{" "}
                    {item.satuan}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.id, -1)}
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center transition duration-150 ${ui.surfaceSubtle} hover:border-red-500 hover:text-red-500`}
                    aria-label="Kurangi jumlah"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center font-mono text-xs font-extrabold tabular-nums">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.id, 1)}
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center transition duration-150 ${ui.surfaceSubtle} hover:border-emerald-500 hover:text-emerald-500`}
                    aria-label="Tambah jumlah"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="w-24 text-right font-extrabold text-xs tabular-nums shrink-0">
                  Rp{" "}
                  {(Number(item.hargaJual) * item.qty).toLocaleString("id-ID")}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Dock Ringkasan & Pembayaran */}
        <div
          className={`p-4 border-t space-y-3 ${
            darkMode
              ? "border-[#2A2F37] bg-[#16191E]"
              : "border-[#E2E6EC] bg-[#F8FAFC]"
          }`}
        >
          {/* Diskon & Pajak */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                className={`flex items-center gap-1 text-[11px] font-semibold mb-1 ${ui.textMuted}`}
              >
                <Tag size={12} /> Diskon (
                {discountType === "PERCENT" ? "%" : "Rp"})
              </label>
              <div className="flex">
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  disabled={cart.length === 0}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className={`w-full min-h-[40px] px-2.5 rounded-l-xl border text-xs font-bold tabular-nums focus:outline-none ${ui.inputBg}`}
                />
                <button
                  type="button"
                  onClick={() => {
                    setDiscountType(
                      discountType === "NOMINAL" ? "PERCENT" : "NOMINAL",
                    );
                    setDiscountValue("");
                  }}
                  className={`px-2.5 min-h-[40px] rounded-r-xl border-y border-r text-xs font-mono font-bold ${ui.surfaceSubtle}`}
                  title="Ganti tipe diskon (Rupiah / Persen)"
                >
                  {discountType === "PERCENT" ? "%" : "Rp"}
                </button>
              </div>
            </div>

            <div>
              <label
                className={`flex items-center gap-1 text-[11px] font-semibold mb-1 ${ui.textMuted}`}
              >
                <Percent size={12} /> Pajak PPN (11%)
              </label>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setTaxEnabled(!taxEnabled)}
                className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-bold flex items-center justify-between transition duration-150 ${
                  taxEnabled
                    ? darkMode
                      ? "border-amber-500 bg-amber-500/15 text-amber-300"
                      : "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : `${ui.surface} ${ui.textMuted}`
                }`}
              >
                <span>{taxEnabled ? "PPN 11% Aktif" : "Tanpa Pajak"}</span>
                <span className="font-mono">{taxEnabled ? "ON" : "OFF"}</span>
              </button>
            </div>
          </div>

          {/* Kartu Display Total Tagihan */}
          <div
            className={`p-3 rounded-xl border space-y-1.5 text-xs tabular-nums ${
              darkMode
                ? "bg-[#121417] border-[#2A2F37]"
                : "bg-white border-slate-200/90 shadow-2xs"
            }`}
          >
            <div className={`flex justify-between ${ui.textMuted}`}>
              <span>Subtotal</span>
              <span>Rp {subtotalBelanja.toLocaleString("id-ID")}</span>
            </div>
            {nilaiDiskon > 0 && (
              <div className="flex justify-between text-emerald-500 font-semibold">
                <span>Diskon</span>
                <span>- Rp {nilaiDiskon.toLocaleString("id-ID")}</span>
              </div>
            )}
            {taxEnabled && (
              <div className={`flex justify-between ${ui.textMuted}`}>
                <span>PPN (11%)</span>
                <span>+ Rp {nilaiPajak.toLocaleString("id-ID")}</span>
              </div>
            )}
            <div
              className={`flex justify-between items-center pt-2 border-t font-extrabold ${
                darkMode ? "border-[#2A2F37]" : "border-slate-100"
              }`}
            >
              <span className="text-xs uppercase tracking-wider">
                Total Tagihan
              </span>
              <span
                className={`text-2xl font-black tracking-tight tabular-nums ${
                  darkMode ? "text-amber-400" : "text-[#111827]"
                }`}
              >
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          {/* Pilihan Metode Pembayaran */}
          <div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "TUNAI", label: "Tunai", icon: Banknote },
                { id: "QRIS", label: "QRIS", icon: QrCode },
                { id: "TRANSFER", label: "Transfer", icon: Building2 },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`min-h-[44px] rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-150 ${
                      active
                        ? darkMode
                          ? "bg-amber-500 text-[#121417] border-amber-500 shadow-sm"
                          : "bg-[#111827] text-white border-[#111827] shadow-sm"
                        : `${ui.surface} ${ui.textMuted}`
                    }`}
                  >
                    <Icon size={15} /> {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {paymentMethod === "TUNAI" && (
            <div className="space-y-2">
              <div className="relative">
                <input
                  ref={cashInputRef}
                  type="number"
                  min="0"
                  disabled={cart.length === 0}
                  placeholder="Uang tunai diterima (Rp)..."
                  value={uangKonsumen}
                  onChange={(e) => setUangKonsumen(e.target.value)}
                  className={`w-full min-h-[46px] pl-3 pr-14 rounded-xl border-2 text-right font-extrabold text-base tabular-nums focus:outline-none transition duration-150 ${ui.inputBg}`}
                />
                <kbd
                  className={`absolute left-2.5 top-2.5 px-1.5 py-1 text-[10px] font-mono rounded-md border ${ui.badgeKbd}`}
                >
                  F4
                </kbd>
              </div>

              {cart.length > 0 && (
                <div className="grid grid-cols-5 gap-1">
                  <button
                    type="button"
                    onClick={() => setUangKonsumen(String(grandTotal))}
                    className="min-h-[36px] rounded-lg border border-emerald-600/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold"
                  >
                    Pas
                  </button>
                  {[10000, 20000, 50000, 100000].map((nom) => (
                    <button
                      type="button"
                      key={nom}
                      onClick={() => setUangKonsumen(String(nom))}
                      className={`min-h-[36px] rounded-lg border text-[11px] font-mono font-semibold tabular-nums ${ui.surface}`}
                    >
                      {nom / 1000}k
                    </button>
                  ))}
                </div>
              )}

              <div
                className={`px-3.5 py-2.5 rounded-xl border flex justify-between items-center tabular-nums ${
                  cart.length === 0 || uangKonsumen === ""
                    ? `${ui.surface} ${ui.textMuted}`
                    : selisihBayar >= 0
                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                      : "bg-red-500/10 border-red-500/40 text-red-500"
                }`}
              >
                <span className="text-xs font-bold">
                  {cart.length === 0 || uangKonsumen === ""
                    ? "Kembalian"
                    : selisihBayar >= 0
                      ? "Uang Kembalian"
                      : "Kurang Bayar"}
                </span>
                <span className="text-base font-black">
                  {cart.length === 0 || uangKonsumen === ""
                    ? "Rp 0"
                    : `Rp ${Math.abs(selisihBayar).toLocaleString("id-ID")}`}
                </span>
              </div>
            </div>
          )}

          {paymentMethod === "QRIS" && (
            <div
              className={`p-3 rounded-xl border flex items-center gap-3 ${ui.surface}`}
            >
              <div className="w-14 h-14 rounded-lg bg-white p-1.5 border border-slate-200 flex items-center justify-center shrink-0">
                <QrCode size={42} className="text-[#111827]" />
              </div>
              <div className="text-xs">
                <p className="font-bold">QRIS Dinamis • Cetak Otomatis</p>
                <p className={ui.textMuted}>
                  NMID: ID1026475711903 — Arfan Hashif
                </p>
                <p className="text-emerald-500 font-bold mt-0.5 tabular-nums">
                  Nominal Pas: Rp {grandTotal.toLocaleString("id-ID")}
                </p>
              </div>
            </div>
          )}

          {paymentMethod === "TRANSFER" && (
            <div
              className={`p-3 rounded-xl border text-xs space-y-2.5 ${ui.surface}`}
            >
              <div className="flex items-center justify-between">
                <p className="font-bold">Transfer ke Rekening Toko</p>
                <span
                  className={`px-2.5 py-0.5 rounded-md font-bold text-[11px] ${
                    darkMode
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-slate-900 text-white"
                  }`}
                >
                  Bank Mandiri
                </span>
              </div>

              <div
                className={`p-2.5 rounded-lg border flex items-center justify-between ${ui.surfaceSubtle}`}
              >
                <div>
                  <p className="font-mono font-bold text-sm tracking-wide">
                    1310015617766
                  </p>
                  <p className={ui.textMuted}>
                    Bank Mandiri • a.n. E Setyadi Permana
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText("1310015617766");
                    setCopiedInfo("norek");
                    setTimeout(() => setCopiedInfo(""), 1500);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold shrink-0"
                >
                  {copiedInfo === "norek" ? "Tersalin!" : "Salin Norek"}
                </button>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <span className="text-emerald-500 font-bold tabular-nums">
                  Nominal Pas: Rp {grandTotal.toLocaleString("id-ID")}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(String(grandTotal));
                    setCopiedInfo("nominal");
                    setTimeout(() => setCopiedInfo(""), 1500);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${ui.surfaceSubtle}`}
                >
                  {copiedInfo === "nominal" ? "Tersalin!" : "Salin Nominal"}
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={!isCheckoutReady || isSubmitting}
            className={`w-full min-h-[52px] px-4 rounded-xl text-sm font-extrabold shadow-sm flex items-center justify-between transition duration-150 ${ui.accentBtn} disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <span>
              {paymentMethod === "QRIS"
                ? "Tampilkan QRIS & Bayar"
                : "Selesaikan & Cetak Struk"}
            </span>
            <kbd className="px-2 py-0.5 rounded-md bg-black/20 font-mono text-xs">
              F8
            </kbd>
          </button>
        </div>
      </aside>

      {/* Modal QRIS Dinamis sebelum struk otomatis tercetak */}
      <QrisDinamisModal
        isOpen={showQrisModal}
        totalTagihan={grandTotal}
        isProcessing={isSubmitting}
        qrisImagePath={`${import.meta.env.BASE_URL}images/qris-toko.jpeg`}
        merchantName="TOKO ARFAN HASHIF STATIONERY"
        nmid="ID1026475711903"
        rekeningTujuan="Mandiri: 1310015617766 (a.n. E Setyadi Permana)"
        onClose={() => setShowQrisModal(false)}
        onConfirmPaidAndPrint={executeCheckout}
      />
    </div>
  );
}
