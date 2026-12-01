/**
 * Catatan proses belajar untuk analisis penelitian (kesulitan siswa,
 * kode kesalahan, tingkat bantuan, laporan beban). Hanya disimpan di
 * perangkat siswa (CLAUDE.md §2.8) — tidak berisi teks percakapan.
 */
import type { ChatResponse } from './tutorApi';

export interface TutorLogEntry {
  topicId: string;
  at: string;
  phase: number;
  hintLevel: number;
  loadRating: number;
  difficulty: ChatResponse['difficulty'];
  errorCode: ChatResponse['errorCode'];
  answerStatus: ChatResponse['answerStatus'];
  mode: ChatResponse['mode'];
}

const KEY = 'nalarku.tutorLog.v1';
const MAX_ENTRIES = 500;

export function readTutorLog(): TutorLogEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as TutorLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendTutorLog(entry: TutorLogEntry) {
  try {
    const next = [...readTutorLog(), entry].slice(-MAX_ENTRIES);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* penyimpanan tidak tersedia — aplikasi tetap jalan */
  }
}
