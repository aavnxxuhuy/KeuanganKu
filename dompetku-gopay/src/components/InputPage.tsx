import React, { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import type {
  KategoriPemasukan,
  KategoriPengeluaran,
  TipeTransaksi,
} from "../types/finance";
import { submitTransaction, formatRupiah } from "../api/sheetsApi";

interface InputPageProps {
  initialTipe?: TipeTransaksi;
  onSuccess?: () => void;
}

const KATEGORI_PENGELUARAN: KategoriPengeluaran[] = [
  "Makanan",
  "Jajanan",
  "Tabungan",
  "Kost",
  "Transportasi",
  "Hutang",
  "Hiburan",
  "Tagihan Bulanan",
  "Laundry",
  "Kebutuhan Pribadi",
  "Pendidikan",
  "Dana Darurat",
  "Sosial & Hadiah",
  "Kesehatan",
];

const KATEGORI_PEMASUKAN: KategoriPemasukan[] = [
  "Beasiswa",
  "Gaji",
  "Perdiem",
];

const NOMINAL_CEPAT: number[] = [15000, 25000, 50000, 100000, 500000, 1500000];

export default function InputPage({
  initialTipe = "pengeluaran",
  onSuccess,
}: InputPageProps) {
  const [tipe, setTipe] = useState<TipeTransaksi>(initialTipe);
  const [kategori, setKategori] = useState<string>(
    initialTipe === "pemasukan"
      ? KATEGORI_PEMASUKAN[0]
      : KATEGORI_PENGELUARAN[0]
  );
  const [jumlah, setJumlah] = useState<string>("");
  const [tanggal, setTanggal] = useState<string>(
    () => new Date().toISOString().split("T")[0]
  );
  const [keterangan, setKeterangan] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const handleSwitchTipe = (newTipe: TipeTransaksi) => {
    setTipe(newTipe);
    setKategori(
      newTipe === "pemasukan" ? KATEGORI_PEMASUKAN[0] : KATEGORI_PENGELUARAN[0]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!jumlah || Number(jumlah) <= 0) return;

    setLoading(true);
    setToast(null);
    try {
      await submitTransaction({
        tipe,
        tanggal,
        kategori,
        jumlah: Number(jumlah),
        keterangan: tipe === "pengeluaran" ? keterangan : "",
      });
      setToast("Transaksi berhasil tersimpan ke Google Sheets!");
      setJumlah("");
      setKeterangan("");
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1000);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan";
      alert("Gagal menyimpan: " + msg);
    } finally {
      setLoading(false);
    }
  };

  const listKategori: string[] =
    tipe === "pemasukan" ? KATEGORI_PEMASUKAN : KATEGORI_PENGELUARAN;

  return (
    <section
      aria-labelledby="heading-form-transaksi"
      className="px-4 md:px-6 pt-4 md:pt-6 pb-28 md:pb-12 max-w-3xl mx-auto space-y-5"
    >
      <div>
        <h2
          id="heading-form-transaksi"
          className="text-lg md:text-xl font-extrabold text-white"
        >
          Catat Transaksi Baru
        </h2>
        <p className="text-xs md:text-sm text-[#A1C7EB]/80 mt-0.5">
          Data langsung tersimpan ke tab{" "}
          {tipe === "pemasukan" ? "Pemasukan" : "Pengeluaran"} pada Google
          Sheets.
        </p>
      </div>

      {/* Switcher Tab Pemasukan vs Pengeluaran */}
      <div
        role="tablist"
        aria-label="Jenis transaksi"
        className="grid grid-cols-2 gap-2 p-1.5 bg-[#223644] rounded-2xl border border-[#5785B8]/20"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tipe === "pengeluaran"}
          onClick={() => handleSwitchTipe("pengeluaran")}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition ${
            tipe === "pengeluaran"
              ? "bg-[#1E497C] text-white shadow-sm border border-[#5785B8]/40"
              : "text-[#A1C7EB]/80 hover:text-white"
          }`}
        >
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          Pengeluaran
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tipe === "pemasukan"}
          onClick={() => handleSwitchTipe("pemasukan")}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition ${
            tipe === "pemasukan"
              ? "bg-[#5785B8] text-white shadow-sm"
              : "text-[#A1C7EB]/80 hover:text-white"
          }`}
        >
          <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
          Pemasukan
        </button>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 bg-[#1E497C]/60 border border-[#A1C7EB]/40 text-[#A1C7EB] px-4 py-3 rounded-2xl text-sm font-medium"
        >
          <CheckCircle2 className="w-5 h-5 text-[#A1C7EB] shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Card Nominal Input */}
        <div className="bg-[#223644] rounded-3xl p-5 border border-[#5785B8]/20">
          <label
            htmlFor="input-nominal-transaksi"
            className="block text-xs font-semibold text-[#A1C7EB] uppercase tracking-wider mb-2"
          >
            Nominal {tipe === "pemasukan" ? "Pemasukan" : "Pengeluaran"} (Rupiah)
          </label>
          <div className="flex items-baseline gap-2 border-b-2 border-[#5785B8]/30 focus-within:border-[#A1C7EB] pb-2 transition">
            <span className="text-xl font-bold text-[#A1C7EB]" aria-hidden="true">
              Rp
            </span>
            <input
              id="input-nominal-transaksi"
              name="jumlah"
              type="number"
              inputMode="numeric"
              min="1"
              step="any"
              placeholder="0"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              required
              aria-describedby="nominal-terbaca-hint"
              className="w-full text-3xl font-extrabold text-white placeholder-slate-500 focus:outline-none bg-transparent"
            />
          </div>
          <p
            id="nominal-terbaca-hint"
            aria-live="polite"
            className="text-xs font-medium text-[#A1C7EB] mt-1.5 min-h-[1rem]"
          >
            {jumlah ? `Terbaca: ${formatRupiah(jumlah)}` : "Masukkan angka nominal tanpa titik"}
          </p>

          {/* Tombol Cepat Nominal */}
          <div
            role="group"
            aria-label="Pilihan nominal cepat"
            className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-4"
          >
            {NOMINAL_CEPAT.map((nom) => (
              <button
                key={nom}
                type="button"
                onClick={() => setJumlah(String(nom))}
                aria-label={`Isi nominal ${formatRupiah(nom)}`}
                className="py-2 px-2 rounded-xl bg-[#111B24] hover:bg-[#1E497C] border border-[#5785B8]/25 text-xs font-semibold text-[#A1C7EB] hover:text-white active:scale-95 transition"
              >
                {formatRupiah(nom)}
              </button>
            ))}
          </div>
        </div>

        {/* Pilihan Kategori Semantik dengan Fieldset & Legend */}
        <fieldset className="bg-[#223644] rounded-3xl p-5 border border-[#5785B8]/20">
          <legend className="text-xs font-semibold text-[#A1C7EB] uppercase tracking-wider px-1">
            Pilih Kategori ({listKategori.length} Opsi)
          </legend>
          <div
            role="radiogroup"
            aria-label={`Kategori ${tipe}`}
            className="flex flex-wrap gap-2 mt-2"
          >
            {listKategori.map((kat) => {
              const active = kategori === kat;
              return (
                <button
                  key={kat}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setKategori(kat)}
                  className={`px-4 py-2 rounded-full text-xs md:text-sm font-bold transition active:scale-95 ${
                    active
                      ? "bg-[#5785B8] text-white shadow-sm ring-2 ring-[#A1C7EB]/60"
                      : "bg-[#111B24] text-slate-300 hover:text-white border border-[#5785B8]/20"
                  }`}
                >
                  {kat}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Tanggal & Catatan */}
        <div className="bg-[#223644] rounded-3xl p-5 border border-[#5785B8]/20 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={tipe === "pemasukan" ? "md:col-span-2" : ""}>
            <label
              htmlFor="input-tanggal-transaksi"
              className="block text-xs font-semibold text-[#A1C7EB] uppercase tracking-wider mb-1.5"
            >
              Tanggal Transaksi
            </label>
            <input
              id="input-tanggal-transaksi"
              name="tanggal"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111B24] border border-[#5785B8]/30 text-sm font-semibold text-white focus:outline-none focus:border-[#A1C7EB] [color-scheme:dark]"
            />
          </div>

          {tipe === "pengeluaran" && (
            <div>
              <label
                htmlFor="input-catatan-transaksi"
                className="block text-xs font-semibold text-[#A1C7EB] uppercase tracking-wider mb-1.5"
              >
                Catatan (Opsional)
              </label>
              <input
                id="input-catatan-transaksi"
                name="keterangan"
                type="text"
                placeholder="Contoh: Makan siang warteg, Bensin..."
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#111B24] border border-[#5785B8]/30 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#A1C7EB]"
              />
            </div>
          )}
        </div>

        {/* Tombol Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#1E497C] to-[#5785B8] hover:brightness-110 text-white font-bold text-base shadow-lg shadow-[#1E497C]/40 flex items-center justify-center gap-2 active:scale-[0.99] transition disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              <span>Menyimpan ke Google Sheets...</span>
            </>
          ) : (
            <span>
              Simpan {tipe === "pemasukan" ? "Pemasukan" : "Pengeluaran"}
            </span>
          )}
        </button>
      </form>
    </section>
  );
}