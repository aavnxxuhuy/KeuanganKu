export type TipeTransaksi = "pemasukan" | "pengeluaran";

export type KategoriPengeluaran =
  | "Makanan"
  | "Jajanan"
  | "Tabungan"
  | "Kost"
  | "Transportasi"
  | "Hutang"
  | "Hiburan"
  | "Tagihan Bulanan"
  | "Laundry"
  | "Kebutuhan Pribadi"
  | "Pendidikan"
  | "Dana Darurat"
  | "Sosial & Hadiah"
  | "Kesehatan";

export type KategoriPemasukan = "Beasiswa" | "Gaji" | "Perdiem";

export interface FinanceSummary {
  totalPemasukan: number;
  totalAnggaran: number;
  totalPengeluaran: number;
  sisaSaldo: number;
}

export interface BudgetItem {
  kategori: KategoriPengeluaran;
  tipe_budget: "Persen" | "Tetap";
  input_persen: number;
  input_nominal_tetap: number;
  target_budget_rp: number;
  porsi_pemasukan_persen: number;
  realisasi_rp: number;
  sisa_budget_rp: number;
  persentase_terpakai: number;
  status: "Aman" | "Pas" | "Over Budget" | "-";
}

export interface TransactionRecord {
  id: string;
  tanggal: string;
  bulan: string;
  tahun: string;
  kategori: string;
  jumlah: number;
  keterangan: string;
  sumber: string;
}

export interface FinanceApiResponse {
  status: "success" | "error";
  message?: string;
  periode: {
    bulan: string;
    tahun: string;
  };
  summary: FinanceSummary;
  budgeting: BudgetItem[];
  pengeluaran: TransactionRecord[];
  pemasukan: TransactionRecord[];
}

export interface SubmitTransactionPayload {
  tipe: TipeTransaksi;
  tanggal: string;
  kategori: string;
  jumlah: number;
  keterangan?: string;
}