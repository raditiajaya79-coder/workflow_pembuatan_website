/** @type {import('tailwindcss').Config} */
export default {
  // Menentukan file mana saja yang akan dipindai oleh Tailwind untuk mendeteksi class utility
  content: [
    "./index.html", // Memindai berkas HTML utama
    "./src/**/*.{js,ts,jsx,tsx}", // Memindai semua komponen React di dalam folder src
  ],
  // Mengaktifkan fitur class-based dark mode
  darkMode: 'class', // Mode gelap dipicu secara manual dengan menyematkan class 'dark' pada elemen html/body
  theme: {
    extend: {
      // Menyesuaikan palet warna yang premium, modern, dan menyerupai Whimsical/Miro/Notion
      colors: {
        brand: {
          light: '#6366f1', // Indigo untuk aksen utama mode terang
          dark: '#818cf8',  // Indigo lebih terang untuk aksen utama mode gelap
        },
        bg: {
          canvas: {
            light: '#f8fafc', // Abu-abu sangat terang untuk kanvas mode terang (Slate 50)
            dark: '#0f172a',  // Biru kegelapan untuk kanvas mode gelap (Slate 900)
          },
          node: {
            light: '#ffffff', // Putih bersih untuk kartu node mode terang
            dark: '#1e293b',  // Abu-abu kebiruan untuk kartu node mode gelap (Slate 800)
          }
        }
      },
      // Menambahkan animasi kustom agar terasa fluid dan premium
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out', // Animasi memudar masuk yang halus
        'slide-in-right': 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)', // Efek geser masuk dari kanan untuk sidebar
      },
      // Mendefinisikan keyframe untuk animasi kustom
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' }, // Mulai dari transparan dan sedikit lebih kecil
          '100%': { opacity: '1', transform: 'scale(1)' }, // Berakhir di opacity penuh dan skala normal
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' }, // Mulai dari luar layar sebelah kanan
          '100%': { transform: 'translateX(0)' }, // Masuk ke posisi semula
        }
      }
    },
  },
  plugins: [],
}
