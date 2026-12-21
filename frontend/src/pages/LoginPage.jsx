import React, { useState, useEffect } from "react";
import {
  Store,
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  AlertCircle,
  Sun,
  Moon,
  UserPlus,
  Calendar,
  Clock,
} from "lucide-react";
import api from "../services/api";
import { DEFAULT_USERS } from "../data/fallbackData";

const APP_VERSION = "2.1.0";

export default function LoginPage({
  onLoginSuccess,
  setIsOfflineDemo,
  onOpenRegister,
  darkMode = false,
  setDarkMode,
  ui = {},
}) {
  const [expectedRole, setExpectedRole] = useState("KASIR"); // "KASIR" | "SUPER_ADMIN"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [now, setNow] = useState(() => new Date());

  // Pembaruan jam & tanggal real-time setiap detik
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const tanggalLengkap = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const jamSekarang = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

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
    ui.input ||
    (darkMode
      ? "bg-[#121417] border-[#2A2F37] text-slate-100 focus:border-amber-500"
      : "bg-white border-slate-300 text-slate-900 focus:border-emerald-600");
  const textMutedClass =
    ui.textMuted || (darkMode ? "text-slate-400" : "text-slate-500");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanUsername = username.trim().toLowerCase();
    if (!cleanUsername || !password) {
      setErrorMsg("Username dan kata sandi wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    const payload = {
      username: cleanUsername,
      password,
      expectedRole,
    };

    try {
      let response;
      try {
        response = await api.post("/auth/login", payload);
      } catch (primaryErr) {
        if (primaryErr?.response?.status === 404) {
          response = await api.post("/login", payload);
        } else {
          throw primaryErr;
        }
      }

      const loggedUser = response?.data?.user || response?.data;
      setIsOfflineDemo?.(false);
      onLoginSuccess?.(loggedUser, false);
    } catch (err) {
      if (err?.response) {
        const serverMsg =
          err.response.data?.error ||
          err.response.data?.message ||
          "Username atau password salah.";
        setErrorMsg(serverMsg);
      } else {
        const matchedUser = DEFAULT_USERS.find(
          (u) =>
            String(u.username || "")
              .trim()
              .toLowerCase() === cleanUsername && u.password === password,
        );

        if (!matchedUser) {
          setErrorMsg("Server offline & akun tidak ditemukan pada data lokal.");
        } else if (expectedRole && matchedUser.role !== expectedRole) {
          setErrorMsg(
            `Akun ini terdaftar sebagai ${matchedUser.role}, silakan pilih tab login yang sesuai.`,
          );
        } else {
          setIsOfflineDemo?.(true);
          onLoginSuccess?.(
            {
              id: matchedUser.id,
              nama: matchedUser.nama,
              username: matchedUser.username,
              role: matchedUser.role,
            },
            true,
          );
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-4 pb-24 relative transition-colors duration-150 ${
        darkMode ? "bg-[#121417] text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
    >
      {/* Tombol Ubah Tema di Pojok Kanan Atas */}
      {setDarkMode && (
        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          className={`fixed top-4 right-4 min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 shadow-sm transition z-30 ${surfaceSubtleClass}`}
          title="Ubah Pencahayaan (Light / Dark Mode)"
        >
          {darkMode ? (
            <>
              <Sun size={15} className="text-amber-400" />
              <span className="text-amber-300">Mode Terang</span>
            </>
          ) : (
            <>
              <Moon size={15} className="text-slate-700" />
              <span>Mode Malam</span>
            </>
          )}
        </button>
      )}

      <div
        className={`w-full max-w-md rounded-3xl border p-6 sm:p-8 shadow-xl space-y-5 ${surfaceClass}`}
      >
        {/* Header Identitas Toko */}
        <div className="text-center space-y-1.5">
          <div
            className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center shadow-sm ${
              darkMode
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                : "bg-emerald-600 text-white"
            }`}
          >
            <Store size={24} />
          </div>
          <p
            className={`text-[11px] font-bold uppercase tracking-widest ${textMutedClass}`}
          >
            Arfan Hashif Stationery • v{APP_VERSION}
          </p>
          <h1 className="text-xl font-extrabold tracking-tight">
            Masuk ke Sistem POS
          </h1>
          <p className={`text-xs ${textMutedClass}`}>
            Pilih peran akun dan masukkan kredensial operator Anda
          </p>
        </div>

        {/* Penunjuk Hari, Tanggal & Jam Real-Time */}
        <div
          className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-xs tabular-nums ${surfaceSubtleClass}`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Calendar
              size={15}
              className={
                darkMode
                  ? "text-amber-400 shrink-0"
                  : "text-emerald-600 shrink-0"
              }
            />
            <span className="font-semibold truncate">{tanggalLengkap}</span>
          </div>
          <div
            className={`px-2.5 py-1 rounded-lg font-mono font-extrabold text-[11px] flex items-center gap-1.5 shrink-0 ${
              darkMode
                ? "bg-amber-500/15 text-amber-300"
                : "bg-emerald-600/10 text-emerald-700"
            }`}
          >
            <Clock size={13} />
            <span>{jamSekarang} WIB</span>
          </div>
        </div>

        {/* Tab Pilihan Peran (Kasir / Super Admin) */}
        <div
          className={`grid grid-cols-2 gap-1.5 p-1 rounded-2xl border ${surfaceSubtleClass}`}
        >
          <button
            type="button"
            onClick={() => {
              setExpectedRole("KASIR");
              setErrorMsg("");
            }}
            className={`min-h-[40px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              expectedRole === "KASIR"
                ? "bg-emerald-600 text-white shadow-sm"
                : textMutedClass
            }`}
          >
            <User size={14} />
            <span>Kasir</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setExpectedRole("SUPER_ADMIN");
              setErrorMsg("");
            }}
            className={`min-h-[40px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              expectedRole === "SUPER_ADMIN"
                ? darkMode
                  ? "bg-amber-500 text-[#121417] shadow-sm"
                  : "bg-[#111827] text-white shadow-sm"
                : textMutedClass
            }`}
          >
            <ShieldCheck size={14} />
            <span>Super Admin</span>
          </button>
        </div>

        {/* Peringatan Error */}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Login */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              className={`block text-xs font-bold mb-1.5 ${textMutedClass}`}
            >
              Username
            </label>
            <div className="relative">
              <User
                size={16}
                className={`absolute left-3.5 top-3.5 ${textMutedClass}`}
              />
              <input
                type="text"
                required
                autoFocus
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border text-sm font-medium focus:outline-none ${inputClass}`}
              />
            </div>
          </div>

          <div>
            <label
              className={`block text-xs font-bold mb-1.5 ${textMutedClass}`}
            >
              Kata Sandi
            </label>
            <div className="relative">
              <Lock
                size={16}
                className={`absolute left-3.5 top-3.5 ${textMutedClass}`}
              />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                className={`w-full min-h-[44px] pl-10 pr-11 rounded-xl border text-sm font-medium focus:outline-none ${inputClass}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute right-3 top-3 ${textMutedClass}`}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[46px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
          >
            <LogIn size={16} />
            <span>
              {isSubmitting
                ? "Memproses..."
                : `Masuk sebagai ${expectedRole === "SUPER_ADMIN" ? "Super Admin" : "Kasir"}`}
            </span>
          </button>
        </form>

        {/* Tautan Buat Akun Kasir */}
        {onOpenRegister && (
          <div
            className={`pt-3 border-t flex items-center justify-between gap-2 text-xs ${
              darkMode ? "border-[#2A2F37]" : "border-slate-200"
            }`}
          >
            <span className={textMutedClass}>Operator baru?</span>
            <button
              type="button"
              onClick={onOpenRegister}
              className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <UserPlus size={14} />
              <span>Daftar Akun Kasir</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
