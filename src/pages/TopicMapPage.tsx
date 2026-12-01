import AkarMascot from '../components/AkarMascot';
import AppHeader from '../components/AppHeader';
import ProgressBar from '../components/ProgressBar';
import TopicNode from '../components/TopicNode';
import { SUBJECT, TOPICS } from '../content/topics';
import { useProgress } from '../lib/progress';
import { STR } from '../lib/strings';

/** F1 — Peta Materi Bentuk Akar */
export default function TopicMapPage() {
  const { get } = useProgress();

  const available = TOPICS.filter((t) => t.available);
  const doneCount = available.filter((t) => get(t.id).status === 'done').length;
  const overall = available.length ? (doneCount / available.length) * 100 : 0;

  // Disarankan: subtopik pertama yang tersedia dan belum selesai
  const nextId = available.find((t) => get(t.id).status !== 'done')?.id;

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-screen-sm px-4 pb-10 pt-5">
        <section
          aria-labelledby="map-title"
          className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-orange-500 p-5 text-white shadow-lg"
        >
          <span className="absolute right-3 top-3 rounded-3xl bg-white/90 p-2 shadow-lg">
            <AkarMascot size={72} />
          </span>
          <p className="inline-block rounded-full bg-white/25 px-3 py-0.5 text-sm font-bold">{SUBJECT.grade}</p>
          <h1 id="map-title" className="mt-2 pr-24 text-[2rem] font-extrabold leading-tight drop-shadow">
            {SUBJECT.title}
          </h1>
          <p className="mt-1 pr-24 text-sm text-white/95">{STR.mapGreeting}</p>
          <div className="mt-4 rounded-2xl bg-white/15 p-3 backdrop-blur">
            <div className="mb-2 flex items-center justify-between text-sm font-semibold">
              <span>{STR.mapHeading}</span>
              <span>
                {'⭐'.repeat(doneCount)}
                {'☆'.repeat(available.length - doneCount)}
              </span>
            </div>
            <ProgressBar value={overall} label={STR.progressOf(doneCount, available.length)} />
            <p className="mt-1 text-xs text-white/90">{STR.progressOf(doneCount, available.length)}</p>
          </div>
        </section>

        <ol className="list-none" aria-label={STR.mapHeading}>
          {TOPICS.map((topic, i) => (
            <TopicNode
              key={topic.id}
              topic={topic}
              progress={get(topic.id)}
              isLast={i === TOPICS.length - 1}
              isNext={topic.id === nextId}
            />
          ))}
        </ol>
      </main>
    </>
  );
}
