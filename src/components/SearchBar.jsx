import React, { useState } from "react"; // Mengimpor React dan hook useState untuk melacak fokus input
import { Search, X } from "lucide-react"; // Mengimpor ikon Search dan Close (X) dari Lucide React

/**
 * SearchBar
 * Komponen pencarian melayang di bagian atas kanvas mind map.
 * Memiliki animasi ekspansi lebar dan pendaran ring ketika menerima fokus input.
 *
 * @param {Object} props - Parameter input berupa query pencarian dan setternya
 * @returns {JSX.Element} Elemen search bar yang modern dan responsif
 */
export function SearchBar({ searchQuery, setSearchQuery }) {
  // State lokal untuk melacak apakah input sedang menerima fokus/kursor aktif
  const [isFocused, setIsFocused] = useState(false);

  // Fungsi penangan pembersihan input pencarian saat tombol X diklik
  const handleClear = () => {
    // Mereset state query pencarian kembali menjadi string kosong
    setSearchQuery("");
  };

  // Render elemen input pencarian dengan gaya glassmorphic premium
  return (
    // Penampung utama dengan transisi lebar dinamis ketika difokuskan (40rem ke 44rem)
    <div className={`relative w-full mx-auto z-10 transition-all duration-300 ${
      isFocused ? "max-w-[44rem]" : "max-w-[40rem]"
    }`}>
      {/* Container utama dengan efek border tipis, bayangan lembut, dan backdrop blur */}
      <div className={`flex items-center gap-3 px-4 py-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl border transition-all duration-300 ${
        isFocused 
          ? "border-indigo-500 dark:border-indigo-400 ring-4 ring-indigo-500/10 shadow-indigo-100/50 dark:shadow-none" 
          : "border-slate-200/80 dark:border-slate-700/80 shadow-lg shadow-slate-100 dark:shadow-none"
      }`}>
        
        {/* Ikon pencarian di sebelah kiri input dengan transisi warna saat fokus */}
        <Search className={`w-5 h-5 flex-shrink-0 transition-colors duration-300 ${
          isFocused ? "text-indigo-500 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500"
        }`} />
        
        {/* Input text pencarian utama */}
        <input
          type="text"
          value={searchQuery}
          // Memperbarui state pencarian di App.jsx ketika user mengetik
          onChange={(e) => setSearchQuery(e.target.value)}
          // Set status fokus aktif ketika kursor masuk
          onFocus={() => setIsFocused(true)}
          // Set status fokus tidak aktif ketika kursor keluar
          onBlur={() => setIsFocused(false)}
          placeholder="Cari tahapan workflow..."
          // Menggunakan ukuran font clamp agar berskala proporsional pada mobile dan desktop (1.4rem ~ 14px)
          className="w-full bg-transparent border-none outline-none text-[1.4rem] font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-0 p-0"
        />

        {/* Menampilkan tombol reset (X) hanya jika input pencarian tidak kosong */}
        {searchQuery && (
          <button
            onClick={handleClear}
            // Memberikan efek hover yang lembut pada tombol hapus
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-all flex-shrink-0 active:scale-90"
            title="Bersihkan pencarian"
          >
            {/* Menggambar ikon silang untuk pembersihan input */}
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
