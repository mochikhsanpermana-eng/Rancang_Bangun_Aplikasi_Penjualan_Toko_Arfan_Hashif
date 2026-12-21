const express = require("express");
const prisma = require("../config/prisma");

const router = express.Router();

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { username, password, expectedRole } = req.body;
    const user = await prisma.user.findUnique({
      where: {
        username: String(username || "")
          .trim()
          .toLowerCase(),
      },
    });

    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Username atau password salah." });
    }

    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        error: `Akun ini terdaftar sebagai ${user.role}, silakan pilih tab login yang sesuai.`,
      });
    }

    res.json({
      user: {
        id: user.id,
        nama: user.nama,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/register — Pendaftaran mandiri akun non-Super Admin (KASIR)
router.post("/register", async (req, res) => {
  try {
    const { nama, username, password } = req.body;

    if (!nama || !username || !password) {
      return res.status(400).json({
        error: "Nama lengkap, username, dan password wajib diisi.",
      });
    }

    const cleanNama = String(nama).trim();
    const cleanUsername = String(username).trim().toLowerCase();
    const cleanPassword = String(password);

    if (cleanNama.length < 3) {
      return res.status(400).json({
        error: "Nama lengkap minimal 3 karakter.",
      });
    }

    if (!/^[a-z0-9._]{4,}$/.test(cleanUsername)) {
      return res.status(400).json({
        error:
          "Username minimal 4 karakter dan hanya boleh huruf kecil, angka, titik, atau garis bawah.",
      });
    }

    if (["admin", "superadmin", "owner", "root"].includes(cleanUsername)) {
      return res.status(403).json({
        error:
          "Username tersebut dicadangkan untuk sistem. Gunakan username lain.",
      });
    }

    if (cleanPassword.length < 6) {
      return res.status(400).json({
        error: "Password minimal 6 karakter.",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { username: cleanUsername },
    });

    if (existingUser) {
      return res.status(409).json({
        error: "Username sudah terdaftar. Silakan gunakan username lain.",
      });
    }

    // Role dikunci ke KASIR agar pendaftaran luar tidak bisa membuat akun Super Admin
    const newUser = await prisma.user.create({
      data: {
        nama: cleanNama,
        username: cleanUsername,
        password: cleanPassword,
        role: "KASIR",
      },
      select: {
        id: true,
        nama: true,
        username: true,
        role: true,
      },
    });

    return res.status(201).json({
      message: "Akun kasir berhasil dibuat.",
      user: newUser,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
