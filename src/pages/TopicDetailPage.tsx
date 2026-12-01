import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import FeedbackCard from '../components/FeedbackCard';
import type { TutorResult } from '../components/FeedbackCard';
import Section from '../components/Section';
import TutorChat from '../components/TutorChat';
import { LESSONS, SQUARES } from '../content/lessons';
import { findTopic } from '../content/topics';
import { useProgress } from '../lib/progress';
import { THEME } from '../lib/theme';
import NotFoundPage from './NotFoundPage';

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

  const theme = THEME[topic.color];
  const squareColors = ['bg-sky-100', 'bg-pink-100', 'bg-amber-100', 'bg-emerald-100', 'bg-violet-100'];
  const literacySteps = [
    { icon: '🔎', name: 'Pahami', text: 'Apa yang diketahui dan ditanya?', color: 'bg-sky-100 text-sky-800' },
    { icon: '📝', name: 'Rumuskan', text: 'Tulis model matematikanya.', color: 'bg-pink-100 text-pink-800' },
    { icon: '🧮', name: 'Hitung', text: 'Selesaikan perhitungannya.', color: 'bg-amber-100 text-amber-800' },
    { icon: '💬', name: 'Tafsirkan', text: 'Apakah hasil dan satuannya masuk akal?', color: 'bg-emerald-100 text-emerald-800' },
  ];

  return (
    <>
      <AppHeader backTo="/" title={`${topic.order}. ${topic.title}`} gradient={theme.gradient} />
      <main className="mx-auto max-w-screen-sm px-4 pb-10 pt-5">
        <div className={`flex items-center gap-4 rounded-3xl p-5 shadow-sm ${theme.soft}`}>
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-4xl shadow" aria-hidden="true">
            {topic.emoji}
          </span>
          <div>
            <h1 className={`text-2xl font-extrabold leading-tight ${theme.text}`}>{topic.title}</h1>
            <p className="mt-1 text-sm">🎯 {topic.goal}</p>
          </div>
        </div>

        <Section icon="📖" title="Ayo Pahami" iconBg={theme.soft} gradient={theme.gradient} live>
          <div className="mt-3 flex items-center gap-1.5" aria-label={`Kartu ${cardIndex + 1} dari ${lesson.cards.length}`}>
            {lesson.cards.map((item, index) => (
              <span
                key={item.title}
                aria-hidden="true"
                className={`h-2.5 flex-1 rounded-full ${index <= cardIndex ? theme.solid : 'bg-slate-200'}`}
              />
            ))}
          </div>
          <div className={`mt-4 rounded-2xl border-l-8 p-4 ${theme.border} ${theme.soft}`}>
            <h3 className="text-lg font-bold">{card.title}</h3>
            <p className="mt-1">{card.body}</p>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setCardIndex(Math.max(0, cardIndex - 1))}
              disabled={cardIndex === 0}
              className="min-h-[44px] rounded-2xl border-2 border-slate-200 bg-white px-4 font-bold disabled:opacity-40"
            >
              ← Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => setCardIndex(Math.min(lesson.cards.length - 1, cardIndex + 1))}
              disabled={cardIndex === lesson.cards.length - 1}
              className={`min-h-[44px] flex-1 rounded-2xl px-4 font-bold text-white shadow disabled:opacity-40 ${theme.solid}`}
            >
              Lanjut →
            </button>
          </div>
        </Section>

        {lesson.exampleSteps && (
          <Section icon="🧮" title="Contoh Langkah demi Langkah" iconBg="bg-amber-100" gradient="from-amber-400 to-orange-500">
            <ol className="mt-3 space-y-2 text-sm">
              {lesson.exampleSteps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 rounded-2xl bg-amber-50 p-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500 font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {factorPairs.length > 0 && (
          <Section icon="🔍" title="Pencari Faktor Kuadrat" iconBg="bg-pink-100" gradient="from-pink-500 to-rose-500">
            <p className="mt-2 text-sm text-muted">
              Contoh untuk {lesson.factorNumber}. 🟢 = kuadrat sempurna, ⭐ = yang terbesar.
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {factorPairs.map(({ factor, quotient, square }) => (
                <li
                  key={factor}
                  className={`rounded-xl border-2 p-2 font-semibold ${factor === largestSquare
                    ? 'border-yellow-400 bg-yellow-100 text-yellow-900'
                    : square ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white'}`}
                >
                  {factor === largestSquare ? '⭐ ' : square ? '🟢 ' : ''}
                  {lesson.factorNumber} = {factor} × {quotient}
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section icon="📊" title="Tabel Kuadrat" iconBg="bg-sky-100" gradient="from-sky-400 to-indigo-500">
          <button
            type="button"
            aria-expanded={showSquares}
            onClick={() => setShowSquares(!showSquares)}
            className="mt-2 min-h-[44px] rounded-2xl bg-sky-100 px-4 font-bold text-sky-800"
          >
            {showSquares ? '🙈 Sembunyikan' : '👀 Lihat'} tabel kuadrat 1²–15²
          </button>
          {showSquares && (
            <ul className="mt-3 grid grid-cols-3 gap-2 text-sm font-semibold" aria-label="Tabel kuadrat">
              {SQUARES.map(({ number, square }) => (
                <li key={number} className={`rounded-xl p-2 text-center ${squareColors[number % squareColors.length]}`}>
                  {number}² = {square}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section icon="✏️" title="Latihan" iconBg="bg-violet-100" gradient="from-violet-500 to-fuchsia-500">
          <p className="mt-3 rounded-2xl border-2 border-violet-200 bg-violet-50 p-4 text-lg font-bold leading-snug">
            {lesson.question}
          </p>
          <p className="mt-3 text-sm text-muted">
            Coba kerjakan sendiri dulu, ya! Kalau belum tepat, kamu akan dapat petunjuk sedikit demi sedikit.
          </p>
          <form onSubmit={handleSubmit} className="mt-4">
            <label htmlFor="student-answer" className="mb-2 block text-sm font-bold">
              Jawaban kamu
            </label>
            <textarea
              id="student-answer"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Tuliskan jawaban dan langkah pengerjaanmu..."
              rows={3}
              className="w-full rounded-2xl border-2 border-violet-200 bg-white p-3 text-base text-gray-900 outline-none focus:border-violet-500"
            />
            <button
              type="submit"
              disabled={loading || !answer.trim()}
              className="mt-3 min-h-[48px] w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 text-lg font-bold text-white shadow-md disabled:opacity-50"
            >
              {loading ? '⏳ Memeriksa jawaban...' : '✅ Periksa Jawaban'}
            </button>
          </form>
        </Section>

        {error && (
          <div role="alert" className="mt-4 rounded-2xl border-2 border-orange-300 bg-orange-50 p-4 text-sm text-orange-900">
            ⚠️ {error}
          </div>
        )}

        {result && (
          <FeedbackCard
            result={result}
            hintLevel={hintLevel}
            loading={loading}
            onNextHint={() => void askTutor(hintLevel + 1)}
          />
        )}

        <TutorChat
          key={activeTopic.id}
          topicId={activeTopic.id}
          externalSolved={result?.status === 'correct'}
          onSolved={() => setProgress(activeTopic.id, { status: 'done', percent: 100 })}
        />

        {lesson.storyProblem && (
          <Section icon="🗺️" title="4 Langkah Literasi Matematis" iconBg="bg-emerald-100" gradient="from-emerald-400 to-teal-500">
            <ol className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {literacySteps.map((step, index) => (
                <li key={step.name} className={`rounded-2xl p-3 ${step.color}`}>
                  <p className="font-bold">
                    <span aria-hidden="true">{step.icon}</span> {index + 1}. {step.name}
                  </p>
                  <p className="mt-0.5">{step.text}</p>
                </li>
              ))}
            </ol>
          </Section>
        )}

        <Link
          to="/"
          className="mt-6 inline-flex min-h-[48px] items-center rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 px-5 font-bold text-white shadow-md"
        >
          🗺️ Kembali ke Peta Materi
        </Link>
      </main>
    </>
  );
}
