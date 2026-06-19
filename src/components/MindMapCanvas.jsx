import React, { useState, useEffect, useRef } from "react"; // Mengimpor React dan hooks dasar untuk siklus hidup dan manipulasi DOM
// Mengimpor ikon-ikon premium dari Lucide React untuk estetika presentasi
import { 
  Target, 
  Activity, 
  Terminal, 
  CheckCircle2, 
  Copy, 
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Lock,
  Star
} from "lucide-react";
// Mengimpor data workflow utama untuk relasi fase dan tahapan
import { workflowData } from "../data/workflowData";

/**
 * MindMapCanvas
 * Komponen utama Guided Mindmap Presentation dengan struktur anti-tabrakan (Anti-Overlap Layout).
 * Mengelompokkan hirarki kiri (Root -> Phase -> Stage) dan detail kanan ke dalam flex-group terpisah.
 * Dilengkapi dengan dropdown interaktif pada setiap node (Root, Phase, Stage) untuk navigasi instan.
 * Dioptimalkan dengan desain visual premium (mesh gradients, SVG path gradients, glassmorphism, terminal blinking cursor).
 *
 * @param {Object} props - Indeks tahapan aktif, setter indeks, kueri pencarian, status tema, dan array tahapan ter-flatten
 * @returns {JSX.Element} Visualisasi mindmap terpadu di satu halaman
 */
