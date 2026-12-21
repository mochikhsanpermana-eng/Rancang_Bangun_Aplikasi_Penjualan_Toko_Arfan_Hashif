# Aplikasi POS & Stock Opname — Toko Arfan Hashif Stationery

## Struktur Proyek Modular (Fullstack)

```text
Rancang_Bangun_Aplikasi_Penjualan_Toko_Arfan_Hashif/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma              # Skema database SQLite (User, Category, Product, Transaction)
│   │   └── seed.js                    # Data awal 2 akun, 3 kategori, & 64 produk toko
│   └── src/
│       ├── config/
│       │   └── prisma.js              # Instance tunggal PrismaClient
│       ├── routes/
│       │   ├── authRoutes.js          # Endpoint login Kasir & Super Admin
│       │   ├── categoryRoutes.js      # Endpoint kategori produk
│       │   ├── productRoutes.js       # Endpoint CRUD produk & restock
│       │   ├── transactionRoutes.js   # Endpoint transaksi kasir & riwayat omzet
│       │   └── userRoutes.js          # Endpoint manajemen akun operator
│       └── index.js                   # Entry point server Express (tautan route)
└── frontend/
    └── src/
        ├── components/
        │   ├── InventoryModals.jsx    # Modal Restock (+ Stok) & Modal Edit Produk/Foto
        │   ├── Navbar.jsx             # Navigasi header utama & switcher tema
        │   ├── ProductPhoto.jsx       # Komponen foto produk (Upload/URL -> Lokal -> Kategori)
        │   └── ReceiptModal.jsx       # Modal cetak struk pembayaran thermal
        ├── data/
        │   └── fallbackData.js        # Dataset cadangan 64 produk & helper foto kategori
        ├── pages/
        │   ├── InventoryPage.jsx      # Menu Stok & Harga / Cek Stok
        │   ├── LaporanPage.jsx        # Menu Laporan (Rincian Omzet & Stok Kritis <= 12)
        │   ├── LoginPage.jsx          # Halaman Login (Kasir & Super Admin)
        │   ├── PosPage.jsx            # Menu Kasir (POS) Split-Screen & Checkout
        │   └── UsersPage.jsx          # Menu Kelola Akun User
        ├── services/
        │   └── api.js                 # Konfigurasi terpusat Axios ke Backend
        ├── utils/
        │   └── theme.js               # Token warna Light Mode & Dark Mode Malam
        ├── App.jsx                    # Router utama penghubung antar halaman menu
        ├── index.css                  # Konfigurasi Tailwind CSS & aturan cetak struk
        └── main.jsx                   # Entry point React
```

## Cara Instalasi & Menjalankan di Perangkat Baru

1. **Install library (`node_modules`):**
   ```powershell
   pnpm install
   ```
2. **Siapkan database lokal SQLite & Prisma Client:**
   ```powershell
   pnpm --filter backend exec prisma generate
   pnpm --filter backend exec prisma db push
   pnpm --filter backend exec node prisma/seed.js
   ```
3. **Jalankan Backend (Terminal 1):**
   ```powershell
   pnpm --filter backend dev
   ```
4. **Jalankan Frontend (Terminal 2):**
   ```powershell
   pnpm --filter frontend dev
   ```
5. Buka browser di **`http://localhost:5173`**
   - **Super Admin:** `admin` / `admin123`
   - **Kasir:** `kasir` / `kasir123`
