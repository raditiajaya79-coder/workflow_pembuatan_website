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
  ChevronDown, // Mengimpor ikon panah bawah untuk indikator dropdown interaktif
  Lock // Mengimpor ikon gembok untuk menandai aspek detail yang masih terkunci secara progresif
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
// Fungsi pembantu mengecek tipe data Hasil Utama (apakah berupa file gambar/screenshot)
const isHasilImage = (hasil) => {
  // Cegah pengecekan jika hasil kosong/undefined
  if (!hasil) return false; // Kembalikan false jika tidak ada data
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
  searchQuery, // Kueri teks input pencarian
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

  // State untuk melacak status ekspansi (accordion) setiap card detail (Tujuan, Aktivitas, Hasil Utama, AI Prompting)
  const [expandedCards, setExpandedCards] = useState({
    "node-detail-tujuan": true,
    "node-detail-aktivitas": false,
    "node-detail-hasil": false,
    "node-detail-prompt": false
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
      "node-detail-hasil": false,
      "node-detail-prompt": false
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
        // Hitung titik awal di kanan tengah Root Card
        const x1 = rootRect.right - containerRect.left;
        // Hitung titik awal Y tengah vertikal Root Card
        const y1 = rootRect.top + rootRect.height / 2 - containerRect.top;

        stages.forEach((stage, idx) => {
          const stageEl = document.getElementById(`node-stage-${idx}`); // Cari DOM Stage Card
          if (stageEl) {
            // Ambil batas koordinat DOM Stage
            const stageRect = stageEl.getBoundingClientRect();
            // Hitung titik akhir di kiri tengah Stage Card
            const x2 = stageRect.left - containerRect.left;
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
      const detailIds = [
        "node-detail-tujuan",
        "node-detail-aktivitas",
        "node-detail-hasil",
        "node-detail-prompt"
      ];

      if (activeStageCardEl) {
        // Ambil batas koordinat DOM Stage Aktif
        const stageRect = activeStageCardEl.getBoundingClientRect();
        // Titik awal garis (tengah-kanan Stage)
        const x1 = stageRect.right - containerRect.left; // Menggunakan batas kanan X Stage Card karena details ada di sebelah kanan
        // Titik Y tengah vertikal Stage Card
        const y1 = stageRect.top + stageRect.height / 2 - containerRect.top; // Titik Y tengah vertikal Stage Card

        // Iterasi ke-4 detail node di sisi kanan
        detailIds.forEach((id) => {
          const detailEl = document.getElementById(id); // Cari DOM Detail Node
          if (detailEl) {
            // Ambil batas koordinat DOM Detail Node
            const detailRect = detailEl.getBoundingClientRect();
            // Titik akhir garis (tengah-kiri Detail Node)
            const x2 = detailRect.left - containerRect.left; // Titik X kiri dari detail card
            // Titik Y tengah vertikal detail card
            const y2 = detailRect.top + detailRect.height / 2 - containerRect.top; // Titik Y tengah vertikal detail card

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
          // Mengkalkulasi formula Bezier Curve horizontal untuk menghubungkan card secara lateral
          const pathD = `M ${conn.x1} ${conn.y1} C ${(conn.x1 + conn.x2) / 2} ${conn.y1}, ${(conn.x1 + conn.x2) / 2} ${conn.y2}, ${conn.x2} ${conn.y2}`;
          // Mengembalikan fragmen SVG g
          return (
            <g key={`${conn.id}-${conn.x1}-${conn.y1}-${conn.x2}-${conn.y2}`}>
              {/* Jalur Pendaran (Neon Glow Background) - Menggunakan stroke gradasi linier */}
              <path
                d={pathD} // Menggunakan d path horizontal yang ter-kalkulasi
                fill="none" // Menghilangkan fill background path
                stroke={conn.isHighlighted ? `url(#grad-${conn.phaseId || activePhase.id})` : "#475569"} // Hubungkan ke warna gradient fase terkait jika aktif, abu-abu slate jika terkunci
                strokeWidth={conn.isHighlighted ? "0.55rem" : "0.22rem"} // Ketebalan glow neon stroke
                opacity={conn.isHighlighted ? 0.35 : 0.12} // Transparansi glow
                className={`${conn.isHighlighted ? "animate-draw-path blur-[2px]" : ""} transition-all duration-500`} // Animasi pendaran hanya jika aktif terbuka
              />
              {/* Jalur Solid (Marching-Ants Foreground) - Menggunakan stroke gradasi linier */}
              <path
                d={pathD} // Menggunakan d path horizontal yang ter-kalkulasi
                fill="none" // Menghilangkan fill background path
                stroke={conn.isHighlighted ? `url(#grad-${conn.phaseId || activePhase.id})` : "#475569"} // Hubungkan ke warna gradient fase terkait jika aktif, abu-abu slate jika terkunci
                strokeWidth={conn.isHighlighted ? "0.22rem" : "0.12rem"} // Ketebalan line utama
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
        <div id="node-root" className="hidden lg:block flex-shrink-0 animate-fade-in-left relative"> {/* Mencegah penyusutan box root */}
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
          className="flex-shrink-0 flex flex-col gap-2.5 max-h-[60vh] xl:max-h-[65vh] overflow-y-auto pr-3 scrollbar-thin py-2 animate-fade-in" // Scrollbar custom tipis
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
                className={`w-[18rem] xl:w-[22rem] p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center justify-between group ${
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
                  <span className="text-[0.95rem] font-bold text-slate-455 dark:text-slate-500"> {/* Nomor urutan stage */}
                    {idx + 1}.
                  </span>
                  <span className="text-[1rem] font-extrabold text-slate-700 dark:text-slate-200 truncate"> {/* Nama tahapan yang terpotong jika terlalu panjang */}
                    {stage.title}
                  </span>
                </div>
                
                {/* Tombol panah bulat di sisi kanan card */}
                <div 
                  className={`w-6.5 h-6.5 rounded-full flex items-center justify-center border transition-all duration-300 ${
                    isActive
                      ? "bg-indigo-600 border-indigo-600 text-white" // Panah putih dengan bg indigo saat aktif
                      : "bg-slate-100 dark:bg-slate-800 border-slate-250 dark:border-slate-700 text-slate-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/40 group-hover:text-indigo-500"
                  }`}
                  style={isActive ? { backgroundColor: stagePhase.color, borderColor: stagePhase.color } : {}} // Override warna bg sesuai warna fase aktif
                >
                  <ChevronRight className="w-3.5 h-3.5" /> {/* Icon panah kanan */}
                </div>
              </div>
            );
          })}
        </div>

        {/* BAGIAN KANAN: Detail Tahapan & AI Terminal (Layout Aspek Kolom Tunggal / Single Column Stack) */}
        <div 
          key={currentStageIndex} // Pemicu render ulang elemen DOM saat ganti stage untuk memicu animasi CSS slide-in
          className="flex-1 min-h-0 min-w-[20rem] xl:min-w-[26rem] max-w-[48rem] xl:max-w-[54rem] flex flex-col gap-3 xl:gap-4.5 justify-start overflow-y-auto pr-2 scrollbar-thin py-2 animate-fade-in-right" // flex-1 min-h-0: mengisi sisa ruang vertikal dan memungkinkan scroll internal saat konten melebihi tinggi container
        >
          {isImg ? (
            <>
              {/* 1. Card Tujuan */}
              <div 
                id="node-detail-tujuan" // ID DOM untuk garis koneksi SVG
                className="relative overflow-hidden p-4.5 xl:p-6 rounded-2xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-2 xl:gap-3 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(99,102,241,0.25)] border-l-[0.55rem] border-l-indigo-500"
              >
                {/* Header Klikable untuk toggle expand */}
                <div 
                  onClick={() => toggleCard("node-detail-tujuan")} // Klik untuk menyembunyikan/menampilkan isi Tujuan
                  className="flex items-center justify-between cursor-pointer select-none" // Pointer cursor menandakan elemen interaktif
                >
                  <div className="flex items-center gap-2"> {/* Wrapper label header */}
                    <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-sm">
                      <Target className="w-4 h-4 xl:w-4.5 xl:h-4.5" /> {/* Icon target sasaran */}
                    </div>
                    <h4 className="text-[1.1rem] xl:text-[1.2rem] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Tujuan
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4.5 h-4.5 text-slate-400 transition-transform duration-300" // Animasi rotasi panah collapse/expand
                    style={{ transform: expandedCards["node-detail-tujuan"] ? "rotate(180deg)" : "none" }} // Putar 180 derajat jika terbuka
                  />
                </div>

                {/* Konten Terbuka */}
                {expandedCards["node-detail-tujuan"] && (
                  <div className="mt-2 flex flex-col gap-3 animate-fade-in"> {/* Animasi fade in untuk memuluskan pembukaan */}
                    {/* Render teks tujuan dengan typography yang mudah dibaca */}
                    {renderFormattedText(activeStage.tujuan, "#6366f1")}
                    
                    {/* Tombol panduan lanjut ke Aktivitas */}
                    <button 
                      onClick={() => setExpandedCards(prev => ({ ...prev, "node-detail-aktivitas": true }))} // Buka card aktivitas
                      className="mt-1 flex items-center gap-1.5 px-4 py-2 text-[0.95rem] font-bold rounded-xl text-white transition-all hover:scale-105 active:scale-95 shadow-md self-start cursor-pointer border-none"
                      style={{ backgroundColor: activePhase.color }} // Background disesuaikan warna fase
                    >
                      Lanjut ke Aktivitas →
                    </button>
                  </div>
                )}
              </div>

              {/* 2. Card Aktivitas */}
              <div 
                id="node-detail-aktivitas" // ID DOM untuk garis koneksi SVG
                className="relative overflow-hidden p-4.5 xl:p-6 rounded-2xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-2 xl:gap-3 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(16,185,129,0.25)] border-l-[0.55rem] border-l-emerald-500"
              >
                {/* Header Klikable untuk toggle expand */}
                <div 
                  onClick={() => toggleCard("node-detail-aktivitas")} // Klik untuk menyembunyikan/menampilkan isi Aktivitas
                  className="flex items-center justify-between cursor-pointer select-none" // Pointer cursor menandakan elemen interaktif
                >
                  <div className="flex items-center gap-2"> {/* Wrapper label header */}
                    <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shadow-sm">
                      <Activity className="w-4 h-4 xl:w-4.5 xl:h-4.5" /> {/* Icon aktivitas kerja */}
                    </div>
                    <h4 className="text-[1.1rem] xl:text-[1.2rem] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Aktivitas
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4.5 h-4.5 text-slate-400 transition-transform duration-300" // Animasi rotasi panah collapse/expand
                    style={{ transform: expandedCards["node-detail-aktivitas"] ? "rotate(180deg)" : "none" }} // Putar 180 derajat jika terbuka
                  />
                </div>

                {/* Konten Terbuka */}
                {expandedCards["node-detail-aktivitas"] && (
                  <div className="mt-2 flex flex-col gap-3 animate-fade-in"> {/* Animasi fade in untuk memuluskan pembukaan */}
                    {/* Render teks aktivitas sebagai list terformat dengan bullet emerald */}
                    {renderFormattedText(activeStage.aktivitas, "#10b981")}
                    
                    {/* Tombol panduan lanjut ke langkah berikutnya */}
                    <button 
                      onClick={() => setExpandedCards(prev => ({ ...prev, "node-detail-prompt": true }))} // Buka langkah berikutnya (prompt)
                      className="mt-1 flex items-center gap-1.5 px-4 py-2 text-[0.95rem] font-bold rounded-xl text-white transition-all hover:scale-105 active:scale-95 shadow-md self-start cursor-pointer border-none"
                      style={{ backgroundColor: activePhase.color }} // Background disesuaikan warna fase
                    >
                      Lanjut ke AI Prompting →
                    </button>
                  </div>
                )}
              </div>

              {/* 3. Card AI Prompting Terminal */}
              <div 
                id="node-detail-prompt" // ID DOM untuk garis koneksi SVG
                className="relative overflow-hidden rounded-2xl transition-all duration-300"
              >
                {!expandedCards["node-detail-prompt"] ? (
                  /* Tampilan Terminal saat Collapsed */
                  <div 
                    onClick={() => toggleCard("node-detail-prompt")} // Klik untuk me-expand terminal shell
                    className="p-4.5 xl:p-6 rounded-2xl bg-slate-950 border border-slate-850 shadow-md cursor-pointer select-none border-l-[0.55rem] border-l-indigo-500 hover:translate-x-2 transition-all duration-300 flex items-center justify-between" // Slide hover effect
                  >
                    <div className="flex items-center gap-2"> {/* Kategori label */}
                      <div className="p-1.5 rounded-lg bg-indigo-950 text-indigo-400 shadow-sm">
                        <Terminal className="w-4 h-4 xl:w-4.5 xl:h-4.5" /> {/* Icon prompt terminal */}
                      </div>
                      <h4 className="text-[1.1rem] xl:text-[1.2rem] font-black uppercase tracking-wider text-indigo-400 font-mono">
                        AI Prompting Terminal
                      </h4>
                    </div>
                    <ChevronDown className="w-4.5 h-4.5 text-slate-400" /> {/* Penunjuk collapse */}
                  </div>
                ) : (
                  /* Tampilan Terminal saat Expanded */
                  <div 
                    className="rounded-2xl bg-slate-950/90 backdrop-blur-md border border-slate-800/80 shadow-2xl overflow-hidden flex flex-col font-mono text-[1.15rem] xl:text-[1.25rem] text-slate-350 relative hover:shadow-2xl transition-all duration-300"
                    style={{
                      boxShadow: `0 1.5rem 3.5rem -0.5rem rgba(0,0,0,0.6), 0 0 2rem -0.2rem ${activePhase.color}20` // Efek pendaran neon halus di bawah jendela
                    }}
                  >
                    {/* Header Terminal terintegrasi dengan tombol copy & expand toggle */}
                    <div 
                      onClick={() => toggleCard("node-detail-prompt")} // Klik header terminal untuk menutupnya kembali
                      className="px-5 py-4 bg-slate-900/95 border-b border-slate-850/80 flex items-center justify-between select-none cursor-pointer" // Indikasi area klik
                    >
                      {/* 3 Bulatan macOS bergaya premium */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="w-3.5 h-3.5 rounded-full bg-rose-500/85 hover:bg-rose-500 transition-colors" /> {/* Bulatan merah tutup */}
                        <span className="w-3.5 h-3.5 rounded-full bg-amber-500/85 hover:bg-amber-500 transition-colors" /> {/* Bulatan kuning minimalkan */}
                        <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/85 hover:bg-emerald-50 transition-colors" /> {/* Bulatan hijau maksimalkan */}
                      </div>
                      
                      {/* Info Lokasi Directory Shell */}
                      <span className="text-[0.95rem] text-slate-400 font-bold font-sans truncate px-4">
                        ~/webdev-lifecycle/stage-{activeStage.id.split("-")[1]} (bash) {/* Output direktori stage aktif */}
                      </span>
                      
                      <div className="flex items-center gap-2"> {/* Aksi kanan */}
                        {/* Tombol Salin Prompt Terintegrasi */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Cegah propagasi klik agar terminal tidak menutup/collapse
                            handleCopyPrompt(); // Eksekusi fungsi copy prompt ke clipboard
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-[0.95rem] font-extrabold rounded-xl bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 hover:text-white text-slate-300 transition-all shadow-sm active:scale-95 cursor-pointer flex-shrink-0 border-none"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400 animate-bounce" /> {/* Status tersalin sukses */}
                              <span className="text-emerald-400">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-slate-400" /> {/* Status siap disalin */}
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                        <ChevronDown className="w-4.5 h-4.5 text-slate-400 rotate-180 transition-transform duration-300" /> {/* Icon indikator collapse */}
                      </div>
                    </div>
                    
                    {/* Konten Text Command Prompt */}
                    <div className="p-6 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text scrollbar-thin flex flex-col justify-between max-h-[22rem]">
                      <div>
                        <code className="text-indigo-200/90 dark:text-indigo-100/90">{activeStage.prompting}</code> {/* Output sintaks prompt */}
                        {/* Cursor Blok Berkedip khas Shell Linux */}
                        <span className="inline-block w-2 h-4.5 bg-indigo-500 dark:bg-indigo-400 ml-1.5 animate-pulse" /> {/* Cursor shell kedip */}
                      </div>
                      
                      {/* Button panduan lanjut ke Hasil Utama */}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation(); // Mencegah event collapse
                          setExpandedCards(prev => ({ ...prev, "node-detail-hasil": true })); // Tampilkan hasil utama gambar
                        }}
                        className="mt-4 flex items-center gap-1.5 px-4 py-2 text-[0.95rem] font-bold rounded-xl text-white transition-all hover:scale-105 active:scale-95 shadow-md self-start cursor-pointer font-sans border-none"
                        style={{ backgroundColor: activePhase.color }} // Warna latar tombol disesuaikan fase
                      >
                        Lanjut ke Hasil Utama →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Card Hasil Utama */}
              <div 
                id="node-detail-hasil" // ID DOM untuk garis koneksi SVG
                className="relative overflow-hidden p-4.5 xl:p-6 rounded-2xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-2 xl:gap-3 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(244,63,94,0.25)] border-l-[0.55rem] border-l-rose-500"
              >
                {/* Header Klikable untuk toggle expand */}
                <div 
                  onClick={() => toggleCard("node-detail-hasil")} // Klik untuk menyembunyikan/menampilkan isi Hasil Utama
                  className="flex items-center justify-between cursor-pointer select-none" // Pointer cursor menandakan elemen interaktif
                >
                  <div className="flex items-center gap-2"> {/* Wrapper label header */}
                    <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 shadow-sm">
                      <CheckCircle2 className="w-4 h-4 xl:w-4.5 xl:h-4.5" /> {/* Icon verifikasi checklist */}
                    </div>
                    <h4 className="text-[1.1rem] xl:text-[1.2rem] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Hasil Utama
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4.5 h-4.5 text-slate-400 transition-transform duration-300" // Animasi rotasi panah collapse/expand
                    style={{ transform: expandedCards["node-detail-hasil"] ? "rotate(180deg)" : "none" }} // Putar 180 derajat jika terbuka
                  />
                </div>

                {/* Konten Terbuka */}
                {expandedCards["node-detail-hasil"] && (
                  <div className="mt-2 flex flex-col gap-3 animate-fade-in"> {/* Animasi fade in untuk memuluskan pembukaan */}
                    <img 
                      src={activeStage.hasil} // Lokasi path aset gambar visual hasil utama
                      alt="Hasil Utama Visual" // Deskripsi alt gambar
                      className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-inner mt-2 max-h-[14rem] object-contain bg-slate-950/20" // Rendering gambar responsif
                    />
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* 1. Card Tujuan */}
              <div 
                id="node-detail-tujuan" // ID DOM untuk garis koneksi SVG
                className="relative overflow-hidden p-4.5 xl:p-6 rounded-2xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-2 xl:gap-3 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(99,102,241,0.25)] border-l-[0.55rem] border-l-indigo-500"
              >
                {/* Header Klikable untuk toggle expand */}
                <div 
                  onClick={() => toggleCard("node-detail-tujuan")} // Klik untuk menyembunyikan/menampilkan isi Tujuan
                  className="flex items-center justify-between cursor-pointer select-none" // Pointer cursor menandakan elemen interaktif
                >
                  <div className="flex items-center gap-2"> {/* Wrapper label header */}
                    <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-sm">
                      <Target className="w-4 h-4 xl:w-4.5 xl:h-4.5" /> {/* Icon target sasaran */}
                    </div>
                    <h4 className="text-[1.1rem] xl:text-[1.2rem] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Tujuan
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4.5 h-4.5 text-slate-400 transition-transform duration-300" // Animasi rotasi panah collapse/expand
                    style={{ transform: expandedCards["node-detail-tujuan"] ? "rotate(180deg)" : "none" }} // Putar 180 derajat jika terbuka
                  />
                </div>

                {/* Konten Terbuka */}
                {expandedCards["node-detail-tujuan"] && (
                  <div className="mt-2 flex flex-col gap-3 animate-fade-in"> {/* Animasi fade in untuk memuluskan pembukaan */}
                    {/* Render teks tujuan dengan typography yang mudah dibaca */}
                    {renderFormattedText(activeStage.tujuan, "#6366f1")}
                    
                    {/* Tombol panduan lanjut ke Aktivitas */}
                    <button 
                      onClick={() => setExpandedCards(prev => ({ ...prev, "node-detail-aktivitas": true }))} // Buka card aktivitas
                      className="mt-1 flex items-center gap-1.5 px-4 py-2 text-[0.95rem] font-bold rounded-xl text-white transition-all hover:scale-105 active:scale-95 shadow-md self-start cursor-pointer border-none"
                      style={{ backgroundColor: activePhase.color }} // Background disesuaikan warna fase
                    >
                      Lanjut ke Aktivitas →
                    </button>
                  </div>
                )}
              </div>

              {/* 2. Card Aktivitas */}
              <div 
                id="node-detail-aktivitas" // ID DOM untuk garis koneksi SVG
                className="relative overflow-hidden p-4.5 xl:p-6 rounded-2xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-2 xl:gap-3 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(16,185,129,0.25)] border-l-[0.55rem] border-l-emerald-500"
              >
                {/* Header Klikable untuk toggle expand */}
                <div 
                  onClick={() => toggleCard("node-detail-aktivitas")} // Klik untuk menyembunyikan/menampilkan isi Aktivitas
                  className="flex items-center justify-between cursor-pointer select-none" // Pointer cursor menandakan elemen interaktif
                >
                  <div className="flex items-center gap-2"> {/* Wrapper label header */}
                    <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shadow-sm">
                      <Activity className="w-4 h-4 xl:w-4.5 xl:h-4.5" /> {/* Icon aktivitas kerja */}
                    </div>
                    <h4 className="text-[1.1rem] xl:text-[1.2rem] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Aktivitas
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4.5 h-4.5 text-slate-400 transition-transform duration-300" // Animasi rotasi panah collapse/expand
                    style={{ transform: expandedCards["node-detail-aktivitas"] ? "rotate(180deg)" : "none" }} // Putar 180 derajat jika terbuka
                  />
                </div>

                {/* Konten Terbuka */}
                {expandedCards["node-detail-aktivitas"] && (
                  <div className="mt-2 flex flex-col gap-3 animate-fade-in"> {/* Animasi fade in untuk memuluskan pembukaan */}
                    {/* Render teks aktivitas sebagai list terformat dengan bullet emerald */}
                    {renderFormattedText(activeStage.aktivitas, "#10b981")}
                    
                    {/* Tombol panduan lanjut ke Hasil Utama */}
                    <button 
                      onClick={() => setExpandedCards(prev => ({ ...prev, "node-detail-hasil": true }))} // Buka Hasil Utama
                      className="mt-1 flex items-center gap-1.5 px-4 py-2 text-[0.95rem] font-bold rounded-xl text-white transition-all hover:scale-105 active:scale-95 shadow-md self-start cursor-pointer border-none"
                      style={{ backgroundColor: activePhase.color }} // Background disesuaikan warna fase
                    >
                      Lanjut ke Hasil Utama →
                    </button>
                  </div>
                )}
              </div>

              {/* 3. Card Hasil Utama */}
              <div 
                id="node-detail-hasil" // ID DOM untuk garis koneksi SVG
                className="relative overflow-hidden p-4.5 xl:p-6 rounded-2xl bg-white/70 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md flex flex-col gap-2 xl:gap-3 transition-all duration-300 hover:translate-x-2 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-[0_0.8rem_2.5rem_-0.5rem_rgba(244,63,94,0.25)] border-l-[0.55rem] border-l-rose-500"
              >
                {/* Header Klikable untuk toggle expand */}
                <div 
                  onClick={() => toggleCard("node-detail-hasil")} // Klik untuk menyembunyikan/menampilkan isi Hasil Utama
                  className="flex items-center justify-between cursor-pointer select-none" // Pointer cursor menandakan elemen interaktif
                >
                  <div className="flex items-center gap-2"> {/* Wrapper label header */}
                    <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 shadow-sm">
                      <CheckCircle2 className="w-4 h-4 xl:w-4.5 xl:h-4.5" /> {/* Icon verifikasi checklist */}
                    </div>
                    <h4 className="text-[1.1rem] xl:text-[1.2rem] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      Hasil Utama
                    </h4>
                  </div>
                  <ChevronDown 
                    className="w-4.5 h-4.5 text-slate-400 transition-transform duration-300" // Animasi rotasi panah collapse/expand
                    style={{ transform: expandedCards["node-detail-hasil"] ? "rotate(180deg)" : "none" }} // Putar 180 derajat jika terbuka
                  />
                </div>

                {/* Konten Terbuka */}
                {expandedCards["node-detail-hasil"] && (
                  <div className="mt-2 flex flex-col gap-3 animate-fade-in"> {/* Animasi fade in untuk memuluskan pembukaan */}
                    {/* Render teks hasil utama dengan typography yang mudah dibaca */}
                    {renderFormattedText(activeStage.hasil, "#f43f5e")}
                    
                    {/* Tombol panduan lanjut ke AI Prompting */}
                    <button 
                      onClick={() => setExpandedCards(prev => ({ ...prev, "node-detail-prompt": true }))} // Buka prompt terminal
                      className="mt-1 flex items-center gap-1.5 px-4 py-2 text-[0.95rem] font-bold rounded-xl text-white transition-all hover:scale-105 active:scale-95 shadow-md self-start cursor-pointer border-none"
                      style={{ backgroundColor: activePhase.color }} // Background disesuaikan warna fase
                    >
                      Lanjut ke AI Prompting →
                    </button>
                  </div>
                )}
              </div>

              {/* 4. Card AI Prompting Terminal */}
              <div 
                id="node-detail-prompt" // ID DOM untuk garis koneksi SVG
                className="relative overflow-hidden rounded-2xl transition-all duration-300"
              >
                {!expandedCards["node-detail-prompt"] ? (
                  /* Tampilan Terminal saat Collapsed */
                  <div 
                    onClick={() => toggleCard("node-detail-prompt")} // Klik untuk me-expand terminal shell
                    className="p-4.5 xl:p-6 rounded-2xl bg-slate-950 border border-slate-850 shadow-md cursor-pointer select-none border-l-[0.55rem] border-l-indigo-500 hover:translate-x-2 transition-all duration-300 flex items-center justify-between" // Slide hover effect
                  >
                    <div className="flex items-center gap-2"> {/* Kategori label */}
                      <div className="p-1.5 rounded-lg bg-indigo-950 text-indigo-400 shadow-sm">
                        <Terminal className="w-4 h-4 xl:w-4.5 xl:h-4.5" /> {/* Icon prompt terminal */}
                      </div>
                      <h4 className="text-[1.1rem] xl:text-[1.2rem] font-black uppercase tracking-wider text-indigo-400 font-mono">
                        AI Prompting Terminal
                      </h4>
                    </div>
                    <ChevronDown className="w-4.5 h-4.5 text-slate-400" /> {/* Penunjuk collapse */}
                  </div>
                ) : (
                  /* Tampilan Terminal saat Expanded */
                  <div 
                    className="rounded-2xl bg-slate-950/90 backdrop-blur-md border border-slate-800/80 shadow-2xl overflow-hidden flex flex-col font-mono text-[1.15rem] xl:text-[1.25rem] text-slate-350 relative hover:shadow-2xl transition-all duration-300"
                    style={{
                      boxShadow: `0 1.5rem 3.5rem -0.5rem rgba(0,0,0,0.6), 0 0 2rem -0.2rem ${activePhase.color}20` // Efek pendaran neon halus di bawah jendela
                    }}
                  >
                    {/* Header Terminal terintegrasi dengan tombol copy & expand toggle */}
                    <div 
                      onClick={() => toggleCard("node-detail-prompt")} // Klik header terminal untuk menutupnya kembali
                      className="px-5 py-4 bg-slate-900/95 border-b border-slate-850/80 flex items-center justify-between select-none cursor-pointer" // Indikasi area klik
                    >
                      {/* 3 Bulatan macOS bergaya premium */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="w-3.5 h-3.5 rounded-full bg-rose-500/85 hover:bg-rose-500 transition-colors" /> {/* Bulatan merah tutup */}
                        <span className="w-3.5 h-3.5 rounded-full bg-amber-500/85 hover:bg-amber-500 transition-colors" /> {/* Bulatan kuning minimalkan */}
                        <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/85 hover:bg-emerald-50 transition-colors" /> {/* Bulatan hijau maksimalkan */}
                      </div>
                      
                      {/* Info Lokasi Directory Shell */}
                      <span className="text-[0.95rem] text-slate-400 font-bold font-sans truncate px-4">
                        ~/webdev-lifecycle/stage-{activeStage.id.split("-")[1]} (bash) {/* Output direktori stage aktif */}
                      </span>
                      
                      <div className="flex items-center gap-2"> {/* Aksi kanan */}
                        {/* Tombol Salin Prompt Terintegrasi */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Cegah propagasi klik agar terminal tidak menutup/collapse
                            handleCopyPrompt(); // Eksekusi fungsi copy prompt ke clipboard
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-[0.95rem] font-extrabold rounded-xl bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 hover:text-white text-slate-300 transition-all shadow-sm active:scale-95 cursor-pointer flex-shrink-0 border-none"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400 animate-bounce" /> {/* Status tersalin sukses */}
                              <span className="text-emerald-400">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-slate-400" /> {/* Status siap disalin */}
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                        <ChevronDown className="w-4.5 h-4.5 text-slate-400 rotate-180 transition-transform duration-300" /> {/* Icon indikator collapse */}
                      </div>
                    </div>
                    
                    {/* Konten Text Command Prompt */}
                    <div className="p-6 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text scrollbar-thin flex flex-col justify-between max-h-[22rem]">
                      <div>
                        <code className="text-indigo-200/90 dark:text-indigo-100/90">{activeStage.prompting}</code> {/* Output sintaks prompt */}
                        {/* Cursor Blok Berkedip khas Shell Linux */}
                        <span className="inline-block w-2 h-4.5 bg-indigo-500 dark:bg-indigo-400 ml-1.5 animate-pulse" /> {/* Cursor shell kedip */}
                      </div>
                    </div>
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
