import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { STR } from '../lib/strings';
import { fetchOpening, sendChat } from '../lib/tutorApi';
import type { ChatMessage, ChatResponse, RmtPhase } from '../lib/tutorApi';
import { appendTutorLog } from '../lib/tutorLog';
import AkarMascot from './AkarMascot';
import ChatMessages from './ChatMessages';
import LoadCheck from './LoadCheck';
import RmtStepper from './RmtStepper';

interface Props {
  topicId: string;
  /** true jika siswa sudah menjawab benar lewat form latihan */
  externalSolved: boolean;
  onSolved: () => void;
}

/**
 * Asisten Belajar: chatbot pedagogis berbasis RMT.
 * Fase dan tingkat bantuan diputuskan backend; komponen ini hanya
 * menyimpan status sesi dan mengirimkannya setiap pesan.
 */
export default function TutorChat({ topicId, externalSolved, onSolved }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<RmtPhase>(1);
  const [turnsInPhase, setTurnsInPhase] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [loadRating, setLoadRating] = useState(0);
  const [solved, setSolved] = useState(false);
  const [last, setLast] = useState<ChatResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchOpening(topicId)
      .catch(() => STR.tutor.fallbackOpening)
      .then((opening) => {
        if (active) setMessages([{ role: 'assistant', content: opening }]);
      });
    return () => {
      active = false;
    };
  }, [topicId]);

  useEffect(() => {
    if (externalSolved && !solved) {
      setSolved(true);
      setPhase(3);
      setTurnsInPhase(0);
    }
  }, [externalSolved, solved]);

  async function send(text: string, requestHint: boolean) {
    const content = text.trim();
    if (!content || loading) return;
    const previous = messages;
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const response = await sendChat({
        topicId, messages: nextMessages, phase, hintLevel, loadRating, turnsInPhase, solved, requestHint,
      });
      setMessages([...nextMessages, { role: 'assistant', content: response.reply }]);
      setTurnsInPhase(response.phase === phase ? turnsInPhase + 1 : 0);
      setPhase(response.phase);
      setHintLevel(response.hintLevel);
      setLast(response);
      if (response.solved && !solved) {
        setSolved(true);
        onSolved();
      }
      appendTutorLog({
        topicId,
        at: new Date().toISOString(),
        phase: response.phase,
        hintLevel: response.hintLevel,
        loadRating,
        difficulty: response.difficulty,
        errorCode: response.errorCode,
        answerStatus: response.answerStatus,
        mode: response.mode,
      });
    } catch (requestError) {
      setMessages(previous);
      setInput(requestHint ? '' : content);
      setError(requestError instanceof TypeError
        ? 'Asisten tidak dapat dihubungi. Pastikan backend berjalan, lalu coba lagi.'
        : requestError instanceof Error ? requestError.message : 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input, false);
  }

  const difficultyLabel = last ? STR.tutor.difficulty[last.difficulty] : '';

  return (
    <section aria-labelledby="tutor-title" className="mt-5 overflow-hidden rounded-3xl border-2 border-white bg-white shadow-lg">
      <div className="flex items-center gap-3 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500 p-4 text-white">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white shadow">
          <AkarMascot size={52} />
        </span>
        <div>
          <h2 id="tutor-title" className="text-xl font-extrabold drop-shadow-sm">{STR.tutor.title}</h2>
          <p className="text-sm font-semibold text-white/95">{STR.tutor.intro}</p>
        </div>
      </div>
      <div className="p-5 pt-1">
      <RmtStepper phase={phase} />
      {phase >= 2 && <LoadCheck value={loadRating} onChange={setLoadRating} />}

      <ChatMessages messages={messages} loading={loading} />

      <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-yellow-900">💡 {STR.tutor.hintLevels[hintLevel]}</span>
        {difficultyLabel && (
          <span className="rounded-full bg-sky-100 px-2 py-0.5 text-sky-900">🧭 {difficultyLabel}</span>
        )}
      </p>
      {last?.mode === 'offline' && <p className="mt-1 text-xs text-muted">{STR.tutor.offlineMode}</p>}
      {error && (
        <p role="alert" className="mt-3 rounded-2xl border-2 border-orange-300 bg-orange-50 p-3 text-sm text-orange-900">⚠️ {error}</p>
      )}

      <form onSubmit={handleSubmit} className="mt-3">
        <label htmlFor="tutor-input" className="sr-only">{STR.tutor.inputLabel}</label>
        <div className="flex gap-2">
          <input
            id="tutor-input"
            value={input}
            maxLength={800}
            onChange={(event) => setInput(event.target.value)}
            placeholder={STR.tutor.inputPlaceholder}
            className="min-h-[48px] min-w-0 flex-1 rounded-2xl border-2 border-violet-200 bg-white px-3 text-base text-gray-900 outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="min-h-[48px] rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 font-bold text-white shadow disabled:opacity-50"
          >
            {STR.tutor.send} ➤
          </button>
        </div>
      </form>
      {!solved && (
        <button
          type="button"
          disabled={loading || hintLevel >= 4}
          onClick={() => void send(STR.tutor.hintMessage, true)}
          className="mt-2 min-h-[48px] w-full rounded-2xl border-2 border-yellow-400 bg-yellow-300 px-4 font-bold text-yellow-950 shadow disabled:opacity-50"
        >
          🙋 {STR.tutor.askHint}
        </button>
      )}
      </div>
    </section>
  );
}
