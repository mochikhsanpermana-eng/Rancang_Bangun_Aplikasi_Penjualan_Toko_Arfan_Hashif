const express = require("express");
const prisma = require("../config/prisma");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, nama: true, username: true, role: true },
      orderBy: { id: "asc" },
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { nama, username, password, role } = req.body;
    const created = await prisma.user.create({
      data: {
        nama,
        username: username.trim().toLowerCase(),
        password,
        role: role || "KASIR",
      },
    });
    res.status(201).json(created);
  } catch (err) {
    res
      .status(400)
      .json({ error: "Username sudah digunakan atau data tidak valid." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
