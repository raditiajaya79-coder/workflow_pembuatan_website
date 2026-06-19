import React, { useRef, useState, useEffect } from "react"; // Mengimpor React dan hooks dasar
import { Map } from "lucide-react"; // Mengimpor ikon Map untuk label header minimap

/**
 * MiniMap
 * Komponen peta navigasi kecil di sudut kanan bawah kanvas. Renders visualisasi miniatur
 * dari pohon workflow, melacak outline jendela layar (viewport), dan mengizinkan klik-seret
 * untuk melakukan perpindahan (panning) secara instan.
 *
 * @param {Object} props - Koordinat pan, zoom, setter pan, status tema, dan daftar node aktif
 * @returns {JSX.Element} Panel minimap interaktif terapung
 */
export function MiniMap({
  pan,
  zoom,
  setPan,
  expandedNodes,
  isDarkMode
}) {
  // Referensi DOM ke container terluar minimap
  const minimapRef = useRef(null);
  // State untuk mendeteksi status seret (dragging) pada viewport minimap
  const [isDragging, setIsDragging] = useState(false);

  // Dimensi pixel minimap (width = 160px, height = 100px)
  const miniWidth = 160;
  const miniHeight = 100;
  // Titik pusat pemetaan untuk koordinat Root Node (25px dari kiri, 50px dari atas)
  const centerX = 30;
  const centerY = 50;
  // Faktor skala konversi dari koordinat kanvas ke koordinat mini (1px canvas = 0.05px minimap)
  const factor = 0.05;

  // Lebar dan tinggi dinamis viewport browser (diambil secara real-time)
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight - 70 // Dikurangi tinggi header (7rem / 70px)
  });

  // Efek samping untuk terus memantau ukuran layar jika pengguna mengubah ukuran browser
  useEffect(() => {
    // Fungsi handler untuk memperbarui state ukuran window
    const handleResize = () => {
      // Set lebar dan tinggi viewport terkini
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight - 70
      });
    };
    // Mendaftarkan event listener resize layar
    window.addEventListener("resize", handleResize);
    
    // Fungsi pembersih
    return () => {
      // Hapus event listener resize
      window.removeEventListener("resize", handleResize);
    };
  }, []); // Hanya dijalankan saat mounting awal

  // Hitung dimensi outline box viewport di minimap
  // Ukuran outline = (ukuran_viewport * factor) / zoom
  const viewportMiniWidth = (windowSize.width * factor) / zoom;
  const viewportMiniHeight = (windowSize.height * factor) / zoom;

  // Hitung posisi horizontal (left) dan vertikal (top) outline box viewport di minimap
  // Menggunakan koordinat pusat dikurangi pergeseran pan dan setengah ukuran kotak
  const viewportLeft = centerX - (pan.x * factor) - (viewportMiniWidth / 2);
  const viewportTop = centerY - (pan.y * factor) - (viewportMiniHeight / 2);

  // Fungsi internal untuk memetakan koordinat klik mouse di minimap menjadi koordinat pan utama
  const handleInteraction = (e) => {
    // Periksa keberadaan ref elemen minimap
    if (!minimapRef.current) return;
    
    // Mengambil batas letak kotak minimap di layar screen
    const rect = minimapRef.current.getBoundingClientRect();
    // Koordinat klik horizontal relatif terhadap sudut kiri minimap
    const clickX = e.clientX - rect.left;
    // Koordinat klik vertikal relatif terhadap sudut atas minimap
    const clickY = e.clientY - rect.top;

    // Menghitung koordinat pergeseran (pan) baru untuk kanvas utama
    // Rumus: pan = (posisi_klik - pusat) / -factor
    const targetPanX = -(clickX - centerX) / factor;
    const targetPanY = -(clickY - centerY) / factor;

    // Memperbarui state koordinat pan di App.jsx
    setPan({ x: targetPanX, y: targetPanY });
  };

  // Handler interaksi mouse click dimulai pada minimap
  const handleMouseDown = (e) => {
    // Pastikan hanya mendeteksi klik kiri mouse
    if (e.button !== 0) return;
    // Aktifkan status menyeret
    setIsDragging(true);
    // Jalankan kalkulasi pan saat klik pertama
    handleInteraction(e);
  };

  // Handler pergerakan mouse ketika menyeret di minimap
  const handleMouseMove = (e) => {
    // Hanya proses koordinat jika user dalam kondisi click & drag
    if (!isDragging) return;
    // Jalankan pembaruan pan secara kontinu
    handleInteraction(e);
  };

  // Handler melepas seretan mouse
  const handleMouseUp = () => {
    // Nonaktifkan status menyeret
    setIsDragging(false);
  };

  // Efek samping untuk mendaftarkan pelepasan seretan mouse secara global di luar area minimap
  useEffect(() => {
    // Jika user melepaskan mouse di luar area minimap, tetap matikan status dragging
    const handleGlobalMouseUp = () => {
      // Set status dragging ke false
      setIsDragging(false);
    };

    // Tambahkan listener mouse up pada window browser
    window.addEventListener("mouseup", handleGlobalMouseUp);
    
    // Fungsi pembersih
    return () => {
      // Hapus listener global
      window.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, []); // Hanya dijalankan saat mounting awal

  // Cek ekspansi root untuk mewarnai garis cabang
  const isRootExpanded = expandedNodes.includes("root");

  // Render Minimap Widget
  return (
    // Container melayang di pojok kanan bawah kanvas dengan styling glassmorphic modern
    <div className="absolute bottom-[2rem] right-[2rem] z-10 w-[20rem] h-[14rem] bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xl overflow-hidden p-[1.2rem] flex flex-col justify-between transition-colors duration-300 pointer-events-auto select-none">
      
      {/* Header Minimap: Label dan Ikon */}
      <div className="flex items-center gap-1.5 text-[1.1rem] font-bold text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-700/50 pb-1.5">
        <Map className="w-4 h-4" />
        <span>Overview Map</span>
      </div>

      {/* 
        Area Render Miniatur Kanvas
        Menggambar struktur pohon menggunakan representasi SVG yang disederhanakan.
      */}
      <div 
        ref={minimapRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        // Ubah kursor menjadi crosshair/move saat melintas
        className="relative flex-1 w-full mt-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 overflow-hidden cursor-crosshair"
      >
        {/* Visualisasi Skema Struktur Pohon dengan SVG */}
        <svg className="w-full h-full pointer-events-none">
          {/* 1. Garis Koneksi Cabang Root ke 5 Fase */}
          {isRootExpanded && (
            <>
              {/* Garis ke Fase 1 */}
              <line x1="40" y1="50" x2="70" y2="18" stroke={isDarkMode ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              {/* Garis ke Fase 2 */}
              <line x1="40" y1="50" x2="70" y2="34" stroke={isDarkMode ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              {/* Garis ke Fase 3 */}
              <line x1="40" y1="50" x2="70" y2="50" stroke={isDarkMode ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              {/* Garis ke Fase 4 */}
              <line x1="40" y1="50" x2="70" y2="66" stroke={isDarkMode ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              {/* Garis ke Fase 5 */}
              <line x1="40" y1="50" x2="70" y2="82" stroke={isDarkMode ? "#475569" : "#cbd5e1"} strokeWidth="1" />
            </>
          )}

          {/* 2. Garis Koneksi dari Cabang Fase ke Stage Dots (jika fase terekspansi) */}
          {/* Cabang Fase 1 */}
          {isRootExpanded && expandedNodes.includes("phase-1") && (
            <>
              <line x1="82" y1="18" x2="110" y2="8" stroke="#3b82f6" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="18" x2="110" y2="14" stroke="#3b82f6" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="18" x2="110" y2="20" stroke="#3b82f6" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="18" x2="110" y2="26" stroke="#3b82f6" strokeWidth="0.8" opacity="0.5" />
            </>
          )}
          {/* Cabang Fase 2 */}
          {isRootExpanded && expandedNodes.includes("phase-2") && (
            <>
              <line x1="82" y1="34" x2="110" y2="31" stroke="#8b5cf6" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="34" x2="110" y2="36" stroke="#8b5cf6" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="34" x2="110" y2="41" stroke="#8b5cf6" strokeWidth="0.8" opacity="0.5" />
            </>
          )}
          {/* Cabang Fase 3 */}
          {isRootExpanded && expandedNodes.includes("phase-3") && (
            <>
              <line x1="82" y1="50" x2="110" y2="48" stroke="#ec4899" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="50" x2="110" y2="54" stroke="#ec4899" strokeWidth="0.8" opacity="0.5" />
            </>
          )}
          {/* Cabang Fase 4 */}
          {isRootExpanded && expandedNodes.includes("phase-4") && (
            <>
              <line x1="82" y1="66" x2="110" y2="61" stroke="#f59e0b" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="66" x2="110" y2="66" stroke="#f59e0b" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="66" x2="110" y2="71" stroke="#f59e0b" strokeWidth="0.8" opacity="0.5" />
            </>
          )}
          {/* Cabang Fase 5 */}
          {isRootExpanded && expandedNodes.includes("phase-5") && (
            <>
              <line x1="82" y1="82" x2="110" y2="77" stroke="#10b981" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="82" x2="110" y2="82" stroke="#10b981" strokeWidth="0.8" opacity="0.5" />
              <line x1="82" y1="82" x2="110" y2="87" stroke="#10b981" strokeWidth="0.8" opacity="0.5" />
            </>
          )}

          {/* 3. Penggambaran Node Utama (Pills/Rectangles) */}
          {/* Root Node */}
          <rect x="20" y="46" width="20" height="8" rx="2" fill="#6366f1" />

          {/* Render 5 Fase Cabang (hanya jika root terekspansi) */}
          {isRootExpanded && (
            <>
              {/* Fase 1 */}
              <rect x="70" y="15" width="12" height="6" rx="1.5" fill="#3b82f6" />
              {/* Fase 2 */}
              <rect x="70" y="31" width="12" height="6" rx="1.5" fill="#8b5cf6" />
              {/* Fase 3 */}
              <rect x="70" y="47" width="12" height="6" rx="1.5" fill="#ec4899" />
              {/* Fase 4 */}
              <rect x="70" y="63" width="12" height="6" rx="1.5" fill="#f59e0b" />
              {/* Fase 5 */}
              <rect x="70" y="79" width="12" height="6" rx="1.5" fill="#10b981" />
            </>
          )}

          {/* 4. Render Titik-Titik Stage/Tahapan (hanya jika fase induk terekspansi) */}
          {/* Stage Fase 1 */}
          {isRootExpanded && expandedNodes.includes("phase-1") && (
            <>
              <circle cx="110" cy="8" r="1.5" fill="#3b82f6" />
              <circle cx="110" cy="14" r="1.5" fill="#3b82f6" />
              <circle cx="110" cy="20" r="1.5" fill="#3b82f6" />
              <circle cx="110" cy="26" r="1.5" fill="#3b82f6" />
            </>
          )}
          {/* Stage Fase 2 */}
          {isRootExpanded && expandedNodes.includes("phase-2") && (
            <>
              <circle cx="110" cy="31" r="1.5" fill="#8b5cf6" />
              <circle cx="110" cy="36" r="1.5" fill="#8b5cf6" />
              <circle cx="110" cy="41" r="1.5" fill="#8b5cf6" />
            </>
          )}
          {/* Stage Fase 3 */}
          {isRootExpanded && expandedNodes.includes("phase-3") && (
            <>
              <circle cx="110" cy="48" r="1.5" fill="#ec4899" />
              <circle cx="110" cy="54" r="1.5" fill="#ec4899" />
            </>
          )}
          {/* Stage Fase 4 */}
          {isRootExpanded && expandedNodes.includes("phase-4") && (
            <>
              <circle cx="110" cy="61" r="1.5" fill="#f59e0b" />
              <circle cx="110" cy="66" r="1.5" fill="#f59e0b" />
              <circle cx="110" cy="71" r="1.5" fill="#f59e0b" />
            </>
          )}
          {/* Stage Fase 5 */}
          {isRootExpanded && expandedNodes.includes("phase-5") && (
            <>
              <circle cx="110" cy="77" r="1.5" fill="#10b981" />
              <circle cx="110" cy="82" r="1.5" fill="#10b981" />
              <circle cx="110" cy="87" r="1.5" fill="#10b981" />
            </>
          )}
        </svg>

        {/* 
          Viewport Indicator Box
          Kotak pembatas semi-transparan dengan border biru yang melacak jangkauan layar terkini.
        */}
        <div 
          style={{
            width: `${viewportMiniWidth}px`,
            height: `${viewportMiniHeight}px`,
            left: `${viewportLeft}px`,
            top: `${viewportTop}px`
          }}
          className="absolute border-[0.15rem] border-brand-light dark:border-brand-dark bg-indigo-500/10 rounded pointer-events-none transition-all duration-75"
        />

      </div>

    </div>
  );
}
