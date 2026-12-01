export interface TutorResult {
  status: 'correct' | 'partial' | 'incorrect' | 'unavailable';
  mode?: 'offline';
  errorCode: 'M1' | 'M2' | 'M3' | null;
  feedback: string;
  hint: string;
  nextStep: string;
  encouragement: string;
}

interface Props {
  result: TutorResult;
  hintLevel: number;
  loading: boolean;
  onNextHint: () => void;
}

const STYLE = {
  correct: { box: 'border-emerald-300 bg-emerald-50', icon: '🎉', title: 'Hebat, jawabanmu benar!' },
  partial: { box: 'border-amber-300 bg-amber-50', icon: '💪', title: 'Sudah hampir! Sebagian sudah benar.' },
  incorrect: { box: 'border-orange-300 bg-orange-50', icon: '🤔', title: 'Belum tepat, yuk cek lagi.' },
  unavailable: { box: 'border-slate-300 bg-slate-50', icon: '🔌', title: 'Tutor sedang tidak tersedia.' },
} as const;

/** Umpan balik jawaban latihan. Warna = status (hijau tepat, kuning/oranye belum), tanpa merah. */
export default function FeedbackCard({ result, hintLevel, loading, onNextHint }: Props) {
  const style = STYLE[result.status];
  const correct = result.status === 'correct';

  return (
    <section aria-live="polite" className={`animate-pop mt-5 rounded-3xl border-2 p-5 shadow-md ${style.box}`}>
      <p className="flex items-center gap-2 text-lg font-bold">
        <span className={`text-3xl ${correct ? 'confetti' : ''}`} aria-hidden="true">
          {correct ? (<><span>🎉</span><span>⭐</span><span>🎊</span></>) : style.icon}
        </span>
        {style.title}
      </p>
      {result.errorCode && (
        <p className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-muted">
          Kode kesalahan: {result.errorCode}
        </p>
      )}
      <p className="mt-3 rounded-2xl bg-white p-4 text-sm">{result.feedback}</p>

      {!correct && (
        <>
          <div className="mt-3 rounded-2xl border-2 border-dashed border-yellow-300 bg-yellow-50 p-4">
            <p className="text-sm font-bold text-yellow-900">
              💡 {result.status === 'unavailable' ? 'Langkah berikutnya' : `Petunjuk tingkat ${hintLevel}`}
            </p>
            <p className="mt-1 text-sm">{result.hint}</p>
            <p className="mt-2 text-sm">{result.nextStep}</p>
          </div>
          {result.status !== 'unavailable' && hintLevel < 3 && (
            <button
              type="button"
              disabled={loading}
              onClick={onNextHint}
              className="mt-4 min-h-[44px] w-full rounded-2xl border-2 border-yellow-400 bg-yellow-300 px-4 font-bold text-yellow-950 shadow disabled:opacity-50"
            >
              {loading ? 'Memuat petunjuk...' : '💡 Minta Petunjuk Berikutnya'}
            </button>
          )}
        </>
      )}
      <p className="mt-3 text-sm font-semibold text-muted">{result.encouragement}</p>
    </section>
  );
}
