import { Link } from 'react-router-dom';
import type { Topic } from '../content/topics';
import type { TopicProgress } from '../lib/progress';
import { STR } from '../lib/strings';
import { THEME } from '../lib/theme';

interface Props {
  topic: Topic;
  progress: TopicProgress;
  isLast: boolean;
  /** subtopik yang disarankan dikerjakan berikutnya */
  isNext: boolean;
}

/** Satu pos pada jalur Peta Materi (docs/DESIGN.md §7.1). Warna = identitas subtopik. */
export default function TopicNode({ topic, progress, isLast, isNext }: Props) {
  const theme = THEME[topic.color];
  const soon = !topic.available;
  const done = progress.status === 'done';
  const active = progress.status === 'inProgress';

  const statusText = soon
    ? STR.status.comingSoon
    : done
      ? STR.status.done
      : active
        ? `${STR.status.inProgress} · ${progress.percent}%`
        : STR.status.notStarted;

  const actionText = done ? STR.review : active ? STR.continue : STR.start;

  const body = (
    <div
      className={[
        'flex-1 overflow-hidden rounded-2xl border-2 bg-white shadow-sm',
        soon ? 'border-dashed border-line opacity-70' : theme.border,
        isNext && !soon ? `ring-4 ${theme.ring}` : '',
      ].join(' ')}
    >
      <div className={`h-2 bg-gradient-to-r ${theme.gradient}`} aria-hidden="true" />
      <div className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          {topic.focus && (
            <span className="rounded-full bg-yellow-200 px-2 py-0.5 text-xs font-bold text-yellow-900">
              ⭐ {STR.focusBadge}
            </span>
          )}
          {isNext && !soon && (
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${theme.soft} ${theme.text}`}>
              👉 {STR.recommendedNext}
            </span>
          )}
        </div>
        <h3 className="mt-1 text-lg font-bold leading-snug">{topic.title}</h3>
        <p className="mt-1 text-sm text-muted">{topic.goal}</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className={`text-sm ${done ? 'font-bold text-success' : 'text-muted'}`}>
            {done && '🏆 '}
            {statusText}
          </span>
          {!soon && (
            <span
              className={`inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-bold ${
                isNext || active ? `${theme.solid} text-white shadow` : `${theme.soft} ${theme.text}`
              }`}
            >
              {actionText} →
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <li className="relative flex gap-3">
      {/* jalur + pos berikon */}
      <div className="flex flex-col items-center">
        <span
          className={`z-[1] flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 border-white text-2xl shadow-md ${
            done ? 'bg-emerald-200' : theme.soft
          }`}
          aria-hidden="true"
        >
          {done ? '✅' : topic.emoji}
        </span>
        {!isLast && (
          <span className="w-1.5 flex-1 rounded-full bg-[repeating-linear-gradient(to_bottom,#e9d5ff_0_8px,transparent_8px_14px)]" aria-hidden="true" />
        )}
      </div>

      <div className="flex-1 pb-5">
        {soon ? (
          <div aria-disabled="true">{body}</div>
        ) : (
          <Link
            to={`/topik/${topic.id}`}
            className="block rounded-2xl transition-transform hover:-translate-y-0.5"
            aria-label={`${topic.order}. ${topic.title} — ${statusText}`}
          >
            {body}
          </Link>
        )}
      </div>
    </li>
  );
}
