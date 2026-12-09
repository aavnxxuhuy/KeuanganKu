import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  PieChart,
  Utensils,
  Coffee,
  PiggyBank,
  Home,
  Car,
  CreditCard,
  Gamepad2,
  Eye,
  EyeOff,
  ChevronRight,
  BarChart3,
  type LucideIcon,
  Receipt,
  Shirt,
  ShoppingBag,
  GraduationCap,
  ShieldAlert,
  Gift,
  HeartPulse,
} from "lucide-react";
import type { FinanceApiResponse, TipeTransaksi } from "../types/finance";
import { formatRupiah, updateTargetAnggaran } from "../api/sheetsApi";

interface DashboardPageProps {
  data: FinanceApiResponse | null;
  bulan: string;
  tahun: string;
  onRefresh: () => void;
  onNavigateInput: (tipe: TipeTransaksi) => void;
  onNavigateRincian: () => void;
}

interface CategoryStyle {
  icon: LucideIcon;
  bg: string;
  text: string;
}

const CATEGORY_ICONS: Record<string, CategoryStyle> = {
  Makanan: { icon: Utensils, bg: "bg-[#1E497C]/50", text: "text-[#A1C7EB]" },
  Jajanan: { icon: Coffee, bg: "bg-[#5785B8]/30", text: "text-[#A1C7EB]" },
  Tabungan: { icon: PiggyBank, bg: "bg-emerald-500/20", text: "text-emerald-300" },
  Kost: { icon: Home, bg: "bg-[#1E497C]/50", text: "text-[#A1C7EB]" },
  Transportasi: { icon: Car, bg: "bg-[#5785B8]/30", text: "text-[#A1C7EB]" },
  Hutang: { icon: CreditCard, bg: "bg-rose-500/20", text: "text-rose-300" },
  Hiburan: { icon: Gamepad2, bg: "bg-indigo-500/25", text: "text-[#A1C7EB]" },
  "Tagihan Bulanan": { icon: Receipt, bg: "bg-amber-500/20", text: "text-amber-300" },
  Laundry: { icon: Shirt, bg: "bg-cyan-500/20", text: "text-cyan-300" },
  "Kebutuhan Pribadi": { icon: ShoppingBag, bg: "bg-[#5785B8]/30", text: "text-[#A1C7EB]" },
  Pendidikan: { icon: GraduationCap, bg: "bg-indigo-500/25", text: "text-indigo-300" },
  "Dana Darurat": { icon: ShieldAlert, bg: "bg-emerald-500/20", text: "text-emerald-300" },
  "Sosial & Hadiah": { icon: Gift, bg: "bg-pink-500/20", text: "text-pink-300" },
  Kesehatan: { icon: HeartPulse, bg: "bg-rose-500/20", text: "text-rose-300" },
};

