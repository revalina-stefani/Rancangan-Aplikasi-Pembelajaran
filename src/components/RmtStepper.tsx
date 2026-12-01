import { STR } from '../lib/strings';
import type { RmtPhase } from '../lib/tutorApi';

interface Props {
  phase: RmtPhase;
}

const PHASES: { step: RmtPhase; icon: string; active: string; done: string }[] = [
  { step: 1, icon: '🧠', active: 'bg-sky-600 text-white', done: 'bg-sky-100 text-sky-800' },
  { step: 2, icon: '🔨', active: 'bg-amber-600 text-white', done: 'bg-amber-100 text-amber-900' },
  { step: 3, icon: '🚀', active: 'bg-emerald-700 text-white', done: 'bg-emerald-100 text-emerald-900' },
];

/** Penunjuk tahap RMT. Label singkat untuk siswa, nama formal sebagai keterangan. */
export default function RmtStepper({ phase }: Props) {
  return (
    <ol className="mt-4 grid grid-cols-3 gap-2" aria-label="Tahap belajar">
      {PHASES.map(({ step, icon, active, done }) => {
        const state = step < phase ? 'done' : step === phase ? 'current' : 'next';
        return (
          <li
            key={step}
            title={STR.tutor.phases[step].formal}
            aria-current={state === 'current' ? 'step' : undefined}
            className={`rounded-2xl px-2 py-2 text-center text-xs font-bold ${
              state === 'current' ? `${active} shadow-md ring-2 ring-white` : state === 'done' ? done : 'bg-slate-100 text-slate-500'
            }`}
          >
            <span className="block text-xl" aria-hidden="true">{state === 'done' ? '✅' : icon}</span>
            {step}. {STR.tutor.phases[step].short}
          </li>
        );
      })}
    </ol>
  );
}
