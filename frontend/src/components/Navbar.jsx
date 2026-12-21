import React from "react";
import {
  ShoppingCart,
  PackageSearch,
  BarChart3,
  Users,
  Sun,
  Moon,
  LogOut,
} from "lucide-react";

const APP_VERSION = "2.1.0";

export default function Navbar({
  currentUser,
  isSuperAdmin,
  isOfflineDemo,
  tab,
  setTab,
  darkMode,
  setDarkMode,
  handleLogout,
  ui,
}) {
  return (
    <header
      className={`border-b shrink-0 backdrop-blur-md transition-colors duration-200 ${ui.headerBg}`}
    >
      <div className="h-16 px-4 lg:px-6 flex items-center justify-between gap-3">
        {/* Identitas Toko & Navigasi Utama */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-extrabold text-sm tracking-tight shadow-sm ring-1 ${
                darkMode
                  ? "bg-gradient-to-br from-amber-400 to-amber-600 text-[#121417] ring-amber-300/40"
                  : "bg-gradient-to-br from-slate-800 to-[#111827] text-white ring-slate-900/10"
              }`}
            >
              AH
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-sm sm:text-base tracking-tight leading-none">
                  Arfan Hashif Stationery
                </h1>
              </div>
              <p
                className={`text-[11px] mt-1 flex items-center gap-1.5 ${ui.textMuted}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isOfflineDemo
                      ? "bg-amber-400"
                      : "bg-emerald-500 animate-pulse"
                  }`}
                />
                {isOfflineDemo
                  ? "Mode Lokal (64 Produk Siap)"
                  : "Terhubung Database SQLite"}
              </p>
            </div>
          </div>

          {/* Navigasi Desktop Bergaya POS Terminal */}
          <nav
            className={`hidden md:flex items-center gap-1 p-1 rounded-xl border ${
              darkMode
                ? "bg-[#121417]/70 border-[#2A2F37]"
                : "bg-slate-100/80 border-[#E2E6EC]"
            }`}
          >
            <button
              onClick={() => setTab("pos")}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all duration-150 ${
                tab === "pos"
                  ? `${ui.accentPill} shadow-sm`
                  : `${ui.textMuted} hover:opacity-100`
              }`}
            >
              <ShoppingCart size={15} /> Kasir (POS)
            </button>

            <button
              onClick={() => setTab("inventory")}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all duration-150 ${
                tab === "inventory"
                  ? `${ui.accentPill} shadow-sm`
                  : `${ui.textMuted} hover:opacity-100`
              }`}
            >
              <PackageSearch size={15} />{" "}
              {isSuperAdmin ? "Stok & Harga" : "Cek Stok"}
            </button>

            {isSuperAdmin && (
              <>
                <button
                  onClick={() => setTab("dashboard")}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all duration-150 ${
                    tab === "dashboard"
                      ? `${ui.accentPill} shadow-sm`
                      : `${ui.textMuted} hover:opacity-100`
                  }`}
                >
                  <BarChart3 size={15} /> Laporan
                </button>

                <button
                  onClick={() => setTab("users")}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all duration-150 ${
                    tab === "users"
                      ? `${ui.accentPill} shadow-sm`
                      : `${ui.textMuted} hover:opacity-100`
                  }`}
                >
                  <Users size={15} /> Akun User
                </button>
              </>
            )}
          </nav>
        </div>

        {/* Panel Kanan: Versi Aplikasi, Mode Pencahayaan, Operator & Keluar */}
        <div className="flex items-center gap-2">
          {/* Indikator Versi Aplikasi */}
          <span
            title={`Versi Aplikasi v${APP_VERSION}`}
            className={`min-h-[44px] px-2.5 sm:px-3 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 select-none ${
              darkMode
                ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                : "bg-slate-100 border-slate-300 text-slate-700"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                darkMode ? "bg-amber-400" : "bg-emerald-500"
              }`}
            />
            v{APP_VERSION}
          </span>

          {/* Tombol Mode Terang / Malam */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition duration-150 hover:opacity-90 ${ui.surfaceSubtle}`}
            title="Ubah Pencahayaan (Light Mode / Dark Mode Malam)"
          >
            {darkMode ? (
              <>
                <Sun size={16} className="text-amber-400" />
                <span className="hidden sm:inline text-amber-300">
                  Mode Terang
                </span>
              </>
            ) : (
              <>
                <Moon size={16} className="text-slate-700" />
                <span className="hidden sm:inline">Mode Malam</span>
              </>
            )}
          </button>

          {/* Info Operator Aktif */}
          <div
            className={`hidden sm:flex items-center gap-2 px-3 min-h-[44px] rounded-xl border text-xs ${ui.surfaceSubtle}`}
          >
            <span
              className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold tracking-wider ${
                isSuperAdmin
                  ? "bg-emerald-500/15 text-emerald-500 ring-1 ring-emerald-500/30"
                  : darkMode
                    ? "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30"
                    : "bg-slate-200 text-slate-800"
              }`}
            >
              {isSuperAdmin ? "ADMIN" : "KASIR"}
            </span>
            <span className="font-semibold">{currentUser.nama}</span>
          </div>

          {/* Tombol Keluar */}
          <button
            onClick={handleLogout}
            className="min-h-[44px] px-3 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-semibold flex items-center gap-1.5 transition duration-150"
            title="Keluar / Ganti Operator"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>

      {/* Navigasi Responsif Mobile / Layar Kecil */}
      <nav
        className={`flex md:hidden items-center gap-1.5 px-4 py-2 border-t overflow-x-auto ${
          darkMode ? "border-[#2A2F37]" : "border-[#E2E6EC]"
        }`}
      >
        <button
          onClick={() => setTab("pos")}
          className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap ${
            tab === "pos"
              ? ui.accentPill
              : `${ui.surfaceSubtle} ${ui.textMuted}`
          }`}
        >
          <ShoppingCart size={14} /> Kasir (POS)
        </button>

        <button
          onClick={() => setTab("inventory")}
          className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap ${
            tab === "inventory"
              ? ui.accentPill
              : `${ui.surfaceSubtle} ${ui.textMuted}`
          }`}
        >
          <PackageSearch size={14} />{" "}
          {isSuperAdmin ? "Stok & Harga" : "Cek Stok"}
        </button>

        {isSuperAdmin && (
          <>
            <button
              onClick={() => setTab("dashboard")}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap ${
                tab === "dashboard"
                  ? ui.accentPill
                  : `${ui.surfaceSubtle} ${ui.textMuted}`
              }`}
            >
              <BarChart3 size={14} /> Laporan
            </button>

            <button
              onClick={() => setTab("users")}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap ${
                tab === "users"
                  ? ui.accentPill
                  : `${ui.surfaceSubtle} ${ui.textMuted}`
              }`}
            >
              <Users size={14} /> Akun User
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
