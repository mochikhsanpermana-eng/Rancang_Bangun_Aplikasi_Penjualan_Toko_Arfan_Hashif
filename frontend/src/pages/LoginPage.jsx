import React, { useState, useEffect, useCallback } from "react";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Sun,
  Moon,
  UserPlus,
  Calendar,
  Clock,
  Phone,
  AtSign,
  RotateCcw,
} from "lucide-react";
import api from "../services/api";
import { DEFAULT_USERS } from "../data/fallbackData";
import AnimatedWaveHeader from "../components/auth/AnimatedWaveHeader";
import SplashIntroOverlay from "../components/auth/SplashIntroOverlay";

const APP_VERSION = "3.2.0";

const RESERVED_USERNAMES = ["admin", "superadmin", "owner", "root"];

const evaluatePasswordStrength = (pwd) => {
  if (!pwd) return { score: 0, label: "", color: "bg-slate-200" };
  if (pwd.length < 6) {
    return {
      score: 1,
      label: "Terlalu pendek (min. 6 karakter)",
      color: "bg-red-500",
    };
  }
  let points = 1;
  if (pwd.length >= 8) points += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) points += 1;
  if (/[0-9]/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) points += 1;

  if (points <= 2) {
    return { score: 2, label: "Lemah", color: "bg-amber-500" };
  }
  if (points === 3) {
    return { score: 3, label: "Sedang", color: "bg-blue-500" };
  }
  return { score: 4, label: "Kuat", color: "bg-emerald-500" };
};

