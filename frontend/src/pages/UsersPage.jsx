import React, { useState } from "react";
import {
  Trash2,
  Users,
  ShieldCheck,
  UserPlus,
  CheckCircle2,
} from "lucide-react";
import api from "../services/api";

export default function UsersPage({
  currentUser,
  usersList,
  setUsersList,
  fetchAllData,
  ui,
}) {
  const [newUserForm, setNewUserForm] = useState({
    nama: "",
    username: "",
    password: "",
    role: "KASIR",
  });

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post("/users", newUserForm);
      await fetchAllData();
    } catch {
      setUsersList((prev) => [...prev, { id: Date.now(), ...newUserForm }]);
    }
    setNewUserForm({ nama: "", username: "", password: "", role: "KASIR" });
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Hapus akun "${u.nama}"?`)) return;
    try {
      await api.delete(`/users/${u.id}`);
      await fetchAllData();
    } catch {
      setUsersList((prev) => prev.filter((item) => item.id !== u.id));
    }
  };

  const superAdminCount = usersList.filter(
    (u) => u.role === "SUPER_ADMIN",
  ).length;

  return (
    <main className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-5">
      <div className={`rounded-2xl border p-5 lg:p-6 shadow-xs ${ui.surface}`}>
        {/* Header Halaman Akun */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
              <Users size={20} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">
                Kelola Akun Kasir & Super Admin
              </h2>
              <p className={`text-xs mt-0.5 ${ui.textMuted}`}>
                Atur kredensial masuk untuk operator kasir harian maupun pemilik
                toko.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs tabular-nums">
            <span
              className={`px-3 py-1.5 rounded-xl border font-bold ${ui.surfaceSubtle}`}
            >
              Total Akun: {usersList.length}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-500 font-bold inline-flex items-center gap-1.5">
              <ShieldCheck size={14} /> {superAdminCount} Super Admin
            </span>
          </div>
        </div>

        {/* Form Tambah Operator Baru */}
        <form
          onSubmit={handleCreateUser}
          className={`p-4 sm:p-5 rounded-2xl border mb-6 ${ui.surfaceSubtle}`}
        >
          <div className="flex items-center gap-2 mb-3">
            <UserPlus size={15} className="text-emerald-500" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider">
              Tambah Operator Baru
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
            <input
              type="text"
              required
              placeholder="Nama Lengkap"
              value={newUserForm.nama}
              onChange={(e) =>
                setNewUserForm({ ...newUserForm, nama: e.target.value })
              }
              className={`min-h-[44px] px-3.5 rounded-xl border ${ui.inputBg}`}
            />
            <input
              type="text"
              required
              placeholder="Username Login"
              value={newUserForm.username}
              onChange={(e) =>
                setNewUserForm({ ...newUserForm, username: e.target.value })
              }
              className={`min-h-[44px] px-3.5 rounded-xl border font-mono ${ui.inputBg}`}
            />
            <input
              type="text"
              required
              placeholder="Password"
              value={newUserForm.password}
              onChange={(e) =>
                setNewUserForm({ ...newUserForm, password: e.target.value })
              }
              className={`min-h-[44px] px-3.5 rounded-xl border ${ui.inputBg}`}
            />
            <select
              value={newUserForm.role}
              onChange={(e) =>
                setNewUserForm({ ...newUserForm, role: e.target.value })
              }
              className={`min-h-[44px] px-3.5 rounded-xl border font-semibold ${ui.inputBg}`}
            >
              <option value="KASIR">Kasir</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
            <button
              type="submit"
              className={`min-h-[44px] px-4 rounded-xl font-bold shadow-xs ${ui.accentBtn}`}
            >
              + Tambah Akun
            </button>
          </div>
        </form>

        {/* Tabel Daftar Operator */}
        <div className="overflow-x-auto rounded-xl border border-slate-500/20">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr
                className={`border-b text-[11px] uppercase tracking-wider font-bold ${ui.tableHead}`}
              >
                <th className="p-3.5">Nama Operator</th>
                <th className="p-3.5">Username</th>
                <th className="p-3.5">Hak Akses</th>
                <th className="p-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map((u) => {
                const isCurrent = u.id === currentUser.id;
                const initials = (u.nama || "U")
                  .split(" ")
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase();

                return (
                  <tr
                    key={u.id}
                    className={`border-b last:border-none transition duration-150 ${ui.tableRow}`}
                  >
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl font-mono font-extrabold text-xs flex items-center justify-center shrink-0 ${
                            u.role === "SUPER_ADMIN"
                              ? "bg-emerald-500/15 text-emerald-500"
                              : "bg-amber-500/15 text-amber-500"
                          }`}
                        >
                          {initials}
                        </div>
                        <div>
                          <span className="font-bold text-sm block">
                            {u.nama}
                          </span>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500 font-semibold mt-0.5">
                              <CheckCircle2 size={11} /> Sesi Sedang Aktif
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-lg border font-mono font-semibold ${ui.surfaceSubtle}`}
                      >
                        @{u.username}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold ${
                          u.role === "SUPER_ADMIN"
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-amber-500/15 text-amber-500"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            u.role === "SUPER_ADMIN"
                              ? "bg-emerald-500"
                              : "bg-amber-500"
                          }`}
                        />
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => handleDeleteUser(u)}
                        disabled={isCurrent}
                        title={
                          isCurrent
                            ? "Akun yang sedang login tidak dapat dihapus"
                            : "Hapus akun"
                        }
                        className="min-h-[38px] w-9 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 disabled:opacity-30 inline-flex items-center justify-center transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
