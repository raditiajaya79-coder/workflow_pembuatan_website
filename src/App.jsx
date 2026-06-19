import React, { useState, useEffect } from "react"; // Mengimpor React dan hooks dasar untuk manajemen state
// Mengimpor sub-komponen utama aplikasi
import { SearchBar } from "./components/SearchBar";
import { MindMapCanvas } from "./components/MindMapCanvas";
// Mengimpor data workflow mentah dan utilitas flatting
import { workflowData, getFlattenedStages } from "./data/workflowData";
// Mengimpor ikon-ikon dekoratif dari Lucide React
import { Sun, Moon } from "lucide-react";

/**
 * App
 * Komponen induk utama aplikasi yang mengelola state global,
 * sinkronisasi tema gelap/terang ke LocalStorage, integrasi pencarian,
 * indeks tahapan terpilih, dan penangan event tombol panah keyboard global.
 *
 * @returns {JSX.Element} Antarmuka aplikasi bertipe guided mindmap
 */
export default function App() {
  // Mendatarkan data workflow pohon menjadi list 15 tahapan satu dimensi
  const stages = getFlattenedStages(workflowData);

  // State untuk mengelola tema gelap (dark mode), membaca nilai awal dari localStorage browser
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Membaca status tema tersimpan sebelumnya di browser
    const savedTheme = localStorage.getItem("theme");
    // Mengembalikan true jika bertema 'dark', atau jika pengguna menyukai skema gelap bawaan OS
    return savedTheme === "dark" || (!savedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches);
  });

  // State pencarian teks dari input SearchBar
  const [searchQuery, setSearchQuery] = useState("");
  
  // State indeks tahapan aktif saat ini (0 sampai 14)
  const [currentStageIndex, setCurrentStageIndex] = useState(0);

  // Efek samping untuk menerapkan/menghapus class 'dark' pada root HTML saat status tema berubah
  useEffect(() => {
    // Memeriksa status dark mode aktif
    if (isDarkMode) {
      // Menambahkan class 'dark' ke elemen html teratas browser
      document.documentElement.classList.add("dark");
      // Menyimpan preferensi tema gelap ke localStorage
      localStorage.setItem("theme", "dark");
    } else {
      // Menghapus class 'dark' dari elemen html
      document.documentElement.classList.remove("dark");
      // Menyimpan preferensi tema terang ke localStorage
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]); // Dipicu setiap kali state isDarkMode berubah

  // Efek samping untuk mendeteksi penekanan tombol panah kiri/kanan keyboard secara global
  useEffect(() => {
    // Fungsi penangan event keydown
    const handleKeyDown = (e) => {
      // Jika menekan panah kanan, maju ke stage berikutnya (batas indeks 14)
      if (e.key === "ArrowRight") {
        // Update indeks aktif secara bertahap
        setCurrentStageIndex((prev) => Math.min(prev + 1, stages.length - 1));
      } 
      // Jika menekan panah kiri, mundur ke stage sebelumnya (batas indeks 0)
      else if (e.key === "ArrowLeft") {
        // Update indeks aktif secara bertahap
        setCurrentStageIndex((prev) => Math.max(prev - 1, 0));
      }
    };

    // Mendaftarkan event listener pada window browser
    window.addEventListener("keydown", handleKeyDown);

    // Fungsi pembersihan event listener saat unmount komponen
    return () => {
      // Menghapus listener keydown
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [stages.length]); // Memantau perubahan panjang list stages

  // Efek samping untuk mendeteksi pencarian kueri dan melompatkan halaman secara otomatis
  useEffect(() => {
    // Abaikan jika kolom pencarian kosong
    if (!searchQuery.trim()) return;
    
    // Standardisasi kueri teks
    const query = searchQuery.toLowerCase();
    
    // Cari kecocokan stage pertama berdasarkan judul
    const matchedIndex = stages.findIndex((stage) => 
      stage.title.toLowerCase().includes(query)
    );

    // Jika ditemukan indeks yang cocok
    if (matchedIndex !== -1) {
      // Atur indeks aktif langsung ke stage yang cocok tersebut
      setCurrentStageIndex(matchedIndex);
    }
  }, [searchQuery]); // Dipicu setiap kali input pencarian berubah

  // Fungsi toggle tema gelap/terang secara manual
  const toggleTheme = () => {
    // Membalik nilai state isDarkMode
    setIsDarkMode(!isDarkMode);
  };

  // Render Layout Aplikasi Utama
  return (
    // Penampung terluar fit-to-screen (100% viewport width & height) untuk mencegah scrolling halaman utama
    <div className="w-screen h-screen overflow-hidden flex flex-col bg-bg-canvas-light dark:bg-bg-canvas-dark text-slate-800 dark:text-slate-100 transition-colors duration-300">
      
      {/* 
        HEADER UTAMA APLIKASI
        Tinggi diatur statis 7rem (70px) agar sisa tinggi 100vh dialokasikan penuh untuk konten utama.
      */}
      <header className="h-[7rem] w-full flex items-center justify-between px-6 sm:px-12 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-10 transition-colors duration-300">
        
        {/* Sisi Kiri: Judul Website / Logo */}
        <div className="flex items-center gap-3">
          {/* Judul menggunakan fluid typography clamp */}
          <h1 className="text-[1.5rem] sm:text-[1.6rem] font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 dark:from-white dark:via-indigo-200 dark:to-white bg-clip-text text-transparent">
            WebDev Lifecycle
          </h1>
        </div>

        {/* Sisi Tengah: SearchBar */}
        <div className="flex-1 max-w-[45rem] mx-4">
          <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </div>

        {/* Sisi Kanan: Kontrol Tema dan Badge Status */}
        <div className="flex items-center gap-4">
          {/* Badge Presentasi */}
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[1.1rem] font-bold rounded-lg bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
            Interactive Mindmap Slides
          </span>

          {/* Tombol Pengubah Tema Terang/Gelap */}
          <button
            onClick={toggleTheme}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 rounded-xl border border-slate-200/50 dark:border-slate-800/85 transition-all shadow-sm"
            title={isDarkMode ? "Ganti ke Mode Terang" : "Ganti ke Mode Gelap"}
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </button>
        </div>

      </header>

      {/* 
        AREA SLIDE MINDMAP UTAMA
        Tinggi dinamis sisa dari header (100vh - 7rem).
      */}
      <main className="flex-1 w-full h-[calc(100vh-7rem)] overflow-hidden">
        <MindMapCanvas
          currentStageIndex={currentStageIndex}
          setCurrentStageIndex={setCurrentStageIndex}
          isDarkMode={isDarkMode}
          searchQuery={searchQuery}
          stages={stages}
        />
      </main>

    </div>
  );
}
