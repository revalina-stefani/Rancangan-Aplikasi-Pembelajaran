/**
 * Warna per subtopik. Setiap subtopik punya satu warna yang dipakai
 * konsisten (peta materi, judul, tombol) supaya siswa mudah mengenali
 * posisinya — warna bermakna, bukan sekadar hiasan (DESIGN.md §1).
 * Kelas ditulis lengkap agar terbaca Tailwind.
 */
export type ThemeColor = 'sky' | 'emerald' | 'amber' | 'pink' | 'violet' | 'teal';

export interface Theme {
  soft: string;
  solid: string;
  text: string;
  border: string;
  gradient: string;
  ring: string;
}

export const THEME: Record<ThemeColor, Theme> = {
  sky: {
    soft: 'bg-sky-100', solid: 'bg-sky-700', text: 'text-sky-700',
    border: 'border-sky-300', gradient: 'from-sky-500 to-cyan-500', ring: 'ring-sky-300',
  },
  emerald: {
    soft: 'bg-emerald-100', solid: 'bg-emerald-700', text: 'text-emerald-700',
    border: 'border-emerald-300', gradient: 'from-emerald-500 to-lime-500', ring: 'ring-emerald-300',
  },
  amber: {
    soft: 'bg-amber-100', solid: 'bg-amber-700', text: 'text-amber-700',
    border: 'border-amber-300', gradient: 'from-amber-500 to-orange-500', ring: 'ring-amber-300',
  },
  pink: {
    soft: 'bg-pink-100', solid: 'bg-pink-600', text: 'text-pink-700',
    border: 'border-pink-300', gradient: 'from-pink-500 to-rose-500', ring: 'ring-pink-300',
  },
  violet: {
    soft: 'bg-violet-100', solid: 'bg-violet-600', text: 'text-violet-700',
    border: 'border-violet-300', gradient: 'from-violet-500 to-fuchsia-500', ring: 'ring-violet-300',
  },
  teal: {
    soft: 'bg-teal-100', solid: 'bg-teal-700', text: 'text-teal-700',
    border: 'border-teal-300', gradient: 'from-teal-500 to-emerald-500', ring: 'ring-teal-300',
  },
};
