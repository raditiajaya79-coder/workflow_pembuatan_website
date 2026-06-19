import { defineConfig } from 'vite'; // Mengimpor fungsi pembentuk konfigurasi Vite
import react from '@vitejs/plugin-react'; // Mengimpor plugin React untuk Vite

// https://vitejs.dev/config/
export default defineConfig({
  // Mendaftarkan plugin React agar Vite mendukung JSX dan kompilasi React secara optimal
  plugins: [
    react() // Mengaktifkan modul hot reload dan optimasi JSX React
  ],
  // Konfigurasi server lokal untuk kemudahan akses
  server: {
    port: 5173, // Menetapkan port default 5173 untuk pengembangan lokal
    host: true // Membuka akses jaringan lokal agar bisa diuji via device lain
  }
});
