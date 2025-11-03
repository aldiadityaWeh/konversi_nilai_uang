import React, { useState, useEffect, useRef, useMemo } from "react";
import Chart from "chart.js/auto";

// =======================================================
// PENTING: GANTI DENGAN KUNCI API ANDA YANG SEBENARNYA!
// =======================================================
// Pastikan Anda mendapatkan kunci dari ExchangeRate-API.com
const API_KEY = "7c4827f7243bea95b5366cc5"; // <-- GANTI DENGAN KUNCI ANDA YANG VALID!

const URL_DASAR_API = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/`;
const URL_DASAR_BENDERA = "https://flagcdn.com/w40/";

// --- Pemetaan Mata Uang ke Kode Negara (untuk Bendera IMG dan Emoji) ---
// Termasuk nama negara untuk memudahkan pencarian
const petaMataUangKeNegara = {
  // Definisi Mata Uang Utama (Sudah Ada)
  USD: { code: "us", name: "Dolar Amerika" },
  IDR: { code: "id", name: "Rupiah Indonesia" },
  EUR: { code: "eu", name: "Euro" },
  JPY: { code: "jp", name: "Yen Jepang" },
  GBP: { code: "gb", name: "Poundsterling Inggris" },
  AUD: { code: "au", name: "Dolar Australia" },
  CAD: { code: "ca", name: "Dolar Kanada" },
  CNY: { code: "cn", name: "Yuan Tiongkok" },
  HKD: { code: "hk", name: "Dolar Hong Kong" },
  SGD: { code: "sg", name: "Dolar Singapura" },
  KRW: { code: "kr", name: "Won Korea Selatan" },
  MYR: { code: "my", name: "Ringgit Malaysia" },
  NZD: { code: "nz", name: "Dolar Selandia Baru" },
  PHP: { code: "ph", name: "Peso Filipina" },
  THB: { code: "th", name: "Baht Thailand" },
  CHF: { code: "ch", name: "Franc Swiss" },
  ZAR: { code: "za", name: "Rand Afrika Selatan" },
  BRL: { code: "br", name: "Real Brasil" },
  RUB: { code: "ru", name: "Rubel Rusia" },
  INR: { code: "in", name: "Rupee India" },
  AED: { code: "ae", name: "Dirham UEA" },
  MXN: { code: "mx", name: "Peso Meksiko" },
  TRY: { code: "tr", name: "Lira Turki" },
  SEK: { code: "se", name: "Krona Swedia" },
  NOK: { code: "no", name: "Krone Norwegia" },
  DKK: { code: "dk", name: "Krone Denmark" },
  PLN: { code: "pl", name: "Zloty Polandia" },
  PKR: { code: "pk", name: "Rupee Pakistan" },
  QAR: { code: "qa", name: "Riyal Qatar" },
  RON: { code: "ro", name: "Leu Rumania" },
  RSD: { code: "rs", name: "Dinar Serbia" },
  RWF: { code: "rw", name: "Franc Rwanda" },
  SAR: { code: "sa", name: "Riyal Arab Saudi" },
  SBD: { code: "sb", name: "Dolar Solomon" },
  SCR: { code: "sc", name: "Rupee Seychelles" },
  PGK: { code: "pg", name: "Kina Papua Nugini" },
  PYG: { code: "py", name: "Guarani Paraguay" },
  LBP: { code: "lb", name: "Pound Lebanon" },
  KWD: { code: "kw", name: "Dinar Kuwait" },
  // PENAMBAHAN UNTUK MENGHILANGKAN 'UNKNOWN'
  AFN: { code: "af", name: "Afghani Afghanistan" },
  ALL: { code: "al", name: "Lek Albania" },
  AMD: { code: "am", name: "Dram Armenia" },
  ANG: { code: "cw", name: "Guilder Antillen Belanda" },
  AOA: { code: "ao", name: "Kwanza Angola" },
  ARS: { code: "ar", name: "Peso Argentina" },
  AWG: { code: "aw", name: "Florin Aruba" },
  AZN: { code: "az", name: "Manat Azerbaijan" },
  BAM: { code: "ba", name: "Mark Konvertibel Bosnia" },
  BBD: { code: "bb", name: "Dolar Barbados" },
  BDT: { code: "bd", name: "Taka Bangladesh" },
  BGN: { code: "bg", name: "Lev Bulgaria" },
  BHD: { code: "bh", name: "Dinar Bahrain" },
  BIF: { code: "bi", name: "Franc Burundi" },
  BMD: { code: "bm", name: "Dolar Bermuda" },
  BND: { code: "bn", name: "Dolar Brunei" },
  BOB: { code: "bo", name: "Boliviano Bolivia" },
  BSD: { code: "bs", name: "Dolar Bahama" },
  BTN: { code: "bt", name: "Ngultrum Bhutan" },
  BWP: { code: "bw", name: "Pula Botswana" },
  BYN: { code: "by", name: "Rubel Belarusia" },
  BZD: { code: "bz", name: "Dolar Belize" },
};

// Fungsi Bantu: Mengubah kode negara ke emoji bendera regional
const kodeNegaraKeEmoji = (kodeNegara) => {
  if (!kodeNegara || kodeNegara.length !== 2) return "";
  const code = kodeNegara.toUpperCase();
  return String.fromCodePoint(
    ...code
      .split("")
      .map((char) => 0x1f1e6 + char.charCodeAt() - "A".charCodeAt())
  );
};

// Fungsi Bantu: Mendapatkan URL bendera
const dapatkanUrlBendera = (kodeMataUang) => {
  const negaraInfo = petaMataUangKeNegara[kodeMataUang];
  const kodeNegara = negaraInfo
    ? negaraInfo.code
    : kodeMataUang.substring(0, 2).toLowerCase();
  return `${URL_DASAR_BENDERA}${kodeNegara}.png`; // <-- PERBAIKAN DI SINI
};

// Fungsi Bantu: Membuat data historis tiruan (MOCK DATA)
const dapatkanDataHistorisPalsu = (nilaiSaatIni, periodeDalamHari) => {
  const data = [];
  const hariIni = new Date();
  const intervalSampel = periodeDalamHari > 60 ? 7 : 1;

  for (let i = periodeDalamHari - 1; i >= 0; i -= intervalSampel) {
    const tanggal = new Date(hariIni);
    tanggal.setDate(hariIni.getDate() - i);

    let labelTanggal;
    if (periodeDalamHari <= 30) {
      labelTanggal = tanggal.toLocaleDateString("id-ID", {
        month: "short",
        day: "numeric",
      });
    } else {
      if (i % 30 !== 0 && i !== 0) {
        labelTanggal = "";
      } else {
        labelTanggal = tanggal.toLocaleDateString("id-ID", {
          year: "2-digit",
          month: "short",
        });
      }
    }

    const faktorVariansi = periodeDalamHari > 30 ? 0.05 : 0.015;
    const variansi =
      (Math.random() * (faktorVariansi * 2) - faktorVariansi) * nilaiSaatIni;
    let nilaiPalsu = nilaiSaatIni + variansi;

    if (i < intervalSampel) {
      nilaiPalsu = nilaiSaatIni;
    }

    data.push({
      date: labelTanggal,
      rate: parseFloat(nilaiPalsu.toFixed(4)),
    });
  }
  return data;
};

// Komponen Select yang Dapat Dicari (Searchable)
const SearchableCurrencySelect = ({
  kodeSaatIni,
  aturKode,
  isFrom,
  daftarKodeMataUang,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const urlBendera = dapatkanUrlBendera(kodeSaatIni);

  const filteredCurrencies = useMemo(() => {
    if (!searchTerm) {
      return daftarKodeMataUang;
    }
    const lowerCaseSearch = searchTerm.toLowerCase();
    return daftarKodeMataUang.filter((kode) => {
      const negaraInfo = petaMataUangKeNegara[kode];
      const name = negaraInfo ? negaraInfo.name.toLowerCase() : "";
      return (
        kode.toLowerCase().includes(lowerCaseSearch) ||
        name.includes(lowerCaseSearch)
      );
    });
  }, [searchTerm, daftarKodeMataUang]);

  // Menutup daftar saat klik di luar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [containerRef]);

  const handleSelectCurrency = (kode) => {
    aturKode(kode);
    setSearchTerm("");
    setIsOpen(false);
  };

  return (
    <div className="input-group flex-1 relative" ref={containerRef}>
      <label
        htmlFor={isFrom ? "fromCurrency" : "toCurrency"}
        className="block mb-2 text-sm font-bold text-gray-700"
      >
        {isFrom ? "Dari" : "Ke"}
      </label>

      <div
        className={`flex items-center border rounded-xl shadow-sm bg-white p-2 transition-shadow ${
          isOpen
            ? "border-indigo-500 ring-2 ring-indigo-200"
            : "border-gray-300"
        }`}
        onClick={() => setIsOpen(true)}
      >
        <img
          src={urlBendera}
          alt="Bendera Mata Uang"
          className="w-7 h-5 rounded mr-3 flex-shrink-0"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = `${URL_DASAR_BENDERA}null.png`;
          }}
        />
        <input
          type="text"
          id={isFrom ? "fromCurrency" : "toCurrency"}
          value={isOpen ? searchTerm : kodeSaatIni}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder={kodeSaatIni}
          className="w-full p-0 border-none bg-none font-medium text-gray-800 focus:ring-0 focus:outline-none cursor-pointer"
        />
        <span className="text-gray-400 text-sm">{kodeSaatIni}</span>
      </div>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-y-auto">
          {filteredCurrencies.length > 0 ? (
            filteredCurrencies.map((kode) => {
              const negaraInfo = petaMataUangKeNegara[kode];
              const emojiBendera = kodeNegaraKeEmoji(
                negaraInfo ? negaraInfo.code : kode.substring(0, 2)
              );
              const namaMataUang = negaraInfo
                ? negaraInfo.name
                : "Nama Mata Uang Tidak Dikenal";

              return (
                <div
                  key={kode}
                  className="p-3 hover:bg-indigo-50 cursor-pointer flex justify-between items-start" // items-start agar teks panjang tidak mendorong elemen ke tengah
                  onClick={() => handleSelectCurrency(kode)}
                >
                  <div className="flex items-center flex-shrink-0 mr-2">
                    <span className="text-xl mr-2">{emojiBendera}</span>
                    <span className="font-medium text-gray-800">{kode}</span>
                  </div>
                  {/* Kolom Nama Mata Uang: Menggunakan flex-1 dan text-right untuk menyebar dan meratakan */}
                  <span className="text-gray-500 text-sm text-right flex-1 truncate">
                    {namaMataUang}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="p-3 text-gray-500 text-center">
              Tidak ditemukan.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Komponen Utama
const CurrencyConverter = () => {
  // --- State Management ---
  const [jumlah, aturJumlah] = useState("1.00");
  const [kodeDari, aturKodeDari] = useState("USD");
  const [kodeKe, aturKodeKe] = useState("IDR");
  const [nilaiTukar, aturNilaiTukar] = useState({});
  const [pesanStatus, aturPesanStatus] = useState(null);
  const [apakahError, aturApakahError] = useState(false);
  const [periodeGrafik, aturPeriodeGrafik] = useState(7);
  const [daftarKodeMataUang, aturDaftarKodeMataUang] = useState([]);

  // --- Refs untuk Chart.js ---
  const canvasRef = useRef(null);
  const grafikHistoris = useRef(null);

  // --- 1. Ambil Data Nilai Tukar (useEffect) ---
  useEffect(() => {
    const ambilNilaiTukar = async () => {
      // Logika pengecekan API Key
      if (API_KEY === "GANTI_DENGAN_KUNCI_ASLI_ANDA") {
        aturPesanStatus(
          "Peringatan: Ganti 'KUNCI_API' di kode dengan kunci API Anda yang sebenarnya."
        );
        aturApakahError(true);
        // Fallback untuk display jika API gagal
        aturDaftarKodeMataUang(["IDR", "USD", "EUR", "JPY", "GBP"]);
        return;
      }

      aturPesanStatus("Mengambil nilai tukar terbaru...");
      aturApakahError(false);

      try {
        const respon = await fetch(`${URL_DASAR_API}USD`);
        const data = await respon.json();

        if (data.result === "success") {
          aturNilaiTukar(data.conversion_rates);
          const kodeMataUang = Object.keys(data.conversion_rates).sort();
          aturDaftarKodeMataUang(kodeMataUang);
          aturPesanStatus(`Nilai tukar berhasil dimuat.`);
          setTimeout(() => aturPesanStatus(null), 5000);
        } else {
          throw new Error(
            data["error-type"] || "Kesalahan saat mengambil data nilai tukar."
          );
        }
      } catch (error) {
        aturPesanStatus(
          `[ERROR] Gagal memuat data: ${error.message}. Cek API Key & kuota Anda.`
        );
        aturApakahError(true);
        console.error("Fetch Error:", error);
        aturDaftarKodeMataUang(["IDR", "USD", "EUR", "JPY", "GBP"]);
      }
    };
    ambilNilaiTukar();
  }, []);

  // --- 2. Logika Perhitungan Konversi (useMemo) ---
  const { hasilTerkonversi, nilaiKonversi, kodeTujuan } = useMemo(() => {
    if (Object.keys(nilaiTukar).length === 0) {
      return {
        hasilTerkonversi: "--",
        nilaiKonversi: null,
        kodeTujuan: kodeKe,
      };
    }

    const jumlahMentah = jumlah.replace(",", ".");
    const jumlahAngka = Math.abs(parseFloat(jumlahMentah));

    if (
      isNaN(jumlahAngka) ||
      jumlahAngka <= 0 ||
      !nilaiTukar[kodeDari] ||
      !nilaiTukar[kodeKe]
    ) {
      return {
        hasilTerkonversi: "Masukkan jumlah yang valid",
        nilaiKonversi: null,
        kodeTujuan: kodeKe,
      };
    }

    const rateDariUSD = nilaiTukar[kodeDari];
    const rateKeUSD = nilaiTukar[kodeKe];
    const konversiRate = (1 / rateDariUSD) * rateKeUSD;
    const jumlahHasil = jumlahAngka * konversiRate;

    const hasilFormatted = jumlahHasil.toLocaleString("id-ID", {
      style: "currency",
      currency: kodeKe,
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    });

    return {
      hasilTerkonversi: hasilFormatted,
      nilaiKonversi: konversiRate,
      kodeTujuan: kodeKe,
    };
  }, [jumlah, kodeDari, kodeKe, nilaiTukar]);

  // --- 3. Logika Grafik (useEffect) ---
  useEffect(() => {
    if (grafikHistoris.current) {
      grafikHistoris.current.destroy();
    }

    if (nilaiKonversi && canvasRef.current) {
      const dataPalsu = dapatkanDataHistorisPalsu(nilaiKonversi, periodeGrafik);
      const konteks = canvasRef.current.getContext("2d");

      const dataGrafik = {
        labels: dataPalsu.map((d) => d.date),
        datasets: [
          {
            label: `Nilai Tukar 1 ${kodeDari} ke ${kodeKe}`,
            data: dataPalsu.map((d) => d.rate),
            borderColor: "#10b981",
            backgroundColor: "rgba(16, 185, 129, 0.1)",
            fill: true,
            tension: 0.4,
            pointRadius: periodeGrafik > 30 ? 0 : 4,
            pointBackgroundColor: "#059669",
          },
        ],
      };

      const opsiGrafik = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: `Tren Nilai Tukar (${kodeDari}/${kodeKe}) - ${periodeGrafik} Hari Tiruan`,
            color: "#374151",
            font: { size: 14 },
          },
        },
        scales: {
          x: {
            ticks: { maxTicksLimit: periodeGrafik > 60 ? 7 : 15 },
          },
          y: {
            beginAtZero: false,
            title: { display: true, text: "Nilai Tukar" },
          },
        },
      };

      grafikHistoris.current = new Chart(konteks, {
        type: "line",
        data: dataGrafik,
        options: opsiGrafik,
      });
    }
    // Cleanup function untuk menghapus grafik lama
    return () => {
      if (grafikHistoris.current) {
        grafikHistoris.current.destroy();
      }
    };
  }, [
    nilaiKonversi,
    kodeDari,
    kodeKe,
    periodeGrafik,
    dapatkanDataHistorisPalsu,
  ]);

  // --- 4. Handler Interaksi ---
  const tanganiPerubahanJumlah = (e) => {
    aturJumlah(e.target.value);
  };

  const tukarMataUang = () => {
    aturKodeDari(kodeKe);
    aturKodeKe(kodeDari);
  };

  const ubahPeriodeGrafik = (period) => {
    aturPeriodeGrafik(period);
  };

  // --- Tampilan Akhir (JSX) ---
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "linear-gradient(135deg, #e0f2fe 0%, #d1e5f8 100%)",
      }}
    >
      <div className="max-w-xl w-full p-8 bg-white rounded-3xl shadow-2xl border border-indigo-100 transition duration-500">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-indigo-700">
            Konverter Mata Uang
          </h1>
          <p className="text-gray-500 mt-1">
            Nilai tukar berbasis API ExchangeRate-API
          </p>
        </header>

        {/* Pesan Status */}
        {pesanStatus && (
          <div
            className={`p-3 mb-6 text-sm rounded-xl text-center font-medium ${
              apakahError
                ? "bg-red-100 text-red-800"
                : "bg-blue-100 text-blue-800"
            }`}
          >
            {pesanStatus}
          </div>
        )}

        {/* Bagian Input Jumlah */}
        <div className="space-y-6">
          <div className="input-group">
            <label
              htmlFor="amountInput"
              className="block mb-2 text-sm font-bold text-gray-700"
            >
              Jumlah yang Akan Dikonversi
            </label>
            <input
              type="text"
              id="amountInput"
              value={jumlah}
              onChange={tanganiPerubahanJumlah}
              placeholder="Contoh: 1000 atau 1.000,50"
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-gray-800 shadow-sm transition duration-300"
            />
          </div>
        </div>

        {/* Bagian Pilihan Mata Uang */}
        <div className="flex items-center space-x-4 mt-6">
          <SearchableCurrencySelect
            kodeSaatIni={kodeDari}
            aturKode={aturKodeDari}
            isFrom={true}
            daftarKodeMataUang={daftarKodeMataUang}
          />

          {/* Tombol Tukar */}
          <button
            onClick={tukarMataUang}
            className="mt-8 p-3 bg-indigo-500 text-white rounded-full shadow-lg hover:bg-indigo-600 transition duration-300 transform hover:scale-110 active:scale-95 flex-shrink-0"
            aria-label="Tukar Mata Uang"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
              ></path>
            </svg>
          </button>

          <SearchableCurrencySelect
            kodeSaatIni={kodeKe}
            aturKode={aturKodeKe}
            isFrom={false}
            daftarKodeMataUang={daftarKodeMataUang}
          />
        </div>

        {/* Bagian Hasil & Grafik */}
        <div className="mt-8 p-6 border-t border-gray-200 bg-gray-50 rounded-2xl">
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            Hasil Konversi
          </h2>

          {/* Hasil Akhir */}
          <p
            id="resultDisplay"
            className="text-5xl font-extrabold text-teal-600 mb-2 break-words"
          >
            {hasilTerkonversi}
          </p>
          <p id="rateDisplay" className="text-base text-gray-600">
            {nilaiKonversi
              ? `Nilai tukar: 1 ${kodeDari} = ${nilaiKonversi.toFixed(
                  4
                )} ${kodeTujuan}`
              : "Nilai tukar: 1 --- = ---"}
          </p>

          {/* Grafik Historis */}
          <div className="mt-8 pt-4 border-t border-gray-300">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">
              Tren Nilai Tukar
            </h3>

            {/* Selector Periode */}
            <div
              id="chartPeriodSelector"
              className="flex justify-start space-x-2 mb-4"
            >
              {[7, 30, 180].map((period) => (
                <button
                  key={period}
                  data-period={period}
                  onClick={() => ubahPeriodeGrafik(period)}
                  className={`chart-period-btn px-3 py-1 text-sm font-medium rounded-full transition duration-150
                                        ${
                                          periodeGrafik === period
                                            ? "bg-indigo-500 text-white shadow-md"
                                            : "text-gray-700 bg-gray-200 hover:bg-gray-300"
                                        }`}
                >
                  {period === 7 ? "7 Hari" : period === 30 ? "1 BLN" : "6 BLN"}
                </button>
              ))}
            </div>

            {/* Canvas Grafik */}
            <div style={{ height: "250px" }}>
              <canvas ref={canvasRef} id="historyChart"></canvas>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrencyConverter;