export default function DashboardPage({
  data,
  bulan,
  tahun,
  onRefresh,
  onNavigateInput,
  onNavigateRincian,
}: DashboardPageProps) {
  const [hideBalance, setHideBalance] = useState<boolean>(false);

  const summary = data?.summary ?? {
    totalPemasukan: 0,
    totalAnggaran: 0,
    totalPengeluaran: 0,
    sisaSaldo: 0,
  };
  const budgeting = data?.budgeting ?? [];

  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(
    String(summary.totalAnggaran || 6500000)
  );
  const [savingTarget, setSavingTarget] = useState(false);

  const handleSaveTarget = async (nominal: number) => {
    if (bulan === "Semua Bulan" || tahun === "Semua Tahun") {
      alert("Pilih bulan dan tahun spesifik terlebih dahulu.");
      return;
    }
    setSavingTarget(true);
    try {
      await updateTargetAnggaran(bulan, tahun, nominal);
      setEditingTarget(false);
      onRefresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan target";
      alert(msg);
    } finally {
      setSavingTarget(false);
    }
  };

  return (
    <div className="pb-28 md:pb-10">
      <section
        aria-labelledby="heading-ringkasan-saldo"
        className="bg-gradient-to-br from-[#1E497C] via-[#275A96] to-[#1A3F6B] px-4 pt-3 pb-7 md:mx-6 md:mt-6 md:rounded-3xl md:p-7 text-white shadow-lg shadow-[#0b1218]/40"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-start justify-between gap-3 flex-1">
            <div className="pt-1">
              <div className="flex items-center gap-2 text-[#A1C7EB] text-xs md:text-sm font-medium mb-1">
                <Wallet className="w-4 h-4" aria-hidden="true" />
                <h2 id="heading-ringkasan-saldo">Sisa Saldo Aktif</h2>
              </div>

              <div className="flex items-center gap-2.5">
                <output
                  aria-live="polite"
                  className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white"
                >
                  {hideBalance ? "Rp •••••••" : formatRupiah(summary.sisaSaldo)}
                </output>
                <button
                  type="button"
                  onClick={() => setHideBalance(!hideBalance)}
                  aria-pressed={hideBalance}
                  aria-label={
                    hideBalance
                      ? "Tampilkan nominal saldo"
                      : "Sembunyikan nominal saldo"
                  }
                  className="p-2 rounded-full hover:bg-white/15 text-[#A1C7EB] transition"
                >
                  {hideBalance ? (
                    <EyeOff className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <p className="text-xs md:text-sm text-[#A1C7EB] mt-1.5 font-medium">
                Total Pemasukan:{" "}
                <strong className="text-white font-bold">
                  {hideBalance ? "••••••" : formatRupiah(summary.totalPemasukan)}
                </strong>
              </p>

              <button
                type="button"
                onClick={onNavigateRincian}
                aria-label={`Lihat rincian pengeluaran ${formatRupiah(
                  summary.totalPengeluaran
                )} di ${bulan}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-white/95 hover:text-[#A1C7EB] transition underline-offset-4 hover:underline"
              >
                <BarChart3 className="w-4 h-4 text-[#A1C7EB]" aria-hidden="true" />
                <span>
                  {hideBalance
                    ? "Rp ••••••"
                    : formatRupiah(summary.totalPengeluaran)}{" "}
                  udah terpakai di{" "}
                  {bulan === "Semua Bulan" ? "Semua Bulan" : bulan}
                </span>
                <ChevronRight className="w-4 h-4 text-[#A1C7EB]" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2 shrink-0 w-24 md:hidden">
              <button
                type="button"
                onClick={() => onNavigateInput("pemasukan")}
                aria-label="Catat Pemasukan Baru"
                className="flex flex-col items-center justify-center py-2 px-2 rounded-2xl bg-[#16365C]/80 hover:bg-[#16365C] border border-[#5785B8]/40 active:scale-95 transition"
              >
                <div className="w-6 h-6 rounded-full bg-[#A1C7EB] text-[#1E497C] flex items-center justify-center mb-1">
                  <ArrowDownLeft className="w-3.5 h-3.5 stroke-[2.8]" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-bold text-white">Pemasukan</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateInput("pengeluaran")}
                aria-label="Catat Pengeluaran Baru"
                className="flex flex-col items-center justify-center py-2 px-2 rounded-2xl bg-[#16365C]/80 hover:bg-[#16365C] border border-[#5785B8]/40 active:scale-95 transition"
              >
                <div className="w-6 h-6 rounded-full bg-[#5785B8] text-white flex items-center justify-center mb-1">
                  <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.8]" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-bold text-white">Pengeluaran</span>
              </button>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateInput("pemasukan")}
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-[#A1C7EB] hover:bg-white text-[#1E497C] font-bold text-sm shadow-sm active:scale-95 transition"
            >
              <ArrowDownLeft className="w-4 h-4 stroke-[2.6]" aria-hidden="true" />
              <span>Isi Pemasukan</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateInput("pengeluaran")}
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-[#142F50] hover:bg-[#0f243e] text-white border border-[#5785B8]/50 font-bold text-sm shadow-sm active:scale-95 transition"
            >
              <ArrowUpRight className="w-4 h-4 stroke-[2.6] text-[#A1C7EB]" aria-hidden="true" />
              <span>Catat Pengeluaran</span>
            </button>
          </div>
        </div>

        <div className="mt-5 bg-[#142F50]/85 border border-[#5785B8]/35 rounded-2xl px-4 py-3 text-xs md:text-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#A1C7EB]">
              <PieChart className="w-4 h-4 text-[#A1C7EB]" aria-hidden="true" />
              <span>Target Anggaran ({bulan}):</span>
              <strong className="text-white">
                {hideBalance ? "••••••" : formatRupiah(summary.totalAnggaran)}
              </strong>
            </div>

            <button
              type="button"
              onClick={() => {
                setTargetInput(String(summary.totalAnggaran || 6500000));
                setEditingTarget(!editingTarget);
              }}
              className="text-xs font-bold px-3 py-1 rounded-full bg-[#1E497C] hover:bg-[#5785B8] text-[#A1C7EB] hover:text-white transition"
            >
              {editingTarget ? "Batal" : "Atur Target"}
            </button>
          </div>

          {editingTarget && (
            <div className="pt-2 border-t border-[#5785B8]/25 space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Hemat (6 Jt)", val: 6000000 },
                  { label: "Normal (6,5 Jt)", val: 6500000 },
                  { label: "Royal (7 Jt)", val: 7000000 },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    disabled={savingTarget}
                    onClick={() => handleSaveTarget(preset.val)}
                    className="px-3 py-1.5 rounded-xl bg-[#223644] hover:bg-[#5785B8] text-xs font-bold text-white border border-[#5785B8]/30 transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveTarget(Number(targetInput));
                }}
                className="flex gap-2"
              >
                <label htmlFor="input-target-anggaran" className="sr-only">
                  Nominal Target Anggaran Bulan {bulan}
                </label>
                <input
                  id="input-target-anggaran"
                  type="number"
                  min={3600000}
                  step={50000}
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#111B24] border border-[#5785B8]/40 text-white text-xs md:text-sm font-bold"
                />
                <button
                  type="submit"
                  disabled={savingTarget}
                  className="px-4 py-1.5 rounded-xl bg-[#A1C7EB] text-[#111B24] font-bold text-xs md:text-sm hover:bg-white transition"
                >
                  {savingTarget ? "Menyimpan..." : "Simpan"}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="heading-alokasi-budget"
        className="-mt-3 md:mt-6 bg-[#111B24] rounded-t-3xl md:rounded-none px-4 md:px-6 pt-5 md:pt-2 space-y-4"
      >
        <div className="flex items-center justify-between px-1">
          <h2
            id="heading-alokasi-budget"
            className="text-sm md:text-base font-bold text-white tracking-wide"
          >
            Alokasi & Progres Budget
          </h2>
          <span className="text-xs text-[#A1C7EB] font-medium">
            {budgeting.length} Pos Pengeluaran
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {budgeting.map((item) => {
            const meta = CATEGORY_ICONS[item.kategori] || {
              icon: Wallet,
              bg: "bg-[#1E497C]/40",
              text: "text-[#A1C7EB]",
            };
            const IconComponent = meta.icon;
            const rawPct = Math.round((item.persentase_terpakai || 0) * 100);
            const pctUsed = Math.min(rawPct, 100);
            const isOver = item.status === "Over Budget";
            const isPas = item.status === "Pas";

            return (
              <article
                key={item.kategori}
                aria-label={`Budget kategori ${item.kategori}, status ${item.status}`}
                className="bg-[#223644] rounded-2xl p-4 border border-[#5785B8]/20 shadow-sm flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-2xl ${meta.bg} ${meta.text}`}
                      aria-hidden="true"
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="font-bold text-sm text-white">
                          {item.kategori}
                        </h3>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#111B24] text-[#A1C7EB] border border-[#5785B8]/25">
                          {item.tipe_budget === "Persen"
                            ? `${(item.input_persen * 100).toFixed(0)}%`
                            : `Tetap (${(
                                item.porsi_pemasukan_persen * 100
                              ).toFixed(1)}%)`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        Terpakai{" "}
                        <strong className="font-bold text-white">
                          {hideBalance ? "••••" : formatRupiah(item.realisasi_rp)}
                        </strong>{" "}
                        <span className="text-slate-400">
                          /{" "}
                          {hideBalance
                            ? "••••"
                            : formatRupiah(item.target_budget_rp)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        isOver
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : isPas
                          ? "bg-[#5785B8]/30 text-[#A1C7EB] border border-[#A1C7EB]/30"
                          : item.status === "-"
                          ? "bg-slate-700/50 text-slate-300"
                          : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      }`}
                    >
                      {item.status}
                    </span>
                    <p className="text-[11px] text-[#A1C7EB]/85 mt-1.5">
                      Sisa:{" "}
                      {hideBalance ? "••••" : formatRupiah(item.sisa_budget_rp)}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5">
                  <div
                    role="progressbar"
                    aria-valuenow={rawPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Persentase terpakai ${item.kategori}: ${rawPct}%`}
                    className="w-full h-2 bg-[#111B24] rounded-full overflow-hidden"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver
                          ? "bg-rose-500"
                          : pctUsed >= 85
                          ? "bg-amber-400"
                          : "bg-gradient-to-r from-[#5785B8] to-[#A1C7EB]"
                      }`}
                      style={{ width: `${pctUsed}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}