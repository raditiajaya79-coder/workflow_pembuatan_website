export default {
  // Mengonfigurasi plugin CSS yang akan digunakan selama proses kompilasi berkas stylesheet
  plugins: {
    tailwindcss: {}, // Menghubungkan engine Tailwind CSS untuk memproses utilities class
    autoprefixer: {}, // Menambahkan vendor prefix (-webkit-, -moz-, dll) secara otomatis demi kompatibilitas browser
  },
}
