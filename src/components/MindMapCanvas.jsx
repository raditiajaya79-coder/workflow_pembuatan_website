import React, { useState, useEffect, useRef } from "react";
import { 
  Target, 
  Activity, 
  Terminal, 
  CheckCircle2, 
  Copy, 
  Check,
  ChevronRight,
  ChevronLeft,
  Star,
  X
} from "lucide-react";
import { workflowData } from "../data/workflowData";

/**
 * MindMapCanvas (Horizontal Expansion / Sideways Drill-Down)
 * Layout ini didesain menyamping (horizontal mind map) untuk menghindari tumpang tindih (overlapping).
 * Kolom 1: Core Node
 * Kolom 2: Daftar Stage
 * Kolom 3: Kategori Detail (Tujuan, Aktivitas, Manfaat, Prompting)
 * Kolom 4: Isi Konten
 * Kolom 5: Hasil (Before/After) jika ada
 */

// Fungsi pembantu untuk memvalidasi apakah objek hasil memiliki aset gambar valid
const isHasilImage = (hasil) => {
  // Jika objek hasil bernilai kosong, kembalikan nilai false secara instan
  if (!hasil) return false;
  // Jika format hasil berupa objek yang memiliki properti before
  if (typeof hasil === 'object' && hasil.before) {
    // Kembalikan true jika salah satu dari properti before.image, after.image, atau elemen pertama after.images tidak kosong
    return (hasil.before.image || hasil.after?.image || (hasil.after?.images && hasil.after.images[0]));
  }
  // Melakukan konversi string hasil ke huruf kecil dan menghapus spasi pembungkus
  const trimmed = hasil.trim().toLowerCase();
  // Mengembalikan status validasi jika string berakhiran format gambar standar atau berisi alamat aset
  return (
    // Memeriksa ekstensi png
    trimmed.endsWith('.png') ||
    // Memeriksa ekstensi jpg
    trimmed.endsWith('.jpg') ||
    // Memeriksa ekstensi jpeg
    trimmed.endsWith('.jpeg') ||
    // Memeriksa ekstensi webp
    trimmed.endsWith('.webp') ||
    // Memeriksa ekstensi gif
    trimmed.endsWith('.gif') ||
    // Memeriksa format base64 image
    trimmed.startsWith('data:image/') ||
    // Memeriksa apakah path mengarah ke folder assets lokal
    trimmed.includes('/assets/')
  );
};

