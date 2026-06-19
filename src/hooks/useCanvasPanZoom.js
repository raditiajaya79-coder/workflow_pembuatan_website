import { useState, useCallback, useRef } from "react"; // Mengimpor hooks bawaan React untuk state, callback stabil, dan referensi DOM

/**
 * useCanvasPanZoom
 * Custom Hook React untuk mengelola pergeseran (pan) dan perbesaran (zoom)
 * pada kanvas mind map layaknya Miro/Whimsical.
 *
 * @param {Object} options - Pengaturan awal posisi dan batas perbesaran
 * @returns {Object} State pan, zoom, referensi drag, dan handler events
 */
export function useCanvasPanZoom(options = {}) {
  // Menentukan default scale awal, batas minimal dan maksimal perbesaran
  const { initialScale = 1, minScale = 0.4, maxScale = 2.0 } = options;

  // State koordinat translasi (X, Y) untuk pergeseran kanvas
  const [pan, setPan] = useState({ x: 0, y: 0 });
  
  // State skala zoom (S) untuk tingkat perbesaran kanvas
  const [zoom, setZoom] = useState(initialScale);
  
  // Menandakan status apakah user sedang menyeret (dragging) kanvas
  const [isDragging, setIsDragging] = useState(false);

  // Referensi internal untuk melacak posisi mouse terakhir saat drag dimulai
  const dragStartRef = useRef({ x: 0, y: 0 });

  // Fungsi Zoom In: memperbesar skala sebesar 10%
  const zoomIn = useCallback(() => {
    // Memperbarui skala dengan batas atas maxScale
    setZoom((prevZoom) => Math.min(prevZoom + 0.1, maxScale));
  }, [maxScale]); // Dependency array untuk batas maksimum zoom

  // Fungsi Zoom Out: memperkecil skala sebesar 10%
  const zoomOut = useCallback(() => {
    // Memperbarui skala dengan batas bawah minScale
    setZoom((prevZoom) => Math.max(prevZoom - 0.1, minScale));
  }, [minScale]); // Dependency array untuk batas minimum zoom

  // Fungsi Reset: mengembalikan posisi ke tengah (0,0) dan skala ke 1
  const reset = useCallback(() => {
    // Mengembalikan koordinat pan ke koordinat awal
    setPan({ x: 0, y: 0 });
    // Mengembalikan tingkat zoom ke skala default
    setZoom(initialScale);
  }, [initialScale]); // Dependency array untuk skala awal

  // Handler Mouse Down: Mulai penyeretan kanvas
  const handleMouseDown = useCallback((e) => {
    // Hanya picu drag jika klik kiri mouse yang ditekan
    if (e.button !== 0) return;
    // Mengatur status sedang menyeret menjadi aktif
    setIsDragging(true);
    // Menyimpan posisi mouse saat ini dikurangi posisi koordinat pan terakhir
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  }, [pan]); // Dependency array memantau koordinat pan terkini

  // Handler Mouse Move: Memperbarui translasi kanvas saat diseret
  const handleMouseMove = useCallback((e) => {
    // Cegah pemrosesan jika user tidak sedang menekan klik kiri mouse
    if (!isDragging) return;
    // Menghitung koordinat baru berdasarkan selisih pergerakan mouse dari titik awal
    const newX = e.clientX - dragStartRef.current.x;
    // Menghitung koordinat Y baru
    const newY = e.clientY - dragStartRef.current.y;
    // Memperbarui state pan dengan koordinat baru tersebut
    setPan({ x: newX, y: newY });
  }, [isDragging]); // Dependency array memantau status dragging

  // Handler Mouse Up: Menghentikan proses penyeretan
  const handleMouseUp = useCallback(() => {
    // Mengubah status dragging menjadi tidak aktif
    setIsDragging(false);
  }, []); // Tidak memerlukan dependency eksternal

  // Handler Touch Start: Mendukung pergeseran kanvas di layar sentuh perangkat mobile
  const handleTouchStart = useCallback((e) => {
    // Pastikan hanya mendeteksi satu sentuhan jari untuk pergeseran
    if (e.touches.length !== 1) return;
    // Mengaktifkan status dragging
    setIsDragging(true);
    // Mengambil objek sentuhan pertama
    const touch = e.touches[0];
    // Menyimpan koordinat sentuh awal dikurangi pan saat ini
    dragStartRef.current = { x: touch.clientX - pan.x, y: touch.clientY - pan.y };
  }, [pan]); // Memantau koordinat pan terkini

  // Handler Touch Move: Menggeser kanvas saat jari diusap di layar
  const handleTouchMove = useCallback((e) => {
    // Jangan proses jika status dragging tidak aktif atau sentuhan multijari
    if (!isDragging || e.touches.length !== 1) return;
    // Mengambil data sentuhan jari pertama
    const touch = e.touches[0];
    // Menghitung perpindahan posisi horizontal baru
    const newX = touch.clientX - dragStartRef.current.x;
    // Menghitung perpindahan posisi vertikal baru
    const newY = touch.clientY - dragStartRef.current.y;
    // Memperbarui state pan
    setPan({ x: newX, y: newY });
  }, [isDragging]); // Memantau status dragging

  // Handler Touch End: Menghentikan penyeretan di perangkat mobile
  const handleTouchEnd = useCallback(() => {
    // Menutup status dragging
    setIsDragging(false);
  }, []); // Tanpa dependency eksternal

  // Mengembalikan data state dan fungsi-fungsi kontrol ke komponen React
  return {
    pan, // Koordinat pan saat ini { x, y }
    zoom, // Nilai skala zoom saat ini
    isDragging, // Status seret aktif/nonaktif
    zoomIn, // Fungsi perbesar
    zoomOut, // Fungsi perkecil
    reset, // Fungsi reset posisi & skala
    setZoom, // Setter langsung untuk skala zoom
    setPan, // Setter langsung untuk posisi pan
    handleMouseDown, // Event mouse down
    handleMouseMove, // Event mouse move
    handleMouseUp, // Event mouse up
    handleTouchStart, // Event sentuhan dimulai
    handleTouchMove, // Event sentuhan digeser
    handleTouchEnd, // Event sentuhan berakhir
  };
}
