import React, { useState } from "react";
import {
  Search,
  Plus,
  PlusCircle,
  Pencil,
  Trash2,
  PackageSearch,
  AlertTriangle,
  Scale,
  Boxes,
} from "lucide-react";
import ProductPhoto from "../components/ProductPhoto";
import api from "../services/api";

export default function InventoryPage({
  isSuperAdmin,
  products,
  setProducts,
  categories,
  fetchAllData,
  onOpenRestock,
  onOpenEdit,
  handleDeleteProduct,
  handleSelectImageFile,
  darkMode,
  ui,
}) {
  const [searchInv, setSearchInv] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    kodeBarang: "",
    namaBarang: "",
    categoryId: categories[0]?.id || 1,
    satuan: "Pcs",
    stokSistem: 0,
    stokFisik: 0,
    hpp: 0,
    hargaJual: 0,
    imageUrl: "",
  });

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const kodeClean = newProduct.kodeBarang.trim().toUpperCase();
    try {
      await api.post("/products", newProduct);
      await fetchAllData();
      if (newProduct.imageUrl) {
        setProducts((prev) =>
          prev.map((p) =>
            p.kodeBarang === kodeClean
              ? { ...p, imageUrl: newProduct.imageUrl }
              : p,
          ),
        );
      }
    } catch {
      const catObj =
        categories.find((c) => c.id === Number(newProduct.categoryId)) ||
        categories[0];
      setProducts((prev) => [
        ...prev,
        {
          id: Date.now(),
          kodeBarang: kodeClean,
          namaBarang: newProduct.namaBarang,
          satuan: newProduct.satuan,
          stokSistem: Number(newProduct.stokSistem),
          stokFisik: Number(newProduct.stokFisik),
          hpp: Number(newProduct.hpp),
          hargaJual: Number(newProduct.hargaJual),
          imageUrl: newProduct.imageUrl || "",
          categoryId: catObj.id,
          category: catObj,
        },
      ]);
    }
    setShowAddForm(false);
    setNewProduct({
      kodeBarang: "",
      namaBarang: "",
      categoryId: categories[0]?.id || 1,
      satuan: "Pcs",
      stokSistem: 0,
      stokFisik: 0,
      hpp: 0,
      hargaJual: 0,
      imageUrl: "",
    });
  };

  const filteredInvProducts = products.filter(
    (p) =>
      p.namaBarang.toLowerCase().includes(searchInv.toLowerCase()) ||
      p.kodeBarang.toLowerCase().includes(searchInv.toLowerCase()),
  );

  const totalKritis = products.filter((p) => p.stokFisik <= 12).length;
  const totalSelisih = products.filter(
    (p) => p.stokFisik !== p.stokSistem,
  ).length;

  return (
    <main className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-5">
      {/* Ringkasan Inventaris POS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between shadow-2xs ${ui.surface}`}
        >
          <div>
            <p className={`text-xs font-medium ${ui.textMuted}`}>
              Total Katalog Aktif
            </p>
            <p className="text-2xl font-extrabold mt-0.5">
              {products.length} SKU
            </p>
          </div>
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center ${
              darkMode
                ? "bg-amber-500/15 text-amber-400"
                : "bg-slate-900/10 text-slate-800"
            }`}
          >
            <Boxes size={20} />
          </div>
        </div>

        <div
          className={`p-4 rounded-2xl border flex items-center justify-between shadow-2xs ${ui.surface}`}
        >
          <div>
            <p className={`text-xs font-medium ${ui.textMuted}`}>
              Perlu Restock (≤ 12)
            </p>
            <p className="text-2xl font-extrabold text-amber-500 mt-0.5">
              {totalKritis} Item
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <AlertTriangle size={20} />
          </div>
        </div>

        <div
          className={`p-4 rounded-2xl border flex items-center justify-between shadow-2xs ${ui.surface}`}
        >
          <div>
            <p className={`text-xs font-medium ${ui.textMuted}`}>
              Selisih Stock Opname
            </p>
            <p className="text-2xl font-extrabold text-emerald-500 mt-0.5">
              {totalSelisih} Item
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <Scale size={20} />
          </div>
        </div>
      </div>

      {/* Kontainer Tabel & Manajemen Produk */}
      <div className={`rounded-2xl border p-5 shadow-xs ${ui.surface}`}>
        <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                darkMode
                  ? "bg-amber-500/15 text-amber-400"
                  : "bg-emerald-600/10 text-emerald-700"
              }`}
            >
              <PackageSearch size={20} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">
                {isSuperAdmin
                  ? "Manajemen Stok, Foto & Harga Produk"
                  : "Daftar Stok & Harga Eceran"}
              </h2>
              <p className={`text-xs mt-0.5 ${ui.textMuted}`}>
                {isSuperAdmin
                  ? "Klik Edit pada baris produk untuk mengganti foto, harga jual/HPP, atau penyesuaian stok opname."
                  : "Mode Kasir (Lihat Saja): hubungi Super Admin untuk perubahan harga atau penambahan stok."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search
                className={`absolute left-3.5 top-3.5 ${ui.textMuted}`}
                size={16}
              />
              <input
                type="text"
                placeholder="Cari nama atau kode SKU..."
                value={searchInv}
                onChange={(e) => setSearchInv(e.target.value)}
                className={`w-full min-h-[44px] pl-10 pr-3 rounded-xl border text-sm focus:outline-none ${ui.inputBg}`}
              />
            </div>
            {isSuperAdmin && (
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition duration-150 ${ui.accentBtn}`}
              >
                <Plus size={16} />{" "}
                {showAddForm ? "Tutup Form" : "Tambah Barang Baru"}
              </button>
            )}
          </div>
        </div>

        {isSuperAdmin && showAddForm && (
          <form
            onSubmit={handleAddProduct}
            className={`p-5 rounded-2xl border mb-6 ${ui.surfaceSubtle}`}
          >
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-extrabold text-sm">Input Produk Baru</h3>
              <span className={`text-[11px] font-mono ${ui.textMuted}`}>
                * Wajib diisi
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1.5">
                  Kode Barang *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ATK-032"
                  value={newProduct.kodeBarang}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, kodeBarang: e.target.value })
                  }
                  className={`w-full min-h-[42px] px-3 rounded-xl border font-mono ${ui.inputBg}`}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-semibold mb-1.5">
                  Nama Barang *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nama produk lengkap"
                  value={newProduct.namaBarang}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, namaBarang: e.target.value })
                  }
                  className={`w-full min-h-[42px] px-3 rounded-xl border ${ui.inputBg}`}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1.5">Satuan *</label>
                <input
                  type="text"
                  required
                  value={newProduct.satuan}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, satuan: e.target.value })
                  }
                  className={`w-full min-h-[42px] px-3 rounded-xl border ${ui.inputBg}`}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1.5">Kategori</label>
                <select
                  value={newProduct.categoryId}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, categoryId: e.target.value })
                  }
                  className={`w-full min-h-[42px] px-3 rounded-xl border ${ui.inputBg}`}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nama}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1.5">Stok Awal</label>
                <input
                  type="number"
                  min="0"
                  value={newProduct.stokFisik}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      stokFisik: e.target.value,
                      stokSistem: e.target.value,
                    })
                  }
                  className={`w-full min-h-[42px] px-3 rounded-xl border tabular-nums ${ui.inputBg}`}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1.5">
                  Harga Beli / HPP (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={newProduct.hpp}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, hpp: e.target.value })
                  }
                  className={`w-full min-h-[42px] px-3 rounded-xl border tabular-nums ${ui.inputBg}`}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1.5">
                  Harga Jual (Rp) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={newProduct.hargaJual}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, hargaJual: e.target.value })
                  }
                  className={`w-full min-h-[42px] px-3 rounded-xl border tabular-nums ${ui.inputBg}`}
                />
              </div>
              <div className="md:col-span-4">
                <label className="block font-semibold mb-1.5">
                  Foto Produk (Opsional — Pilih File atau Link URL)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleSelectImageFile(e.target.files?.[0], (base64Img) =>
                        setNewProduct({ ...newProduct, imageUrl: base64Img }),
                      )
                    }
                    className="text-xs file:mr-2.5 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:font-bold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
                  />
                  <input
                    type="text"
                    placeholder="Atau tempel URL / jalur /images/ATK-032.jpg"
                    value={newProduct.imageUrl}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, imageUrl: e.target.value })
                    }
                    className={`flex-1 min-w-[220px] min-h-[42px] px-3 rounded-xl border text-xs ${ui.inputBg}`}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-500/15">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className={`min-h-[40px] px-4 rounded-xl border text-xs font-semibold ${ui.surface}`}
              >
                Batal
              </button>
              <button
                type="submit"
                className={`min-h-[40px] px-5 rounded-xl text-xs font-bold ${ui.accentBtn}`}
              >
                Simpan Produk
              </button>
            </div>
          </form>
        )}

        <div
          className={`overflow-x-auto rounded-xl border ${
            darkMode ? "border-[#2A2F37]" : "border-slate-200/80"
          }`}
        >
          <table className="w-full text-left text-xs border-collapse tabular-nums">
            <thead className="sticky top-0 z-10">
              <tr
                className={`border-b text-[11px] uppercase tracking-wider font-bold ${ui.tableHead}`}
              >
                <th className="p-3.5">Produk</th>
                <th className="p-3.5">Kategori</th>
                {isSuperAdmin && <th className="p-3.5 text-right">HPP</th>}
                <th className="p-3.5 text-right">Harga Jual</th>
                <th className="p-3.5 text-right">Stok Sistem</th>
                <th className="p-3.5 text-right">Stok Fisik</th>
                <th className="p-3.5">Status</th>
                {isSuperAdmin && <th className="p-3.5 text-center">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {filteredInvProducts.map((p) => (
                <tr
                  key={p.id}
                  className={`border-b last:border-none transition duration-150 ${ui.tableRow}`}
                >
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <ProductPhoto
                        product={p}
                        darkMode={darkMode}
                        size="thumb"
                      />
                      <div>
                        <span
                          className={`inline-block font-mono text-[10px] font-bold px-1.5 py-0.5 rounded mb-0.5 ${ui.surfaceSubtle} ${ui.textMuted}`}
                        >
                          {p.kodeBarang}
                        </span>
                        <span className="font-bold text-sm block">
                          {p.namaBarang}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${ui.surfaceSubtle}`}
                    >
                      {p.category?.nama}
                    </span>
                  </td>
                  {isSuperAdmin && (
                    <td className={`p-3.5 text-right ${ui.textMuted}`}>
                      Rp {Number(p.hpp).toLocaleString("id-ID")}
                    </td>
                  )}
                  <td
                    className={`p-3.5 text-right font-extrabold ${ui.priceText}`}
                  >
                    Rp {Number(p.hargaJual).toLocaleString("id-ID")}
                  </td>
                  <td className="p-3.5 text-right">
                    {p.stokSistem} {p.satuan}
                  </td>
                  <td className="p-3.5 text-right font-extrabold">
                    {p.stokFisik} {p.satuan}
                  </td>
                  <td className="p-3.5">
                    {p.stokFisik <= 12 ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/15 text-red-500 font-bold text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        Stok Kritis
                      </span>
                    ) : p.stokFisik < p.stokSistem ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-500 font-bold text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        Selisih ({p.stokFisik - p.stokSistem})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 font-bold text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Sesuai
                      </span>
                    )}
                  </td>
                  {isSuperAdmin && (
                    <td className="p-3.5">
                      <div className="flex justify-center gap-1.5">
                        <button
                          onClick={() => onOpenRestock(p)}
                          className="min-h-[38px] px-3 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 font-bold flex items-center gap-1 transition"
                        >
                          <PlusCircle size={14} /> + Stok
                        </button>
                        <button
                          onClick={() => onOpenEdit(p)}
                          className="min-h-[38px] px-3 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25 font-bold flex items-center gap-1 transition"
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p)}
                          className="min-h-[38px] w-9 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 flex items-center justify-center transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
