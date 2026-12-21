import React from 'react';
import { X } from 'lucide-react';
import ProductPhoto from './ProductPhoto';

export function RestockModal({
  restockTarget,
  onClose,
  onSubmit,
  jumlahTambahStok,
  setJumlahTambahStok,
  restockMode,
  setRestockMode,
  ui,
}) {
  if (!restockTarget) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <form
        onSubmit={onSubmit}
        className={`rounded-xl border max-w-md w-full p-6 space-y-4 ${ui.surface}`}
      >
        <div className="flex justify-between items-center border-b pb-3 border-slate-200/20">
          <div>
            <h3 className="font-bold text-base">+ Tambah Stok Barang</h3>
            <p className={`text-xs ${ui.textMuted}`}>
              {restockTarget.kodeBarang} — {restockTarget.namaBarang}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">
              Jumlah Stok Masuk ({restockTarget.satuan}) *
            </label>
            <input
              type="number"
              min="1"
              required
              autoFocus
              value={jumlahTambahStok}
              onChange={(e) => setJumlahTambahStok(e.target.value)}
              className={`w-full min-h-[46px] px-3 rounded-lg border text-base font-bold tabular-nums ${ui.inputBg}`}
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Target Penambahan</label>
            <select
              value={restockMode}
              onChange={(e) => setRestockMode(e.target.value)}
              className={`w-full min-h-[44px] px-3 rounded-lg border ${ui.inputBg}`}
            >
              <option value="keduanya">Stok Sistem & Stok Fisik (Kulakan Baru)</option>
              <option value="fisik_saja">Stok Fisik Saja (Penyesuaian Opname)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className={`min-h-[44px] px-4 rounded-lg border text-xs ${ui.surface}`}
          >
            Batal
          </button>
          <button type="submit" className={`min-h-[44px] px-5 rounded-lg text-xs ${ui.accentBtn}`}>
            Simpan Stok
          </button>
        </div>
      </form>
    </div>
  );
}

export function EditProductModal({
  editingProduct,
  setEditingProduct,
  onClose,
  onSubmit,
  handleSelectImageFile,
  darkMode,
  ui,
}) {
  if (!editingProduct) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <form
        onSubmit={onSubmit}
        className={`rounded-xl border max-w-md w-full p-6 space-y-4 ${ui.surface}`}
      >
        <div className="flex justify-between items-center border-b pb-3 border-slate-200/20">
          <h3 className="font-bold text-base">
            Edit Produk & Foto ({editingProduct.kodeBarang})
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Nama Barang</label>
            <input
              type="text"
              required
              value={editingProduct.namaBarang}
              onChange={(e) =>
                setEditingProduct({ ...editingProduct, namaBarang: e.target.value })
              }
              className={`w-full min-h-[44px] px-3 rounded-lg border ${ui.inputBg}`}
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">
              Foto Produk (Upload File atau Link URL)
            </label>
            <div className="flex items-center gap-3">
              <ProductPhoto product={editingProduct} darkMode={darkMode} size="thumb" />
              <div className="flex-1 space-y-1.5">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleSelectImageFile(e.target.files?.[0], (base64Img) =>
                      setEditingProduct({ ...editingProduct, imageUrl: base64Img })
                    )
                  }
                  className="block w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
                />
                <input
                  type="text"
                  placeholder={`Atau /images/${editingProduct.kodeBarang}.jpg`}
                  value={editingProduct.imageUrl || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                  }
                  className={`w-full min-h-[36px] px-2.5 rounded-lg border text-xs ${ui.inputBg}`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Harga Beli / HPP (Rp)</label>
              <input
                type="number"
                min="0"
                required
                value={editingProduct.hpp}
                onChange={(e) => setEditingProduct({ ...editingProduct, hpp: e.target.value })}
                className={`w-full min-h-[44px] px-3 rounded-lg border tabular-nums ${ui.inputBg}`}
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Harga Jual (Rp)</label>
              <input
                type="number"
                min="0"
                required
                value={editingProduct.hargaJual}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, hargaJual: e.target.value })
                }
                className={`w-full min-h-[44px] px-3 rounded-lg border font-bold tabular-nums ${ui.inputBg}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Stok Sistem</label>
              <input
                type="number"
                min="0"
                required
                value={editingProduct.stokSistem}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, stokSistem: e.target.value })
                }
                className={`w-full min-h-[44px] px-3 rounded-lg border tabular-nums ${ui.inputBg}`}
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Stok Fisik</label>
              <input
                type="number"
                min="0"
                required
                value={editingProduct.stokFisik}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, stokFisik: e.target.value })
                }
                className={`w-full min-h-[44px] px-3 rounded-lg border tabular-nums ${ui.inputBg}`}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className={`min-h-[44px] px-4 rounded-lg border text-xs ${ui.surface}`}
          >
            Batal
          </button>
          <button type="submit" className={`min-h-[44px] px-5 rounded-lg text-xs ${ui.accentBtn}`}>
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
