import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/Rancang_Bangun_Aplikasi_Penjualan_Toko_Arfan_Hashif/",
  server: {
    port: 5173,
  },
});
