import { useState, useEffect, useCallback } from "react";
import { Home, Plus, ReceiptText, RefreshCw, Wallet } from "lucide-react";
import type { FinanceApiResponse, TipeTransaksi } from "./types/finance";
import { fetchFinanceData } from "./api/sheetsApi";
import DashboardPage from "./components/DashboardPage";
import InputPage from "./components/InputPage";
import RincianPage from "./components/RincianPage";

type ActiveTab = "dashboard" | "input" | "rincian";

const DAFTAR_BULAN: string[] = [
  "Semua Bulan",
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAFTAR_TAHUN: string[] = [
  "Semua Tahun",
  "2025",
  "2026",
  "2027",
  "2028",
  "2029",
  "2030",
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [inputDefaultTipe, setInputDefaultTipe] =
    useState<TipeTransaksi>("pengeluaran");
  const [bulan, setBulan] = useState<string>("Desember");
  const [tahun, setTahun] = useState<string>("2026");
  const [data, setData] = useState<FinanceApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchFinanceData(bulan, tahun);
      if (res.status === "success") {
        setData(res);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [bulan, tahun]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Pintasan Navigasi Keyboard Global (Alt+1, Alt+2, Alt+3, Alt+R)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "SELECT" ||
          target.tagName === "TEXTAREA");

      if (e.altKey && !isTyping) {
        if (e.key === "1") {
          e.preventDefault();
          setActiveTab("dashboard");
        } else if (e.key === "2") {
          e.preventDefault();
          setInputDefaultTipe("pengeluaran");
          setActiveTab("input");
        } else if (e.key === "3") {
          e.preventDefault();
          setActiveTab("rincian");
        } else if (e.key.toLowerCase() === "r") {
          e.preventDefault();
          loadData();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loadData]);

  const handleOpenInput = (tipe: TipeTransaksi) => {
    setInputDefaultTipe(tipe);
    setActiveTab("input");
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#111B24] text-slate-100 flex flex-col md:flex-row">
      {/* Skip Link Aksesibilitas untuk Pengguna Keyboard */}
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#A1C7EB] focus:text-[#111B24] focus:font-bold"
      >
        Langsung ke konten utama
      </a>

      {/* Sidebar Navigasi Desktop (>= md) */}
      <aside
        aria-label="Navigasi Utama Desktop"
        className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#182631] border-r border-[#5785B8]/20 px-4 py-6 justify-between z-30"
      >
        <div className="space-y-8">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-9 h-9 rounded-2xl bg-[#A1C7EB] text-[#1E497C] flex items-center justify-center shadow-sm">
              <Wallet className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-extrabold text-white tracking-tight block leading-none">
                dompet<span className="text-[#A1C7EB]">ku</span>
              </span>
              <span className="text-[11px] text-[#A1C7EB]/75">
                Pembukuan Pribadi
              </span>
            </div>
          </div>

          <nav aria-label="Menu Halaman" className="space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              aria-current={activeTab === "dashboard" ? "page" : undefined}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-bold transition ${
                activeTab === "dashboard"
                  ? "bg-[#1E497C] text-white shadow-sm border border-[#5785B8]/40"
                  : "text-slate-300 hover:bg-[#223644] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Home className="w-4 h-4" aria-hidden="true" />
                Beranda & Budget
              </span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[#111B24]/60 text-[#A1C7EB]">
                Alt+1
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => handleOpenInput("pengeluaran")}
              aria-current={activeTab === "input" ? "page" : undefined}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-bold transition ${
                activeTab === "input"
                  ? "bg-[#1E497C] text-white shadow-sm border border-[#5785B8]/40"
                  : "text-slate-300 hover:bg-[#223644] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Plus className="w-4 h-4" aria-hidden="true" />
                Catat Transaksi
              </span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[#111B24]/60 text-[#A1C7EB]">
                Alt+2
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("rincian")}
              aria-current={activeTab === "rincian" ? "page" : undefined}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-bold transition ${
                activeTab === "rincian"
                  ? "bg-[#1E497C] text-white shadow-sm border border-[#5785B8]/40"
                  : "text-slate-300 hover:bg-[#223644] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <ReceiptText className="w-4 h-4" aria-hidden="true" />
                Riwayat Transaksi
              </span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[#111B24]/60 text-[#A1C7EB]">
                Alt+3
              </kbd>
            </button>
          </nav>
        </div>

        <div className="bg-[#223644]/70 rounded-2xl p-3.5 border border-[#5785B8]/20 text-xs text-[#A1C7EB]/85 space-y-1">
          <p className="font-bold text-white">Navigasi Keyboard</p>
          <p>
            Gunakan Tab untuk berpindah tombol, atau Alt + 1/2/3 untuk pindah
            menu.
          </p>
        </div>
      </aside>

      {/* Wrapper Konten Utama */}
      <div className="flex-1 w-full min-w-0 md:pl-64 flex flex-col min-h-screen">
        {/* Top Bar Sticky: 2 baris ringkas di HP agar tidak melebar, 1 baris di Desktop */}
        <header className="sticky top-0 z-20 w-full bg-[#1E497C] md:bg-[#182631]/95 md:backdrop-blur-md md:border-b md:border-[#5785B8]/20 px-4 md:px-6 py-3">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
            {/* Baris Atas Mobile: Brand + Tombol Refresh */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 md:hidden">
                <div className="w-7 h-7 rounded-xl bg-[#A1C7EB] text-[#1E497C] flex items-center justify-center shadow-xs">
                  <Wallet className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                </div>
                <h1 className="text-base font-extrabold text-white tracking-tight">
                  dompet<span className="text-[#A1C7EB]">ku</span>
                </h1>
              </div>

              <div className="hidden md:block">
                <h1 className="text-base font-bold text-white">
                  {activeTab === "dashboard"
                    ? "Ringkasan Keuangan & Anggaran"
                    : activeTab === "input"
                    ? "Input Pemasukan & Pengeluaran"
                    : "Rincian Log Transaksi"}
                </h1>
              </div>

              {/* Tombol Refresh khusus Mobile di pojok kanan atas */}
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                aria-label="Muat ulang data dari Google Sheets"
                className="md:hidden p-2 rounded-full bg-[#16365C] text-[#A1C7EB] hover:text-white border border-[#5785B8]/40 transition"
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Kontrol Filter Periode: Full-width 2 kolom pas di HP, compact di Desktop */}
            <div className="grid grid-cols-2 md:flex items-center gap-2 w-full md:w-auto">
              <div className="min-w-0">
                <label htmlFor="select-filter-bulan" className="sr-only">
                  Filter Bulan
                </label>
                <select
                  id="select-filter-bulan"
                  value={bulan}
                  onChange={(e) => setBulan(e.target.value)}
                  className="w-full text-xs md:text-sm font-bold bg-[#16365C] md:bg-[#223644] text-white px-3 py-2 md:py-1.5 rounded-full border border-[#5785B8]/40 focus:outline-none"
                >
                  {DAFTAR_BULAN.map((b) => (
                    <option
                      key={b}
                      value={b}
                      className="bg-[#223644] text-white"
                    >
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label htmlFor="select-filter-tahun" className="sr-only">
                  Filter Tahun
                </label>
                <select
                  id="select-filter-tahun"
                  value={tahun}
                  onChange={(e) => setTahun(e.target.value)}
                  className="w-full text-xs md:text-sm font-bold bg-[#16365C] md:bg-[#223644] text-white px-3 py-2 md:py-1.5 rounded-full border border-[#5785B8]/40 focus:outline-none"
                >
                  {DAFTAR_TAHUN.map((t) => (
                    <option
                      key={t}
                      value={t}
                      className="bg-[#223644] text-white"
                    >
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tombol Refresh Desktop */}
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                aria-label="Muat ulang data dari Google Sheets (Alt+R)"
                className="hidden md:inline-flex p-2 rounded-full bg-[#223644] text-[#A1C7EB] hover:text-white border border-[#5785B8]/40 transition"
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main
          id="konten-utama"
          tabIndex={-1}
          className="flex-1 w-full max-w-6xl mx-auto focus:outline-none"
        >
          {loading && !data ? (
            <div
              role="status"
              aria-label="Memuat data keuangan"
              className="p-4 md:p-6 space-y-4 animate-pulse"
            >
              <div className="h-48 bg-[#223644] rounded-3xl" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-28 bg-[#223644] rounded-2xl" />
                <div className="h-28 bg-[#223644] rounded-2xl" />
                <div className="h-28 bg-[#223644] rounded-2xl" />
              </div>
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && (
                <DashboardPage
                  data={data}
                  bulan={bulan}
                  tahun={tahun}
                  onRefresh={loadData}
                  onNavigateInput={handleOpenInput}
                  onNavigateRincian={() => setActiveTab("rincian")}
                />
              )}
              {activeTab === "input" && (
                <InputPage
                  initialTipe={inputDefaultTipe}
                  onSuccess={() => {
                    loadData();
                  }}
                />
              )}
              {activeTab === "rincian" && <RincianPage data={data} />}
            </>
          )}
        </main>

        {/* Bottom Navigation Bar Ala GoPay — Hanya Tampil di Mobile (< md) */}
        <nav
          aria-label="Navigasi Bawah Mobile"
          className="md:hidden fixed bottom-0 left-0 right-0 w-full bg-[#223644] border-t border-[#5785B8]/20 px-4 py-2 flex items-center justify-around z-30"
        >
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            aria-current={activeTab === "dashboard" ? "page" : undefined}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeTab === "dashboard"
                ? "text-[#A1C7EB]"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Home className="w-5 h-5 stroke-[2.3]" aria-hidden="true" />
            <span className="text-[11px] font-bold">Beranda</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenInput("pengeluaran")}
            aria-current={activeTab === "input" ? "page" : undefined}
            aria-label="Catat transaksi baru"
            className="flex flex-col items-center -mt-6"
          >
            <div className="bg-gradient-to-tr from-[#1E497C] to-[#5785B8] text-white p-3.5 rounded-full shadow-lg shadow-[#1E497C]/50 border-4 border-[#111B24] active:scale-95 transition">
              <Plus className="w-6 h-6 stroke-[2.8]" aria-hidden="true" />
            </div>
            <span
              className={`text-[11px] font-bold mt-1 ${
                activeTab === "input" ? "text-[#A1C7EB]" : "text-slate-400"
              }`}
            >
              Catat
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("rincian")}
            aria-current={activeTab === "rincian" ? "page" : undefined}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeTab === "rincian"
                ? "text-[#A1C7EB]"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ReceiptText className="w-5 h-5 stroke-[2.3]" aria-hidden="true" />
            <span className="text-[11px] font-bold">Riwayat</span>
          </button>
        </nav>
      </div>
    </div>
  );
}