const express = require("express");
const prisma = require("../config/prisma");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: { kodeBarang: "asc" },
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      kodeBarang,
      namaBarang,
      satuan,
      stokSistem,
      stokFisik,
      hpp,
      hargaJual,
      categoryId,
      imageUrl,
    } = req.body;
    const product = await prisma.product.create({
      data: {
        kodeBarang: kodeBarang.trim().toUpperCase(),
        namaBarang,
        satuan: satuan || "Pcs",
        stokSistem: Number(stokSistem) || 0,
        stokFisik: Number(stokFisik) || 0,
        hpp: Number(hpp) || 0,
        hargaJual: Number(hargaJual) || 0,
        imageUrl: imageUrl || null,
        categoryId: Number(categoryId),
      },
      include: { category: true },
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const {
      namaBarang,
      satuan,
      stokSistem,
      stokFisik,
      hpp,
      hargaJual,
      categoryId,
      imageUrl,
    } = req.body;
    const updated = await prisma.product.update({
      where: { id: Number(req.params.id) },
      data: {
        namaBarang,
        satuan,
        stokSistem: Number(stokSistem),
        stokFisik: Number(stokFisik),
        hpp: Number(hpp),
        hargaJual: Number(hargaJual),
        categoryId: Number(categoryId),
        ...(imageUrl !== undefined ? { imageUrl } : {}),
      },
      include: { category: true },
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch("/:id/restock", async (req, res) => {
  try {
    const { jumlahTambah, mode } = req.body;
    const qty = Number(jumlahTambah);
    const current = await prisma.product.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!current)
      return res.status(404).json({ error: "Produk tidak ditemukan" });

    const updated = await prisma.product.update({
      where: { id: current.id },
      data: {
        stokFisik: current.stokFisik + qty,
        stokSistem:
          mode === "keduanya" ? current.stokSistem + qty : current.stokSistem,
      },
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
