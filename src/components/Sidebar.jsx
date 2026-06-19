import React, { useState, useEffect } from "react"; // Mengimpor React dan hooks dasar
// Mengimpor ikon-ikon dari Lucide React untuk navigasi dan penanda konten
import { 
  Target, 
  Activity, 
  Terminal, 
  CheckCircle2, 
  Copy, 
  Check,
  ChevronLeft,
  ChevronRight,
  Info
} from "lucide-react";
// Mengimpor data workflow utama untuk relasi fase
import { workflowData } from "../data/workflowData";

/**
 * Sidebar
 * Panel detail tahapan yang dipasang secara permanen di kolom kanan layout desktop.
 * Menyediakan representasi visual data Tahapan Aktif, terminal Prompting AI, dan
 * kontrol navigasi slide di bagian bawah.
 *
 * @param {Object} props - Indeks tahapan aktif, setter indeks, dan array tahapan ter-flatten
 * @returns {JSX.Element} Panel sidebar detail dengan scroll internal mandiri
 */
export function Sidebar({ 
  currentStageIndex, // Indeks stage aktif saat ini (0-14)
  setCurrentStageIndex, // Setter untuk mengubah indeks
  stages // Array 15 tahapan ter-flatten
}) {
  // State untuk melacak visual penyalinan teks prompt
  const [isCopied, setIsCopied] = useState(false);

  // Ambil objek stage aktif saat ini berdasarkan indeks
  const activeStage = stages[currentStageIndex];

  // Temukan fase induk dari stage aktif untuk mewarnai tag header
  const parentPhase = workflowData.children.find(p => 
    p.children.some(s => s.id === activeStage.id)
  ) || { color: "#6366f1", title: "" };

  // Efek samping untuk mereset visual tombol salin ketika berganti stage
  useEffect(() => {
    // Reset status salin ke false
    setIsCopied(false);
  }, [currentStageIndex]); // Memantau indeks stage aktif

  // Fungsi navigasi berpindah ke stage sebelumnya
  const handlePrev = () => {
    // Kurangi indeks aktif jika masih lebih dari 0
    if (currentStageIndex > 0) {
      // Set indeks baru
      setCurrentStageIndex(currentStageIndex - 1);
    }
  };

  // Fungsi navigasi berpindah ke stage berikutnya
  const handleNext = () => {
    // Tambah indeks aktif jika masih kurang dari batas maksimum (14)
    if (currentStageIndex < stages.length - 1) {
      // Set indeks baru
      setCurrentStageIndex(currentStageIndex + 1);
    }
  };

  // Fungsi menyalin teks prompt AI ke clipboard sistem operasi
  const handleCopyPrompt = async () => {
    // Cegah proses jika prompt kosong
    if (!activeStage.prompting) return;
    try {
      // Tulis teks prompt ke clipboard secara async
      await navigator.clipboard.writeText(activeStage.prompting);
      // Nyalakan visual sukses salin
      setIsCopied(true);
      // Jalankan timer untuk mereset status salin setelah 2 detik
      setTimeout(() => {
        // Matikan visual sukses salin
        setIsCopied(false);
      }, 2000);
    } catch (err) {
      // Tampilkan error ke konsol browser jika akses dibatasi
      console.error("Gagal menyalin teks prompt:", err);
    }
  };

  // Render Sidebar Panel Detail
  return (
    <div className="w-full h-full flex flex-col justify-between bg-white dark:bg-slate-900 border-l border-slate-200/60 dark:border-slate-800/80 shadow-2xl transition-colors duration-300">
      
      {/* 
        A. AREA UTAMA KONTEN SIDEBAR
        Menggunakan overflow-y-auto secara mandiri agar sidebar dapat di-scroll
        tanpa memengaruhi kanvas mindmap di sebelahnya.
      */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
        
        {/* Header Tahapan Aktif */}
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          {/* Tag Informasi Fase dengan aksen warna dinamis */}
          <span 
            className="inline-block text-[1rem] font-extrabold tracking-wider uppercase px-3 py-1.5 rounded-full mb-3 bg-opacity-10 dark:bg-opacity-20"
            style={{ 
              color: parentPhase.color, 
              backgroundColor: `${parentPhase.color}15` 
            }}
          >
            Fase {parentPhase.id.split("-")[1]}: {parentPhase.title}
          </span>
          {/* Judul Besar Tahapan */}
          <h2 className="text-[1.8rem] sm:text-[2rem] font-bold text-slate-800 dark:text-slate-100 leading-snug">
            {activeStage.title}
          </h2>
        </div>

        {/* 1. SEKTOR TUJUAN TAHAPAN */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Target className="w-5 h-5 flex-shrink-0" />
            <h3 className="text-[1.25rem] font-extrabold tracking-wide uppercase">Tujuan</h3>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-850/40 rounded-xl border border-slate-100 dark:border-slate-800/60">
            <p className="text-[1.3rem] leading-relaxed text-slate-600 dark:text-slate-300">
              {activeStage.tujuan}
            </p>
          </div>
        </div>

        {/* 2. SEKTOR AKTIVITAS TAHAPAN */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Activity className="w-5 h-5 flex-shrink-0" />
            <h3 className="text-[1.25rem] font-extrabold tracking-wide uppercase">Aktivitas</h3>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-850/40 rounded-xl border border-slate-100 dark:border-slate-800/60">
            <p className="text-[1.3rem] leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
              {activeStage.aktivitas}
            </p>
          </div>
        </div>

        {/* 3. SEKTOR PROMPTING AI (Terminal IDE Codeblock) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-500">
              <Terminal className="w-5 h-5 flex-shrink-0" />
              <h3 className="text-[1.25rem] font-extrabold tracking-wide uppercase">Prompting AI</h3>
            </div>
            
            {/* Tombol Salin Prompt */}
            <button
              onClick={handleCopyPrompt}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[1.1rem] font-bold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all"
              title="Salin Prompt ke Clipboard"
            >
              {isCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span className="text-emerald-500">Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>
          
          {/* Emulator Terminal Hitam */}
          <div className="flex flex-col rounded-xl bg-slate-950 border border-slate-850 shadow-inner overflow-hidden font-mono text-[1.2rem] text-slate-350">
            {/* Header Mini Terminal */}
            <div className="px-4 py-2 bg-slate-900 border-b border-slate-850/80 flex items-center gap-1.5 select-none">
              <span className="w-3 h-3 rounded-full bg-rose-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            </div>
            {/* Teks Kode Terminal */}
            <div className="p-4 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-[20rem] scrollbar-thin select-text">
              <code>{activeStage.prompting}</code>
            </div>
          </div>
        </div>

        {/* 4. SEKTOR HASIL / OUTPUT */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <h3 className="text-[1.25rem] font-extrabold tracking-wide uppercase">Hasil / Output</h3>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-850/40 rounded-xl border border-slate-100 dark:border-slate-800/60">
            <p className="text-[1.3rem] leading-relaxed text-slate-600 dark:text-slate-300">
              {activeStage.hasil}
            </p>
          </div>
        </div>

      </div>

      {/* 
        B. AREA KONTROL NAVIGASI BAWAH SIDEBAR
        Menyediakan tombol navigasi Slide Sebelumnya/Selanjutnya dan petunjuk visual.
      */}
      <div className="p-5 border-t border-slate-150 dark:border-slate-800/90 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between select-none">
        
        {/* Tombol Sebelumnya */}
        <button
          onClick={handlePrev}
          disabled={currentStageIndex === 0}
          className={`flex items-center gap-1.5 px-4 py-2 text-[1.2rem] font-bold rounded-xl border transition-all ${
            currentStageIndex === 0
              ? "bg-slate-100/50 dark:bg-slate-850/30 border-slate-200 dark:border-slate-800/50 text-slate-400 dark:text-slate-600 cursor-not-allowed"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 shadow-sm"
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Prev</span>
        </button>

        {/* Petunjuk Pintasan Keyboard Panah */}
        <div className="hidden sm:flex items-center gap-1 text-[1rem] text-slate-400 dark:text-slate-500 font-semibold bg-slate-100 dark:bg-slate-850/50 px-3 py-1 rounded-full border border-slate-200/50 dark:border-slate-800/50">
          <span>Gunakan Tombol Panah</span>
          <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-[0.9rem] shadow-sm">←</kbd>
          <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-[0.9rem] shadow-sm">→</kbd>
        </div>

        {/* Tombol Selanjutnya */}
        <button
          onClick={handleNext}
          disabled={currentStageIndex === stages.length - 1}
          className={`flex items-center gap-1.5 px-4 py-2 text-[1.2rem] font-bold rounded-xl border transition-all ${
            currentStageIndex === stages.length - 1
              ? "bg-slate-100/50 dark:bg-slate-850/30 border-slate-200 dark:border-slate-800/50 text-slate-400 dark:text-slate-600 cursor-not-allowed"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 shadow-sm"
          }`}
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>

      </div>

    </div>
  );
}
