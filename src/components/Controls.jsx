import React, { useState, useEffect } from "react"; // Mengimpor React dan hooks dasar untuk siklus hidup komponen
// Mengimpor ikon-ikon premium dari Lucide React
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Sun, 
  Moon, 
  Maximize, 
  Minimize,
  ChevronsUpDown,
  ChevronsDownUp,
  Focus
} from "lucide-react";

/**
 * Controls
 * Panel tombol kendali terapung untuk memanipulasi kanvas (zoom, reset, auto-fit),
 * ekspansi global node (expand all, collapse all), mengubah tema, dan fullscreen.
 *
 * @param {Object} props - Berisi event handlers zoom, reset, expand, theme, dan auto-fit
 * @returns {JSX.Element} Panel kontrol melayang yang rapi
 */
export function Controls({ 
  zoomIn, 
  zoomOut, 
  reset, 
  autoFit,
  expandAll,
  collapseAll,
  zoom, 
  isDarkMode, 
  setIsDarkMode 
}) {
  // State lokal untuk melacak apakah aplikasi sedang dalam mode fullscreen
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Efek untuk memantau perubahan status fullscreen melalui event listener browser
  useEffect(() => {
    // Fungsi handler untuk memperbarui state sesuai status fullscreen terkini
    const handleFullscreenChange = () => {
      // Memeriksa keberadaan elemen fullscreen aktif di dokumen browser
      setIsFullscreen(!!document.fullscreenElement);
    };

    // Mendaftarkan event listener untuk mendeteksi perubahan layar penuh
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    
    // Fungsi pembersih ketika komponen di-unmount agar tidak terjadi kebocoran memori
    return () => {
      // Menghapus event listener dari dokumen
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []); // Hanya dijalankan satu kali saat mounting awal

  // Fungsi untuk mengganti mode fullscreen (aktif / nonaktif)
  const toggleFullscreen = () => {
    // Memeriksa jika saat ini tidak dalam mode fullscreen
    if (!document.fullscreenElement) {
      // Meminta browser untuk menampilkan seluruh halaman dalam layar penuh
      document.documentElement.requestFullscreen().catch((err) => {
        // Logging error jika permintaan fullscreen ditolak oleh browser
        console.error("Gagal mengaktifkan mode Fullscreen:", err);
      });
    } else {
      // Mengeluarkan browser dari mode layar penuh
      document.exitFullscreen();
    }
  };

  // Fungsi untuk mengganti tema antara Gelap (Dark) dan Terang (Light)
  const toggleTheme = () => {
    // Mengubah nilai state dark mode menjadi kebalikannya
    setIsDarkMode(!isDarkMode);
  };

  // Render kumpulan tombol kontrol dengan visual melayang yang elegan
  return (
    // Panel melayang di sudut kiri bawah layar dengan jarak padding rem yang aman
    <div className="absolute bottom-[2rem] left-[2rem] z-10 flex flex-col sm:flex-row items-center gap-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-lg transition-colors duration-300">
      
      {/* Kelompok Kontrol Zoom Kanvas */}
      <div className="flex items-center gap-1 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-700 pb-2 sm:pb-0 sm:pr-2">
        {/* Tombol Perkecil Kanvas */}
        <button
          onClick={zoomOut}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-all"
          title="Zoom Out"
        >
          <ZoomOut className="w-5 h-5" />
        </button>

        {/* Indikator persentase skala zoom saat ini */}
        <span className="text-[1.2rem] font-bold text-slate-500 dark:text-slate-400 w-[5rem] text-center select-none">
          {/* Menghitung persen skala zoom */}
          {Math.round(zoom * 100)}%
        </span>

        {/* Tombol Perbesar Kanvas */}
        <button
          onClick={zoomIn}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-all"
          title="Zoom In"
        >
          <ZoomIn className="w-5 h-5" />
        </button>

        {/* Tombol Reset Posisi & Skala Kanvas */}
        <button
          onClick={reset}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-all ml-1"
          title="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Tombol Auto Fit View (Mengatur zoom & pan agar pas di layar) */}
        <button
          onClick={autoFit || reset} // Jalankan autofit jika terdaftar, jika tidak lakukan reset standard
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-all"
          title="Auto Fit View"
        >
          <Focus className="w-4 h-4 text-brand-light dark:text-brand-dark" />
        </button>
      </div>

      {/* Kelompok Kontrol Ekspansi Node */}
      <div className="flex items-center gap-1 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-700 pb-2 sm:pb-0 sm:pr-2">
        {/* Tombol Buka Semua Node */}
        <button
          onClick={expandAll}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-all"
          title="Buka Semua Cabang"
        >
          <ChevronsUpDown className="w-5 h-5" />
        </button>

        {/* Tombol Tutup Semua Node */}
        <button
          onClick={collapseAll}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-all"
          title="Tutup Semua Cabang"
        >
          <ChevronsDownUp className="w-5 h-5" />
        </button>
      </div>

      {/* Kelompok Kontrol Setelan Sistem (Tema & Layar Penuh) */}
      <div className="flex items-center gap-2 pt-1 sm:pt-0">
        {/* Tombol Layar Penuh (Fullscreen) */}
        <button
          onClick={toggleFullscreen}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-all"
          title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
        >
          {/* Menampilkan ikon minimize atau maximize secara dinamis */}
          {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
        </button>

        {/* Tombol Pengubah Tema Terang/Gelap */}
        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-all"
          title={isDarkMode ? "Ganti ke Mode Terang" : "Ganti ke Mode Gelap"}
        >
          {/* Menampilkan ikon matahari untuk terang dan bulan untuk gelap */}
          {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-indigo-600" />}
        </button>
      </div>

    </div>
  );
}
