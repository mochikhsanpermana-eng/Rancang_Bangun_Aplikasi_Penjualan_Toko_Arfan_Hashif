const express = require("express");
const prisma = require("../config/prisma");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      include: {
        details: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      cart,
      uangBayar,
      kasirName,
      paymentMethod,
      subtotalHarga,
      diskon,
      pajak,
      totalHarga,
    } = req.body;
    if (!Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({ error: "Keranjang belanja kosong." });
    }

    const calculatedSub = cart.reduce(
      (sum, item) => sum + Number(item.hargaJual) * Number(item.qty),
      0,
    );
    const sub =
      subtotalHarga !== undefined ? Number(subtotalHarga) : calculatedSub;
    const disc = Number(diskon) || 0;
    const tax = Number(pajak) || 0;
    const grand =
      totalHarga !== undefined
        ? Number(totalHarga)
        : Math.max(0, sub - disc) + tax;
    const bayar = Number(uangBayar) || grand;
    const uangKembali = Math.max(0, bayar - grand);
    const noNota = `TRX-${Date.now().toString().slice(-8)}`;

    const result = await prisma.$transaction(async (tx) => {
      const trx = await tx.transaction.create({
        data: {
          noNota,
          kasirName: kasirName || "Kasir",
          paymentMethod: paymentMethod || "TUNAI",
          subtotalHarga: sub,
          diskon: disc,
          pajak: tax,
          totalHarga: grand,
          uangBayar: bayar,
          uangKembali,
          details: {
            create: cart.map((item) => ({
              productId: Number(item.id),
              qty: Number(item.qty),
              hargaSatuan: Number(item.hargaJual),
              subTotal: Number(item.hargaJual) * Number(item.qty),
            })),
          },
        },
        include: {
          details: { include: { product: true } },
        },
      });

      const stockChanges = [];
      for (const item of cart) {
        const prod = await tx.product.findUnique({
          where: { id: Number(item.id) },
        });
        if (prod) {
          const nextFisik = Math.max(0, prod.stokFisik - Number(item.qty));
          await tx.product.update({
            where: { id: prod.id },
            data: {
              stokSistem: Math.max(0, prod.stokSistem - Number(item.qty)),
              stokFisik: nextFisik,
            },
          });
          stockChanges.push({
            id: prod.id,
            namaBarang: prod.namaBarang,
            qtyTerjual: Number(item.qty),
            sisaStokFisik: nextFisik,
            satuan: prod.satuan,
          });
        }
      }

      return { transaction: trx, stockChanges };
    });

    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
