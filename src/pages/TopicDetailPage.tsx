import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { LESSONS, SQUARES } from '../content/lessons';
import { findTopic } from '../content/topics';
import { useProgress } from '../lib/progress';
import NotFoundPage from './NotFoundPage';

type TutorResult = {
  status: 'correct' | 'partial' | 'incorrect' | 'unavailable';
  mode?: 'offline';
  errorCode: 'M1' | 'M2' | 'M3' | null;
  feedback: string;
  hint: string;
  nextStep: string;
  encouragement: string;
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '';

function isTutorResult(value: unknown): value is TutorResult {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return ['correct', 'partial', 'incorrect', 'unavailable'].includes(String(result.status)) &&
    ['feedback', 'hint', 'nextStep', 'encouragement'].every(
      (key) => typeof result[key] === 'string'
    );
}

async function readJsonResponse(response: Response): Promise<unknown> {
    const body = await response.text();
    if (!body.trim()) {
      throw new Error(response.ok
        ? 'Tutor tidak mengirim respons. Coba periksa jawaban lagi.'
        : `Layanan tutor mengembalikan status HTTP ${response.status}.`);
    }

    try {
      return JSON.parse(body) as unknown;
    } catch {
      throw new Error(response.ok
        ? 'Respons tutor bukan JSON yang valid. Coba lagi.'
        : `Layanan tutor mengembalikan respons tidak valid (HTTP ${response.status}).`);
    }
}

export default function TopicDetailPage() {
  const { id } = useParams();
  const topic = findTopic(id);
  const lesson = id ? LESSONS[id] : undefined;
  const { get, set: setProgress } = useProgress();
  const progress = topic ? get(topic.id) : null;
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<TutorResult | null>(null);
  const [hintLevel, setHintLevel] = useState(1);
  const [cardIndex, setCardIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSquares, setShowSquares] = useState(false);

  useEffect(() => {
    if (topic?.available && progress?.status !== 'done') {
      setProgress(topic.id, { status: 'inProgress', percent: 0 });
    }
  }, [topic?.id, topic?.available, progress?.status, setProgress]);

  if (!topic || !topic.available || !lesson) return <NotFoundPage />;

  const activeTopic = topic;
  const activeLesson = lesson;
  const card = lesson.cards[cardIndex];
  const factorPairs = lesson.factorNumber
    ? Array.from({ length: Math.floor(Math.sqrt(lesson.factorNumber)) }, (_, index) => index + 1)
      .filter((factor) => lesson.factorNumber! % factor === 0)
      .map((factor) => ({
        factor,
        quotient: lesson.factorNumber! / factor,
        square: Number.isInteger(Math.sqrt(factor)),
      }))
    : [];
  const largestSquare = factorPairs
    .filter((pair) => pair.square)
    .reduce((largest, pair) => Math.max(largest, pair.factor), 1);

  async function askTutor(level: number) {
    if (!answer.trim() || loading) return;
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/tutor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: activeLesson.question,
          studentAnswer: answer,
          hintLevel: level,
          topic: activeTopic.title,
          previousFeedback: result?.feedback ?? '',
        }),
      });

      const data = await readJsonResponse(response);
      if (!response.ok) {
        const message = data && typeof data === 'object' && 'error' in data
          ? String(data.error)
          : `Gagal menghubungi tutor NalarKu (HTTP ${response.status}).`;
        throw new Error(message);
      }
      if (!isTutorResult(data)) {
        throw new Error('Tanggapan tutor tidak dapat dibaca. Coba lagi.');
      }

      setResult(data);
      setHintLevel(level);
      if (data.status === 'correct') {
        setProgress(activeTopic.id, { status: 'done', percent: 100 });
      } else if (data.status !== 'unavailable' && progress?.status !== 'done') {
        setProgress(activeTopic.id, { status: 'inProgress', percent: 50 });
      }
    } catch (requestError) {
      setError(requestError instanceof TypeError
        ? 'Layanan tutor tidak dapat dihubungi. Pastikan backend berjalan, lalu coba lagi.'
        : requestError instanceof Error
          ? requestError.message
          : 'Terjadi kesalahan saat menghubungi tutor NalarKu.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const level = result && result.status !== 'unavailable'
      ? Math.min(hintLevel + 1, 3)
      : hintLevel;
    void askTutor(level);
  }

  return (
    <>
      <AppHeader backTo="/" title={`${topic.order}. ${topic.title}`} />
      <main className="mx-auto max-w-screen-sm px-4 pb-10 pt-5">
        <h1 className="text-2xl font-extrabold leading-tight">{topic.title}</h1>
        <p className="mt-2 text-muted">{topic.goal}</p>

        <section aria-live="polite" className="mt-6 rounded-2xl border border-line bg-surface p-5">
          <p className="text-sm font-semibold text-primary">
            KARTU {cardIndex + 1} DARI {lesson.cards.length}
          </p>
          <h2 className="mt-2 text-lg font-bold">{card.title}</h2>
          <p className="mt-2">{card.body}</p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setCardIndex(Math.max(0, cardIndex - 1))}
              disabled={cardIndex === 0}
              className="min-h-[44px] rounded-xl border border-line px-4 font-semibold disabled:opacity-50"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => setCardIndex(Math.min(lesson.cards.length - 1, cardIndex + 1))}
              disabled={cardIndex === lesson.cards.length - 1}
              className="min-h-[44px] rounded-xl bg-primary px-4 font-semibold text-white disabled:opacity-50"
            >
              Lanjut
            </button>
          </div>
        </section>

        {lesson.exampleSteps && (
          <section className="mt-4 rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-bold">Contoh langkah demi langkah</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
              {lesson.exampleSteps.slice(0, result?.status === 'correct' ? 3 : 2).map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        )}

        {factorPairs.length > 0 && (
          <section className="mt-4 rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-bold">Pencari Faktor Kuadrat</h2>
            <p className="mt-1 text-sm text-muted">
              Faktor kuadrat sempurna ditandai. Pilih faktor terbesar.
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {factorPairs.map(({ factor, quotient, square }) => (
                <li
                  key={factor}
                  className={`rounded-lg p-2 ${factor === largestSquare
                    ? 'bg-primary-soft font-bold text-primary'
                    : square ? 'bg-background' : 'bg-white'}`}
                >
                  {lesson.factorNumber} = {factor} × {quotient}
                  {factor === largestSquare ? ' · terbesar' : square ? ' · kuadrat' : ''}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-4 rounded-2xl border border-line bg-surface p-5">
          <button
            type="button"
            aria-expanded={showSquares}
            onClick={() => setShowSquares(!showSquares)}
            className="min-h-[44px] font-semibold text-primary"
          >
            {showSquares ? 'Sembunyikan' : 'Lihat'} tabel kuadrat 1²–15²
          </button>
          {showSquares && (
            <ul className="mt-2 grid grid-cols-3 gap-2 text-sm" aria-label="Tabel kuadrat">
              {SQUARES.map(({ number, square }) => (
                <li key={number} className="rounded-lg bg-background p-2">
                  {number}² = {square}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-4 rounded-2xl border border-line bg-surface p-5">
          <p className="text-sm font-semibold text-primary">LATIHAN MATEMATIKA</p>
          <h2 className="mt-3 text-lg font-bold">{lesson.question}</h2>
          <p className="mt-3 text-sm text-muted">
            Coba kerjakan sendiri. Jika belum tepat, tutor memberi umpan balik dan petunjuk bertahap.
          </p>
          <form onSubmit={handleSubmit} className="mt-5">
            <label htmlFor="student-answer" className="mb-2 block text-sm font-semibold">
              Jawaban kamu
            </label>
            <textarea
              id="student-answer"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Tuliskan jawaban dan langkah pengerjaanmu..."
              rows={3}
              className="w-full rounded-xl border border-line bg-white p-3 text-base text-gray-900 outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={loading || !answer.trim()}
              className="mt-3 min-h-[44px] w-full rounded-xl bg-primary px-5 font-semibold text-white disabled:opacity-50"
            >
              {loading ? 'Memeriksa jawaban...' : 'Periksa Jawaban'}
            </button>
          </form>
        </section>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {result && (
          <section aria-live="polite" className="mt-5 rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-bold">Tanggapan Tutor NalarKu</h2>
            <p className="mt-3 text-sm font-semibold">
              {result.status === 'unavailable'
                ? 'Tutor AI sedang tidak tersedia.'
                : result.status === 'correct'
                ? 'Jawaban benar!'
                : result.status === 'partial'
                  ? 'Jawabanmu sebagian sudah benar.'
                  : 'Belum tepat. Coba periksa kembali.'}
            </p>
            {result.errorCode && (
              <p className="mt-2 text-xs text-muted">Kode kesalahan: {result.errorCode}</p>
            )}
            <div className="mt-3 rounded-xl bg-background p-4">
              <p className="text-sm font-semibold">Umpan balik</p>
              <p className="mt-1 text-sm">{result.feedback}</p>
            </div>
            {result.status !== 'correct' && (
              <>
                <div className="mt-3 rounded-xl bg-background p-4">
                  <p className="text-sm font-semibold">
                    {result.status === 'unavailable' ? 'Langkah berikutnya' : `Petunjuk tingkat ${hintLevel}`}
                  </p>
                  <p className="mt-1 text-sm">{result.hint}</p>
                  <p className="mt-2 text-sm">{result.nextStep}</p>
                </div>
                {result.status !== 'unavailable' && hintLevel < 3 && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void askTutor(hintLevel + 1)}
                    className="mt-4 min-h-[44px] w-full rounded-xl border border-primary px-4 font-semibold text-primary disabled:opacity-50"
                  >
                    {loading ? 'Memuat petunjuk...' : 'Minta Petunjuk Berikutnya'}
                  </button>
                )}
              </>
            )}
            <p className="mt-3 text-sm text-muted">{result.encouragement}</p>
          </section>
        )}

        {lesson.storyProblem && (
          <section className="mt-6 rounded-xl border border-line p-4">
            <h2 className="font-semibold">Tahapan literasi matematis</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted">
              <li>Pahami masalah.</li>
              <li>Rumuskan model matematika.</li>
              <li>Hitung penyelesaiannya.</li>
              <li>Tafsirkan hasil dan satuannya.</li>
            </ol>
          </section>
        )}

        <Link
          to="/"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-5 font-semibold text-white"
        >
          Kembali ke Peta Materi
        </Link>
      </main>
    </>
  );
}
