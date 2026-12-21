import React, { useState, useEffect } from "react";
import { UserPlus, CheckCircle2 } from "lucide-react";
import api from "./services/api";
import { getUiTokens } from "./utils/theme";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  DEFAULT_USERS,
} from "./data/fallbackData";

// Komponen Global
import Navbar from "./components/Navbar";
import ReceiptModal from "./components/ReceiptModal";
import { RestockModal, EditProductModal } from "./components/InventoryModals";

// Halaman Menu Terpisah (.jsx masing-masing)
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PosPage from "./pages/PosPage";
import InventoryPage from "./pages/InventoryPage";
import LaporanPage from "./pages/LaporanPage";
import UsersPage from "./pages/UsersPage";

export default function App() {
  // Tema Pencahayaan (Light / Dark)
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("arfan_pos_theme") === "dark",
  );
  useEffect(() => {
    localStorage.setItem("arfan_pos_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const ui = getUiTokens(darkMode);

  // State Autentikasi & Navigasi Menu
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("arfan_pos_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [authView, setAuthView] = useState("login"); // "login" | "register"
  const [registeredBanner, setRegisteredBanner] = useState("");
  const [tab, setTab] = useState("pos");
  const [isOfflineDemo, setIsOfflineDemo] = useState(false);

  // State Data Utama Aplikasi
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [transactions, setTransactions] = useState([]);
  const [usersList, setUsersList] = useState(DEFAULT_USERS);

  // State Modal Global (Struk, Restock & Edit Produk)
  const [lastReceipt, setLastReceipt] = useState(null);
  const [restockTarget, setRestockTarget] = useState(null);
  const [jumlahTambahStok, setJumlahTambahStok] = useState("");
  const [restockMode, setRestockMode] = useState("keduanya");
  const [editingProduct, setEditingProduct] = useState(null);

  const isSuperAdmin = currentUser?.role === "SUPER_ADMIN";

  const fetchAllData = async () => {
    try {
      const requests = [
        api.get("/products"),
        api.get("/categories"),
        api.get("/transactions"),
      ];
      if (currentUser?.role === "SUPER_ADMIN") {
        requests.push(api.get("/users"));
      }

      const [prodRes, catRes, trxRes, usersRes] = await Promise.all(requests);
      setProducts(prodRes.data);
      setCategories(catRes.data);
      setTransactions(trxRes.data);
      if (usersRes) setUsersList(usersRes.data);
      setIsOfflineDemo(false);
    } catch {
      setIsOfflineDemo(true);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchAllData();
    }
  }, [currentUser]);

  // Shortcut Escape untuk menutup modal aktif atau kembali dari halaman daftar
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        if (!currentUser && authView === "register") {
          setAuthView("login");
        } else if (lastReceipt) {
          setLastReceipt(null);
        } else if (restockTarget) {
          setRestockTarget(null);
        } else if (editingProduct) {
          setEditingProduct(null);
        }
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [currentUser, authView, lastReceipt, restockTarget, editingProduct]);

  const handleLoginSuccess = (loggedUser, offline = false) => {
    setCurrentUser(loggedUser);
    setIsOfflineDemo(offline);
    setRegisteredBanner("");
    setAuthView("login");
    localStorage.setItem("arfan_pos_user", JSON.stringify(loggedUser));
    setTab("pos");
  };

  const handleLogout = () => {
    localStorage.removeItem("arfan_pos_user");
    setCurrentUser(null);
    setAuthView("login");
    setLastReceipt(null);
    setRestockTarget(null);
    setEditingProduct(null);
    setTab("pos");
  };

  // Handler bersama untuk Restock, Edit & Hapus Produk
  const openRestockModal = (product) => {
    setRestockTarget(product);
    setJumlahTambahStok("");
    setRestockMode("keduanya");
  };

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(jumlahTambahStok);
    if (!qty || qty <= 0) return;

    try {
      await api.patch(`/products/${restockTarget.id}/restock`, {
        jumlahTambah: qty,
        mode: restockMode,
      });
      await fetchAllData();
    } catch {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === restockTarget.id
            ? {
                ...p,
                stokSistem:
                  restockMode === "keduanya"
                    ? p.stokSistem + qty
                    : p.stokSistem,
                stokFisik: p.stokFisik + qty,
              }
            : p,
        ),
      );
    }
    setRestockTarget(null);
    setJumlahTambahStok("");
  };

  const handleSelectImageFile = (file, onSuccess) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 480;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width > height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        onSuccess(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => onSuccess(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/products/${editingProduct.id}`, {
        namaBarang: editingProduct.namaBarang,
        satuan: editingProduct.satuan,
        stokSistem: Number(editingProduct.stokSistem),
        stokFisik: Number(editingProduct.stokFisik),
        hpp: Number(editingProduct.hpp),
        hargaJual: Number(editingProduct.hargaJual),
        categoryId: Number(editingProduct.categoryId),
        imageUrl: editingProduct.imageUrl || null,
      });
      await fetchAllData();
    } catch {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? {
                ...p,
                namaBarang: editingProduct.namaBarang,
                satuan: editingProduct.satuan,
                hpp: Number(editingProduct.hpp),
                hargaJual: Number(editingProduct.hargaJual),
                stokSistem: Number(editingProduct.stokSistem),
                stokFisik: Number(editingProduct.stokFisik),
                imageUrl: editingProduct.imageUrl || "",
              }
            : p,
        ),
      );
    }
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Hapus "${product.namaBarang}" dari daftar?`)) return;
    try {
      await api.delete(`/products/${product.id}`);
      await fetchAllData();
    } catch {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    }
  };

  // Tautan Halaman Pendaftaran & Login jika belum masuk
  if (!currentUser) {
    if (authView === "register") {
      return (
        <RegisterPage
          onBackToLogin={() => setAuthView("login")}
          onRegisterSuccess={(newUser) => {
            setUsersList((prev) => [...prev, { id: Date.now(), ...newUser }]);
            setRegisteredBanner(
              `Akun @${newUser.username} berhasil dibuat. Pilih tab Kasir untuk masuk.`,
            );
          }}
          darkMode={darkMode}
          ui={ui}
        />
      );
    }

    return (
      <div className="relative">
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          setIsOfflineDemo={setIsOfflineDemo}
          onOpenRegister={() => {
            setRegisteredBanner("");
            setAuthView("register");
          }}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          ui={ui}
        />

        {/* Bar Akses Pendaftaran Akun Baru (Non-Super Admin) */}
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md space-y-2">
          {registeredBanner && (
            <div className="px-3.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-lg flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{registeredBanner}</span>
            </div>
          )}

          <div
            className={`px-4 py-2.5 rounded-2xl border shadow-lg backdrop-blur-md flex items-center justify-between gap-3 text-xs ${
              darkMode
                ? "bg-[#1A1D24]/95 border-[#2A2F37] text-slate-200"
                : "bg-white/95 border-slate-200 text-slate-700"
            }`}
          >
            <span>Belum punya akun kasir?</span>
            <button
              type="button"
              onClick={() => {
                setRegisteredBanner("");
                setAuthView("register");
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <UserPlus size={14} />
              <span>Buat Akun Baru</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col h-screen overflow-hidden transition-colors duration-150 ${ui.appBg}`}
    >
      {/* Header & Navigasi Menu */}
      <Navbar
        currentUser={currentUser}
        isSuperAdmin={isSuperAdmin}
        isOfflineDemo={isOfflineDemo}
        tab={tab}
        setTab={setTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        handleLogout={handleLogout}
        ui={ui}
      />

      {/* Tautan Menu 1: Kasir (POS) */}
      {tab === "pos" && (
        <PosPage
          currentUser={currentUser}
          products={products}
          setProducts={setProducts}
          categories={categories}
          setTransactions={setTransactions}
          setLastReceipt={setLastReceipt}
          hasOpenModal={Boolean(lastReceipt || restockTarget || editingProduct)}
          fetchAllData={fetchAllData}
          darkMode={darkMode}
          ui={ui}
        />
      )}

      {/* Tautan Menu 2: Stok & Harga / Cek Stok */}
      {tab === "inventory" && (
        <InventoryPage
          isSuperAdmin={isSuperAdmin}
          products={products}
          setProducts={setProducts}
          categories={categories}
          fetchAllData={fetchAllData}
          onOpenRestock={openRestockModal}
          onOpenEdit={(prod) => setEditingProduct({ ...prod })}
          handleDeleteProduct={handleDeleteProduct}
          handleSelectImageFile={handleSelectImageFile}
          darkMode={darkMode}
          ui={ui}
        />
      )}

      {/* Tautan Menu 3: Laporan Super Admin (Omzet & Stok Kritis) */}
      {isSuperAdmin && tab === "dashboard" && (
        <LaporanPage
          products={products}
          categories={categories}
          transactions={transactions}
          setLastReceipt={setLastReceipt}
          onOpenRestock={openRestockModal}
          onViewReceipt={(receiptData) => setLastReceipt(receiptData)}
          darkMode={darkMode}
          ui={ui}
        />
      )}

      {/* Tautan Menu 4: Kelola Akun User */}
      {isSuperAdmin && tab === "users" && (
        <UsersPage
          currentUser={currentUser}
          usersList={usersList}
          setUsersList={setUsersList}
          fetchAllData={fetchAllData}
          ui={ui}
        />
      )}

      {/* Modal Global */}
      {isSuperAdmin && (
        <>
          <RestockModal
            restockTarget={restockTarget}
            onClose={() => setRestockTarget(null)}
            onSubmit={handleRestockSubmit}
            jumlahTambahStok={jumlahTambahStok}
            setJumlahTambahStok={setJumlahTambahStok}
            restockMode={restockMode}
            setRestockMode={setRestockMode}
            ui={ui}
          />
          <EditProductModal
            editingProduct={editingProduct}
            setEditingProduct={setEditingProduct}
            onClose={() => setEditingProduct(null)}
            onSubmit={handleSaveEdit}
            handleSelectImageFile={handleSelectImageFile}
            darkMode={darkMode}
            ui={ui}
          />
        </>
      )}

      <ReceiptModal
        lastReceipt={lastReceipt}
        onClose={() => setLastReceipt(null)}
      />
    </div>
  );
}