const renderFormattedText = (text, accentColor = "#6366f1") => {
  if (!text) return null;
  const lines = text.split("\n").map(line => line.trim()).filter(Boolean);
  const bulletLines = lines.filter(line => line.startsWith("•"));
  const hasBullets = bulletLines.length > 1;

  if (hasBullets) {
    return (
      <ul className="flex flex-col gap-3.5 list-none p-0 m-0">
        {lines.map((line, idx) => {
          const cleanedText = line.replace(/^•\s*/, "").trim();
          return (
            <li key={idx} className="flex items-start gap-3.5 text-[0.95rem] xl:text-[1rem] text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
              <span className="flex-shrink-0 w-2 h-2 rounded-full mt-[0.5rem]" style={{ backgroundColor: accentColor }} />
              <span>{cleanedText}</span>
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <p className="text-[0.95rem] xl:text-[1rem] text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
      {text}
    </p>
  );
};

export function MindMapCanvas({
  currentStageIndex,
  setCurrentStageIndex,
  isDarkMode,
  stages
}) {
  const containerRef = useRef(null);
  const treeRef = useRef(null);
  const stageListRef = useRef(null);
  const col4Ref = useRef(null);
  const col5Ref = useRef(null);
  
  // State navigasi horizontal (Multi-Select)
  // Diinisialisasi sebagai array kosong agar tidak ada detail kategori yang langsung terbuka secara otomatis
  const [activeCategories, setActiveCategories] = useState([]);
  const [copiedPrompts, setCopiedPrompts] = useState({});
  const [connections, setConnections] = useState([]);
  const [showHasilFor, setShowHasilFor] = useState([]);
  // State untuk menyimpan daftar gambar dalam modal pop-up (lightbox)
  const [zoomImages, setZoomImages] = useState([]);
  // State untuk menyimpan indeks gambar aktif yang sedang ditampilkan di modal lightbox
  const [zoomIndex, setZoomIndex] = useState(-1);

  // Effect hook untuk mendengarkan tombol keyboard (Panah Kiri, Panah Kanan, Escape) saat modal lightbox terbuka
  useEffect(() => {
    // Fungsi handler untuk navigasi keyboard
    const handleKeyDown = (e) => {
      // Jika modal lightbox sedang tidak aktif, abaikan
      if (zoomIndex === -1 || zoomImages.length === 0) return;
      // Tombol Panah Kanan untuk berpindah ke gambar berikutnya
      if (e.key === 'ArrowRight') {
        setZoomIndex((prev) => (prev + 1) % zoomImages.length);
      } 
      // Tombol Panah Kiri untuk berpindah ke gambar sebelumnya
      else if (e.key === 'ArrowLeft') {
        setZoomIndex((prev) => (prev - 1 + zoomImages.length) % zoomImages.length);
      } 
      // Tombol Escape untuk menutup modal lightbox
      else if (e.key === 'Escape') {
        setZoomImages([]);
        setZoomIndex(-1);
      }
    };
    // Mendaftarkan event listener pada objek window
    window.addEventListener('keydown', handleKeyDown);
    // Cleanup event listener saat komponen di-unmount atau dependensi berubah
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [zoomIndex, zoomImages]);

  const activeStage = stages[currentStageIndex];
  const activePhase = workflowData.children.find(p => 
    p.children.some(s => s.id === activeStage.id)
  ) || { id: "phase-1", color: "#6366f1", title: "" };

  const prompts = Array.isArray(activeStage.prompting) 
    ? activeStage.prompting 
    : (activeStage.prompting ? [{ text: activeStage.prompting, label: 'AI Prompting Terminal' }] : []);

  // Reset category saat stage berubah
  useEffect(() => {
    // Mengosongkan data salinan teks prompt yang tersimpan
    setCopiedPrompts({});
    // Mengatur activeCategories menjadi array kosong agar panel detail ditutup secara default saat berpindah tahapan
    setActiveCategories([]);
    // Menghapus status tampilan luaran hasil prompt yang terbuka
    setShowHasilFor([]);
  }, [currentStageIndex]);

  const toggleCategory = (id) => {
    setActiveCategories(prev => {
      if (prev.includes(id)) {
        return prev.filter(c => c !== id); // Tutup jika sudah terbuka
      } else {
        return [...prev, id]; // Buka jika belum
      }
    });
  };

  const toggleHasil = (id) => {
    setShowHasilFor(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleCopyPrompt = async (promptIndex = 0) => {
    if (!prompts[promptIndex]) return;
    try {
      await navigator.clipboard.writeText(prompts[promptIndex].text);
      setCopiedPrompts(prev => ({ ...prev, [promptIndex]: true }));
      setTimeout(() => {
        setCopiedPrompts(prev => ({ ...prev, [promptIndex]: false }));
      }, 2000);
    } catch (err) {
      console.error("Gagal menyalin teks prompt:", err);
    }
  };

  // Logika kalkulasi garis SVG untuk struktur horizontal
  useEffect(() => {
    const calculateLines = () => {
      if (!treeRef.current) return;
      const treeRect = treeRef.current.getBoundingClientRect();
      const newConnections = [];

      const addConnection = (id, el1, el2, isHighlighted, color, phaseId) => {
        if (!el1 || !el2) return;
        const rect1 = el1.getBoundingClientRect();
        const rect2 = el2.getBoundingClientRect();
        
        const x1 = rect1.right - treeRect.left;
        const y1 = rect1.top + rect1.height / 2 - treeRect.top;
        
        const x2 = rect2.left - treeRect.left;
        const y2 = rect2.top + rect2.height / 2 - treeRect.top;

        newConnections.push({ id, x1, y1, x2, y2, color, phaseId, isHighlighted });
      };

      const rootEl = document.getElementById("node-root");
      const activeStageEl = document.getElementById(`node-stage-${currentStageIndex}`);
      
      // 1. Root -> Active Stage
      if (rootEl && activeStageEl) {
        addConnection("root-active-stage", rootEl, activeStageEl, true, activePhase.color, activePhase.id);
      }

      const catIds = ['tujuan', 'aktivitas', 'manfaat'];
      prompts.forEach((_, i) => catIds.push(`prompt-${i}`));

      // 2. Active Stage -> Categories
      catIds.forEach(catId => {
        const catEl = document.getElementById(`node-cat-${catId}`);
        if (activeStageEl && catEl) {
          const isActiveCat = activeCategories.includes(catId);
          addConnection(`stage-cat-${catId}`, activeStageEl, catEl, isActiveCat, activePhase.color, activePhase.id);
        }
      });

      // 3 & 4. Category -> Content -> Hasil
      activeCategories.forEach(catId => {
        const catEl = document.getElementById(`node-cat-${catId}`);
        const contentEl = document.getElementById(`node-content-${catId}`);
        
        if (catEl && contentEl) {
          addConnection(`cat-content-${catId}`, catEl, contentEl, true, activePhase.color, activePhase.id);
        }

        if (catId.startsWith('prompt')) {
          const pIdx = parseInt(catId.split('-')[1]);
          if (prompts[pIdx] && prompts[pIdx].hasil && showHasilFor.includes(catId)) {
            const hasilEl = document.getElementById(`node-hasil-${catId}`);
            if (contentEl && hasilEl) {
              addConnection(`content-hasil-${catId}`, contentEl, hasilEl, true, activePhase.color, activePhase.id);
            }
          }
        }
      });

      setConnections(newConnections);
    };

    // Tunda sedikit agar transisi DOM React selesai sebelum kalkulasi posisi
    const timeoutId = setTimeout(calculateLines, 100);
    window.addEventListener("resize", calculateLines);
    
    // Daftarkan listener scroll pada kontainer
    const containerEl = containerRef.current;
    const listEl = stageListRef.current;
    const col4El = col4Ref.current;
    const col5El = col5Ref.current;
    
    if (containerEl) containerEl.addEventListener("scroll", calculateLines);
    if (listEl) listEl.addEventListener("scroll", calculateLines);
    if (col4El) col4El.addEventListener("scroll", calculateLines);
    if (col5El) col5El.addEventListener("scroll", calculateLines);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("resize", calculateLines);
      if (containerEl) containerEl.removeEventListener("scroll", calculateLines);
      if (listEl) listEl.removeEventListener("scroll", calculateLines);
      if (col4El) col4El.removeEventListener("scroll", calculateLines);
      if (col5El) col5El.removeEventListener("scroll", calculateLines);
    };
  }, [currentStageIndex, activeCategories, activePhase.id, stages.length, prompts.length, showHasilFor]);

  // Menggulung stage aktif ke dalam area pandang list secara otomatis
  useEffect(() => {
    // Mengambil elemen stage aktif berdasarkan ID DOM-nya
    const activeEl = document.getElementById(`node-stage-${currentStageIndex}`);
    // Jika elemen ditemukan dan ref kontainer list valid
    if (activeEl && stageListRef.current) {
      // Menggulung elemen secara halus agar berada di tengah-tengah list container
      activeEl.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [currentStageIndex]);

  // Urutan render untuk memastikan stack card tidak berantakan
  const orderedCatIds = ['tujuan', 'aktivitas', 'manfaat', ...prompts.map((_, i) => `prompt-${i}`)];
  const visibleCategories = orderedCatIds.filter(id => activeCategories.includes(id));
  
  // Ambil hanya kategori prompt yang aktif, punya hasil, dan sedang di-toggle "Lihat Hasil"
  const visibleHasilCategories = visibleCategories.filter(catId => {
    if (!catId.startsWith('prompt-')) return false;
    const pIdx = parseInt(catId.split('-')[1]);
    return prompts[pIdx] && prompts[pIdx].hasil && showHasilFor.includes(catId);
  });

  // Render Kategori (Kolom 3)
  const renderCategoryNode = (id, label, IconComponent) => {
    const isActive = activeCategories.includes(id);
    return (
      <div
        id={`node-cat-${id}`}
        onClick={() => toggleCategory(id)}
        className={`w-[14rem] xl:w-[16rem] p-3.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all duration-300 relative z-10 ${
          isActive
            ? "bg-white dark:bg-slate-900 border-l-[0.4rem] shadow-xl scale-105"
            : "bg-white dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:bg-slate-50 dark:hover:bg-slate-800"
        }`}
        style={{
          borderLeftColor: isActive ? activePhase.color : undefined,
          boxShadow: isActive ? `0 0.5rem 1.5rem -0.3rem ${activePhase.color}30` : "none"
        }}
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg transition-colors duration-300 ${isActive ? "text-white" : "text-slate-500 bg-slate-100 dark:bg-slate-800"}`} style={{ backgroundColor: isActive ? activePhase.color : undefined }}>
            <IconComponent className="w-4 h-4" />
          </div>
          <span className={`font-bold text-[0.85rem] xl:text-[0.95rem] ${isActive ? "text-slate-800 dark:text-slate-100" : "text-slate-600 dark:text-slate-400"}`}>
            {label}
          </span>
        </div>
        <ChevronRight className={`w-4 h-4 transition-colors ${isActive ? "text-slate-800 dark:text-slate-100" : "text-slate-400"}`} />
      </div>
    );
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-slate-50 dark:bg-slate-950 overflow-x-auto overflow-y-hidden p-6 select-none transition-colors duration-300 canvas-scroll-container detail-scroll-area"
    >
      {/* Background Ornaments */}
      <div className="absolute top-[0%] left-[10%] w-[45rem] h-[45rem] rounded-full bg-indigo-400/8 dark:bg-indigo-600/8 blur-[10rem] pointer-events-none z-0" />
      <div className="absolute bottom-[0%] right-[10%] w-[50rem] h-[50rem] rounded-full bg-emerald-400/8 dark:bg-emerald-600/8 blur-[12rem] pointer-events-none z-0" />

      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.35] dark:opacity-[0.12] min-w-max" 
        style={{
          backgroundImage: isDarkMode 
            ? 'radial-gradient(#ffffff 0.1rem, transparent 0.1rem)' 
            : 'radial-gradient(#000000 0.1rem, transparent 0.1rem)',
          backgroundSize: '2.5rem 2.5rem'
        }}
      />

      {/* Main Horizontal Layout (Menyamping) */}
      <div 
        ref={treeRef}
        className="relative min-w-max h-[calc(100vh-3rem)] flex flex-row items-center justify-start gap-24 xl:gap-32 px-10 py-4 -translate-y-4 xl:-translate-y-6 z-10"
      >
        
        {/* KOLOM 1: Core Node */}
        <div id="node-root" className="flex-shrink-0 relative z-10 animate-fade-in-left">
          <div 
            className="w-[16rem] xl:w-[18rem] p-6 xl:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 dark:from-slate-950 dark:via-indigo-950/40 dark:to-indigo-950/85 text-white shadow-2xl border border-indigo-500/20 dark:border-indigo-500/10 ring-1 ring-white/10"
            style={{ boxShadow: `0 1rem 2.5rem -0.5rem rgba(99,102,241,0.25)` }}
          >
            <div className="text-indigo-400 font-extrabold text-[0.85rem] xl:text-[0.95rem] tracking-wider uppercase mb-2">
              CORE LIFECYCLE
            </div>
            <h3 className="text-[1.4rem] xl:text-[1.6rem] font-extrabold leading-tight bg-gradient-to-r from-white via-indigo-100 to-white bg-clip-text text-transparent">
              WebDev Lifecycle
            </h3>
          </div>
        </div>

        {/* KOLOM 2: List of 15 Stages */}
        <div ref={stageListRef} className="flex-shrink-0 flex flex-col gap-5 xl:gap-6 py-10 h-full overflow-y-auto pr-4 detail-scroll-area relative z-10">
          {stages.map((stage, idx) => {
            const isActive = idx === currentStageIndex;
            const stagePhase = workflowData.children.find(p => p.children.some(s => s.id === stage.id)) || { color: "#6366f1", title: "" };
            return (
              <div
                key={stage.id}
                id={`node-stage-${idx}`}
                onClick={() => setCurrentStageIndex(idx)}
                className={`w-[18rem] xl:w-[22rem] min-h-[4.5rem] px-4 py-3 rounded-xl border transition-all duration-300 cursor-pointer flex items-center justify-between group ${
                  isActive
                    ? "bg-white dark:bg-slate-900 border-l-[0.45rem] shadow-xl scale-[1.02]"
                    : "bg-white dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
                style={{
                  borderLeftColor: isActive ? stagePhase.color : undefined,
                  borderRightColor: isActive ? stagePhase.color : "transparent",
                  boxShadow: isActive ? `0 0.5rem 1.5rem -0.3rem ${stagePhase.color}25` : "none"
                }}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-[0.85rem] font-bold text-slate-400 shrink-0">{idx + 1}.</span>
                  <span className={`text-[0.85rem] xl:text-[0.95rem] font-extrabold leading-tight ${isActive ? "text-slate-800 dark:text-slate-100" : "text-slate-600 dark:text-slate-300"}`}>
                    {stage.title}
                  </span>
                </div>
                <div 
                  className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300 shrink-0 ${isActive ? "text-white" : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400"}`}
                  style={isActive ? { backgroundColor: stagePhase.color, borderColor: stagePhase.color } : {}}
                >
                  <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            );
          })}
        </div>

        {/* KOLOM 3: Kategori Detail (Tujuan, Aktivitas, Manfaat, Prompts) */}
        <div className="flex-shrink-0 flex flex-col justify-center gap-5 xl:gap-6 relative z-10 animate-fade-in-right">
          {renderCategoryNode("tujuan", "Tujuan", Target)}
          {renderCategoryNode("aktivitas", "Aktivitas", Activity)}
          {renderCategoryNode("manfaat", "Manfaat", Star)}
          {/* Kondisional rendering untuk garis pembatas kategori: hanya ditampilkan jika terdapat prompt AI */}
          {prompts.length > 0 && (
            // Garis pembatas horizontal tipis untuk memisahkan menu dasar (tujuan/aktivitas) dengan terminal prompt
            <div className="w-full h-[1px] bg-slate-200 dark:bg-slate-800 my-4" />
          )}
          {prompts.map((p, i) => renderCategoryNode(`prompt-${i}`, p.label || `Prompt ${i+1}`, Terminal))}
        </div>

        {/* KOLOM 4: Konten Utama */}
        <div 
          ref={col4Ref}
          className="flex-shrink-0 w-[30rem] xl:w-[38rem] h-full overflow-y-auto detail-scroll-area relative z-10 animate-fade-in px-4"
        >
          <div className="flex flex-col gap-6 min-h-full justify-center py-8">
            {visibleCategories.map(catId => {
              if (catId === "tujuan") {
                return (
                  <div key={catId} id={`node-content-${catId}`} className="p-6 xl:p-8 bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/50 shadow-2xl transition-all duration-500 animate-fade-in" style={{ borderTop: `0.4rem solid ${activePhase.color}` }}>
                    <h3 className="text-[1.2rem] xl:text-[1.4rem] font-black text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                      <Target className="w-5 h-5" style={{ color: activePhase.color }} /> Tujuan
                    </h3>
                    {renderFormattedText(activeStage.tujuan, activePhase.color)}
                  </div>
                );
              }
              if (catId === "aktivitas") {
                return (
                  <div key={catId} id={`node-content-${catId}`} className="p-6 xl:p-8 bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/50 shadow-2xl transition-all duration-500 animate-fade-in" style={{ borderTop: `0.4rem solid ${activePhase.color}` }}>
                    <h3 className="text-[1.2rem] xl:text-[1.4rem] font-black text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                      <Activity className="w-5 h-5" style={{ color: activePhase.color }} /> Aktivitas
                    </h3>
                    {renderFormattedText(activeStage.aktivitas, activePhase.color)}
                  </div>
                );
              }
              if (catId === "manfaat") {
                return (
                  <div key={catId} id={`node-content-${catId}`} className="p-6 xl:p-8 bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/50 shadow-2xl transition-all duration-500 animate-fade-in" style={{ borderTop: `0.4rem solid ${activePhase.color}` }}>
                    <h3 className="text-[1.2rem] xl:text-[1.4rem] font-black text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                      <Star className="w-5 h-5" style={{ color: activePhase.color }} /> Manfaat
                    </h3>
                    {renderFormattedText(activeStage.manfaat, activePhase.color)}
                  </div>
                );
              }
              if (catId.startsWith("prompt-")) {
                // Mendapatkan indeks numerik prompt dari id kategori aktif
                const pIdx = parseInt(catId.split('-')[1]);
                // Mengambil objek konfigurasi prompt aktif berdasarkan indeks tersebut
                const prompt = prompts[pIdx];
                // Menentukan apakah hasil harus ditampilkan secara langsung (jika tidak ada properti text prompt)
                const showDirectly = !prompt?.text;
                
                return (
                  // Wadah pembungkus konten utama prompt dengan perataan flex dan border dinamis (ditambahkan relative untuk meletakkan tombol di tepi luar)
                  <div key={catId} id={`node-content-${catId}`} className="relative p-6 xl:p-8 bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/50 shadow-2xl transition-all duration-500 animate-fade-in" style={{ borderTop: `0.4rem solid ${activePhase.color}` }}>
                    {/* Header judul konten dengan ikon kondisional (CheckCircle untuk hasil langsung, Terminal untuk prompt) */}
                    <h3 className="text-[1.2rem] xl:text-[1.4rem] font-black text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                      {/* Kondisional rendering ikon utama berdasarkan model tampilan langsung */}
                      {showDirectly ? (
                        // Ikon lingkaran centang hijau untuk representasi hasil langsung
                        <CheckCircle2 className="w-5 h-5" style={{ color: activePhase.color }} />
                      ) : (
                        // Ikon terminal kode untuk representasi terminal prompt AI
                        <Terminal className="w-5 h-5" style={{ color: activePhase.color }} />
                      )}
                      {/* Label kategori yang ditampilkan sesuai metadata konfigurasi */}
                      {prompt?.label || "AI Prompting"}
                    </h3>
                    
                    {/* Kondisional perutean rendering: tampilkan hasil langsung atau terminal prompt */}
                    {showDirectly && prompt?.hasil ? (
                      // Wadah pembungkus visualisasi hasil yang disajikan secara langsung tanpa perantara tombol
                      <div className="flex flex-col gap-4">
                        {/* Memeriksa apakah luaran hasil menyertakan array galeri gambar dengan aman */}
                        {prompt.hasil.images && prompt.hasil.images.length > 0 ? (
                          // Kontainer carousel gambar horizontal dengan dukungan scrollbar minimalis
                          <div className="flex flex-row overflow-x-auto gap-3 pb-3 snap-x scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600">
                            {/* Melakukan pemetaan array gambar ke elemen img interaktif dengan aman */}
                            {prompt.hasil.images.map((imgUrl, i) => (
                              // Gambar hasil yang dapat diklik untuk di-zoom dengan style transisi hover
                              <img 
                                // Kunci unik identifikasi gambar oleh React
                                key={i}
                                // URL file gambar
                                src={imgUrl} 
                                // Event click untuk memicu popup pembesaran gambar (lightbox modal)
                                onClick={() => {
                                  setZoomImages(prompt.hasil.images);
                                  setZoomIndex(i);
                                }}
                                // Kelas styling tinggi responsif dan kursor zoom-in
                                className="h-60 md:h-72 w-auto object-cover rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm snap-center shrink-0 hover:scale-[1.02] transition-transform cursor-zoom-in" 
                                // Teks alternatif aksesibilitas
                                alt={`Hasil ${i+1}`}
                              />
                            ))}
                          </div>
                        ) : (
                          // Layout before-after standard untuk hasil non-galeri yang disajikan secara vertikal
                          <>
                            {/* Panel visualisasi Before dengan skema warna abu-abu netral */}
                            <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                              {/* Label lencana penanda status Before */}
                              <span className="px-2 py-0.5 w-max text-[0.65rem] font-bold rounded bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200 uppercase tracking-widest">
                                {prompt.hasil.before?.title || "Before"}
                              </span>
                              {/* Deskripsi kondisi awal sebelum proses pengerjaan */}
                              <p className="text-[0.85rem] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                {prompt.hasil.before?.text}
                              </p>
                              {/* Render gambar before secara kondisional jika tersedia secara aman */}
                              {prompt.hasil.before?.image && (
                                <img 
                                  src={prompt.hasil.before?.image} 
                                  onClick={() => {
                                    setZoomImages([prompt.hasil.before?.image]);
                                    setZoomIndex(0);
                                  }}
                                  className="mt-2 w-full rounded-lg max-h-[14rem] object-contain bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-zoom-in" 
                                  alt="Before"
                                />
                              )}
                            </div>
                            
                            {/* Panel visualisasi After dengan skema warna hijau emerald */}
                            <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50">
                              {/* Label lencana penanda status After */}
                              <span className="px-2 py-0.5 w-max text-[0.65rem] font-bold rounded bg-emerald-500 text-white uppercase tracking-widest">
                                {prompt.hasil.after?.title || "After"}
                              </span>
                              {/* Deskripsi hasil akhir/luaran yang telah dicapai */}
                              <p className="text-[0.85rem] text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                                {prompt.hasil.after?.text}
                              </p>
                              {/* Render gambar after secara kondisional jika tersedia secara aman */}
                              {prompt.hasil.after?.image && (
                                <img 
                                  src={prompt.hasil.after?.image} 
                                  onClick={() => {
                                    setZoomImages([prompt.hasil.after?.image]);
                                    setZoomIndex(0);
                                  }}
                                  className="mt-2 w-full rounded-lg max-h-[14rem] object-contain bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-zoom-in" 
                                  alt="After"
                                />
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      // Render terminal editor standard apabila konten prompt membutuhkan proses interaksi penyalinan teks prompt
                      <>
                        {/* Wadah terminal box dengan background gelap, bayangan, dan header aksi */}
                        <div className="flex flex-col rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-hidden mt-2">
                          {/* Header panel terminal yang menampilkan tombol aksi salin prompt */}
                          <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                            {/* Indikator window dekoratif ala mac OS */}
                            <div className="flex items-center gap-2">
                              <span className="w-3 h-3 rounded-full bg-rose-500" />
                              <span className="w-3 h-3 rounded-full bg-amber-500" />
                              <span className="w-3 h-3 rounded-full bg-emerald-500" />
                              <span className="ml-2 font-mono text-[0.75rem] text-slate-500 hidden xl:inline">bash/ai-terminal</span>
                            </div>
                            {/* Tombol interaktif untuk menyalin teks prompt ke clipboard */}
                            <button
                              onClick={() => handleCopyPrompt(pIdx)}
                              className="flex items-center gap-1.5 px-3 py-1 text-[0.75rem] font-extrabold rounded-lg bg-slate-800 hover:bg-indigo-500 text-slate-300 hover:text-white transition-all shadow-sm"
                            >
                              {/* Kondisional rendering label tersalin atau salin */}
                              {copiedPrompts[pIdx] ? (
                                <><Check className="w-3.5 h-3.5 text-emerald-400" /><span>Tersalin</span></>
                              ) : (
                                <><Copy className="w-3.5 h-3.5" /><span>Salin</span></>
                              )}
                            </button>
                          </div>
                          {/* Area editor kode scrollable yang menyajikan teks instruksi prompt AI */}
                          <div className="p-5 max-h-[25rem] overflow-y-auto detail-scroll-area">
                            <code className="text-indigo-200/90 text-[0.85rem] xl:text-[0.9rem] whitespace-pre-wrap leading-relaxed font-mono">
                              {prompt?.text}
                            </code>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Menampilkan tombol trigger hasil di bagian bawah kartu jika objek hasil tersedia */}
                    {prompt?.hasil && (
                      // Kontainer footer kartu dengan garis pembatas atas tipis dan tata letak flex sejajar menyamping
                      <div className="mt-5 pt-4 border-t border-slate-150 dark:border-slate-800/80 flex items-center justify-between">
                        {/* Lencana status penunjuk ketersediaan contoh hasil */}
                        <div className="flex items-center gap-2">
                          {/* Ikon lingkaran centang hijau dengan warna dinamis sesuai fase */}
                          <CheckCircle2 className="w-4 h-4" style={{ color: activePhase.color }} />
                          {/* Label teks penunjuk ketersediaan hasil */}
                          <span className="text-[0.75rem] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Hasil Tersedia
                          </span>
                        </div>
                        {/* Tombol aksi interaktif untuk menampilkan/menyembunyikan panel hasil di Kolom 5 */}
                        <button
                          // Aksi klik untuk mengubah status visibilitas hasil
                          onClick={() => toggleHasil(catId)}
                          // Styling tombol dengan kecocokan warna fase, bayangan tipis, dan transisi hover skala halus
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-[0.8rem] font-black transition-all border shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-95 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                          style={{ 
                            // Mengatur latar belakang transparan/semi-warna jika aktif
                            backgroundColor: showHasilFor.includes(catId) ? `${activePhase.color}15` : 'transparent',
                            // Menyamakan warna batas tombol dengan warna fase aktif
                            borderColor: activePhase.color,
                            // Menyamakan warna teks tombol dengan warna fase aktif
                            color: activePhase.color
                          }}
                        >
                          {/* Label dinamis berdasarkan apakah hasil sedang ditampilkan */}
                          <span>
                            {showHasilFor.includes(catId) ? "Sembunyikan Hasil" : "Lihat Contoh Hasil"}
                          </span>
                          {/* Ikon penunjuk arah chevron yang berotasi 180 derajat ketika panel hasil terbuka */}
                          <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${showHasilFor.includes(catId) ? "rotate-180" : ""}`} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>

        {/* KOLOM 5: Hasil (Hanya muncul jika yang aktif adalah prompt dan ada data hasilnya) */}
        {visibleHasilCategories.length > 0 && (
          // Wadah kolom kelima yang menyajikan luaran/hasil dari aktivitas prompt AI yang dijalankan
          <div 
            // Menghubungkan elemen DOM ke referensi col5Ref untuk pemantauan posisi scroll
            ref={col5Ref}
            // Konfigurasi tata letak lebar responsif diperbesar khusus stage-3 agar galeri screenshot terlihat besar dan jelas
            className={`flex-shrink-0 h-full overflow-y-auto detail-scroll-area relative z-10 animate-fade-in-right px-4 ${
              activeStage.id === "stage-3" ? "w-[36rem] xl:w-[44rem]" : "w-[24rem] xl:w-[28rem]"
            }`}
          >
            {/* Pembungkus vertikal dengan perataan tengah dan celah renggang antar hasil */}
            <div className="flex flex-col gap-6 min-h-full justify-center py-8">
              {/* Melakukan iterasi pada setiap kategori hasil yang bersifat aktif / terlihat */}
              {visibleHasilCategories.map(catId => {
                // Membaca indeks prompt dengan memotong string identifikasi kategori aktif
                const pIdx = parseInt(catId.split('-')[1]);
                // Mengambil objek spesifik prompt yang sedang aktif berdasarkan indeks yang diekstrak
                const prompt = prompts[pIdx];
                // Mengembalikan struktur JSX representasi panel detail hasil pencapaian
                return (
                  <div 
                    // Menetapkan kunci unik untuk mempermudah rekonsiliasi DOM oleh React
                    key={catId}
                    // ID elemen unik untuk memfasilitasi penggambaran garis koneksi SVG
                    id={`node-hasil-${catId}`}
                    // Pengaturan gaya panel (warna latar, border, sudut membulat, bayangan, dan animasi)
                    className="p-5 xl:p-6 bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/50 shadow-2xl flex flex-col gap-4 animate-fade-in"
                    // Menambahkan batas border atas dekoratif dengan warna dinamis sesuai fase saat ini
                    style={{ borderTop: `0.4rem solid ${activePhase.color}` }}
                  >
                    {/* Header judul panel dinamis: Hasil yang Didapatkan khusus stage-1, Contoh Hasilnya untuk tahapan lain */}
                    <h4 className="flex items-center gap-2 font-black text-[1.1rem] text-slate-800 dark:text-white uppercase tracking-wider">
                      {/* Ikon lingkaran centang hijau sebagai simbol keberhasilan pengerjaan */}
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" /> {(activeStage.id === "stage-1" || activeStage.id === "stage-5") ? "Hasil yang Didapatkan" : "Contoh Hasilnya"}
                    </h4>
                    
                    {/* Wadah isi detail sebelum (before), sesudah (after), dan kelanjutannya (afternya) */}
                    <div className="flex flex-col gap-4 overflow-y-auto max-h-[35rem] detail-scroll-area pr-2">
                      {/* Pemeriksaan kondisional apakah hasil berupa galeri gambar multi-slide */}
                      {prompt.hasil.images && prompt.hasil.images.length > 0 ? (
                        // Panel geser horizontal (carousel) jika hasil menyertakan banyak gambar demonstrasi
                        <div className="flex flex-row overflow-x-auto gap-3 pb-3 snap-x scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600">
                          {/* Melakukan iterasi untuk me-render setiap URL gambar di dalam array */}
                          {prompt.hasil.images.map((imgUrl, i) => (
                            // Komponen gambar dengan penskalaan hover halus, dimensi tinggi diperbesar agar lebih jelas, efek jepret (snap-center), dan kursor zoom-in
                            <img 
                              // Kunci unik elemen iterasi gambar
                              key={i}
                              // URL sumber gambar dari dataset
                              src={imgUrl} 
                              // Event handler ketika gambar diklik untuk membuka popup lightbox berisi seluruh galeri gambar
                              onClick={() => {
                                setZoomImages(prompt.hasil.images);
                                setZoomIndex(i);
                              }}
                              // Ukuran tinggi gambar diperbesar signifikan (h-80 md:h-96 lg:h-[28rem]) agar screenshot terbaca dengan baik, serta cursor zoom-in
                              className="h-80 md:h-96 lg:h-[28rem] w-auto object-cover rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm snap-center shrink-0 hover:scale-[1.02] transition-transform cursor-zoom-in" 
                              // Label aksesibilitas gambar
                              alt={`Hasil ${i+1}`}
                            />
                          ))}
                        </div>
                      ) : prompt.hasil.image ? (
                        // Render gambar hasil tunggal secara langsung tanpa before dan after
                        <div className="flex flex-col gap-2">
                          {/* Gambar contoh hasil tunggal yang dapat diklik untuk di-zoom secara penuh */}
                          <img 
                            // Sumber gambar hasil dari objek hasil
                            src={prompt.hasil.image} 
                            // Event handler klik untuk membuka popup pembesaran gambar (lightbox modal)
                            onClick={() => {
                              setZoomImages([prompt.hasil.image]);
                              setZoomIndex(0);
                            }}
                            // Kumpulan kelas styling agar gambar terformat dengan rapi, border halus, bayangan, dan kursor zoom-in
                            className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md hover:scale-[1.02] transition-transform cursor-zoom-in object-contain bg-slate-50 dark:bg-slate-900" 
                            // Teks alternatif deskripsi gambar
                            alt="Contoh Hasil"
                          />
                        </div>
                      ) : (
                        // Fragment pembungkus untuk penyajian teks Before, After, dan Afternya
                        <>
                          {/* Blok Before: Menggambarkan kondisi awal dokumen/aset sebelum dianalisis */}
                          <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            {/* Lencana penanda Before dengan judul kustom atau bawaan */}
                            <span className="px-2 py-0.5 w-max text-[0.65rem] font-bold rounded bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200 uppercase tracking-widest">
                              {/* Menampilkan judul before */}
                              {prompt.hasil.before?.title || "Before"}
                            </span>
                            {/* Teks penjelasan Before dengan pelestarian baris baru agar list terlihat rapi */}
                            <p className="text-[0.85rem] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                              {/* Konten penjelasan kondisi sebelum */}
                              {prompt.hasil.before?.text}
                            </p>
                            {/* Menampilkan preview gambar Before jika properti gambar tidak bernilai null */}
                            {prompt.hasil.before?.image && (
                              // Tag preview gambar before dengan event click zoom dan kursor zoom-in
                              <img 
                                // URL gambar pendukung before
                                src={prompt.hasil.before.image} 
                                // Event handler click untuk memperbesar gambar sebagai list tunggal
                                onClick={() => {
                                  setZoomImages([prompt.hasil.before.image]);
                                  setZoomIndex(0);
                                }}
                                // Pembatasan tinggi maksimal gambar agar layout tetap proporsional dengan cursor zoom-in
                                className="mt-2 w-full rounded-lg max-h-[14rem] object-contain bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-zoom-in" 
                                // Label alt gambar
                                alt="Before"
                              />
                            )}
                          </div>
                          
                          {/* Blok After: Menggambarkan luaran langsung setelah proses analisis AI selesai */}
                          <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50">
                            {/* Lencana penanda After dengan judul kustom atau bawaan */}
                            <span className="px-2 py-0.5 w-max text-[0.65rem] font-bold rounded bg-emerald-500 text-white uppercase tracking-widest">
                              {/* Menampilkan judul after */}
                              {prompt?.hasil?.after?.title || "After"}
                            </span>
                            {/* Teks penjelasan After dengan pelestarian baris baru dan bullet list terformat */}
                            <p className="text-[0.85rem] text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                              {/* Konten penjelasan kondisi sesudah */}
                              {prompt?.hasil?.after?.text}
                            </p>
                            {/* Menampilkan preview gambar After jika properti gambar tersedia */}
                            {prompt?.hasil?.after?.image && (
                              // Tag preview gambar after dengan event click zoom dan kursor zoom-in
                              <img 
                                // URL gambar pendukung after
                                src={prompt.hasil.after.image} 
                                // Event handler click untuk memperbesar gambar sebagai list tunggal
                                onClick={() => {
                                  setZoomImages([prompt.hasil.after.image]);
                                  setZoomIndex(0);
                                }}
                                // Pembatasan tinggi maksimal gambar agar layout tidak melar dengan cursor zoom-in
                                className="mt-2 w-full rounded-lg max-h-[14rem] object-contain bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-zoom-in" 
                                // Label alt gambar
                                alt="After"
                              />
                            )}
                            {/* Menampilkan galeri gambar After (carousel) jika properti images dalam after tersedia */}
                            {prompt.hasil.after?.images && prompt.hasil.after.images.length > 0 && (
                              // Container flex horizontal dengan scrollbar tipis snap-x untuk navigasi swipe
                              <div className="flex flex-row overflow-x-auto gap-2 pb-2 snap-x scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 mt-2">
                                {/* Melakukan iterasi array images untuk menghasilkan tag img */}
                                {prompt.hasil.after.images.map((imgUrl, i) => (
                                  // Merender elemen gambar individual
                                  <img 
                                    // Menggunakan index unik sebagai key iterasi
                                    key={i}
                                    // Sumber gambar dari URL saat ini
                                    src={imgUrl} 
                                    // Event handler klik untuk memicu tampilan zoom penuh modal lightbox
                                    onClick={() => {
                                      // Menyimpan daftar gambar aktif untuk modal lightbox
                                      setZoomImages(prompt.hasil.after.images);
                                      // Mengatur index gambar yang sedang diperbesar ke index yang diklik
                                      setZoomIndex(i);
                                    }}
                                    // Pengaturan gaya gambar (tinggi tetap, sudut membulat, cursor zoom-in, snap)
                                    className="h-28 w-auto object-cover rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm snap-center shrink-0 hover:scale-[1.02] transition-transform cursor-zoom-in" 
                                    // Menetapkan teks alternatif penjelas gambar
                                    alt={`After Hasil ${i+1}`}
                                  />
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Blok Afternya: Menggambarkan langkah selanjutnya / tindak lanjut operasional */}
                          {prompt.hasil.afternya && (
                            // Wadah penampung card berwarna indigo halus untuk membedakan langkah berikutnya
                            <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50">
                              {/* Lencana penanda Afternya dengan judul kustom atau bawaan */}
                              <span className="px-2 py-0.5 w-max text-[0.65rem] font-bold rounded bg-indigo-500 text-white uppercase tracking-widest">
                                {/* Menampilkan judul afternya secara aman */}
                                {prompt.hasil.afternya?.title || "Setelah Itu"}
                              </span>
                              {/* Teks penjelasan Afternya dengan pelestarian baris baru agar list mudah dibaca */}
                              <p className="text-[0.85rem] text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                                {/* Konten penjelasan langkah selanjutnya */}
                                {prompt.hasil.afternya?.text}
                              </p>
                              {/* Menampilkan preview gambar Afternya jika properti gambar tersedia secara aman */}
                              {prompt.hasil.afternya?.image && (
                                // Tag preview gambar afternya dengan event click zoom dan kursor zoom-in
                                <img 
                                  // URL gambar pendukung afternya
                                  src={prompt.hasil.afternya?.image} 
                                  // Event handler click untuk memperbesar gambar sebagai list tunggal
                                  onClick={() => {
                                    setZoomImages([prompt.hasil.afternya?.image]);
                                    setZoomIndex(0);
                                  }}
                                  // Pembatasan tinggi maksimal gambar dengan cursor zoom-in
                                  className="mt-2 w-full rounded-lg max-h-[14rem] object-contain bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-zoom-in" 
                                  // Label alt gambar
                                  alt="Setelah Itu"
                                />
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SVG Connector Layer */}
        <div className="absolute inset-0 pointer-events-none z-0 w-full h-full">
          <svg className="w-full h-full pointer-events-none" style={{ minWidth: '100%', minHeight: '100%' }}>
            <defs>
              {workflowData.children.map((phase) => {
                // Mendapatkan warna gradien ujung yang sesuai dan serasi untuk masing-masing fase
                const getGradientEndColor = (color) => {
                  // Peta warna transisi gradien yang harmonis
                  const colorMapping = {
                    "#3b82f6": "#60a5fa", // Biru (Fase 1) -> Biru muda
                    "#8b5cf6": "#a78bfa", // Ungu (Fase 2) -> Ungu muda
                    "#ec4899": "#f472b6", // Pink (Fase 3) -> Pink muda
                    "#f59e0b": "#fbbf24", // Amber (Fase 4) -> Amber muda
                    "#10b981": "#34d399"  // Hijau (Fase 5) -> Hijau muda
                  };
                  // Kembalikan warna pemetaan atau warna dasar jika tidak terdaftar
                  return colorMapping[color] || color;
                };
                return (
                  <linearGradient key={`grad-${phase.id}`} id={`grad-${phase.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={phase.color} stopOpacity="1" />
                    <stop offset="100%" stopColor={getGradientEndColor(phase.color)} stopOpacity="0.8" />
                  </linearGradient>
                );
              })}
            </defs>

            {connections.map((conn) => {
              const dx = Math.abs(conn.x2 - conn.x1);
              // Memastikan control point bertemu tepat di tengah-tengah ruang antar kolom (dx * 0.5)
              // Agar kurva tidak membusung tumpang-tindih (overlap) menabrak card jika jarak vertikalnya jauh.
              const controlOffset = dx * 0.5;
              const pathD = `M ${conn.x1} ${conn.y1} C ${conn.x1 + controlOffset} ${conn.y1}, ${conn.x2 - controlOffset} ${conn.y2}, ${conn.x2} ${conn.y2}`;
              
              return (
                <g key={`${conn.id}-${conn.x1}-${conn.y1}-${conn.x2}-${conn.y2}`}>
                  {/* Outer Glow Path */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={conn.isHighlighted ? `url(#grad-${conn.phaseId || activePhase.id})` : "#475569"}
                    strokeWidth={conn.isHighlighted ? "0.4rem" : "0.15rem"}
                    opacity={conn.isHighlighted ? 0.25 : 0.08}
                    className={`${conn.isHighlighted ? "animate-draw-path blur-[2px]" : ""} transition-all duration-500`}
                  />
                  {/* Inner Solid Path */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={conn.isHighlighted ? `url(#grad-${conn.phaseId || activePhase.id})` : "#475569"}
                    strokeWidth={conn.isHighlighted ? "0.15rem" : "0.08rem"}
                    className={`${conn.isHighlighted ? "animated-connection animate-fade-in" : ""} transition-all duration-500`}
                  />
                </g>
              );
            })}
          </svg>
        </div>

      {/* MODAL POPUP (LIGHTBOX) GAMBAR: Ditampilkan jika ada gambar yang di-zoom */}
      {zoomIndex >= 0 && zoomImages.length > 0 && (
        // Overlay backdrop hitam transparan dengan efek blur halus (backdrop-blur) untuk modal popup
        <div 
          // Event handler untuk menutup modal ketika area luar gambar diklik
          onClick={() => {
            setZoomImages([]);
            setZoomIndex(-1);
          }}
          // Konfigurasi layout tetap di atas viewport (fixed inset-0), flex tengah, dan transisi animasi
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-fade-in p-4 cursor-zoom-out select-none"
        >
          {/* Wadah gambar dengan pembatasan ukuran maksimal agar tidak keluar dari viewport */}
          <div className="relative max-w-[80vw] max-h-[85vh] flex flex-col items-center justify-center">
            {/* Tombol silang untuk menutup modal secara eksplisit */}
            <button 
              // Event handler penutupan modal popup
              onClick={() => {
                setZoomImages([]);
                setZoomIndex(-1);
              }}
              // Styling tombol close: bundar, semi-transparan, dengan efek hover scale
              className="absolute -top-14 right-0 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
            >
              {/* Ikon silang X dari lucide-react */}
              <X className="w-6 h-6" />
            </button>

            {/* Kontainer relatif pembungkus gambar dan tombol navigasi agar tombol mendekati batas gambar */}
            <div className="relative flex items-center justify-center">
              {/* Tombol Navigasi Kiri (Sebelumnya): Hanya ditampilkan jika total gambar lebih dari 1 */}
              {zoomImages.length > 1 && (
                <button 
                  // Event handler berpindah ke gambar sebelumnya dengan mencegah bubbling klik ke backdrop
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomIndex((prev) => (prev - 1 + zoomImages.length) % zoomImages.length);
                  }}
                  // Styling tombol navigasi kiri: menempel dekat sisi kiri gambar (left-4) di layar kecil, dan sedikit lebih renggang (lg:left-8) pada desktop
                  className="absolute left-4 lg:left-8 z-50 p-3 rounded-full bg-black/40 text-white border border-white/10 hover:bg-black/60 transition-all cursor-pointer hover:scale-110"
                >
                  <ChevronLeft className="w-8 h-8" />
                </button>
              )}

              {/* Tampilan gambar utama yang di-zoom secara penuh dan proporsional */}
              <img 
                // Sumber URL gambar yang sedang di-zoom berdasarkan indeks aktif
                src={zoomImages[zoomIndex]} 
                // Mencegah penutupan modal jika area gambar itu sendiri diklik
                onClick={(e) => e.stopPropagation()}
                // Batas tinggi/lebar responsif dengan bayangan tebal dan rounded corner
                className="max-w-full max-h-[75vh] object-contain rounded-2xl border border-white/10 shadow-2xl cursor-default"
                // Label alt gambar zoom
                alt="Zoomed preview"
              />

              {/* Tombol Navigasi Kanan (Berikutnya): Hanya ditampilkan jika total gambar lebih dari 1 */}
              {zoomImages.length > 1 && (
                <button 
                  // Event handler berpindah ke gambar berikutnya dengan mencegah bubbling klik ke backdrop
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomIndex((prev) => (prev + 1) % zoomImages.length);
                  }}
                  // Styling tombol navigasi kanan: menempel dekat sisi kanan gambar (right-4) di layar kecil, dan sedikit lebih renggang (lg:right-8) pada desktop
                  className="absolute right-4 lg:right-8 z-50 p-3 rounded-full bg-black/40 text-white border border-white/10 hover:bg-black/60 transition-all cursor-pointer hover:scale-110"
                >
                  <ChevronRight className="w-8 h-8" />
                </button>
              )}
            </div>

            {/* Indikator halaman/urutan gambar saat galeri aktif */}
            {zoomImages.length > 1 && (
              <span className="mt-4 px-3 py-1 rounded-full bg-black/40 text-slate-300 text-xs border border-white/5 font-medium tracking-wide">
                {zoomIndex + 1} / {zoomImages.length}
              </span>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