export default function LoginPage({
  authMode,
  onAuthModeChange,
  initialMode = "login",
  onLoginSuccess,
  onRegisterSuccess,
  setIsOfflineDemo,
  onOpenRegister, // kompatibilitas jika masih dikirim dari komponen lain
  darkMode = false,
  setDarkMode,
  ui = {},
}) {
  const [internalMode, setInternalMode] = useState(initialMode);
  const mode = authMode ?? internalMode;
  const setMode = useCallback(
    (nextMode) => {
      if (onAuthModeChange) {
        onAuthModeChange(nextMode);
      } else {
        setInternalMode(nextMode);
      }
    },
    [onAuthModeChange],
  );

  const [showSplash, setShowSplash] = useState(
    () => (authMode ?? initialMode) === "login",
  );

  // State Login
  const [expectedRole, setExpectedRole] = useState("KASIR"); // "KASIR" | "SUPER_ADMIN"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // State Register (selaras dengan RegisterPage.jsx & backend /api/auth/register)
  const [regNama, setRegNama] = useState("");
  const [regNoHp, setRegNoHp] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  // Status UI
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  // Bersihkan pesan error saat berpindah mode (termasuk lewat tombol Escape)
  useEffect(() => {
    setErrorMsg("");
  }, [mode]);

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

  const isRegister = mode === "register";
  const strength = evaluatePasswordStrength(regPassword);

  const surfaceClass =
    ui.surface ||
    (darkMode
      ? "bg-[#1A1D24] border-[#2A2F37] text-slate-100"
      : "bg-white border-slate-200/80 text-slate-900");
  const surfaceSubtleClass =
    ui.surfaceSubtle ||
    (darkMode
      ? "bg-[#121417] border-[#2A2F37] text-slate-200"
      : "bg-slate-50 border-slate-200 text-slate-700");
  const inputClass =
    ui.inputBg ||
    ui.input ||
    (darkMode
      ? "bg-[#121417] border-[#2A2F37] text-slate-100 focus:border-blue-400"
      : "bg-white border-slate-300 text-slate-900 focus:border-blue-600");
  const textMutedClass =
    ui.textMuted || (darkMode ? "text-slate-400" : "text-slate-500");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
    if (nextMode === "register") {
      setSuccessMsg("");
    }
  };

  const handleRegUsernameChange = (val) => {
    const cleaned = val.toLowerCase().replace(/[^a-z0-9._]/g, "");
    setRegUsername(cleaned);
    if (errorMsg) setErrorMsg("");
  };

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
    setSuccessMsg("");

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

  const handleRegister = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanNama = regNama.trim();
    const cleanNoHp = regNoHp.trim();
    const cleanUsername = regUsername.trim();

    if (cleanNama.length < 3) {
      setErrorMsg("Nama lengkap minimal 3 karakter.");
      return;
    }
    if (cleanUsername.length < 4) {
      setErrorMsg("Username minimal 4 karakter (huruf, angka, titik, atau _).");
      return;
    }
    if (RESERVED_USERNAMES.includes(cleanUsername)) {
      setErrorMsg(
        "Username tersebut dicadangkan untuk sistem. Gunakan nama lain.",
      );
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg("Kata sandi minimal 6 karakter.");
      return;
    }
    if (regPassword !== regConfirm) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    const payload = {
      nama: cleanNama,
      noHp: cleanNoHp,
      username: cleanUsername,
      password: regPassword,
      role: "KASIR", // Dikunci non-Super Admin
    };

    try {
      await api.post("/auth/register", payload);

      onRegisterSuccess?.({
        nama: payload.nama,
        noHp: payload.noHp,
        username: payload.username,
        role: "KASIR",
      });

      setUsername(cleanUsername);
      setPassword("");
      setExpectedRole("KASIR");
      setRegNama("");
      setRegNoHp("");
      setRegUsername("");
      setRegPassword("");
      setRegConfirm("");
      setSuccessMsg(
        `Akun @${cleanUsername} berhasil dibuat. Pilih tab Kasir lalu masukkan kata sandi untuk masuk.`,
      );
      setMode("login");
    } catch (err) {
      const serverMsg =
        err?.response?.data?.message || err?.response?.data?.error;
      if (serverMsg) {
        setErrorMsg(serverMsg);
      } else {
        setErrorMsg(
          "Gagal terhubung ke server pendaftaran. Pastikan backend aktif dan route /api/auth/register sudah terpasang.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const easeStyle = {
    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-4 pt-16 sm:pt-6 pb-10 relative overflow-x-hidden transition-colors duration-300 ${
        darkMode ? "bg-[#0D1017] text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
      style={{
        backgroundImage: darkMode
          ? "radial-gradient(circle at 20% 15%, rgba(37,99,235,0.18), transparent 40%), radial-gradient(circle at 80% 85%, rgba(236,72,153,0.12), transparent 42%)"
          : "radial-gradient(circle at 20% 10%, rgba(59,130,246,0.14), transparent 45%), radial-gradient(circle at 85% 90%, rgba(236,72,153,0.10), transparent 45%)",
      }}
    >
      {/* Overlay Animasi Intro Pembuka */}
      <SplashIntroOverlay
        visible={showSplash}
        appVersion={APP_VERSION}
        onFinish={handleSplashFinish}
      />

      {/* Tombol Ubah Tema di Pojok Kanan Atas */}
      {setDarkMode && (
        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          className={`fixed top-3.5 right-3.5 sm:top-4 sm:right-4 min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-2 shadow-sm backdrop-blur-md transition z-40 cursor-pointer ${surfaceSubtleClass}`}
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

      {/* Kartu Utama dengan Header Gelombang SVG */}
      <div
        className={`w-full max-w-[440px] rounded-[28px] border shadow-2xl overflow-hidden transition-colors duration-300 ${surfaceClass}`}
      >
        <AnimatedWaveHeader
          mode={mode}
          darkMode={darkMode}
          appVersion={APP_VERSION}
          onBackToLogin={() => switchMode("login")}
        />

        <div className="px-6 pb-6 pt-1 sm:px-7 sm:pb-7 space-y-4 -mt-px">
          {/* Penunjuk Hari, Tanggal & Jam Real-Time */}
          <div
            className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-xs tabular-nums ${surfaceSubtleClass}`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Calendar
                size={15}
                className={
                  darkMode ? "text-blue-400 shrink-0" : "text-blue-600 shrink-0"
                }
              />
              <span className="font-semibold truncate">{tanggalLengkap}</span>
            </div>
            <div
              className={`px-2.5 py-1 rounded-lg font-mono font-extrabold text-[11px] flex items-center gap-1.5 shrink-0 ${
                darkMode
                  ? "bg-blue-500/15 text-blue-300"
                  : "bg-blue-600/10 text-blue-700"
              }`}
            >
              <Clock size={13} />
              <span>{jamSekarang} WIB</span>
            </div>
          </div>

          {/* Banner Sukses / Error */}
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-start gap-2">
              <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold flex items-start gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Panel FORM LOGIN */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-500 ${
              isRegister
                ? "grid-rows-[0fr] opacity-0 pointer-events-none"
                : "grid-rows-[1fr] opacity-100"
            }`}
            style={easeStyle}
            aria-hidden={isRegister}
          >
            <div className="overflow-hidden">
              <form
                onSubmit={handleLogin}
                noValidate
                className="space-y-4 pt-0.5"
              >
                {/* Tab Pilihan Peran (Kasir / Super Admin) */}
                <div
                  className={`grid grid-cols-2 gap-1.5 p-1 rounded-2xl border ${surfaceSubtleClass}`}
                >
                  <button
                    type="button"
                    disabled={isRegister}
                    onClick={() => {
                      setExpectedRole("KASIR");
                      setErrorMsg("");
                    }}
                    className={`min-h-[40px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      expectedRole === "KASIR"
                        ? "bg-blue-600 text-white shadow-sm"
                        : textMutedClass
                    }`}
                  >
                    <User size={14} />
                    <span>Kasir</span>
                  </button>

                  <button
                    type="button"
                    disabled={isRegister}
                    onClick={() => {
                      setExpectedRole("SUPER_ADMIN");
                      setErrorMsg("");
                    }}
                    className={`min-h-[40px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      expectedRole === "SUPER_ADMIN"
                        ? darkMode
                          ? "bg-amber-500 text-[#121417] shadow-sm"
                          : "bg-[#0B1536] text-white shadow-sm"
                        : textMutedClass
                    }`}
                  >
                    <ShieldCheck size={14} />
                    <span>Super Admin</span>
                  </button>
                </div>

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
                      disabled={isRegister}
                      placeholder="Masukkan username"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border text-sm font-medium focus:outline-none transition ${inputClass}`}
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
                      disabled={isRegister}
                      placeholder="Masukkan kata sandi"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      className={`w-full min-h-[44px] pl-10 pr-11 rounded-xl border text-sm font-medium focus:outline-none transition ${inputClass}`}
                    />
                    <button
                      type="button"
                      disabled={isRegister}
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute right-3 top-3 cursor-pointer ${textMutedClass}`}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isRegister || isSubmitting}
                  className="w-full min-h-[46px] px-5 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-md transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                  style={{
                    background:
                      "linear-gradient(135deg, #1D4ED8 0%, #5B21B6 100%)",
                  }}
                >
                  <LogIn size={16} />
                  <span>
                    {isSubmitting
                      ? "Memproses..."
                      : `Masuk sebagai ${
                          expectedRole === "SUPER_ADMIN"
                            ? "Super Admin"
                            : "Kasir"
                        }`}
                  </span>
                </button>
              </form>
            </div>
          </div>

          {/* Panel FORM REGISTER (Kasir Non-Super Admin) */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-500 ${
              isRegister
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0 pointer-events-none"
            }`}
            style={easeStyle}
            aria-hidden={!isRegister}
          >
            <div className="overflow-hidden">
              <form
                onSubmit={handleRegister}
                noValidate
                className="space-y-3.5 pt-0.5"
              >
                <div>
                  <label
                    className={`block text-xs font-bold mb-1 ${textMutedClass}`}
                  >
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User
                      size={16}
                      className={`absolute left-3.5 top-3.5 ${textMutedClass}`}
                    />
                    <input
                      type="text"
                      disabled={!isRegister}
                      placeholder="Contoh: Rina Marlina"
                      value={regNama}
                      onChange={(e) => {
                        setRegNama(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border text-sm font-medium focus:outline-none transition ${inputClass}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      className={`block text-xs font-bold mb-1 ${textMutedClass}`}
                    >
                      Username <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <AtSign
                        size={15}
                        className={`absolute left-3 top-3.5 ${textMutedClass}`}
                      />
                      <input
                        type="text"
                        disabled={!isRegister}
                        placeholder="rina.kasir"
                        value={regUsername}
                        onChange={(e) =>
                          handleRegUsernameChange(e.target.value)
                        }
                        className={`w-full min-h-[44px] pl-9 pr-3 rounded-xl border text-sm font-mono font-bold focus:outline-none transition ${inputClass}`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      className={`block text-xs font-bold mb-1 ${textMutedClass}`}
                    >
                      No. HP (Opsional)
                    </label>
                    <div className="relative">
                      <Phone
                        size={15}
                        className={`absolute left-3 top-3.5 ${textMutedClass}`}
                      />
                      <input
                        type="tel"
                        disabled={!isRegister}
                        placeholder="0812xxxxxxxx"
                        value={regNoHp}
                        onChange={(e) => setRegNoHp(e.target.value)}
                        className={`w-full min-h-[44px] pl-9 pr-3 rounded-xl border text-sm font-medium focus:outline-none transition ${inputClass}`}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    className={`block text-xs font-bold mb-1 ${textMutedClass}`}
                  >
                    Kata Sandi <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock
                      size={16}
                      className={`absolute left-3.5 top-3.5 ${textMutedClass}`}
                    />
                    <input
                      type={showRegPassword ? "text" : "password"}
                      disabled={!isRegister}
                      placeholder="Minimal 6 karakter"
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      className={`w-full min-h-[44px] pl-10 pr-11 rounded-xl border text-sm font-medium focus:outline-none transition ${inputClass}`}
                    />
                    <button
                      type="button"
                      disabled={!isRegister}
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className={`absolute right-3 top-3 cursor-pointer ${textMutedClass}`}
                    >
                      {showRegPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  {regPassword && (
                    <div className="mt-1.5 space-y-1">
                      <div className="grid grid-cols-4 gap-1">
                        {[1, 2, 3, 4].map((bar) => (
                          <div
                            key={bar}
                            className={`h-1.5 rounded-full transition-all ${
                              strength.score >= bar
                                ? strength.color
                                : darkMode
                                  ? "bg-[#2A2F37]"
                                  : "bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <p
                        className={`text-[11px] font-semibold ${textMutedClass}`}
                      >
                        Kekuatan sandi: <strong>{strength.label}</strong>
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    className={`block text-xs font-bold mb-1 ${textMutedClass}`}
                  >
                    Konfirmasi Kata Sandi{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock
                      size={16}
                      className={`absolute left-3.5 top-3.5 ${textMutedClass}`}
                    />
                    <input
                      type={showRegConfirm ? "text" : "password"}
                      disabled={!isRegister}
                      placeholder="Ketik ulang kata sandi"
                      value={regConfirm}
                      onChange={(e) => {
                        setRegConfirm(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      className={`w-full min-h-[44px] pl-10 pr-11 rounded-xl border text-sm font-medium focus:outline-none transition ${inputClass}`}
                    />
                    <button
                      type="button"
                      disabled={!isRegister}
                      onClick={() => setShowRegConfirm(!showRegConfirm)}
                      className={`absolute right-3 top-3 cursor-pointer ${textMutedClass}`}
                    >
                      {showRegConfirm ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                <div
                  className={`px-3 py-2 rounded-xl border flex items-center gap-2 text-[11px] ${surfaceSubtleClass}`}
                >
                  <ShieldCheck
                    size={14}
                    className="text-blue-600 dark:text-blue-400 shrink-0"
                  />
                  <span className={textMutedClass}>
                    Akses otomatis:{" "}
                    <strong className="text-blue-600 dark:text-blue-400">
                      Kasir (Non-Super Admin)
                    </strong>
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!isRegister || isSubmitting}
                  className="w-full min-h-[46px] px-5 rounded-xl text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-md transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                  style={{
                    background:
                      "linear-gradient(135deg, #2563EB 0%, #EC4899 100%)",
                  }}
                >
                  <UserPlus size={16} />
                  <span>
                    {isSubmitting ? "Mendaftarkan Akun..." : "Buat Akun Kasir"}
                  </span>
                </button>
              </form>
            </div>
          </div>

          {/* Footer Toggle Login <-> Register + Putar Ulang Intro */}
          <div
            className={`pt-3.5 border-t flex items-center justify-between gap-2 text-xs ${
              darkMode ? "border-[#2A2F37]" : "border-slate-200"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className={textMutedClass}>
                {isRegister ? "Sudah punya akun?" : "Operator baru?"}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!isRegister && onOpenRegister && !onAuthModeChange) {
                    onOpenRegister();
                    return;
                  }
                  switchMode(isRegister ? "login" : "register");
                }}
                className="font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {!isRegister && <UserPlus size={14} />}
                <span>
                  {isRegister ? "Masuk di sini" : "Daftar Akun Kasir"}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSplash(true)}
              className={`p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/50 transition cursor-pointer ${textMutedClass}`}
              title={`Putar ulang intro v${APP_VERSION}`}
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
