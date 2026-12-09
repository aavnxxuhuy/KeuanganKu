import type {
  FinanceApiResponse,
  SubmitTransactionPayload,
} from "../types/finance";

const SCRIPT_URL: string =
  import.meta.env.VITE_APPS_SCRIPT_URL || "TEMPEL_URL_WEB_APP_APPS_SCRIPT_DISINI";
const API_TOKEN: string =
  import.meta.env.VITE_API_TOKEN || "KEUANGAN_MENUJU_10M";

export async function fetchFinanceData(
  bulan: string = "Desember",
  tahun: string = "2026"
): Promise<FinanceApiResponse> {
  const url = `${SCRIPT_URL}?token=${encodeURIComponent(
    API_TOKEN
  )}&bulan=${encodeURIComponent(bulan)}&tahun=${encodeURIComponent(tahun)}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Gagal mengambil data dari Google Sheets");
  }

  const data: FinanceApiResponse = await res.json();
  if (data.status === "error") {
    throw new Error(data.message || "Terjadi kesalahan pada Google Apps Script");
  }

  return data;
}

export async function submitTransaction(
  payload: SubmitTransactionPayload
): Promise<{ status: "success"; id?: string }> {
  const query = new URLSearchParams({
    action: "add",
    token: API_TOKEN,
    tipe: payload.tipe,
    tanggal: payload.tanggal,
    kategori: payload.kategori,
    jumlah: String(payload.jumlah),
    keterangan: payload.keterangan || "-",
  });

  const response = await fetch(`${SCRIPT_URL}?${query.toString()}`);
  if (!response.ok) {
    throw new Error("Gagal terhubung ke Google Apps Script");
  }

  const result = await response.json();
  if (result.status !== "success") {
    throw new Error(result.message || "Gagal menyimpan ke spreadsheet");
  }

  return result;
}

export async function updateTargetAnggaran(
  bulan: string,
  tahun: string,
  targetAnggaran: number
): Promise<void> {
  const query = new URLSearchParams({
    action: "set_target_anggaran",
    token: API_TOKEN,
    bulan,
    tahun,
    target_anggaran: String(targetAnggaran),
  });

  const response = await fetch(`${SCRIPT_URL}?${query.toString()}`);
  if (!response.ok) {
    throw new Error("Gagal terhubung ke Google Apps Script");
  }

  const result = await response.json();
  if (result.status !== "success") {
    throw new Error(result.message || "Gagal memperbarui target anggaran");
  }
}

export function formatRupiah(angka: number | string): string {
  const num = Number(angka) || 0;
  const isNegative = num < 0;
  const formatted = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(num));

  return isNegative ? `-${formatted}` : formatted;
}