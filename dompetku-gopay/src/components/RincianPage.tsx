import React, { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Search } from "lucide-react";
import type {
  FinanceApiResponse,
  TipeTransaksi,
  TransactionRecord,
} from "../types/finance";
import { formatRupiah } from "../api/sheetsApi";

interface RincianPageProps {
  data: FinanceApiResponse | null;
}

interface CombinedTransaction extends TransactionRecord {
  jenis: TipeTransaksi;
}

export default function RincianPage({ data }: RincianPageProps) {
  const [filterTipe, setFilterTipe] = useState<"semua" | TipeTransaksi>(
    "semua"
  );
  const [search, setSearch] = useState<string>("");

  const pengeluaran: CombinedTransaction[] = (data?.pengeluaran ?? []).map(
    (item) => ({
      ...item,
      jenis: "pengeluaran",
    })
  );
  const pemasukan: CombinedTransaction[] = (data?.pemasukan ?? []).map(
    (item) => ({
      ...item,
      jenis: "pemasukan",
    })
  );

  const combined = [...pengeluaran, ...pemasukan].sort((a, b) =>
    b.tanggal.localeCompare(a.tanggal)
  );

  const filtered = combined.filter((item) => {
    const matchTipe = filterTipe === "semua" || item.jenis === filterTipe;
    const keyword = search.toLowerCase();
    const matchSearch =
      item.kategori.toLowerCase().includes(keyword) ||
      (item.keterangan && item.keterangan.toLowerCase().includes(keyword));
    return matchTipe && matchSearch;
  });

  const filterTabs: { id: "semua" | TipeTransaksi; label: string }[] = [
    { id: "semua", label: "Semua Transaksi" },
    { id: "pengeluaran", label: "Uang Keluar" },
    { id: "pemasukan", label: "Uang Masuk" },
  ];

  return (
    <section
      aria-labelledby="heading-riwayat-transaksi"
      className="px-4 md:px-6 pt-4 md:pt-6 pb-28 md:pb-12 space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2
            id="heading-riwayat-transaksi"
            className="text-lg md:text-xl font-extrabold text-white"
          >
            Riwayat Transaksi
          </h2>
          <p className="text-xs text-[#A1C7EB]/80">
            Menampilkan {filtered.length} transaksi sesuai periode filter
          </p>
        </div>

        {/* Search Input dengan Label Jelas */}
        <div className="relative w-full md:w-80">
          <label htmlFor="cari-transaksi" className="sr-only">
            Cari kategori atau catatan transaksi
          </label>
          <Search
            className="w-4 h-4 text-[#A1C7EB] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="cari-transaksi"
            type="search"
            placeholder="Cari kategori atau catatan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#223644] border border-[#5785B8]/25 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#A1C7EB]"
          />
        </div>
      </div>

      {/* Filter Tablist */}
      <div
        role="tablist"
        aria-label="Filter jenis riwayat transaksi"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filterTipe === tab.id}
            onClick={() => setFilterTipe(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
              filterTipe === tab.id
                ? "bg-[#5785B8] text-white"
                : "bg-[#223644] text-[#A1C7EB] border border-[#5785B8]/20 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div
          role="status"
          className="bg-[#223644] rounded-3xl p-8 text-center border border-[#5785B8]/20"
        >
          <p className="text-sm font-semibold text-white">
            Belum ada transaksi ditemukan
          </p>
          <p className="text-xs text-[#A1C7EB]/75 mt-1">
            Ubah filter bulan/tahun di atas atau catat transaksi baru.
          </p>
        </div>
      ) : (
        <>
          {/* Tampilan Kartu List untuk Mobile (< md) */}
          <ul
            aria-label="Daftar transaksi"
            className="md:hidden bg-[#223644] rounded-3xl divide-y divide-[#5785B8]/15 border border-[#5785B8]/20 overflow-hidden"
          >
            {filtered.map((item) => {
              const isMasuk = item.jenis === "pemasukan";
              return (
                <li
                  key={item.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2.5 rounded-2xl shrink-0 ${
                        isMasuk
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-[#1E497C]/60 text-[#A1C7EB]"
                      }`}
                      aria-hidden="true"
                    >
                      {isMasuk ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {item.kategori}
                      </p>
                      {!isMasuk &&
                        item.keterangan &&
                        item.keterangan !== "-" && (
                          <p className="text-xs text-slate-300 truncate">
                            {item.keterangan}
                          </p>
                        )}
                      <p className="text-[11px] text-[#A1C7EB]/75 mt-0.5">
                        <time dateTime={item.tanggal}>{item.tanggal}</time> •{" "}
                        {item.sumber || "Manual"}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-extrabold ${
                        isMasuk ? "text-emerald-300" : "text-white"
                      }`}
                    >
                      {isMasuk ? "+" : "-"}
                      {formatRupiah(item.jumlah)}
                    </p>
                    <span className="text-[10px] text-slate-400">{item.id}</span>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Tampilan Tabel Semantik untuk Desktop (>= md) */}
          <div className="hidden md:block bg-[#223644] rounded-2xl border border-[#5785B8]/20 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <caption className="sr-only">
                Tabel rincian transaksi pemasukan dan pengeluaran
              </caption>
              <thead>
                <tr className="bg-[#1E497C]/50 text-[#A1C7EB] text-xs uppercase tracking-wider border-b border-[#5785B8]/25">
                  <th scope="col" className="py-3.5 px-4 font-bold">
                    ID
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-bold">
                    Tanggal
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-bold">
                    Jenis
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-bold">
                    Kategori
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-bold">
                    Catatan
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-bold text-right">
                    Nominal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#5785B8]/15 text-sm">
                {filtered.map((item) => {
                  const isMasuk = item.jenis === "pemasukan";
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#1E497C]/20 transition"
                    >
                      <td className="py-3.5 px-4 text-xs font-mono text-slate-400">
                        {item.id}
                      </td>
                      <td className="py-3.5 px-4 text-slate-200">
                        <time dateTime={item.tanggal}>{item.tanggal}</time>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            isMasuk
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-[#1E497C]/70 text-[#A1C7EB]"
                          }`}
                        >
                          {isMasuk ? "Pemasukan" : "Pengeluaran"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-white">
                        {item.kategori}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {item.keterangan || "-"}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-extrabold ${
                          isMasuk ? "text-emerald-300" : "text-white"
                        }`}
                      >
                        {isMasuk ? "+" : "-"}
                        {formatRupiah(item.jumlah)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}