// Fungsi pembantu mengecek tipe data Contoh Hasilnya (apakah berupa file gambar/screenshot)
const isHasilImage = (hasil) => {
  // Cegah pengecekan jika hasil kosong/undefined
  if (!hasil) return false; // Kembalikan false jika tidak ada data
  
  // Jika hasil berupa object (before/after format)
  if (typeof hasil === 'object' && hasil.before) {
    // Cek apakah ada gambar di before atau after
    return (hasil.before.image || hasil.after?.image);
  }
  
  // Backward compatibility: jika hasil masih string
  const trimmed = hasil.trim().toLowerCase(); // Bersihkan whitespace dan ubah huruf kecil
  // Deteksi ekstensi file gambar standar atau format base64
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

/**
 * renderFormattedText
 * Fungsi pembantu untuk merender teks konten menjadi elemen HTML terstruktur.
 * Mendeteksi apakah teks mengandung bullet point (•) dan merender sebagai <ul><li>,
 * atau sebagai <p> biasa jika tidak ada bullet.
 * 
 * @param {string} text - Teks mentah dari data workflow
 * @param {string} accentColor - Warna aksen untuk bullet marker (hex CSS)
 * @returns {JSX.Element} Elemen React terformat
 */
const renderFormattedText = (text, accentColor = "#6366f1") => {
  // Cegah error jika teks kosong/undefined
  if (!text) return null;

  // Pecah teks menjadi baris-baris individual
  const lines = text.split("\n").map(line => line.trim()).filter(Boolean);

  // Deteksi apakah mayoritas baris memiliki awalan bullet point (•)
  const bulletLines = lines.filter(line => line.startsWith("•"));
  const hasBullets = bulletLines.length > 1; // Minimal 2 bullet untuk dianggap list

  if (hasBullets) {
    // Render sebagai unordered list dengan spacing antar item
    return (
      <ul className="flex flex-col gap-2.5 xl:gap-3 list-none p-0 m-0"> {/* Gap antar item bullet untuk keterbacaan */}
        {lines.map((line, idx) => {
          // Hapus karakter bullet (•) dari awal dan bersihkan whitespace
          const cleanedText = line.replace(/^•\s*/, "").trim();
          return (
            <li 
              key={idx} 
              className="flex items-start gap-2.5 text-[1.1rem] xl:text-[1.15rem] text-slate-600 dark:text-slate-300 leading-relaxed font-medium" // Font medium, bukan bold — lebih enak dibaca untuk body text panjang
            >
              {/* Bullet marker visual dengan warna aksen dinamis */}
              <span 
                className="flex-shrink-0 w-2 h-2 rounded-full mt-[0.55rem]" // Posisi tengah vertikal relatif ke baris pertama teks
                style={{ backgroundColor: accentColor }} // Warna bullet sesuai fase/card
              />
              {/* Isi teks item */}
              <span>{cleanedText}</span>
            </li>
          );
        })}
      </ul>
    );
  }

  // Render sebagai paragraf biasa jika bukan list
  return (
    <p className="text-[1.1rem] xl:text-[1.15rem] text-slate-600 dark:text-slate-300 leading-relaxed font-medium"> {/* Typography konsisten dengan list items */}
      {text}
    </p>
  );
};

export function MindMapCanvas({
  currentStageIndex, // Indeks stage aktif saat ini (0-14)
  setCurrentStageIndex, // Setter mengubah indeks aktif
  isDarkMode, // Status tema gelap aktif
  stages // Array 15 tahapan ter-flatten
}) {
  // Referensi DOM ke container terluar kanvas
  const containerRef = useRef(null);
  // Referensi DOM ke container elemen pohon
  const treeRef = useRef(null);
  // State untuk melacak visual penyalinan teks prompt
  const [isCopied, setIsCopied] = useState(false);
  // State untuk menyimpan daftar titik-titik garis konektor SVG
  const [connections, setConnections] = useState([]);

  // State untuk melacak status ekspansi (accordion) setiap card detail (Tujuan, Aktivitas, Manfaat, Contoh Hasilnya, AI Prompting)
  const [expandedCards, setExpandedCards] = useState({
    "node-detail-tujuan": true,
    "node-detail-aktivitas": false,
    "node-detail-manfaat": false,
    "node-detail-hasil": false,
    "node-detail-prompt-0": false
  });

  // Referensi DOM untuk list scrollable tahapan di kolom tengah
  const stageListRef = useRef(null);

  // State untuk status dropdown di masing-masing node utama
  const [isRootDropdownOpen, setIsRootDropdownOpen] = useState(false); // State dropdown untuk Root Node
  const [isPhaseDropdownOpen, setIsPhaseDropdownOpen] = useState(false); // State dropdown untuk Phase Node
  const [isStageDropdownOpen, setIsStageDropdownOpen] = useState(false); // State dropdown untuk Stage Node

  // Ambil objek stage aktif saat ini berdasarkan indeks
  const activeStage = stages[currentStageIndex];

  // Cari fase mana yang saat ini sedang aktif (induk dari activeStage)
  const activePhase = workflowData.children.find(p => 
    p.children.some(s => s.id === activeStage.id)
  ) || { id: "phase-1", color: "#6366f1", title: "" };

  // Dapatkan status apakah hasil tahapan aktif berupa gambar
  const isImg = isHasilImage(activeStage.hasil); // Cek tipe hasil aktif

  // Fungsi pembantu mengecek status ekspansi card
  const isCardExpanded = (cardId) => {
    return !!expandedCards[cardId]; // Kembalikan status ekspansi
  };

  // Fungsi untuk melakukan toggle status ekspansi card
  const toggleCard = (cardId) => {
    setExpandedCards(prev => ({
      ...prev,
      [cardId]: !prev[cardId] // Membalik status ekspansi card terpilih
    }));
  };

  // Efek samping untuk mereset visual tombol salin & melacak ekspansi saat berganti stage
  useEffect(() => {
    // Reset status salin ke false
    setIsCopied(false); // Mematikan status salin prompt
    // Reset langkah detail ke awal, hanya Tujuan yang terbuka
    setExpandedCards({
      "node-detail-tujuan": true,
      "node-detail-aktivitas": false,
      "node-detail-manfaat": false,
      "node-detail-hasil": false,
      "node-detail-prompt-0": false
    });
  }, [currentStageIndex]); // Memantau indeks stage aktif

  // Efek samping untuk menutup semua dropdown ketika pengguna mengklik di luar area kartu
  useEffect(() => {
    // Fungsi handler untuk menutup semua dropdown
    const handleOutsideClick = () => {
      // Set status dropdown root ke tutup
      setIsRootDropdownOpen(false);
      // Set status dropdown fase ke tutup
      setIsPhaseDropdownOpen(false);
      // Set status dropdown stage ke tutup
      setIsStageDropdownOpen(false);
    };
    // Daftarkan listener klik global pada window
    window.addEventListener("click", handleOutsideClick);
    
    // Fungsi pembersih listener
    return () => {
      // Hapus listener klik global saat unmount
      window.removeEventListener("click", handleOutsideClick);
    };
  }, []); // Hanya dijalankan saat mounting awal

  // Fungsi navigasi berpindah ke stage sebelumnya
  const handlePrev = () => {
    // Kurangi indeks jika masih lebih besar dari 0
    if (currentStageIndex > 0) {
      // Set indeks baru
      setCurrentStageIndex(currentStageIndex - 1);
    }
  };

  // Fungsi navigasi berpindah ke stage berikutnya
  const handleNext = () => {
    // Tambah indeks jika masih kurang dari batas maksimum (14)
    if (currentStageIndex < stages.length - 1) {
      // Set indeks baru
      setCurrentStageIndex(currentStageIndex + 1);
    }
  };

  // Fungsi menyalin teks prompt AI ke clipboard sistem operasi
  const handleCopyPrompt = async (promptIndex = null) => {
    // Cegah proses jika prompt kosong
    if (!activeStage.prompting) return;
    
    // Tentukan teks yang akan disalin
    let textToCopy = "";
    if (Array.isArray(activeStage.prompting)) {
      // Jika prompting berupa array, salin berdasarkan index
      if (promptIndex !== null && activeStage.prompting[promptIndex]) {
        textToCopy = activeStage.prompting[promptIndex].text;
      } else {
        // Jika tidak ada index, gabungkan semua
        textToCopy = activeStage.prompting.map(p => p.text).join("\n\n");
      }
    } else {
      // Jika prompting masih string (backward compatibility)
      textToCopy = activeStage.prompting;
    }
    
    try {
      // Tulis teks prompt ke clipboard secara async
      await navigator.clipboard.writeText(textToCopy);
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

  // Efek samping untuk menghitung koordinat garis konektor SVG secara real-time
  useEffect(() => {
    // Fungsi menghitung koordinat garis
    const calculateLines = () => {
      // Lewati kalkulasi jika elemen DOM belum siap
      if (!containerRef.current || !treeRef.current) return;

      // Batas letak container relatif terhadap layar browser
      const containerRect = containerRef.current.getBoundingClientRect();
      // Menyiapkan array penampung garis koordinat baru
      const newConnections = [];

      // A. KONEKSI: ROOT CARD -> ALL 15 STAGES
      const rootEl = document.getElementById("node-root"); // Cari DOM Root
      if (rootEl) {
        // Ambil batas koordinat DOM Root
        const rootRect = rootEl.getBoundingClientRect();
        // Hitung titik awal di kanan tengah Root Card (dengan sedikit offset ke dalam)
        const x1 = rootRect.right - containerRect.left + 5;
        // Hitung titik awal Y tengah vertikal Root Card
        const y1 = rootRect.top + rootRect.height / 2 - containerRect.top;

        stages.forEach((stage, idx) => {
          const stageEl = document.getElementById(`node-stage-${idx}`); // Cari DOM Stage Card
          if (stageEl) {
            // Ambil batas koordinat DOM Stage
            const stageRect = stageEl.getBoundingClientRect();
            // Hitung titik akhir di kiri tengah Stage Card (dengan sedikit offset ke dalam)
            const x2 = stageRect.left - containerRect.left - 5;
            // Hitung titik akhir Y tengah vertikal Stage Card
            const y2 = stageRect.top + stageRect.height / 2 - containerRect.top;

            // Dapatkan warna fase untuk stage ini
            const stagePhase = workflowData.children.find(p => p.children.some(s => s.id === stage.id)) || { color: "#6366f1" };
            // Tentukan status aktif stage
            const isActive = idx === currentStageIndex;

            // Tambahkan ke daftar koneksi
            newConnections.push({
              id: `root-stage-${idx}`,
              x1,
              y1,
              x2,
              y2,
              color: stagePhase.color,
              phaseId: stagePhase.id, // Menyimpan ID fase untuk render gradasi
              isHighlighted: isActive // Hanya highlight neon jika stage ini aktif terpilih
            });
          }
        });
      }

      // B. KONEKSI: ACTIVE STAGE CARD -> ALL ACTIVE DETAIL CARDS
      const activeStageCardEl = document.getElementById(`node-stage-${currentStageIndex}`); // Cari DOM Stage Card Aktif
      const baseDetailIds = [
        "node-detail-tujuan",
        "node-detail-aktivitas",
        "node-detail-manfaat",
        "node-detail-hasil"
      ];
      // Generate prompt IDs berdasarkan format prompting (string atau array)
      const promptIds = Array.isArray(activeStage.prompting) 
        ? activeStage.prompting.map((_, idx) => `node-detail-prompt-${idx}`)
        : ["node-detail-prompt"];
      const detailIds = [...baseDetailIds, ...promptIds];

      if (activeStageCardEl) {
        // Ambil batas koordinat DOM Stage Aktif
        const stageRect = activeStageCardEl.getBoundingClientRect();
        // Titik awal garis (tengah-kanan Stage) dengan offset
        const x1 = stageRect.right - containerRect.left + 5;
        // Titik Y tengah vertikal Stage Card
        const y1 = stageRect.top + stageRect.height / 2 - containerRect.top;

        // Iterasi ke-4 detail node di sisi kanan
        detailIds.forEach((id) => {
          const detailEl = document.getElementById(id); // Cari DOM Detail Node
          if (detailEl) {
            // Ambil batas koordinat DOM Detail Node
            const detailRect = detailEl.getBoundingClientRect();
            // Titik akhir garis (tengah-kiri Detail Node) dengan offset
            const x2 = detailRect.left - containerRect.left - 5;
            // Titik Y tengah vertikal detail card
            const y2 = detailRect.top + detailRect.height / 2 - containerRect.top;

            // Tentukan status highlight berdasarkan apakah card ini terbuka
            const isHighlighted = expandedCards[id]; // Menerapkan status sorot ke baris koneksi jika card di-expand

            // Tambahkan garis koneksi Stage -> Detail ke list
            newConnections.push({
              id: `stage-${id}`,
              x1,
              y1,
              x2,
              y2,
              color: activePhase.color,
              phaseId: activePhase.id, // Menyimpan ID fase aktif
              isHighlighted: isHighlighted // Menerapkan status sorot ke baris koneksi
            });
          }
        });
      }

      // Perbarui state koordinat koneksi
      setConnections(newConnections); // Memperbarui daftar garis SVG dengan koordinat baru
    };

    // Jalankan kalkulasi sesaat setelah DOM ter-render stabil
    const timeoutId = setTimeout(calculateLines, 120);

    // Daftarkan listener resize agar garis tidak menyimpang saat ukuran jendela berubah
    window.addEventListener("resize", calculateLines);

    // Daftarkan listener scroll pada list stage agar koordinat ter-update real-time saat di-scroll
    const listEl = stageListRef.current; // Ambil DOM list scrollable
    if (listEl) {
      listEl.addEventListener("scroll", calculateLines); // Jalankan kalkulasi saat scroll
    }

    // Bersihkan timeout dan listener saat unmount
    return () => {
      // Hapus timeout
      clearTimeout(timeoutId);
      // Hapus event listener resize
      window.removeEventListener("resize", calculateLines);
      // Hapus event listener scroll jika ada
      if (listEl) {
        listEl.removeEventListener("scroll", calculateLines);
      }
    };
  }, [currentStageIndex, activePhase.id, activeStage.id, expandedCards]); // Memantau perubahan tahapan aktif, fase aktif, dan status ekspansi card

  // Render Guided MindMap Canvas Slide
  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-slate-50 dark:bg-slate-950 overflow-hidden flex flex-col justify-center p-6 select-none transition-colors duration-300" // justify-center karena top/bottom bar telah dihapus
    >
      
      {/* 
        Mesh Gradient Blobs di Latar Belakang untuk Efek Kedalaman Desain Premium (WOW Factor) 
      */}
      <div className="absolute top-[-10%] left-[-10%] w-[45rem] h-[45rem] rounded-full bg-indigo-400/8 dark:bg-indigo-600/8 blur-[10rem] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50rem] h-[50rem] rounded-full bg-emerald-400/8 dark:bg-emerald-600/8 blur-[12rem] pointer-events-none z-0" />
      <div className="absolute top-[30%] right-[20%] w-[35rem] h-[35rem] rounded-full bg-pink-400/4 dark:bg-pink-600/4 blur-[8rem] pointer-events-none z-0" />

      {/* Grid Latar Belakang Desain Dot-Grid Miro yang Lembut */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.35] dark:opacity-[0.12]" 
        style={{
          backgroundImage: isDarkMode 
            ? 'radial-gradient(#ffffff 0.1rem, transparent 0.1rem)' 
            : 'radial-gradient(#000000 0.1rem, transparent 0.1rem)',
          backgroundSize: '2.5rem 2.5rem'
        }}
      />

      {/* SVG Layer untuk menggambar garis Bezier lengkung antar kartu mindmap */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 hidden lg:block">
        <defs>
          {/* Definisikan filter glow berpendar untuk jalur yang aktif */}
          <filter id="svg-glow-line" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          
          {/* Definisikan Gradasi Warna Linier dinamis berdasarkan warna fase */}
          {workflowData.children.map((phase) => (
            <linearGradient key={`grad-${phase.id}`} id={`grad-${phase.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={phase.color} stopOpacity="1" />
              <stop offset="100%" stopColor={phase.color === "#6366f1" ? "#818cf8" : phase.color === "#10b981" ? "#34d399" : phase.color === "#f43f5e" ? "#fb7185" : "#a78bfa"} stopOpacity="0.8" />
            </linearGradient>
          ))}
        </defs>

        {connections.map((conn) => {
          // Menghitung jarak horizontal untuk kontrol point Bezier
          const dx = Math.abs(conn.x2 - conn.x1); // Jarak horizontal
          const controlOffset = Math.max(80, dx * 0.4); // Offset kontrol minimal 80px atau 40% jarak
          // Membuat kurva Bezier yang lebih halus dan tidak menembus card lain
          const pathD = `M ${conn.x1} ${conn.y1} C ${conn.x1 + controlOffset} ${conn.y1}, ${conn.x2 - controlOffset} ${conn.y2}, ${conn.x2} ${conn.y2}`;
          // Mengembalikan fragmen SVG g
          return (
            <g key={`${conn.id}-${conn.x1}-${conn.y1}-${conn.x2}-${conn.y2}`}>
              {/* Jalur Pendaran (Neon Glow Background) - Menggunakan stroke gradasi linier */}
              <path
                d={pathD} // Menggunakan d path horizontal yang ter-kalkulasi
                fill="none" // Menghilangkan fill background path
                stroke={conn.isHighlighted ? `url(#grad-${conn.phaseId || activePhase.id})` : "#475569"} // Hubungkan ke warna gradient fase terkait jika aktif, abu-abu slate jika terkunci
                strokeWidth={conn.isHighlighted ? "0.35rem" : "0.15rem"} // Ketebalan glow neon stroke
                opacity={conn.isHighlighted ? 0.25 : 0.08} // Transparansi glow
                className={`${conn.isHighlighted ? "animate-draw-path blur-[1.5px]" : ""} transition-all duration-500`} // Animasi pendaran hanya jika aktif terbuka
              />
              {/* Jalur Solid (Marching-Ants Foreground) - Menggunakan stroke gradasi linier */}
              <path
                d={pathD} // Menggunakan d path horizontal yang ter-kalkulasi
                fill="none" // Menghilangkan fill background path
                stroke={conn.isHighlighted ? `url(#grad-${conn.phaseId || activePhase.id})` : "#475569"} // Hubungkan ke warna gradient fase terkait jika aktif, abu-abu slate jika terkunci
                strokeWidth={conn.isHighlighted ? "0.12rem" : "0.08rem"} // Ketebalan line utama
                className={`${conn.isHighlighted ? "animated-connection animate-fade-in" : ""} transition-all duration-500`} // Animasi semut berbaris hanya jika aktif terbuka
              />
            </g>
          );
        })}
      </svg>

      {/* 
        2. PRESENTASI MINDMAP (Horizontal Layout - Anti Overlap)
        Mengelompokkan sisi kiri (hirarki) dan sisi kanan (detail) ke flex group terpisah.
        Menghindari tumpang tindih (*overlap*) koordinat saat resolusi layar menyusut.
      */}
      {/* 
        2. PRESENTASI MINDMAP (Horizontal Layout - Anti Overlap)
        Mengelompokkan sisi kiri (hirarki) dan sisi kanan (detail) ke flex group terpisah.
        Menghindari tumpang tindih (*overlap*) koordinat saat resolusi layar menyusut.
      */}
      <div 
        ref={treeRef} // Menyimpan referensi DOM ke container presentasi mindmap
        className="flex-1 min-h-0 w-full max-w-[1500px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-6 xl:gap-10 z-10 py-4" // min-h-0 memungkinkan flex child menyusut di bawah ukuran kontennya; overflow-hidden dihapus agar child mengelola scroll masing-masing
      >
        
        {/* BAGIAN KIRI: Root Node (Diposisikan di sebelah kiri secara statis) */}
        <div id="node-root" className="hidden lg:block flex-shrink-0 animate-fade-in-left relative z-10"> {/* Mencegah penyusutan box root */}
          <div 
            className="w-full lg:w-[14rem] xl:w-[16rem] p-5 xl:p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 dark:from-slate-950 dark:via-indigo-950/40 dark:to-indigo-950/85 text-white shadow-2xl border border-indigo-500/20 dark:border-indigo-500/10 select-none ring-1 ring-white/10" // Gradient premium dengan ring outline border
            style={{
              boxShadow: `0 1rem 2.5rem -0.5rem rgba(99,102,241,0.25)` // Pendaran halus warna indigo di bawah box
            }}
          >
            <div className="text-indigo-400 font-extrabold text-[0.85rem] xl:text-[0.95rem] tracking-wider uppercase mb-1.5"> {/* Subtitle kategori */}
              CORE LIFECYCLE
            </div>
            <h3 className="text-[1.2rem] xl:text-[1.4rem] font-extrabold leading-tight bg-gradient-to-r from-white via-indigo-100 to-white bg-clip-text text-transparent"> {/* Judul core workflow */}
              WebDev Lifecycle
            </h3>
          </div>
        </div>

        {/* BAGIAN TENGAH: List of 15 Stages (Vertical Tree) */}
        <div 
          ref={stageListRef} // Referensi DOM ke container list stage scrollable
          className="flex-shrink-0 flex flex-col gap-1.5 py-2 animate-fade-in" // Tanpa scrollbar, tampil penuh
        >
          {stages.map((stage, idx) => {
            // Evaluasi apakah stage ini sedang aktif terpilih oleh user
            const isActive = idx === currentStageIndex; // Status ter-select
            // Cari data fase induknya untuk memperoleh info warna representatif
            const stagePhase = workflowData.children.find(p => p.children.some(s => s.id === stage.id)) || { color: "#6366f1", title: "" };
            return (
              <div
                key={stage.id} // Kunci rekursif React
                id={`node-stage-${idx}`} // ID DOM unik untuk mendeteksi posisi koordinat garis SVG
                onClick={() => setCurrentStageIndex(idx)} // Klik card untuk mengganti stage aktif
                className={`w-[16rem] xl:w-[20rem] p-2.5 rounded-xl border transition-all duration-300 cursor-pointer flex items-center justify-between group relative z-10 ${
                  isActive
                    ? "bg-white dark:bg-slate-900 border-l-[0.45rem] shadow-md scale-[1.03]" // Tampilan aktif lebih menonjol dan tebal
                    : "bg-white/50 dark:bg-slate-900/35 border-transparent hover:bg-white dark:hover:bg-slate-900 hover:scale-[1.01]" // Tampilan tidak aktif menyatu dengan background
                }`}
                style={{
                  borderLeftColor: stagePhase.color, // Set warna border kiri sesuai fase kerja
                  borderRightColor: isActive ? stagePhase.color : "transparent", // Highlight border kanan jika aktif
                  boxShadow: isActive ? `0 0.5rem 1.5rem -0.3rem ${stagePhase.color}25` : "none" // Efek shadow tipis sesuai warna fase
                }}
              >
                <div className="flex items-center gap-2 flex-1 min-w-0"> {/* Wrapper label teks */}
                  <span className="text-[0.8rem] font-bold text-slate-455 dark:text-slate-500"> {/* Nomor urutan stage */}
                    {idx + 1}.
                  </span>
                  <span className="text-[0.85rem] font-extrabold text-slate-700 dark:text-slate-200 leading-tight"> {/* Nama tahapan ditampilkan seluruhnya */}
                    {stage.title}
                  </span>
                </div>
                
                {/* Tombol panah bulat di sisi kanan card */}
                <div 
                  className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300 ${
                    isActive
                      ? "bg-indigo-600 border-indigo-600 text-white" // Panah putih dengan bg indigo saat aktif
                      : "bg-slate-100 dark:bg-slate-800 border-slate-250 dark:border-slate-700 text-slate-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40 group-hover:text-indigo-500"
                  }`}
                  style={isActive ? { backgroundColor: stagePhase.color, borderColor: stagePhase.color } : {}} // Override warna bg sesuai warna fase aktif
                >
                  <ChevronRight className="w-3 h-3" /> {/* Icon panah kanan */}
                </div>
              </div>
            );
          })}
        </div>

        {/* BAGIAN KANAN: Detail Tahapan & AI Terminal (Layout Aspek Kolom Tunggal / Single Column Stack) */}
        <div 
          key={currentStageIndex}
          className="flex-1 min-h-0 min-w-[20rem] xl:min-w-[26rem] max-w-[48rem] xl:max-w-[54rem] flex flex-col gap-2 xl:gap-3 justify-start overflow-y-auto pr-2 py-2 animate-fade-in-right relative z-10 detail-scroll-area"
          style={{ maxHeight: 'calc(100vh - 6rem)' }}
        >
          {isImg ? (
            <>
              {/* 1. Card Tujuan */}
              <div 
                id="node-detail-tujuan"
                className="relative overflow-hidden p-3 xl:p-4 rounded-xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-1.5 xl:gap-2 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(99,102,241,0.25)] border-l-[0.4rem] border-l-indigo-500"
              >
                <div 
                  onClick={(e) => { e.stopPropagation(); toggleCard("node-detail-tujuan"); }}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-sm">
                      <Target className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                    </div>
                    <h4 className="text-[0.9rem] xl:text-[1rem] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Tujuan
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4 h-4 text-slate-400 transition-transform duration-300"
                    style={{ transform: expandedCards["node-detail-tujuan"] ? "rotate(180deg)" : "none" }}
                  />
                </div>

                {expandedCards["node-detail-tujuan"] && (
                  <div className="mt-1.5 flex flex-col gap-2 animate-fade-in max-h-[12rem] xl:max-h-[15rem] overflow-y-auto">
                    {/* Render teks tujuan dengan typography yang mudah dibaca */}
                    {renderFormattedText(activeStage.tujuan, "#6366f1")}
                  </div>
                )}
              </div>

              {/* 2. Card Aktivitas */}
              <div 
                id="node-detail-aktivitas"
                className="relative overflow-hidden p-3 xl:p-4 rounded-xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-1.5 xl:gap-2 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(16,185,129,0.25)] border-l-[0.4rem] border-l-emerald-500"
              >
                <div 
                  onClick={(e) => { e.stopPropagation(); toggleCard("node-detail-aktivitas"); }}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shadow-sm">
                      <Activity className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                    </div>
                    <h4 className="text-[0.9rem] xl:text-[1rem] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Aktivitas
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4 h-4 text-slate-400 transition-transform duration-300"
                    style={{ transform: expandedCards["node-detail-aktivitas"] ? "rotate(180deg)" : "none" }}
                  />
                </div>

                {expandedCards["node-detail-aktivitas"] && (
                  <div className="mt-1.5 flex flex-col gap-2 animate-fade-in max-h-[12rem] xl:max-h-[15rem] overflow-y-auto">
                    {renderFormattedText(activeStage.aktivitas, "#10b981")}
                  </div>
                )}
              </div>

              {/* 3. Card Manfaat */}
              <div 
                id="node-detail-manfaat"
                className="relative overflow-hidden p-3 xl:p-4 rounded-xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-1.5 xl:gap-2 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(245,158,11,0.25)] border-l-[0.4rem] border-l-amber-500"
              >
                <div 
                  onClick={(e) => { e.stopPropagation(); toggleCard("node-detail-manfaat"); }}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shadow-sm">
                      <Star className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                    </div>
                    <h4 className="text-[0.9rem] xl:text-[1rem] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      Manfaat
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4 h-4 text-slate-400 transition-transform duration-300"
                    style={{ transform: expandedCards["node-detail-manfaat"] ? "rotate(180deg)" : "none" }}
                  />
                </div>

                {expandedCards["node-detail-manfaat"] && (
                  <div className="mt-1.5 flex flex-col gap-2 animate-fade-in max-h-[12rem] xl:max-h-[15rem] overflow-y-auto">
                    {renderFormattedText(activeStage.manfaat, "#f59e0b")}
                  </div>
                )}
              </div>

              {/* 4. Card AI Prompting Terminal */}
              {Array.isArray(activeStage.prompting) ? (
                // Jika prompting berupa array, render setiap opsi sebagai branch terpisah
                activeStage.prompting.map((prompt, idx) => (
                  <div 
                    key={`prompt-${idx}`}
                    id={`node-detail-prompt-${idx}`}
                    className="relative overflow-hidden rounded-2xl transition-all duration-300"
                  >
                    {!expandedCards[`node-detail-prompt-${idx}`] ? (
                      <div 
                        onClick={() => toggleCard(`node-detail-prompt-${idx}`)}
                        className="p-2.5 xl:p-3 rounded-xl bg-slate-950 border border-slate-850 shadow-md cursor-pointer select-none border-l-[0.4rem] border-l-indigo-500 hover:translate-x-2 transition-all duration-300 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <div className="p-1 rounded-lg bg-indigo-950 text-indigo-400 shadow-sm">
                            <Terminal className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                          </div>
                          <h4 className="text-[0.8rem] xl:text-[0.9rem] font-black uppercase tracking-wider text-indigo-400 font-mono">
                            {prompt.label}
                          </h4>
                        </div>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    ) : (
                      <div 
                        className="rounded-xl bg-slate-950/90 backdrop-blur-md border border-slate-800/80 shadow-2xl overflow-hidden flex flex-col font-mono text-[0.85rem] xl:text-[0.95rem] text-slate-350 relative hover:shadow-2xl transition-all duration-300"
                        style={{
                          boxShadow: `0 1rem 2.5rem -0.5rem rgba(0,0,0,0.6), 0 0 1.5rem -0.2rem ${activePhase.color}20`
                        }}
                      >
                        <div 
                          onClick={() => toggleCard(`node-detail-prompt-${idx}`)}
                          className="px-3 py-2 bg-slate-900/95 border-b border-slate-850/80 flex items-center justify-between select-none cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/85" />
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/85" />
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/85" />
                          </div>
                          <span className="text-[0.8rem] text-slate-400 font-bold font-sans truncate px-3">
                            {prompt.label}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyPrompt(idx);
                              }}
                              className="flex items-center gap-1 px-2 py-1 text-[0.8rem] font-extrabold rounded-lg bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 hover:text-white text-slate-300 transition-all shadow-sm active:scale-95 cursor-pointer flex-shrink-0 border-none"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
                                  <span className="text-emerald-400">Tersalin</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Salin</span>
                                </>
                              )}
                            </button>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 rotate-180 transition-transform duration-300" />
                          </div>
                        </div>
                        
                        <div className="p-3 xl:p-4 whitespace-pre-wrap leading-relaxed select-text flex flex-col gap-2 text-[0.8rem] xl:text-[0.85rem] max-h-[15rem] xl:max-h-[20rem] overflow-y-auto">
                          <div>
                            <code className="text-indigo-200/90 dark:text-indigo-100/90">{prompt.text}</code>
                            <span className="inline-block w-1.5 h-3.5 bg-indigo-500 dark:bg-indigo-400 ml-1 animate-pulse" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                // Jika prompting masih string (backward compatibility)
                <div 
                  id="node-detail-prompt"
                  className="relative overflow-hidden rounded-xl transition-all duration-300"
                >
                  {!expandedCards["node-detail-prompt"] ? (
                    <div 
                      onClick={() => toggleCard("node-detail-prompt")}
                      className="p-2.5 xl:p-3 rounded-xl bg-slate-950 border border-slate-850 shadow-md cursor-pointer select-none border-l-[0.4rem] border-l-indigo-500 hover:translate-x-2 transition-all duration-300 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-lg bg-indigo-950 text-indigo-400 shadow-sm">
                          <Terminal className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                        </div>
                        <h4 className="text-[0.8rem] xl:text-[0.9rem] font-black uppercase tracking-wider text-indigo-400 font-mono">
                          AI Prompting Terminal
                        </h4>
                      </div>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  ) : (
                    <div 
                      className="rounded-xl bg-slate-950/90 backdrop-blur-md border border-slate-800/80 shadow-2xl overflow-hidden flex flex-col font-mono text-[0.85rem] xl:text-[0.95rem] text-slate-350 relative hover:shadow-2xl transition-all duration-300"
                      style={{
                        boxShadow: `0 1rem 2.5rem -0.5rem rgba(0,0,0,0.6), 0 0 1.5rem -0.2rem ${activePhase.color}20`
                      }}
                    >
                      <div 
                        onClick={() => toggleCard("node-detail-prompt")}
                        className="px-3 py-2 bg-slate-900/95 border-b border-slate-850/80 flex items-center justify-between select-none cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/85 hover:bg-rose-500 transition-colors" />
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/85 hover:bg-amber-500 transition-colors" />
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/85 hover:bg-emerald-50 transition-colors" />
                        </div>
                        <span className="text-[0.8rem] text-slate-400 font-bold font-sans truncate px-3">
                          ~/webdev-lifecycle/stage-{activeStage.id.split("-")[1]} (bash)
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyPrompt();
                            }}
                            className="flex items-center gap-1 px-2 py-1 text-[0.8rem] font-extrabold rounded-lg bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 hover:text-white text-slate-300 transition-all shadow-sm active:scale-95 cursor-pointer flex-shrink-0 border-none"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
                                <span className="text-emerald-400">Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-slate-400" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 rotate-180 transition-transform duration-300" />
                        </div>
                      </div>
                      
                      <div className="p-3 xl:p-4 whitespace-pre-wrap leading-relaxed select-text flex flex-col gap-2 text-[0.8rem] xl:text-[0.85rem] max-h-[15rem] xl:max-h-[20rem] overflow-y-auto">
                        <div>
                          <code className="text-indigo-200/90 dark:text-indigo-100/90">{activeStage.prompting}</code>
                          <span className="inline-block w-1.5 h-3.5 bg-indigo-500 dark:bg-indigo-400 ml-1 animate-pulse" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 5. Card Contoh Hasilnya */}
              <div 
                id="node-detail-hasil"
                className="relative overflow-hidden p-3 xl:p-4 rounded-xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-1.5 xl:gap-2 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(244,63,94,0.25)] border-l-[0.4rem] border-l-rose-500"
              >
                <div 
                  onClick={(e) => { e.stopPropagation(); toggleCard("node-detail-hasil"); }}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 shadow-sm">
                      <CheckCircle2 className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                    </div>
                    <h4 className="text-[0.9rem] xl:text-[1rem] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Contoh Hasilnya
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4 h-4 text-slate-400 transition-transform duration-300"
                    style={{ transform: expandedCards["node-detail-hasil"] ? "rotate(180deg)" : "none" }}
                  />
                </div>

                {expandedCards["node-detail-hasil"] && (
                  <div className="mt-1.5 flex flex-col gap-2 animate-fade-in max-h-[20rem] xl:max-h-[25rem] overflow-y-auto">
                    {Array.isArray(activeStage.prompting) ? (
                      activeStage.prompting.map((prompt, idx) => (
                        prompt.hasil && (
                          <div key={`hasil-${idx}`} className="flex flex-col gap-1.5">
                            <span className="text-[0.75rem] font-bold text-rose-400 uppercase">{prompt.label}</span>
                            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                              <span className="px-1 py-0.5 text-[0.65rem] font-bold rounded bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-slate-200 uppercase">Before</span>
                              <p className="mt-1 text-[0.75rem] text-slate-600 dark:text-slate-300">{prompt.hasil.before.text}</p>
                              {prompt.hasil.before.image && (
                                <img src={prompt.hasil.before.image} alt="Before" className="mt-1.5 rounded-lg max-h-[10rem] object-cover" />
                              )}
                            </div>
                            <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                              <span className="px-1 py-0.5 text-[0.65rem] font-bold rounded bg-rose-500 text-white uppercase">After</span>
                              <p className="mt-1 text-[0.75rem] text-slate-600 dark:text-slate-300">{prompt.hasil.after.text}</p>
                              {prompt.hasil.after.image && (
                                <img src={prompt.hasil.after.image} alt="After" className="mt-1.5 rounded-lg max-h-[10rem] object-cover" />
                              )}
                            </div>
                          </div>
                        )
                      ))
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                          <span className="px-1 py-0.5 text-[0.65rem] font-bold rounded bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-slate-200 uppercase">Before</span>
                          <p className="mt-1 text-[0.75rem] text-slate-600 dark:text-slate-300">{activeStage.hasil?.before?.text}</p>
                        </div>
                        <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                          <span className="px-1 py-0.5 text-[0.65rem] font-bold rounded bg-rose-500 text-white uppercase">After</span>
                          <p className="mt-1 text-[0.75rem] text-slate-600 dark:text-slate-300">{activeStage.hasil?.after?.text}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* 1. Card Tujuan */}
              <div 
                id="node-detail-tujuan"
                className="relative overflow-hidden p-3 xl:p-4 rounded-xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-1.5 xl:gap-2 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(99,102,241,0.25)] border-l-[0.4rem] border-l-indigo-500"
              >
                <div 
                  onClick={(e) => { e.stopPropagation(); toggleCard("node-detail-tujuan"); }}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-sm">
                      <Target className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                    </div>
                    <h4 className="text-[0.9rem] xl:text-[1rem] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Tujuan
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4 h-4 text-slate-400 transition-transform duration-300"
                    style={{ transform: expandedCards["node-detail-tujuan"] ? "rotate(180deg)" : "none" }}
                  />
                </div>

                {expandedCards["node-detail-tujuan"] && (
                  <div className="mt-1.5 flex flex-col gap-2 animate-fade-in max-h-[12rem] xl:max-h-[15rem] overflow-y-auto">
                    {renderFormattedText(activeStage.tujuan, "#6366f1")}
                  </div>
                )}
              </div>

              {/* 2. Card Aktivitas */}
              <div 
                id="node-detail-aktivitas"
                className="relative overflow-hidden p-3 xl:p-4 rounded-xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-1.5 xl:gap-2 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(16,185,129,0.25)] border-l-[0.4rem] border-l-emerald-500"
              >
                <div 
                  onClick={(e) => { e.stopPropagation(); toggleCard("node-detail-aktivitas"); }}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shadow-sm">
                      <Activity className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                    </div>
                    <h4 className="text-[0.9rem] xl:text-[1rem] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Aktivitas
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4 h-4 text-slate-400 transition-transform duration-300"
                    style={{ transform: expandedCards["node-detail-aktivitas"] ? "rotate(180deg)" : "none" }}
                  />
                </div>

                {expandedCards["node-detail-aktivitas"] && (
                  <div className="mt-1.5 flex flex-col gap-2 animate-fade-in max-h-[12rem] xl:max-h-[15rem] overflow-y-auto">
                    {renderFormattedText(activeStage.aktivitas, "#10b981")}
                  </div>
                )}
              </div>

              {/* 3. Card Manfaat */}
              <div 
                id="node-detail-manfaat"
                className="relative overflow-hidden p-3 xl:p-4 rounded-xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-1.5 xl:gap-2 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(245,158,11,0.25)] border-l-[0.4rem] border-l-amber-500"
              >
                <div 
                  onClick={(e) => { e.stopPropagation(); toggleCard("node-detail-manfaat"); }}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shadow-sm">
                      <Star className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                    </div>
                    <h4 className="text-[0.9rem] xl:text-[1rem] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      Manfaat
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4 h-4 text-slate-400 transition-transform duration-300"
                    style={{ transform: expandedCards["node-detail-manfaat"] ? "rotate(180deg)" : "none" }}
                  />
                </div>

                {expandedCards["node-detail-manfaat"] && (
                  <div className="mt-1.5 flex flex-col gap-2 animate-fade-in max-h-[12rem] xl:max-h-[15rem] overflow-y-auto">
                    {renderFormattedText(activeStage.manfaat, "#f59e0b")}
                  </div>
                )}
              </div>

              {/* 4. Card AI Prompting Terminal */}
              {Array.isArray(activeStage.prompting) ? (
                // Jika prompting berupa array, render setiap opsi sebagai branch terpisah
                activeStage.prompting.map((prompt, idx) => (
                  <div 
                    key={`prompt-${idx}`}
                    id={`node-detail-prompt-${idx}`}
                    className="relative overflow-hidden rounded-2xl transition-all duration-300"
                  >
                    {!expandedCards[`node-detail-prompt-${idx}`] ? (
                      <div 
                        onClick={() => toggleCard(`node-detail-prompt-${idx}`)}
                        className="p-2.5 xl:p-3 rounded-xl bg-slate-950 border border-slate-850 shadow-md cursor-pointer select-none border-l-[0.4rem] border-l-indigo-500 hover:translate-x-2 transition-all duration-300 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <div className="p-1 rounded-lg bg-indigo-950 text-indigo-400 shadow-sm">
                            <Terminal className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                          </div>
                          <h4 className="text-[0.8rem] xl:text-[0.9rem] font-black uppercase tracking-wider text-indigo-400 font-mono">
                            {prompt.label}
                          </h4>
                        </div>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    ) : (
                      <div 
                        className="rounded-xl bg-slate-950/90 backdrop-blur-md border border-slate-800/80 shadow-2xl overflow-hidden flex flex-col font-mono text-[0.85rem] xl:text-[0.95rem] text-slate-350 relative hover:shadow-2xl transition-all duration-300"
                        style={{
                          boxShadow: `0 1rem 2.5rem -0.5rem rgba(0,0,0,0.6), 0 0 1.5rem -0.2rem ${activePhase.color}20`
                        }}
                      >
                        <div 
                          onClick={() => toggleCard(`node-detail-prompt-${idx}`)}
                          className="px-3 py-2 bg-slate-900/95 border-b border-slate-850/80 flex items-center justify-between select-none cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/85" />
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/85" />
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/85" />
                          </div>
                          <span className="text-[0.8rem] text-slate-400 font-bold font-sans truncate px-3">
                            {prompt.label}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyPrompt(idx);
                              }}
                              className="flex items-center gap-1 px-2 py-1 text-[0.8rem] font-extrabold rounded-lg bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 hover:text-white text-slate-300 transition-all shadow-sm active:scale-95 cursor-pointer flex-shrink-0 border-none"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
                                  <span className="text-emerald-400">Tersalin</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Salin</span>
                                </>
                              )}
                            </button>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 rotate-180 transition-transform duration-300" />
                          </div>
                        </div>
                        
                        <div className="p-3 xl:p-4 whitespace-pre-wrap leading-relaxed select-text flex flex-col gap-2 text-[0.8rem] xl:text-[0.85rem] max-h-[15rem] xl:max-h-[20rem] overflow-y-auto">
                          <div>
                            <code className="text-indigo-200/90 dark:text-indigo-100/90">{prompt.text}</code>
                            <span className="inline-block w-1.5 h-3.5 bg-indigo-500 dark:bg-indigo-400 ml-1 animate-pulse" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                // Jika prompting masih string (backward compatibility)
                <div 
                  id="node-detail-prompt"
                  className="relative overflow-hidden rounded-xl transition-all duration-300"
                >
                  {!expandedCards["node-detail-prompt"] ? (
                    <div 
                      onClick={() => toggleCard("node-detail-prompt")}
                      className="p-2.5 xl:p-3 rounded-xl bg-slate-950 border border-slate-850 shadow-md cursor-pointer select-none border-l-[0.4rem] border-l-indigo-500 hover:translate-x-2 transition-all duration-300 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-lg bg-indigo-950 text-indigo-400 shadow-sm">
                          <Terminal className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                        </div>
                        <h4 className="text-[0.8rem] xl:text-[0.9rem] font-black uppercase tracking-wider text-indigo-400 font-mono">
                          AI Prompting Terminal
                        </h4>
                      </div>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  ) : (
                    <div 
                      className="rounded-xl bg-slate-950/90 backdrop-blur-md border border-slate-800/80 shadow-2xl overflow-hidden flex flex-col font-mono text-[0.85rem] xl:text-[0.95rem] text-slate-350 relative hover:shadow-2xl transition-all duration-300"
                      style={{
                        boxShadow: `0 1rem 2.5rem -0.5rem rgba(0,0,0,0.6), 0 0 1.5rem -0.2rem ${activePhase.color}20`
                      }}
                    >
                      <div 
                        onClick={() => toggleCard("node-detail-prompt")}
                        className="px-3 py-2 bg-slate-900/95 border-b border-slate-850/80 flex items-center justify-between select-none cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/85 hover:bg-rose-500 transition-colors" />
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/85 hover:bg-amber-500 transition-colors" />
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/85 hover:bg-emerald-50 transition-colors" />
                        </div>
                        <span className="text-[0.8rem] text-slate-400 font-bold font-sans truncate px-3">
                          ~/webdev-lifecycle/stage-{activeStage.id.split("-")[1]} (bash)
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyPrompt();
                            }}
                            className="flex items-center gap-1 px-2 py-1 text-[0.8rem] font-extrabold rounded-lg bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 hover:text-white text-slate-300 transition-all shadow-sm active:scale-95 cursor-pointer flex-shrink-0 border-none"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
                                <span className="text-emerald-400">Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-slate-400" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 rotate-180 transition-transform duration-300" />
                        </div>
                      </div>
                      
                      <div className="p-3 xl:p-4 whitespace-pre-wrap leading-relaxed select-text flex flex-col gap-2 text-[0.8rem] xl:text-[0.85rem] max-h-[15rem] xl:max-h-[20rem] overflow-y-auto">
                        <div>
                          <code className="text-indigo-200/90 dark:text-indigo-100/90">{activeStage.prompting}</code>
                          <span className="inline-block w-1.5 h-3.5 bg-indigo-500 dark:bg-indigo-400 ml-1 animate-pulse" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 5. Card Contoh Hasilnya */}
              <div 
                id="node-detail-hasil"
                className="relative overflow-hidden p-3 xl:p-4 rounded-xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-1.5 xl:gap-2 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(244,63,94,0.25)] border-l-[0.4rem] border-l-rose-500"
              >
                <div 
                  onClick={(e) => { e.stopPropagation(); toggleCard("node-detail-hasil"); }}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 shadow-sm">
                      <CheckCircle2 className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                    </div>
                    <h4 className="text-[0.9rem] xl:text-[1rem] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Contoh Hasilnya
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4 h-4 text-slate-400 transition-transform duration-300"
                    style={{ transform: expandedCards["node-detail-hasil"] ? "rotate(180deg)" : "none" }}
                  />
                </div>

                {expandedCards["node-detail-hasil"] && (
                  <div className="mt-1.5 flex flex-col gap-2 animate-fade-in max-h-[20rem] xl:max-h-[25rem] overflow-y-auto">
                    {Array.isArray(activeStage.prompting) ? (
                      activeStage.prompting.map((prompt, idx) => (
                        prompt.hasil && (
                          <div key={`hasil-${idx}`} className="flex flex-col gap-1.5">
                            <span className="text-[0.75rem] font-bold text-rose-400 uppercase">{prompt.label}</span>
                            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                              <span className="px-1 py-0.5 text-[0.65rem] font-bold rounded bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-slate-200 uppercase">Before</span>
                              <p className="mt-1 text-[0.75rem] text-slate-600 dark:text-slate-300">{prompt.hasil.before.text}</p>
                              {prompt.hasil.before.image && (
                                <img src={prompt.hasil.before.image} alt="Before" className="mt-1.5 rounded-lg max-h-[10rem] object-cover" />
                              )}
                            </div>
                            <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                              <span className="px-1 py-0.5 text-[0.65rem] font-bold rounded bg-rose-500 text-white uppercase">After</span>
                              <p className="mt-1 text-[0.75rem] text-slate-600 dark:text-slate-300">{prompt.hasil.after.text}</p>
                              {prompt.hasil.after.image && (
                                <img src={prompt.hasil.after.image} alt="After" className="mt-1.5 rounded-lg max-h-[10rem] object-cover" />
                              )}
                            </div>
                          </div>
                        )
                      ))
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                          <span className="px-1 py-0.5 text-[0.65rem] font-bold rounded bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-slate-200 uppercase">Before</span>
                          <p className="mt-1 text-[0.75rem] text-slate-600 dark:text-slate-300">{activeStage.hasil?.before?.text}</p>
                        </div>
                        <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                          <span className="px-1 py-0.5 text-[0.65rem] font-bold rounded bg-rose-500 text-white uppercase">After</span>
                          <p className="mt-1 text-[0.75rem] text-slate-600 dark:text-slate-300">{activeStage.hasil?.after?.text}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

      </div>


    </div>
  );
}
