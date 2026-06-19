import React from 'react'; // Mengimpor engine React utama
import ReactDOM from 'react-dom/client'; // Mengimpor modul rendering DOM client React 18
import App from './App.jsx'; // Mengimpor komponen utama aplikasi (App.jsx)
import './index.css'; // Mengimpor stylesheet global dengan Tailwind directives

// Melakukan mounting (memasang) komponen root App ke dalam kontainer div#root di index.html
ReactDOM.createRoot(document.getElementById('root')).render(
  // Mengaktifkan StrictMode untuk memvalidasi performa dan warning deprecation di masa pengembangan
  <React.StrictMode>
    {/* Merender komponen utama aplikasi */}
    <App />
  </React.StrictMode>
);
