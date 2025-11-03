import React from "react";
import CurrencyConverter from "./components/CurrencyConverter"; // Import dari folder components

function App() {
  return (
    // Class "App" (dari src/App.css) bertanggung jawab untuk
    // centering aplikasi di tengah layar (horizontal dan vertikal)
    <div className="app">
      <CurrencyConverter />
    </div>
  );
}

export default App;
