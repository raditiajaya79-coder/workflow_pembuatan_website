import React, { useState, useEffect } from "react"; // Mengimpor React dan hooks dasar untuk state dan efek samping
// Mengimpor ikon-ikon premium dari Lucide React untuk estetika presentasi
import { 
  Target, 
  Activity, 
  CheckCircle2, 
  Terminal, 
  Copy, 
  Check, 
  ChevronLeft, 
  ChevronRight,
  Info,
  Sparkles
} from "lucide-react";
// Mengimpor data workflow mentah dan utilitas flatting
import { workflowData, getFlattenedStages } from "../data/workflowData";

/**
 * SlideDeck
 * Komponen utama presentasi slide horizontal. Meratakan data 5 fase menjadi 15 slide
 * tahapan terpisah, menyusun timeline progres interaktif di atas, dan menggambar panel slide.
 *
 * @param {Object} props - Berisi index slide aktif, callback pengubah index, status pencarian, dan tema
 * @returns {JSX.Element} Antarmuka slide deck interaktif
 */
export function SlideDeck({
  currentSlideIndex, // Index slide saat ini (0-14)
  setCurrentSlideIndex, // Setter mengubah index slide aktif
  searchQuery, // Kueri pencarian teks
  isDarkMode // Status tema aktif
}) {
  // Mendatarkan data pohon workflow menjadi array 15 tahapan satu dimensi
  const stages = getFlattenedStages(workflowData);
  // State lokal untuk melacak status berhasil disalin pada tombol prompt
  const [isCopied, setIsCopied] = useState(false);

  // Efek samping untuk mereset status penyalinan teks setiap kali index slide bergeser
  useEffect(() => {
    // Kembalikan ke false setiap ada pergantian halaman
    setIsCopied(false);
  }, [currentSlideIndex]); // Memantau parameter currentSlideIndex

  // Fungsi untuk melompat ke slide berikutnya (navigasi kanan)
  const handleNext = () => {
    // Batasi index maksimum sampai panjang tahapan dikurangi 1 (index 14)
    if (currentSlideIndex < stages.length - 1) {
      // Tambahkan index aktif sebesar 1
      setCurrentSlideIndex(currentSlideIndex + 1);
    }
  };

  // Fungsi untuk melompat ke slide sebelumnya (navigasi kiri)
  const handlePrev = () => {
    // Batasi index minimum agar tidak kurang dari 0
    if (currentSlideIndex > 0) {
      // Kurangi index aktif sebesar 1
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  // Fungsi untuk menyalin teks instruksi prompting ke clipboard browser
  const handleCopyPrompt = async (text) => {
    // Batalkan proses jika teks kosong
    if (!text) return;
    try {
      // Salin secara async menggunakan API clipboard bawaan navigator
      await navigator.clipboard.writeText(text);
      // Nyalakan visual sukses salin
      setIsCopied(true);
      // Set timer otomatis untuk mematikan umpan balik sukses setelah 2 detik
      setTimeout(() => {
        // Kembalikan status salin ke false
        setIsCopied(false);
      }, 2000);
    } catch (err) {
      // Cetak kegagalan akses ke konsol
      console.error("Gagal menyalin teks prompt:", err);
    }
  };

  // Efek samping untuk memproses pencarian query secara otomatis
  useEffect(() => {
    // Jangan lakukan lompatan slide jika query pencarian kosong
    if (!searchQuery.trim()) return;
    
    // Normalisasi input pencarian
    const query = searchQuery.toLowerCase();
    
    // Temukan index stage pertama yang judulnya cocok dengan kueri
    const matchedIndex = stages.findIndex((stage) => 
      stage.title.toLowerCase().includes(query) ||
      stage.tujuan.toLowerCase().includes(query)
    );

    // Jika ditemukan tahapan yang cocok (index tidak sama dengan -1)
    if (matchedIndex !== -1) {
      // Langsung ubah slide aktif ke index yang cocok untuk mengarahkan pengguna
      setCurrentSlideIndex(matchedIndex);
    }
  }, [searchQuery]); // Dipicu setiap kali query pencarian berubah

  // Render komponen utama Slide Deck
  return (
    <div className="w-full h-full flex flex-col justify-between overflow-hidden px-6 sm:px-12 py-6">
      
      {/* 
        1. TOP TIMELINE PROGRESS BAR
        Menampilkan representasi 15 tahap yang dikelompokkan berdasarkan Fase.
        Masing-masing memiliki dots interaktif untuk melompat ke slide tertentu.
      */}
      <div className="w-full max-w-[1200px] mx-auto bg-white/70 dark:bg-slate-800/60 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-4 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4 transition-colors duration-300">
        
        {/* Info Fase Aktif Saat Ini */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {/* Tag fase dengan warna dinamis sesuai tema fase aktif */}
          <div 
            className="w-3.5 h-3.5 rounded-full animate-pulse"
            style={{ 
              // Menemukan warna fase berdasarkan stage aktif saat ini
              backgroundColor: workflowData.children.find(p => 
                p.children.some(s => s.id === stages[currentSlideIndex].id)
              )?.color || "#6366f1"
            }}
          />
          <span className="text-[1.2rem] font-bold text-slate-500 dark:text-slate-400">
            {/* Mengambil nama fase induk dari stage aktif */}
            {workflowData.children.find(p => 
              p.children.some(s => s.id === stages[currentSlideIndex].id)
            )?.title}
          </span>
        </div>

        {/* Stepper Dots (15 Tahapan) */}
        <div className="flex items-center justify-center flex-wrap gap-2 md:gap-3 flex-1 px-4">
          {stages.map((stage, idx) => {
            // Cek status apakah dot ini mewakili slide yang aktif
            const isActive = idx === currentSlideIndex;
            // Dapatkan warna fase pendukung untuk dot
            const phaseColor = workflowData.children.find(p => 
              p.children.some(s => s.id === stage.id)
            )?.color || "#6366f1";
            
            return (
              <button
                key={stage.id}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`relative h-3 rounded-full transition-all duration-300 ${
                  isActive 
                    ? "w-8 shadow-sm" 
                    : "w-3 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600"
                }`}
                style={{ 
                  // Terapkan warna fase khusus saat aktif
                  backgroundColor: isActive ? phaseColor : undefined 
                }}
                title={stage.title}
              />
            );
          })}
        </div>

        {/* Indikator Angka Slide Deck */}
        <div className="text-[1.2rem] font-extrabold text-slate-400 dark:text-slate-500 select-none flex-shrink-0">
          Slide {currentSlideIndex + 1} / {stages.length}
        </div>
      </div>

      {/* 
        2. HORIZONTAL SLIDING CONTENT WRAPPER
        Mengatur perpindahan pergeseran horizontal menggunakan CSS Translate 3D.
      */}
      <div className="flex-1 w-full max-w-[1200px] mx-auto overflow-hidden relative rounded-3xl bg-white/40 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/50 shadow-inner p-2">
        
        {/* Kontainer Flex Panjang (1500% dari lebar parent) */}
        <div 
          className="h-full flex transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1)"
          style={{
            width: `${100 * stages.length}%`,
            // Melakukan translasi horizontal sesuai slide index aktif
            transform: `translateX(-${currentSlideIndex * (100 / stages.length)}%)`
          }}
        >
          {/* Iterasi rendering masing-masing slide */}
          {stages.map((stage, idx) => {
            // Temukan fase dari stage saat ini untuk aksen warna
            const currentPhase = workflowData.children.find(p => 
              p.children.some(s => s.id === stage.id)
            ) || { color: "#6366f1", title: "" };

            return (
              <div 
                key={stage.id} 
                // Lebar setara 1/15 dari total container flex
                style={{ width: `${100 / stages.length}%` }}
                className="h-full px-6 py-6 flex flex-col justify-between overflow-y-auto lg:overflow-hidden select-text"
              >
                
                {/* Judul & Detail Grid Slide */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full items-start lg:overflow-hidden">
                  
                  {/* Kolom Kiri: Deskripsi Tahapan */}
                  <div className="flex flex-col h-full justify-between space-y-6 lg:overflow-y-auto pr-2">
                    
                    {/* Header Info Stage */}
                    <div className="space-y-2">
                      <span 
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[1rem] font-extrabold tracking-wider uppercase bg-opacity-10 dark:bg-opacity-20"
                        style={{ 
                          color: currentPhase.color, 
                          backgroundColor: `${currentPhase.color}20` 
                        }}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Fase {currentPhase.id.split("-")[1]}: {currentPhase.title}
                      </span>
                      
                      <h2 className="text-[2.2rem] sm:text-[2.4rem] font-extrabold text-slate-800 dark:text-slate-100 leading-tight">
                        {stage.title}
                      </h2>
                    </div>

                    {/* Deskripsi Aspek (Tujuan, Aktivitas, Hasil) */}
                    <div className="space-y-4 flex-1">
                      
                      {/* Kartu Tujuan */}
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-150 dark:border-slate-700/50 shadow-sm flex gap-4">
                        <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500 dark:text-indigo-400 h-fit">
                          <Target className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-[1.25rem] font-extrabold uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-1">Tujuan</h4>
                          <p className="text-[1.3rem] text-slate-600 dark:text-slate-300 leading-relaxed">{stage.tujuan}</p>
                        </div>
                      </div>

                      {/* Kartu Aktivitas */}
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-150 dark:border-slate-700/50 shadow-sm flex gap-4">
                        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-500 dark:text-emerald-400 h-fit">
                          <Activity className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-[1.25rem] font-extrabold uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-1">Aktivitas</h4>
                          <p className="text-[1.3rem] text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{stage.aktivitas}</p>
                        </div>
                      </div>

                      {/* Kartu Hasil */}
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-150 dark:border-slate-700/50 shadow-sm flex gap-4">
                        <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-500 dark:text-rose-400 h-fit">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-[1.25rem] font-extrabold uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-1">Hasil Utama</h4>
                          <p className="text-[1.3rem] text-slate-600 dark:text-slate-300 leading-relaxed">{stage.hasil}</p>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Kolom Kanan: Terminal Prompting AI */}
                  <div className="flex flex-col h-full justify-between lg:overflow-hidden space-y-4">
                    
                    {/* Header Editor / Terminal */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-extrabold text-[1.1rem]">
                        <Terminal className="w-5 h-5 text-indigo-500" />
                        <span>PROMPT INTRUKSI AI</span>
                      </div>
                      
                      {/* Tombol Salin Prompt */}
                      <button
                        onClick={() => handleCopyPrompt(stage.prompting)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-[1.15rem] font-bold rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all shadow-sm"
                        title="Salin prompt untuk asisten AI"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-500" />
                            <span className="text-emerald-500">Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Salin Prompt</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Window Emulator Terminal IDE */}
                    <div className="flex-1 rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-hidden flex flex-col font-mono text-[1.25rem] text-slate-300 relative lg:max-h-[38rem]">
                      
                      {/* Terminal Bar Windows Buttons */}
                      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800/80 flex items-center justify-between select-none">
                        <div className="flex items-center gap-2">
                          <span className="w-3.5 h-3.5 rounded-full bg-rose-500/80" />
                          <span className="w-3.5 h-3.5 rounded-full bg-amber-500/80" />
                          <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/80" />
                        </div>
                        <span className="text-[1rem] text-slate-500 font-bold tracking-wider">prompt-engineer.ai</span>
                      </div>

                      {/* Area Teks Kode Terminal */}
                      <div className="flex-1 p-5 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text select-all selection:bg-indigo-500/30 scrollbar-thin">
                        <code>{stage.prompting}</code>
                      </div>
                    </div>
                    
                    {/* Helper text */}
                    <p className="text-[1.1rem] text-slate-400 dark:text-slate-500 text-center flex items-center justify-center gap-1.5">
                      <Info className="w-4 h-4 text-indigo-500" />
                      <span>Salin prompt di atas untuk mulai memandu asisten AI Anda.</span>
                    </p>

                  </div>

                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* 
        3. BOTTOM SLIDE NAVIGATOR
        Kemudi arah navigasi slide deck untuk berpindah antar slide.
      */}
      <div className="w-full max-w-[1200px] mx-auto mt-6 flex items-center justify-between select-none">
        
        {/* Tombol Sebelumnya */}
        <button
          onClick={handlePrev}
          disabled={currentSlideIndex === 0}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-[1.3rem] transition-all border ${
            currentSlideIndex === 0
              ? "bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 shadow-sm"
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Sebelumnya</span>
        </button>

        {/* Petunjuk Pintasan Keyboard */}
        <div className="hidden sm:flex items-center gap-2 text-[1.15rem] text-slate-400 dark:text-slate-500 font-semibold bg-slate-100/60 dark:bg-slate-800/40 px-3.5 py-1.5 rounded-full border border-slate-200/50 dark:border-slate-700/50">
          <span>Gunakan Tombol Panah</span>
          <kbd className="px-2 py-0.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded shadow-sm">←</kbd>
          <kbd className="px-2 py-0.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded shadow-sm">→</kbd>
          <span>untuk Bergeser</span>
        </div>

        {/* Tombol Selanjutnya */}
        <button
          onClick={handleNext}
          disabled={currentSlideIndex === stages.length - 1}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-[1.3rem] transition-all border ${
            currentSlideIndex === stages.length - 1
              ? "bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
              : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 shadow-sm"
          }`}
        >
          <span>Selanjutnya</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

    </div>
  );
}
