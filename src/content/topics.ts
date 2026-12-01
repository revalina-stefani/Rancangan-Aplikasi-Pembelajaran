/**
 * Peta Materi Bentuk Akar — urutan dari dasar ke kompleks (docs/PRD.md §5).
 * Konten diedit di sini, terpisah dari komponen UI.
 */
import type { ThemeColor } from '../lib/theme';

export interface Topic {
  id: string;
  order: number;
  title: string;
  goal: string;
  /** false = belum tersedia di MVP ("Segera hadir") */
  available: boolean;
  /** subtopik fokus utama dari hasil wawancara */
  focus?: boolean;
  /** ikon dan warna penanda subtopik */
  emoji: string;
  color: ThemeColor;
}

export const SUBJECT = {
  title: 'Bentuk Akar',
  grade: 'Kelas VIII',
};

export const TOPICS: Topic[] = [
  {
    id: 'kuadrat-dan-akar',
    order: 1,
    emoji: '🔢', color: 'sky',
    title: 'Pengenalan Bentuk Akar',
    goal: 'Mengenali bilangan kuadrat sempurna 1 sampai 225.',
    available: true,
  },
  {
    id: 'mengenal-bentuk-akar',
    order: 2,
    emoji: '🌱', color: 'emerald',
    title: 'Pengertian Bentuk Akar',
    goal: 'Membedakan √49 (hasilnya bulat) dan √50 (bentuk akar).',
    available: true,
  },
  {
    id: 'sifat-dasar-bentuk-akar',
    order: 3,
    emoji: '🧩', color: 'amber',
    title: 'Sifat Dasar Bentuk Akar',
    goal: 'Memahami sifat akar kuadrat dan akar dari perkalian.',
    available: true,
  },
  {
    id: 'faktor-kuadrat-sempurna',
    order: 4,
    emoji: '🔍', color: 'pink',
    title: 'Menentukan Faktor Kuadrat Sempurna',
    goal: 'Menemukan faktor kuadrat sempurna terbesar.',
    available: true,
    focus: true,
  },
  {
    id: 'menyederhanakan-akar',
    order: 5,
    emoji: '✨', color: 'violet',
    title: 'Menyederhanakan Bentuk Akar',
    goal: 'Menemukan faktor kuadrat sempurna terbesar, lalu menyederhanakan.',
    available: true,
    focus: true,
  },
  {
    id: 'soal-cerita',
    order: 6,
    emoji: '🌳', color: 'teal',
    title: 'Soal Cerita: Sisi Persegi dari Luas',
    goal: 'Memakai bentuk akar untuk masalah sehari-hari, langkah demi langkah.',
    available: true,
  },
];

export function findTopic(id: string | undefined): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}
