import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css"; // PENTING: Memuat CSS global
import "./app.css"; // Memuat CSS untuk layout komponen App
import App from "./App";

// Dapatkan root DOM element
const root = ReactDOM.createRoot(document.getElementById("root"));

// Render komponen utama App ke dalam root
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// CATATAN: Fungsi reportWebVitals telah dihapus karena tidak dibutuhkan.
