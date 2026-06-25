import React, { useState, useEffect, useRef } from "react";
import { 
  Target, 
  Activity, 
  Terminal, 
  CheckCircle2, 
  Copy, 
  Check,
  ChevronRight,
  Star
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

const isHasilImage = (hasil) => {
  if (!hasil) return false;
  if (typeof hasil === 'object' && hasil.before) {
    return (hasil.before.image || hasil.after?.image);
  }
  const trimmed = hasil.trim().toLowerCase();
  return (
    trimmed.endsWith('.png') ||
    trimmed.endsWith('.jpg') ||
    trimmed.endsWith('.jpeg') ||
    trimmed.endsWith('.webp') ||
    trimmed.endsWith('.gif') ||
    trimmed.startsWith('data:image/') ||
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
  const [activeCategories, setActiveCategories] = useState(["tujuan"]);
  const [copiedPrompts, setCopiedPrompts] = useState({});
  const [connections, setConnections] = useState([]);
  const [showHasilFor, setShowHasilFor] = useState([]);

  const activeStage = stages[currentStageIndex];
  const activePhase = workflowData.children.find(p => 
    p.children.some(s => s.id === activeStage.id)
  ) || { id: "phase-1", color: "#6366f1", title: "" };

  const prompts = Array.isArray(activeStage.prompting) 
    ? activeStage.prompting 
    : (activeStage.prompting ? [{ text: activeStage.prompting, label: 'AI Prompting Terminal' }] : []);

  // Reset category saat stage berubah
  useEffect(() => {
    setCopiedPrompts({});
    setActiveCategories(["tujuan"]);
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
      <div className="absolute top-[0%] left-[10%] w-[45rem] h-[45rem] rounded-full bg-indigo-400/8 dark:bg-indigo-600/8 blur-[10rem] pointer-events-none z-0 fixed" />
      <div className="absolute bottom-[0%] right-[10%] w-[50rem] h-[50rem] rounded-full bg-emerald-400/8 dark:bg-emerald-600/8 blur-[12rem] pointer-events-none z-0 fixed" />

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
        <div className="flex-shrink-0 flex flex-col gap-5 xl:gap-6 py-10 h-full overflow-y-auto pr-4 detail-scroll-area relative z-10">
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
          
          <div className="w-full h-[1px] bg-slate-200 dark:bg-slate-800 my-4" />
          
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
                const pIdx = parseInt(catId.split('-')[1]);
                const prompt = prompts[pIdx];
                return (
                  <div key={catId} id={`node-content-${catId}`} className="p-6 xl:p-8 bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/50 shadow-2xl transition-all duration-500 animate-fade-in" style={{ borderTop: `0.4rem solid ${activePhase.color}` }}>
                    <h3 className="text-[1.2rem] xl:text-[1.4rem] font-black text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                      <Terminal className="w-5 h-5" style={{ color: activePhase.color }} /> 
                      {prompt?.label || "AI Prompting"}
                    </h3>
                    <div className="flex flex-col rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-hidden mt-2">
                      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-rose-500" />
                          <span className="w-3 h-3 rounded-full bg-amber-500" />
                          <span className="w-3 h-3 rounded-full bg-emerald-500" />
                          <span className="ml-2 font-mono text-[0.75rem] text-slate-500 hidden xl:inline">bash/ai-terminal</span>
                        </div>
                        <button
                          onClick={() => handleCopyPrompt(pIdx)}
                          className="flex items-center gap-1.5 px-3 py-1 text-[0.75rem] font-extrabold rounded-lg bg-slate-800 hover:bg-indigo-500 text-slate-300 hover:text-white transition-all shadow-sm"
                        >
                          {copiedPrompts[pIdx] ? (
                            <><Check className="w-3.5 h-3.5 text-emerald-400" /><span>Tersalin</span></>
                          ) : (
                            <><Copy className="w-3.5 h-3.5" /><span>Salin</span></>
                          )}
                        </button>
                      </div>
                      <div className="p-5 max-h-[25rem] overflow-y-auto detail-scroll-area">
                        <code className="text-indigo-200/90 text-[0.85rem] xl:text-[0.9rem] whitespace-pre-wrap leading-relaxed font-mono">
                          {prompt?.text}
                        </code>
                      </div>
                    </div>
                    {/* Tombol Toggle Hasil */}
                    {prompt?.hasil && (
                      <div className="mt-5 flex justify-end">
                        <button
                          onClick={() => toggleHasil(catId)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-[0.85rem] font-bold transition-all border shadow-sm hover:shadow-md"
                          style={{ 
                            backgroundColor: showHasilFor.includes(catId) ? `${activePhase.color}15` : 'transparent',
                            borderColor: activePhase.color,
                          }}
                        >
                          <CheckCircle2 className="w-4 h-4" style={{ color: activePhase.color }} />
                          <span className="dark:text-slate-100 text-slate-800" style={{ color: showHasilFor.includes(catId) ? activePhase.color : undefined }}>
                            {showHasilFor.includes(catId) ? "Sembunyikan Contoh Hasil" : "Lihat Contoh Hasil"}
                          </span>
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
          <div 
            ref={col5Ref}
            className="flex-shrink-0 w-[24rem] xl:w-[28rem] h-full overflow-y-auto detail-scroll-area relative z-10 animate-fade-in-right px-4"
          >
            <div className="flex flex-col gap-6 min-h-full justify-center py-8">
              {visibleHasilCategories.map(catId => {
                const pIdx = parseInt(catId.split('-')[1]);
                const prompt = prompts[pIdx];
                return (
                  <div 
                    key={catId}
                    id={`node-hasil-${catId}`}
                    className="p-5 xl:p-6 bg-white dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/50 shadow-2xl flex flex-col gap-4 animate-fade-in"
                    style={{ borderTop: `0.4rem solid ${activePhase.color}` }}
                  >
                    <h4 className="flex items-center gap-2 font-black text-[1.1rem] text-slate-800 dark:text-white uppercase tracking-wider">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Contoh Hasilnya
                    </h4>
                    
                    <div className="flex flex-col gap-4 overflow-y-auto max-h-[35rem] detail-scroll-area pr-2">
                      <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <span className="px-2 py-0.5 w-max text-[0.65rem] font-bold rounded bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200 uppercase tracking-widest">Before</span>
                        <p className="text-[0.85rem] text-slate-700 dark:text-slate-300 leading-snug">
                          {prompt.hasil.before.text}
                        </p>
                        {prompt.hasil.before.image && (
                          <img 
                            src={prompt.hasil.before.image} 
                            className="mt-2 w-full rounded-lg max-h-[14rem] object-contain bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" 
                            alt="Before"
                          />
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50">
                        <span className="px-2 py-0.5 w-max text-[0.65rem] font-bold rounded bg-emerald-500 text-white uppercase tracking-widest">After</span>
                        <p className="text-[0.85rem] text-slate-800 dark:text-slate-200 leading-snug">
                          {prompt.hasil.after.text}
                        </p>
                        {prompt.hasil.after.image && (
                          <img 
                            src={prompt.hasil.after.image} 
                            className="mt-2 w-full rounded-lg max-h-[14rem] object-contain bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" 
                            alt="After"
                          />
                        )}
                      </div>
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
              {workflowData.children.map((phase) => (
                <linearGradient key={`grad-${phase.id}`} id={`grad-${phase.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={phase.color} stopOpacity="1" />
                  <stop offset="100%" stopColor={phase.color === "#6366f1" ? "#818cf8" : phase.color === "#10b981" ? "#34d399" : phase.color === "#f43f5e" ? "#fb7185" : "#a78bfa"} stopOpacity="0.8" />
                </linearGradient>
              ))}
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

      </div>
    </div>
  );
}
