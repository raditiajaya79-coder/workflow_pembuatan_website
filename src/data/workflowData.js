/**
 * workflowData
 * Objek data utama yang menyimpan seluruh struktur pohon/hierarki dari
 * "AI-Powered Web Development Lifecycle Management".
 * Struktur data ini dapat dimodifikasi secara mandiri oleh pengguna di kemudian hari.
 */
export const workflowData = {
  // ID unik untuk root node
  id: "root",
  // Judul utama yang ditampilkan di tengah kanvas mind map
  title: "AI-Powered Web Development Lifecycle Management",
  // Tipe node untuk penentuan visual styling
  type: "root",
  // Daftar cabang utama (Fase-Fase)
  children: [
    {
      id: "phase-1",
      title: "Inisiasi & Persiapan",
      type: "phase",
      // Skema warna dekoratif untuk membedakan antar fase
      color: "#3b82f6", // Biru (Blue 500)
      children: [
        {
          id: "stage-1",
          title: "Analisis Dokumen Client & Research Kebutuhan",
          type: "stage",
          tujuan: `Memahami kebutuhan client dan mengubah dokumen yang diberikan menjadi konteks proyek yang jelas sebelum proses perencanaan, desain, dan pengembangan website dimulai.`,
          aktivitas: `• Mempelajari dokumen yang diberikan client seperti company profile, proposal bisnis, katalog produk, brosur, atau dokumen pendukung lainnya.
• Meminta bantuan AI seperti ChatGPT, Perplexity, Gemini, Claude, atau platform AI lainnya untuk menganalisis dan melakukan research terhadap dokumen tersebut.
• Mengidentifikasi profil bisnis, produk atau layanan, target pengguna, tujuan website, kebutuhan halaman, kebutuhan section, kebutuhan fitur, kebutuhan konten, serta informasi penting yang perlu ditampilkan pada website.
• Mengidentifikasi informasi yang masih kurang lengkap atau perlu dikonfirmasi kembali kepada client.
• Menyusun hasil analisis menjadi Project Context yang akan digunakan pada seluruh proses pengembangan website berikutnya.`,
          manfaat: `• Memiliki pemahaman yang jelas tentang kebutuhan client sebelum memulai pengembangan.
• Menghemat waktu dan biaya dengan mengidentifikasi kekurangan informasi sejak awal.
• Menjadi acuan yang konsisten untuk seluruh tahap pengembangan website berikutnya.`,
          prompting: [
            {
              label: "Analisis dengan AI",
              text: `Anda adalah Website Requirement Analyst.
Analisis dokumen client yang saya upload dan bantu saya memahami kebutuhan website dari dokumen tersebut.
Tentukan tujuan website, target pengguna, halaman yang diperlukan, fitur utama, serta informasi penting yang perlu ditampilkan.
Jika ada informasi yang kurang lengkap, buat daftar pertanyaan yang perlu dikonfirmasi kepada client.
Susun hasilnya secara terstruktur agar bisa digunakan sebagai acuan pengembangan website.`,
              hasil: {
                before: { text: "Dokumen client (company profile, proposal bisnis, katalog produk, brosur)", image: null },
                after: { text: "Dokumen analisis kebutuhan website terstruktur (Project Context awal) dan daftar pertanyaan klarifikasi untuk client", image: null }
              }
            }
          ]
        },
        {
          id: "stage-2",
          title: "Pengumpulan Data dan Aset Website",
          type: "stage",
          tujuan: `Mengumpulkan seluruh data, konten, dan aset yang dibutuhkan agar proses desain dan pengembangan website dapat berjalan dengan lancar tanpa kekurangan material di tengah pengerjaan.`,
          aktivitas: `• Mengumpulkan logo perusahaan dan identitas brand.
• Mengumpulkan foto produk, foto perusahaan, dan aset visual lainnya.
• Mengumpulkan informasi perusahaan seperti profil, sejarah, visi misi, dan keunggulan bisnis.
• Mengumpulkan data produk atau layanan yang akan ditampilkan pada website.
• Mengumpulkan informasi kontak seperti WhatsApp, email, alamat, dan media sosial.
• Mengumpulkan testimoni, sertifikasi, penghargaan, atau bukti kredibilitas lainnya jika tersedia.
• Memastikan seluruh aset memiliki kualitas yang cukup baik untuk digunakan pada website.
• Mengidentifikasi data atau aset yang masih kurang dan perlu diminta kembali kepada client.`,
          manfaat: `• Memastikan seluruh material website tersedia sebelum masuk tahap desain.
• Menghindari penundaan proses development karena aset yang belum lengkap.
• Menjadi inventaris terpusat yang memudahkan akses selama pengerjaan proyek.`,
          prompting: [
            {
              label: "Checklist Aset dengan AI",
              text: `Anda adalah Content & Asset Organizer.
Bantu saya menyusun checklist kebutuhan data dan aset website untuk jenis bisnis [sebutkan jenis bisnis].
Tentukan jenis aset (seperti logo format SVG/PNG, foto produk beresolusi tinggi, copywrite profil, kontak WhatsApp, email) yang wajib dikumpulkan, beserta rekomendasi format file dan struktur penyimpanannya.`,
              hasil: {
                before: { text: "Dokumen Project Context dari tahap analisis", image: null },
                after: { text: "Kumpulan logo, foto, data produk, kontak, testimoni/kredensial, serta checklist aset yang kurang untuk diminta ke client", image: null }
              }
            }
          ]
        },
        {
          id: "stage-3",
          title: "Referensi UI/UX dan Benchmark",
          type: "stage",
          tujuan: `Mencari referensi desain, layout, dan pengalaman pengguna yang sesuai dengan kebutuhan proyek agar website memiliki tampilan yang modern, profesional, dan sesuai dengan target pengguna.`,
          aktivitas: `• Mencari referensi website yang sesuai dengan kebutuhan proyek melalui Stitch, Behance, Dribbble, Awwwards, Land-book, Lapa Ninja, atau website kompetitor.
• Mengumpulkan referensi yang memiliki layout, visual, dan pengalaman pengguna yang menarik.
• Menganalisis referensi yang ditemukan untuk menentukan arah desain website.
• Menggunakan AI untuk membantu mengidentifikasi pola desain, struktur halaman, dan elemen yang layak diterapkan pada website.
• Menyusun Design Reference yang akan digunakan sebagai acuan pada tahap desain website.`,
          manfaat: `• Memiliki panduan visual yang jelas sebelum memulai proses desain.
• Menghemat waktu brainstorming dengan referensi yang sudah terkurasi.
• Memastikan desain sesuai tren dan kebutuhan target pengguna.`,
          prompting: [
            {
              label: "Stitch / AI Generative",
              text: `Anda adalah UI Designer dan Design System Specialist.
Buatkan referensi desain website untuk perusahaan [jenis bisnis] dengan gaya modern, profesional, dan terpercaya.
Target pengguna website adalah [target market]. Tujuan utama website adalah [company profile / lead generation / product showcase / dll].
Gunakan kombinasi warna yang sesuai dengan karakter bisnis, tentukan warna utama, warna aksen, warna pendukung, serta nuansa visual yang mampu memperkuat branding perusahaan.
Buat struktur halaman yang terdiri dari Hero Section, About Section, Product/Service Section, Keunggulan Perusahaan, Testimonial, FAQ, dan Call To Action.
Gunakan visual hierarchy yang jelas, typography yang mudah dibaca, spacing yang rapi, card design modern, button yang menarik, serta layout yang nyaman digunakan pada desktop maupun mobile.
Tampilkan desain yang memiliki kesan premium, bersih, profesional, dan berfokus pada pengalaman pengguna.`,
              hasil: {
                before: { text: "Screenshot referensi desain dari Behance, Dribbble, Awwwards, atau website kompetitor", image: null },
                after: { text: "Dokumen Design Brief, rekomendasi palet warna, tipografi, struktur seksi layout, dan inspirasi visual UI/UX", image: null }
              }
            },
            {
              label: "Screenshot Referensi",
              text: `Anda adalah UI/UX Designer.
Analisis desain website pada gambar yang saya upload.
Identifikasi layout, struktur section, gaya visual, penggunaan warna, typography, komponen UI, serta pola UX yang digunakan.
Buatkan Design Brief yang dapat dijadikan acuan untuk mendesain website dengan gaya yang serupa tanpa menyalin desain secara langsung.`,
              hasil: {
                before: { text: "Screenshot referensi desain dari Behance, Dribbble, Awwwards, atau website kompetitor", image: null },
                after: { text: "Dokumen Design Brief, rekomendasi palet warna, tipografi, struktur seksi layout, dan inspirasi visual UI/UX", image: null }
              }
            }
          ]
        },
        {
          id: "stage-4",
          title: "Menentukan Teknologi dan Kerangka Kerja Pengembangan",
          type: "stage",
          tujuan: `Menentukan teknologi dan kerangka kerja yang akan digunakan sebagai fondasi pengembangan website sebelum proses desain dan coding dimulai.`,
          aktivitas: `• Menentukan stack pengembangan yang akan digunakan.
• Menyesuaikan teknologi dengan kebutuhan website.
• Menentukan struktur project yang akan digunakan.
• Menentukan library pendukung yang diperlukan selama pengembangan.
• Menentukan strategi responsive dan SEO yang akan diterapkan pada website.`,
          manfaat: `• Memiliki fondasi teknis yang jelas sebelum memulai coding.
• Memastikan stack yang dipilih sesuai dengan kebutuhan dan skala proyek.
• Memudahkan proses maintenance dan pengembangan di masa depan.`,
          prompting: [
            {
              label: "Rekomendasi Stack dengan AI",
              text: `Anda adalah Frontend Solution Architect.
Saya akan mengembangkan website menggunakan React.js, Vite, dan Tailwind CSS.
Berdasarkan kebutuhan proyek yang telah dianalisis sebelumnya, bantu saya menyusun kerangka kerja pengembangan yang tepat.
Rekomendasikan struktur project, library pendukung yang diperlukan, strategi responsive, strategi SEO, serta praktik terbaik yang perlu diterapkan selama proses pengembangan.
Pastikan rekomendasi yang diberikan sesuai untuk website modern, mudah dikelola, memiliki performa yang baik, dan mudah dikembangkan di kemudian hari.`,
              hasil: {
                before: { text: "Project Context, kebutuhan fitur, dan referensi desain", image: null },
                after: { 
                  text: "Boilerplate project dengan konfigurasi React + Vite + Tailwind CSS, daftar library pendukung, dan setup awal responsivitas & SEO", 
                  image: "/assets/images/Screenshot 2026-06-19 155514.png" // Menggunakan screenshot struktur direktori boilerplate project
                }
              }
            }
          ]
        }
      ]
    },
    {
      id: "phase-2",
      title: "Perencanaan & Desain",
      type: "phase",
      color: "#8b5cf6", // Ungu (Violet 500)
      children: [
        {
          id: "stage-5",
          title: "Menyusun Konteks Proyek dan Prompt Awal AI",
          type: "stage",
          tujuan: `Menggabungkan seluruh hasil analisis, aset, referensi desain, dan keputusan teknis menjadi satu Project Context yang akan digunakan sebagai acuan utama selama proses pengembangan website.`,
          aktivitas: `• Mengumpulkan hasil analisis dokumen client.
• Mengumpulkan hasil research kebutuhan website.
• Mengumpulkan referensi UI/UX yang telah dipilih.
• Mengumpulkan informasi aset dan konten website.
• Menentukan tujuan utama website.
• Menentukan target pengguna.
• Menentukan teknologi yang digunakan.
• Menyusun seluruh informasi menjadi Project Context yang terstruktur.
• Menyiapkan prompt awal yang akan digunakan pada tahap pengembangan berikutnya.`,
          manfaat: `• Memiliki dokumen komprehensif yang menjadi acuan utama seluruh tim.
• Memudahkan AI memahami konteks proyek secara menyeluruh.
• Mengurangi risiko kesalahan interpretasi kebutuhan client.`,
          prompting: [
            {
              label: "Susun Project Context",
              text: `Anda adalah AI Project Planner.
Berdasarkan seluruh informasi proyek yang telah dikumpulkan sebelumnya, bantu saya menyusun Project Context yang akan digunakan sebagai acuan utama selama proses pengembangan website.
Gabungkan informasi bisnis, target pengguna, tujuan website, referensi desain, kebutuhan halaman, kebutuhan fitur, strategi konten, dan teknologi yang digunakan menjadi satu konteks proyek yang terstruktur.
Pastikan hasilnya mudah dipahami dan dapat digunakan sebagai referensi pada tahap pembuatan struktur website, desain, dan pengembangan berikutnya.`,
              hasil: {
                before: { text: "Seluruh hasil analisis, referensi desain, aset, dan keputusan teknis dari tahap sebelumnya", image: null },
                after: { text: "Dokumen Master Project Context terstruktur dan rancangan Prompt Awal untuk pembuatan kerangka website menggunakan AI", image: null }
              }
            }
          ]
        },
        {
          id: "stage-6",
          title: "Membuat Kerangka Website",
          type: "stage",
          tujuan: `Menyusun struktur website berdasarkan Project Context yang telah dibuat agar memiliki alur informasi yang jelas sebelum masuk ke tahap desain dan pengembangan.`,
          aktivitas: `• Menentukan sitemap website.
• Menentukan halaman yang dibutuhkan.
• Menentukan struktur navigasi (navbar dan footer).
• Menentukan section pada setiap halaman.
• Menentukan urutan informasi yang akan ditampilkan.
• Menentukan user flow dan call-to-action utama.
• Memastikan struktur website mendukung tujuan bisnis dan kebutuhan pengguna.`,
          manfaat: `• Memiliki peta website yang jelas sebelum mulai mendesain.
• Memastikan alur informasi logis dan mudah dipahami pengguna.
• Menjadi panduan saat proses coding dan implementasi.`,
          prompting: [
            {
              label: "Susun Kerangka Website",
              text: `Anda adalah Website Information Architect.
Berdasarkan Project Context yang telah dibuat sebelumnya, bantu saya menyusun kerangka website yang terstruktur dan mudah dipahami pengguna.
Tentukan sitemap website, halaman yang diperlukan, struktur navbar, struktur footer, section pada setiap halaman, serta alur pengguna yang paling sesuai dengan tujuan website.
Pastikan struktur yang dibuat mampu menyampaikan informasi secara efektif dan mendukung tujuan bisnis website.`,
              hasil: {
                before: { text: "Master Project Context dan kebutuhan halaman dari tahap analisis", image: null },
                after: { text: "Struktur sitemap, kerangka navigasi navbar/footer, urutan seksi per halaman, dan rancangan user flow/CTA", image: null }
              }
            }
          ]
        },
        {
          id: "stage-7",
          title: "Menentukan Desain dan Identitas Visual",
          type: "stage",
          tujuan: `Menentukan arah visual website berdasarkan identitas brand, target pengguna, tujuan website, dan referensi desain yang telah dikumpulkan sebelumnya. Tahap ini bertujuan agar website memiliki tampilan yang konsisten, profesional, mudah dikenali, dan mampu memperkuat branding bisnis.`,
          aktivitas: `• Menentukan karakter visual website.
• Menentukan warna utama dan warna aksen website.
• Menentukan typography yang akan digunakan.
• Menentukan style button, card, form, dan komponen UI lainnya.
• Menentukan layout visual setiap section.
• Menentukan style icon, ilustrasi, dan gambar yang digunakan.
• Menentukan spacing dan visual hierarchy.
• Menentukan design system yang akan digunakan selama proses development.
• Memastikan desain sesuai dengan target pengguna dan tujuan website.`,
          manfaat: `• Memiliki panduan visual yang konsisten untuk seluruh website.
• Mempercepat proses desain dengan design system yang sudah ditentukan.
• Memastikan branding bisnis terwakili dengan baik pada website.`,
          prompting: [
            {
              label: "Identitas Brand Baru",
              text: `Anda adalah UI Designer dan Design System Specialist.
Berdasarkan Project Context dan referensi desain yang telah dipilih sebelumnya, bantu saya menentukan desain dan identitas visual website ini.
Tentukan karakter desain yang paling sesuai seperti Modern, Professional, Corporate, Clean, Premium, Minimalist, Elegant, atau karakter lain yang relevan dengan bisnis.
Tentukan warna website yang terdiri dari Primary Color, Secondary Color, Accent Color, Background Color, dan Text Color beserta alasan penggunaannya.
Tentukan typography yang sesuai termasuk Heading Font, Body Font, Font Weight, dan Font Scale.
Tentukan visual style yang paling cocok seperti Modern Corporate, Minimalist, Glassmorphism, Gradient Style, 3D Elements, atau style lainnya yang sesuai dengan branding bisnis.
Tentukan style komponen utama seperti Navbar, Button, Card, Form, Input, Modal, Badge, Section Title, dan CTA Button.
Tentukan layout dan visual hierarchy yang paling sesuai untuk setiap section agar informasi mudah dipahami pengguna.
Pastikan seluruh desain konsisten, profesional, responsive, mudah digunakan, dan sesuai dengan target pengguna serta tujuan website.`,
              hasil: {
                before: { text: "Referensi desain, identitas brand, dan Project Context", image: null },
                after: { text: "Dokumen panduan gaya visual (Style Guide) berisi palet warna, sistem font/tipografi, style komponen UI, dan aset desain visual", image: null }
              }
            },
            {
              label: "Menggunakan Stitch",
              text: `Anda adalah Frontend Developer.
Saya telah membuat desain website menggunakan Stitch dan mengekspor hasilnya ke dalam format HTML.
Saya akan memberikan source code project React.js yang sedang saya kembangkan serta file HTML hasil export dari Stitch.
Analisis kedua file tersebut dan bantu saya menyesuaikan tampilan website pada project React.js agar semirip mungkin dengan desain yang terdapat pada file HTML hasil export Stitch.
Sesuaikan layout, struktur section, spacing, typography, warna, komponen UI, visual hierarchy, serta responsive behavior.
Gunakan React.js, Vite, dan Tailwind CSS sebagai standar pengembangan, serta pertahankan struktur project yang sudah ada.
Pastikan hasil akhir memiliki tampilan yang konsisten dengan desain Stitch tanpa merusak fungsi yang telah ada pada website.`,
              hasil: {
                before: { text: "Referensi desain, identitas brand, dan Project Context", image: null },
                after: { text: "Dokumen panduan gaya visual (Style Guide) berisi palet warna, sistem font/tipografi, style komponen UI, dan aset desain visual", image: null }
              }
            }
          ]
        }
      ]
    },
    {
      id: "phase-3",
      title: "Pengembangan & Iterasi",
      type: "phase",
      color: "#ec4899", // Merah muda (Pink 500)
      children: [
        {
          id: "stage-8",
          title: "Pengembangan Website Menggunakan AI",
          type: "stage",
          tujuan: `Mengembangkan website berdasarkan Project Context, kerangka website, desain yang telah ditentukan, dan referensi yang telah dipilih dengan bantuan AI untuk mempercepat proses development.`,
          aktivitas: `• Membuat struktur project React.js menggunakan Vite.
• Membuat routing website.
• Membuat layout utama website.
• Membuat halaman website sesuai sitemap.
• Membuat section berdasarkan kerangka website.
• Mengimplementasikan desain yang telah ditentukan sebelumnya.
• Mengintegrasikan hasil referensi dari Stitch atau desain lainnya ke dalam project.
• Mengembangkan komponen secara bertahap menggunakan AI.
• Melakukan evaluasi dan perbaikan secara berkala selama proses development.
• Menjaga konsistensi desain dan struktur kode selama proses pengembangan.`,
          manfaat: `• Mempercepat proses coding dengan bantuan AI.
• Menghasilkan kode yang rapi dan terstruktur.
• Memudahkan iterasi dan perubahan selama pengembangan.`,
          prompting: [
            {
              label: "Membuat Halaman",
              text: `Anda adalah Frontend Developer.
Buatkan halaman [Nama Halaman] menggunakan React.js, Vite, dan Tailwind CSS.
Gunakan Project Context, struktur website, dan design direction yang telah ditentukan sebelumnya sebagai acuan utama.
Pastikan desain konsisten, responsive, mudah dipelihara, dan mengikuti standar modern website development.`,
              hasil: {
                before: { text: "Project Context, kerangka website, dan Style Guide dari tahap sebelumnya", image: null },
                after: { text: "Source code project React.js lengkap yang mengimplementasikan seluruh halaman, seksi, navigasi, dan fitur utama", image: null }
              }
            },
            {
              label: "Membuat Section",
              text: `Anda adalah Frontend Developer.
Buatkan section [Nama Section] untuk website ini menggunakan React.js dan Tailwind CSS.
Sesuaikan dengan design direction yang telah ditentukan sebelumnya.
Pastikan layout rapi, visual hierarchy jelas, responsive, dan mudah dikembangkan pada tahap berikutnya.`,
              hasil: {
                before: { text: "Project Context, kerangka website, dan Style Guide dari tahap sebelumnya", image: null },
                after: { text: "Source code project React.js lengkap yang mengimplementasikan seluruh halaman, seksi, navigasi, dan fitur utama", image: null }
              }
            },
            {
              label: "Mengikuti Desain Stitch",
              text: `Anda adalah Frontend Developer.
Saya akan memberikan source code project React.js serta file HTML hasil export dari Stitch.
Analisis struktur HTML tersebut dan sesuaikan tampilan website yang sedang dikembangkan agar semirip mungkin dengan desain pada file HTML.
Sesuaikan layout, warna, typography, spacing, komponen UI, dan responsive behavior tanpa merusak struktur project yang sudah ada.`,
              hasil: {
                before: { text: "Project Context, kerangka website, dan Style Guide dari tahap sebelumnya", image: null },
                after: { text: "Source code project React.js lengkap yang mengimplementasikan seluruh halaman, seksi, navigasi, dan fitur utama", image: null }
              }
            },
            {
              label: "Menambahkan Fitur",
              text: `Anda adalah Frontend Developer.
Tambahkan fitur [Nama Fitur] ke dalam website yang sedang dikembangkan.
Pastikan fitur terintegrasi dengan struktur project yang sudah ada, memiliki performa yang baik, responsive, mudah digunakan, dan sesuai dengan kebutuhan website.`,
              hasil: {
                before: { text: "Project Context, kerangka website, dan Style Guide dari tahap sebelumnya", image: null },
                after: { text: "Source code project React.js lengkap yang mengimplementasikan seluruh halaman, seksi, navigasi, dan fitur utama", image: null }
              }
            },
            {
              label: "Standarisasi Kode",
              text: `Anda adalah Frontend Developer.
Saat membuat atau mengubah kode, gunakan struktur yang rapi, mudah dipahami, dan mudah dipelihara.
Setiap fungsi JavaScript wajib memiliki komentar deskriptif di atas deklarasi fungsi yang menjelaskan tujuan fungsi tersebut.
Tambahkan komentar singkat pada bagian kode yang penting untuk membantu proses maintenance dan pengembangan di masa depan.`,
              hasil: {
                before: { text: "Project Context, kerangka website, dan Style Guide dari tahap sebelumnya", image: null },
                after: { text: "Source code project React.js lengkap yang mengimplementasikan seluruh halaman, seksi, navigasi, dan fitur utama", image: null }
              }
            }
          ]
        },
        {
          id: "stage-9",
          title: "Review dan Penyempurnaan",
          type: "stage",
          tujuan: `Melakukan evaluasi terhadap website yang telah dikembangkan untuk menemukan bagian yang masih kurang, tidak konsisten, kurang optimal, atau dapat ditingkatkan sebelum masuk ke tahap optimasi dan deployment.`,
          aktivitas: `• Mereview seluruh halaman website.
• Memeriksa kesesuaian dengan Project Context.
• Memeriksa kesesuaian dengan design direction.
• Memeriksa konsistensi desain antar halaman.
• Memeriksa struktur layout dan alur informasi.
• Memeriksa pengalaman pengguna (UX).
• Mengidentifikasi area yang masih bisa ditingkatkan.
• Melakukan perbaikan berdasarkan hasil review.
• Mengulangi proses review hingga website dirasa siap untuk tahap berikutnya.`,
          manfaat: `• Memastikan website sesuai dengan standar kualitas sebelum deployment.
• Mengidentifikasi dan memperbaiki masalah sejak awal.
• Meningkatkan kualitas UX dan performa website.`,
          prompting: [
            {
              label: "Review Source Code",
              text: `Anda adalah UI/UX Reviewer.
Analisis source code website yang saya berikan.
Identifikasi area yang dapat ditingkatkan dari sisi UI, UX, struktur layout, konsistensi desain, maintainability, dan kualitas implementasi frontend.
Berikan daftar prioritas perbaikan yang perlu dilakukan sebelum website masuk ke tahap optimasi berikutnya.`,
              hasil: {
                before: { text: "Source code website atau screenshot halaman yang sedang dikembangkan", image: null },
                after: { text: "Daftar temuan (Review Log) berupa poin evaluasi desain/UX dan daftar perbaikan kode frontend yang telah diselesaikan", image: null }
              }
            },
            {
              label: "Review Screenshot",
              text: `Anda adalah UI/UX Reviewer.
Analisis screenshot website yang saya upload.
Identifikasi kekurangan pada desain, layout, pengalaman pengguna, konsistensi visual, struktur informasi, dan elemen yang berpotensi mengurangi kualitas website.
Berikan rekomendasi perbaikan yang realistis dan dapat langsung diterapkan pada proses pengembangan website.`,
              hasil: {
                before: { text: "Source code website atau screenshot halaman yang sedang dikembangkan", image: null },
                after: { text: "Daftar temuan (Review Log) berupa poin evaluasi desain/UX dan daftar perbaikan kode frontend yang telah diselesaikan", image: null }
              }
            },
            {
              label: "Evaluasi Menyeluruh",
              text: `Anda adalah UI/UX Reviewer.
Saya akan memberikan source code website atau screenshot halaman website yang sedang dikembangkan.
Lakukan review secara menyeluruh dan identifikasi bagian yang masih dapat ditingkatkan.
Evaluasi UI, UX, Layout, Konsistensi Design, Branding, Visual Hierarchy, User Flow, CTA Placement, Readability, Spacing, Responsiveness, Accessibility Dasar, dan Performa Dasar.
Jelaskan bagian yang sudah baik, bagian yang perlu diperbaiki, alasan perbaikannya, serta rekomendasi implementasi yang dapat meningkatkan kualitas website secara keseluruhan.
Prioritaskan perbaikan yang memiliki dampak terbesar terhadap pengalaman pengguna dan kualitas website.`,
              hasil: {
                before: { text: "Source code website atau screenshot halaman yang sedang dikembangkan", image: null },
                after: { text: "Daftar temuan (Review Log) berupa poin evaluasi desain/UX dan daftar perbaikan kode frontend yang telah diselesaikan", image: null }
              }
            }
          ]
        }
      ]
    },
    {
      id: "phase-4",
      title: "Optimasi & Pembersihan",
      type: "phase",
      color: "#f59e0b", // Amber (Amber 500)
      children: [
        {
          id: "stage-10",
          title: "Responsive Optimization",
          type: "stage",
          tujuan: `Memastikan seluruh halaman, section, dan komponen website dapat tampil dengan baik pada berbagai ukuran layar dan perangkat, sehingga pengguna mendapatkan pengalaman yang konsisten baik di desktop, tablet, maupun mobile.`,
          aktivitas: `• Menguji tampilan website pada berbagai ukuran layar.
• Memeriksa layout setiap halaman pada desktop, tablet, dan mobile.
• Menyesuaikan ukuran typography agar tetap nyaman dibaca.
• Menyesuaikan spacing, margin, dan padding pada berbagai breakpoint.
• Memastikan gambar dan media tampil proporsional.
• Memastikan navbar dan menu berfungsi dengan baik pada perangkat mobile.
• Memastikan seluruh komponen UI tetap rapi pada berbagai ukuran layar.
• Mengoptimalkan user experience pada perangkat mobile dan tablet.
• Memperbaiki overflow, wrapping text, dan layout yang rusak pada ukuran layar tertentu.
• Memastikan website tetap nyaman digunakan pada berbagai resolusi dan tingkat scaling sistem operasi.`,
          manfaat: `• Pengalaman pengguna yang konsisten di seluruh perangkat.
• Meningkatkan SEO karena Google memprioritaskan website mobile-friendly.
• Menjangkau lebih banyak pengguna dari berbagai perangkat.`,
          prompting: [
            {
              label: "Analisis Source Code",
              text: `Anda adalah Responsive Design Specialist.
Analisis source code website yang saya berikan.
Identifikasi bagian yang berpotensi menimbulkan masalah responsive pada berbagai ukuran layar.
Berikan rekomendasi perbaikan dan contoh implementasi yang sesuai menggunakan Tailwind CSS.
Pastikan seluruh halaman dan komponen memiliki tampilan yang optimal pada desktop, tablet, dan mobile.`,
              hasil: {
                before: { text: "Source code website atau screenshot untuk analisis responsive", image: null },
                after: { text: "Desain responsif yang teruji tanpa scrollbar horizontal liar (overflow-x hidden), layout fluid pada 5 breakpoint standar", image: null }
              }
            },
            {
              label: "Analisis Screenshot",
              text: `Anda adalah Responsive Design Specialist.
Analisis screenshot website yang saya upload.
Identifikasi masalah responsive yang mungkin terjadi pada desktop, tablet, dan mobile.
Berikan rekomendasi perbaikan terkait layout, spacing, typography, ukuran komponen, navigasi, dan pengalaman pengguna agar website lebih responsif dan nyaman digunakan pada berbagai perangkat.`,
              hasil: {
                before: { text: "Source code website atau screenshot untuk analisis responsive", image: null },
                after: { text: "Desain responsif yang teruji tanpa scrollbar horizontal liar (overflow-x hidden), layout fluid pada 5 breakpoint standar", image: null }
              }
            },
            {
              label: "Evaluasi Menyeluruh",
              text: `Anda adalah Responsive Design Specialist.
Analisis website yang saya berikan dan lakukan evaluasi responsive secara menyeluruh.
Periksa tampilan pada desktop, laptop, tablet, dan mobile.
Identifikasi layout yang rusak, elemen yang bertumpuk, overflow, typography yang kurang proporsional, spacing yang tidak konsisten, komponen yang kurang optimal pada mobile, serta masalah lain yang dapat mempengaruhi pengalaman pengguna.
Berikan rekomendasi perbaikan yang dapat langsung diterapkan menggunakan React.js dan Tailwind CSS.
Pastikan website memiliki tampilan yang konsisten, nyaman digunakan, dan optimal pada berbagai ukuran layar.`,
              hasil: {
                before: { text: "Source code website atau screenshot untuk analisis responsive", image: null },
                after: { text: "Desain responsif yang teruji tanpa scrollbar horizontal liar (overflow-x hidden), layout fluid pada 5 breakpoint standar", image: null }
              }
            }
          ]
        },
        {
          id: "stage-11",
          title: "SEO Optimization",
          type: "stage",
          tujuan: `Mengoptimalkan website agar lebih mudah ditemukan oleh mesin pencari seperti Google, meningkatkan visibilitas website, serta membantu calon pengunjung menemukan website melalui pencarian organik.`,
          aktivitas: `• Mengoptimalkan struktur SEO pada setiap halaman.
• Menentukan title dan meta description yang sesuai.
• Mengoptimalkan heading structure (H1, H2, H3, dst).
• Mengoptimalkan URL structure.
• Mengoptimalkan penggunaan keyword yang relevan.
• Mengoptimalkan gambar dan atribut alt image.
• Menambahkan Open Graph dan Social Sharing Meta Tags.
• Menambahkan Schema Markup jika diperlukan.
• Memastikan website mudah di-crawl oleh search engine.
• Mengoptimalkan internal linking antar halaman.
• Memastikan performa website mendukung SEO.`,
          manfaat: `• Meningkatkan peringkat website di mesin pencari.
• Menarik更多 trafik organik ke website.
• Meningkatkan visibilitas bisnis secara online.`,
          prompting: [
            {
              label: "Analisis Source Code",
              text: `Anda adalah Technical SEO Specialist.
Analisis source code website yang saya berikan.
Identifikasi bagian yang perlu dioptimalkan untuk SEO, termasuk meta tags, heading structure, semantic HTML, image optimization, URL structure, Open Graph, sitemap, robots.txt, dan performa website.
Berikan rekomendasi implementasi yang sesuai untuk React.js, Vite, dan Tailwind CSS.`,
              hasil: {
                before: { text: "Source code website untuk analisis SEO teknis", image: null },
                after: { text: "Metadata tags lengkap (Title, Meta Description, Open Graph), kerangka tag heading semantik yang tepat, dan konfigurasi robots.txt/sitemap", image: null }
              }
            },
            {
              label: "SEO Per Halaman",
              text: `Anda adalah Technical SEO Specialist.
Bantu saya membuat SEO setup untuk halaman [Nama Halaman].
Tentukan page title, meta description, focus keyword, heading structure, Open Graph data, dan rekomendasi konten yang sesuai dengan tujuan halaman tersebut.
Pastikan SEO yang dibuat tetap natural, mudah dipahami pengguna, dan sesuai dengan praktik SEO modern.`,
              hasil: {
                before: { text: "Source code website untuk analisis SEO teknis", image: null },
                after: { text: "Metadata tags lengkap (Title, Meta Description, Open Graph), kerangka tag heading semantik yang tepat, dan konfigurasi robots.txt/sitemap", image: null }
              }
            },
            {
              label: "Evaluasi SEO Teknis",
              text: `Anda adalah Technical SEO Specialist.
Analisis website yang saya berikan dan identifikasi seluruh optimasi SEO yang perlu diterapkan.
Evaluasi struktur heading, page title, meta description, URL structure, internal linking, image optimization, Open Graph, sitemap, robots.txt, mobile friendliness, dan performa website.
Berikan daftar rekomendasi SEO yang dapat meningkatkan visibilitas website di mesin pencari dan tetap sesuai dengan tujuan bisnis website.
Prioritaskan optimasi SEO yang memiliki dampak terbesar terhadap performa pencarian organik.`,
              hasil: {
                before: { text: "Source code website untuk analisis SEO teknis", image: null },
                after: { text: "Metadata tags lengkap (Title, Meta Description, Open Graph), kerangka tag heading semantik yang tepat, dan konfigurasi robots.txt/sitemap", image: null }
              }
            }
          ]
        },
        {
          id: "stage-12",
          title: "Refactoring dan Clean Code",
          type: "stage",
          tujuan: `Merapikan source code website agar lebih terstruktur, mudah dipahami, mudah dipelihara, dan siap digunakan pada lingkungan production. Tahap ini juga bertujuan mengurangi kode yang tidak digunakan, menghilangkan duplikasi, serta meningkatkan kualitas kode secara keseluruhan.`,
          aktivitas: `• Membersihkan kode yang tidak digunakan.
• Menghapus file, komponen, fungsi, dan asset yang sudah tidak diperlukan.
• Mengurangi duplikasi kode.
• Memecah kode yang terlalu panjang menjadi komponen yang lebih kecil.
• Merapikan struktur folder dan file.
• Menyederhanakan logika yang terlalu kompleks.
• Memastikan penamaan file, komponen, variabel, dan fungsi konsisten.
• Memastikan seluruh kode mudah dibaca dan dipelihara.
• Menambahkan komentar pada bagian kode yang penting.
• Memastikan tidak ada warning atau error yang tidak diperlukan.
• Mengoptimalkan import dan dependency yang digunakan.
• Memastikan source code siap untuk testing dan deployment.`,
          manfaat: `• Kode yang lebih mudah dipahami dan dipelihara.
• Mengurangi risiko bug dan error di production.
• Mempercepat proses debugging dan pengembangan fitur baru.`,
          prompting: [
            {
              label: "Clean Code",
              text: `Anda adalah Frontend Code Reviewer.
Analisis source code yang saya berikan dan bantu saya menerapkan prinsip Clean Code.
Identifikasi kode yang tidak digunakan, kode yang berulang, fungsi yang terlalu panjang, struktur komponen yang kurang optimal, serta pola implementasi yang dapat disederhanakan.
Berikan rekomendasi perbaikan yang meningkatkan keterbacaan, konsistensi, dan maintainability kode.`,
              hasil: {
                before: { text: "Source code website untuk analisis clean code dan refactoring", image: null },
                after: { text: "Source code bersih bebas dari kode tak terpakai (dead code), pemecahan komponen modular, dan komentar terdokumentasi rapi", image: null }
              }
            },
            {
              label: "React.js",
              text: `Anda adalah Frontend Code Reviewer.
Analisis project React.js yang saya berikan.
Evaluasi struktur folder, struktur komponen, penggunaan props, state management, custom hooks, reusable components, dan pola pengembangan yang digunakan.
Berikan rekomendasi refactoring agar project lebih scalable, mudah dipelihara, dan sesuai dengan best practice React.js modern.`,
              hasil: {
                before: { text: "Source code website untuk analisis clean code dan refactoring", image: null },
                after: { text: "Source code bersih bebas dari kode tak terpakai (dead code), pemecahan komponen modular, dan komentar terdokumentasi rapi", image: null }
              }
            },
            {
              label: "Evaluasi Kode Frontend",
              text: `Anda adalah Frontend Code Reviewer.
Analisis source code website yang saya berikan dan identifikasi bagian yang perlu dirapikan atau direfactor.
Cari kode yang duplikat, tidak digunakan, terlalu kompleks, sulit dipelajari, atau berpotensi menyulitkan maintenance di masa depan.
Berikan rekomendasi perbaikan untuk struktur project, struktur komponen, penamaan file, penamaan fungsi, reusable component, serta kualitas kode secara keseluruhan.
Pastikan hasil akhir lebih rapi, konsisten, mudah dipahami, dan siap digunakan pada lingkungan production.`,
              hasil: {
                before: { text: "Source code website untuk analisis clean code dan refactoring", image: null },
                after: { text: "Source code bersih bebas dari kode tak terpakai (dead code), pemecahan komponen modular, dan komentar terdokumentasi rapi", image: null }
              }
            }
          ]
        }
      ]
    },
    {
      id: "phase-5",
      title: "Validasi & Rilis",
      type: "phase",
      color: "#10b981", // Hijau (Emerald 500)
      children: [
        {
          id: "stage-13",
          title: "Testing dan Quality Check",
          type: "stage",
          tujuan: `Melakukan pengujian menyeluruh terhadap website untuk memastikan seluruh fitur, halaman, komponen, dan fungsi berjalan dengan baik sebelum website dipublikasikan ke production. Tahap ini bertujuan menemukan bug, error, inkonsistensi tampilan, atau masalah fungsional yang masih terlewat pada tahap sebelumnya.`,
          aktivitas: `• Menguji seluruh halaman website.
• Menguji seluruh navigasi website.
• Menguji seluruh tombol CTA.
• Menguji seluruh form dan validasi input.
• Menguji integrasi WhatsApp, Email, atau layanan pihak ketiga lainnya.
• Menguji link internal dan eksternal.
• Menguji fitur pencarian, filter, atau fitur khusus lainnya.
• Menguji tampilan pada berbagai browser.
• Menguji tampilan pada berbagai perangkat.
• Memastikan tidak ada error pada browser console.
• Memastikan tidak ada halaman yang rusak.
• Memastikan seluruh konten tampil dengan benar.
• Memastikan seluruh fitur bekerja sesuai kebutuhan client.`,
          manfaat: `• Memastikan website bebas bug sebelum dipublikasikan.
• Meningkatkan kepuasan pengguna dengan website yang stabil.
• Mengurangi risiko crash atau error di production.`,
          prompting: [
            {
              label: "Audit Source Code",
              text: `Anda adalah Website QA Auditor.
Analisis source code website yang saya berikan.
Lakukan audit terhadap struktur halaman, navigasi, fitur, form, validasi, error handling, responsive behavior, dan kualitas implementasi frontend.
Identifikasi bug, potensi error, atau area yang perlu diperbaiki sebelum website masuk ke production.`,
              hasil: {
                before: { text: "Source code website atau screenshot untuk quality check", image: null },
                after: { text: "Laporan Quality Assurance bebas bug, form validasi berfungsi dengan benar, tautan WhatsApp aktif, dan zero console errors", image: null }
              }
            },
            {
              label: "Audit Screenshot",
              text: `Anda adalah Website QA Auditor.
Analisis screenshot website yang saya upload.
Identifikasi potensi masalah pada layout, visual, konsistensi desain, typography, spacing, navigasi, CTA, dan pengalaman pengguna.
Berikan rekomendasi perbaikan yang perlu dilakukan sebelum website dipublikasikan.`,
              hasil: {
                before: { text: "Source code website atau screenshot untuk quality check", image: null },
                after: { text: "Laporan Quality Assurance bebas bug, form validasi berfungsi dengan benar, tautan WhatsApp aktif, dan zero console errors", image: null }
              }
            },
            {
              label: "Audit Kualitas Menyeluruh",
              text: `Anda adalah Website QA Auditor.
Analisis website yang saya berikan dan lakukan quality check secara menyeluruh.
Evaluasi seluruh halaman, navigasi, tombol CTA, form, validasi input, link, fitur website, responsive behavior, performa dasar, dan pengalaman pengguna.
Identifikasi bug, error, inkonsistensi tampilan, masalah fungsional, serta area yang masih perlu diperbaiki sebelum website dipublikasikan.
Berikan daftar temuan berdasarkan prioritas dan tingkat dampaknya terhadap kualitas website.`,
              hasil: {
                before: { text: "Source code website atau screenshot untuk quality check", image: null },
                after: { text: "Laporan Quality Assurance bebas bug, form validasi berfungsi dengan benar, tautan WhatsApp aktif, dan zero console errors", image: null }
              }
            }
          ]
        },
        {
          id: "stage-14",
          title: "Build dan Deployment",
          type: "stage",
          tujuan: `Membangun (build) website menjadi versi production dan mengunggah hasil build ke server agar website dapat diakses oleh pengguna secara online.`,
          aktivitas: `• Membuka terminal atau Command Prompt pada Visual Studio Code.
• Masuk ke folder project website.
• Menjalankan proses build menggunakan perintah:
  npm run build
• Menunggu proses build selesai.
• Memastikan tidak terdapat error selama proses build.
• Memeriksa folder hasil build yang telah dihasilkan.
• Mengunggah (upload) hasil build ke server atau hosting yang digunakan.
• Melakukan konfigurasi domain apabila diperlukan.
• Memastikan website dapat diakses secara online.
• Memastikan seluruh halaman dan fitur tetap berjalan dengan baik setelah deployment.`,
          manfaat: `• Website dapat diakses oleh pengguna secara online.
• Memastikan website berjalan di lingkungan production yang sebenarnya.
• Menjadi titik awal operasional bisnis secara digital.`,
          prompting: [
            {
              label: "Panduan Deployment",
              text: `Anda adalah Hosting & Deployment Guide.
Bantu saya menyiapkan build dan deploy untuk web React + Vite + Tailwind CSS.
Berikan petunjuk langkah demi langkah untuk menjalankan build lokal, mendiagnosis jika terjadi kegagalan build production bundle, serta cara hosting di platform modern (Vercel, Netlify, Github Pages, atau cPanel) beserta konfigurasi routing agar tidak terjadi error 404 pada routing SPA.`,
              hasil: {
                before: { text: "Source code website yang siap untuk build dan deployment", image: null },
                after: { text: "Bundel file produksi statis (folder dist/build) yang berhasil diunggah di hosting dan dapat diakses online via domain", image: null }
              }
            }
          ]
        },
        {
          id: "stage-15",
          title: "Monitoring dan Maintenance",
          type: "stage",
          tujuan: `Memastikan website tetap berjalan dengan baik setelah dipublikasikan, menjaga performa website, memperbaiki masalah yang ditemukan, serta melakukan pengembangan dan pembaruan sesuai kebutuhan bisnis di masa mendatang.`,
          aktivitas: `• Memantau website secara berkala setelah deployment.
• Memastikan seluruh halaman dan fitur tetap berfungsi dengan baik.
• Memeriksa performa website secara berkala.
• Memantau laporan error atau masalah yang ditemukan pengguna.
• Memperbaiki bug yang muncul setelah website digunakan.
• Memperbarui konten website jika diperlukan.
• Menambahkan fitur baru sesuai kebutuhan bisnis.
• Melakukan pembaruan aset, produk, artikel, atau informasi perusahaan.
• Memastikan keamanan website tetap terjaga.
• Memastikan kompatibilitas website dengan browser dan perangkat terbaru.
• Melakukan backup source code dan data secara berkala.
• Melakukan optimasi lanjutan jika ditemukan penurunan performa atau pengalaman pengguna.`,
          manfaat: `• Website tetap aman dan berjalan optimal setelah deployment.
• Mengurangi risiko downtime dan kehilangan data.
• Memastikan website terus berkembang sesuai kebutuhan bisnis.`,
          prompting: [
            {
              label: "Checklist Maintenance",
              text: `Anda adalah Website Maintenance Engineer.
Rancang checklist pemeliharaan rutin bulanan untuk website React yang telah dipublikasikan.
Tentukan poin pemantauan performa (Lighthouse / PageSpeed), pembaruan dependensi NPM secara berkala, strategi backup source code ke Github, pemantauan error logs, dan pembaruan konten secara teratur demi menjaga reputasi dan peringkat SEO website.`,
              hasil: {
                before: { text: "Website yang telah dipublikasikan dan berjalan di production", image: null },
                after: { text: "Laporan pemantauan bulanan (performance audit log), update backup repositori kode, dan data konten/produk ter-update", image: null }
              }
            }
          ]
        }
      ]
    }
  ]
};

/**
 * getFlattenedStages
 * Fungsi untuk mendatarkan struktur pohon menjadi array satu dimensi.
 * Berguna untuk mempermudah pencarian dan pencocokan detail node.
 * 
 * @param {Object} node - Node awal (biasanya root)
 * @returns {Array} List data tahapan yang ter-flatten
 */
export function getFlattenedStages(node) {
  // Inisialisasi array penampung hasil flattening
  let stages = [];
  
  // Memeriksa jika node saat ini merupakan node bertipe 'stage' (tahapan)
  if (node.type === "stage") {
    // Memasukkan node tahapan ke dalam list penampung
    stages.push(node);
  }
  
  // Melakukan traversal jika node memiliki anak (children)
  if (node.children && node.children.length > 0) {
    // Iterasi setiap anak node
    node.children.forEach(child => {
      // Rekursi untuk mengambil data dari level di bawahnya
      stages = stages.concat(getFlattenedStages(child));
    });
  }
  
  // Mengembalikan hasil pemetaan datar
  return stages;
}
