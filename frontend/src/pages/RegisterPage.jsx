import React, { useState } from "react";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Phone,
  AtSign,
  LogIn,
  Store,
} from "lucide-react";
import api from "../services/api";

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

export default function RegisterPage({
  onBackToLogin,
  onRegisterSuccess,
  darkMode = false,
  ui = {},
}) {
  const [step, setStep] = useState(1); // 1: Identitas | 2: Akun & Sandi | 3: Tinjau | 4: Sukses
  const [nama, setNama] = useState("");
  const [noHp, setNoHp] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      ? "bg-[#121417] border-[#2A2F37] text-slate-100 focus:border-amber-500"
      : "bg-white border-slate-300 text-slate-900 focus:border-emerald-600");
  const textMutedClass =
    ui.textMuted || (darkMode ? "text-slate-400" : "text-slate-500");

  const strength = evaluatePasswordStrength(password);

  const handleUsernameChange = (val) => {
    const cleaned = val.toLowerCase().replace(/[^a-z0-9._]/g, "");
    setUsername(cleaned);
    if (errorMsg) setErrorMsg("");
  };

  const handleNextStep1 = (e) => {
    e.preventDefault();
    if (nama.trim().length < 3) {
      setErrorMsg("Nama lengkap minimal 3 karakter.");
      return;
    }
    setErrorMsg("");
    setStep(2);
  };

  const handleNextStep2 = (e) => {
    e.preventDefault();
    if (username.trim().length < 4) {
      setErrorMsg("Username minimal 4 karakter (huruf, angka, titik, atau _).");
      return;
    }
    if (["admin", "superadmin", "owner", "root"].includes(username.trim())) {
      setErrorMsg(
        "Username tersebut dicadangkan untuk sistem. Gunakan nama lain.",
      );
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Kata sandi minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    setErrorMsg("");
    setStep(3);
  };

  const handleSubmitRegister = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg("");

    const payload = {
      nama: nama.trim(),
      noHp: noHp.trim(),
      username: username.trim(),
      password,
      role: "KASIR", // Dikunci non-Super Admin
    };

    try {
      await api.post("/auth/register", payload);
      setStep(4);
      onRegisterSuccess?.({
        nama: payload.nama,
        username: payload.username,
        role: "KASIR",
      });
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

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-4 ${
        darkMode ? "bg-[#121417] text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
    >
      <div
        className={`w-full max-w-md rounded-3xl border p-6 sm:p-8 shadow-xl space-y-6 ${surfaceClass}`}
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
            Arfan Hashif Stationery
          </p>
          <h1 className="text-xl font-extrabold tracking-tight">
            {step === 4 ? "Akun Berhasil Dibuat" : "Buat Akun Kasir Baru"}
          </h1>
          <p className={`text-xs ${textMutedClass}`}>
            {step === 1 && "Langkah 1 dari 3 • Masukkan identitas pengguna"}
            {step === 2 && "Langkah 2 dari 3 • Buat username & kata sandi"}
            {step === 3 && "Langkah 3 dari 3 • Tinjau informasi akun Anda"}
            {step === 4 && "Akun siap digunakan untuk masuk ke sistem POS"}
          </p>
        </div>

        {/* Stepper Indicator ala Pembuatan Akun Email */}
        {step < 4 && (
          <div className="flex items-center justify-between gap-2 px-2">
            {[
              { num: 1, label: "Identitas" },
              { num: 2, label: "Username & Sandi" },
              { num: 3, label: "Konfirmasi" },
            ].map((item, idx) => {
              const active = step === item.num;
              const done = step > item.num;
              return (
                <React.Fragment key={item.num}>
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center transition ${
                        done
                          ? "bg-emerald-600 text-white"
                          : active
                            ? darkMode
                              ? "bg-amber-500 text-[#121417]"
                              : "bg-[#111827] text-white"
                            : `${surfaceSubtleClass} border ${textMutedClass}`
                      }`}
                    >
                      {done ? "✓" : item.num}
                    </div>
                    <span
                      className={`text-[10px] font-bold ${
                        active || done ? "" : textMutedClass
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  {idx < 2 && (
                    <div
                      className={`flex-1 h-0.5 mb-4 rounded ${
                        step > item.num
                          ? "bg-emerald-600"
                          : darkMode
                            ? "bg-[#2A2F37]"
                            : "bg-slate-200"
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Alert Error */}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* LANGKAH 1: DATA DIRI */}
        {step === 1 && (
          <form onSubmit={handleNextStep1} className="space-y-4">
            <div>
              <label
                className={`block text-xs font-bold mb-1.5 ${textMutedClass}`}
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
                  required
                  autoFocus
                  placeholder="Contoh: Rina Marlina"
                  value={nama}
                  onChange={(e) => {
                    setNama(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border text-sm font-medium focus:outline-none ${inputClass}`}
                />
              </div>
              <p className={`text-[11px] mt-1 ${textMutedClass}`}>
                Nama ini akan tercetak sebagai nama kasir pada struk belanja.
              </p>
            </div>

            <div>
              <label
                className={`block text-xs font-bold mb-1.5 ${textMutedClass}`}
              >
                Nomor HP / WhatsApp (Opsional)
              </label>
              <div className="relative">
                <Phone
                  size={16}
                  className={`absolute left-3.5 top-3.5 ${textMutedClass}`}
                />
                <input
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border text-sm font-medium focus:outline-none ${inputClass}`}
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onBackToLogin}
                className={`min-h-[44px] px-4 rounded-xl border text-xs font-bold transition cursor-pointer ${surfaceSubtleClass}`}
              >
                Sudah punya akun
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                <span>Berikutnya</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </form>
        )}

        {/* LANGKAH 2: USERNAME & PASSWORD */}
        {step === 2 && (
          <form onSubmit={handleNextStep2} className="space-y-4">
            <div>
              <label
                className={`block text-xs font-bold mb-1.5 ${textMutedClass}`}
              >
                Pilih Username <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <AtSign
                  size={16}
                  className={`absolute left-3.5 top-3.5 ${textMutedClass}`}
                />
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="rina.kasir"
                  value={username}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border text-sm font-mono font-bold focus:outline-none ${inputClass}`}
                />
              </div>
              <p className={`text-[11px] mt-1 ${textMutedClass}`}>
                Gunakan huruf kecil, angka, titik (.), atau garis bawah (_).
              </p>
            </div>

            <div>
              <label
                className={`block text-xs font-bold mb-1.5 ${textMutedClass}`}
              >
                Buat Kata Sandi <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className={`absolute left-3.5 top-3.5 ${textMutedClass}`}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Minimal 6 karakter"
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

              {/* Indikator Kekuatan Sandi */}
              {password && (
                <div className="mt-2 space-y-1">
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
                  <p className={`text-[11px] font-semibold ${textMutedClass}`}>
                    Kekuatan sandi: <strong>{strength.label}</strong>
                  </p>
                </div>
              )}
            </div>

            <div>
              <label
                className={`block text-xs font-bold mb-1.5 ${textMutedClass}`}
              >
                Konfirmasi Kata Sandi <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className={`absolute left-3.5 top-3.5 ${textMutedClass}`}
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Ketik ulang kata sandi"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  className={`w-full min-h-[44px] pl-10 pr-11 rounded-xl border text-sm font-medium focus:outline-none ${inputClass}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className={`absolute right-3 top-3 ${textMutedClass}`}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg("");
                  setStep(1);
                }}
                className={`min-h-[44px] px-4 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${surfaceSubtleClass}`}
              >
                <ArrowLeft size={15} /> Kembali
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                <span>Tinjau Akun</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </form>
        )}

        {/* LANGKAH 3: RINGKASAN & KONFIRMASI */}
        {step === 3 && (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-2xl border space-y-3 text-xs ${surfaceSubtleClass}`}
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-[#2A2F37]">
                <span className={textMutedClass}>Nama Lengkap</span>
                <span className="font-extrabold">{nama}</span>
              </div>
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-[#2A2F37]">
                <span className={textMutedClass}>Username Login</span>
                <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                  @{username}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-[#2A2F37]">
                <span className={textMutedClass}>No. HP / WhatsApp</span>
                <span className="font-semibold">{noHp || "-"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={textMutedClass}>Tingkat Akses</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 font-bold text-[11px]">
                  <ShieldCheck size={13} /> Kasir (Non-Super Admin)
                </span>
              </div>
            </div>

            <p className={`text-[11px] leading-relaxed ${textMutedClass}`}>
              Akun yang dibuat melalui halaman ini hanya memiliki akses
              operasional kasir & stok, dan tidak dapat mengubah pengaturan
              Super Admin.
            </p>

            <div className="pt-1 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setErrorMsg("");
                  setStep(2);
                }}
                className={`min-h-[44px] px-4 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${surfaceSubtleClass}`}
              >
                <ArrowLeft size={15} /> Ubah Data
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitRegister}
                className="flex-1 min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                <span>
                  {isSubmitting ? "Mendaftarkan Akun..." : "Buat Akun Sekarang"}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* LANGKAH 4: SUKSES */}
        {step === 4 && (
          <div className="text-center space-y-4 py-2">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 size={36} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-extrabold">Selamat datang, {nama}!</p>
              <p className={`text-xs ${textMutedClass}`}>
                Username <strong className="font-mono">@{username}</strong>{" "}
                telah aktif dengan akses <strong>Kasir</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToLogin}
              className="w-full min-h-[46px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <LogIn size={16} />
              <span>Lanjut ke Halaman Login</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
