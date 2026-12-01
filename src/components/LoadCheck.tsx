import { useState } from 'react';
import { STR } from '../lib/strings';

interface Props {
  value: number;
  onChange: (value: number) => void;
}

const FACES = [
  { face: '😄', color: 'border-emerald-300 bg-emerald-50', picked: 'border-emerald-600 bg-emerald-200' },
  { face: '🙂', color: 'border-lime-300 bg-lime-50', picked: 'border-lime-600 bg-lime-200' },
  { face: '😐', color: 'border-yellow-300 bg-yellow-50', picked: 'border-yellow-600 bg-yellow-200' },
  { face: '😟', color: 'border-orange-300 bg-orange-50', picked: 'border-orange-600 bg-orange-200' },
  { face: '😫', color: 'border-rose-300 bg-rose-50', picked: 'border-rose-600 bg-rose-200' },
];

/**
 * Laporan beban kognitif singkat (skala 1–5, adaptasi skala Paas).
 * Nilainya dipakai asisten untuk memperkecil langkah (beban berat)
 * atau mengurangi bantuan (beban ringan).
 */
export default function LoadCheck({ value, onChange }: Props) {
  const [open, setOpen] = useState(value === 0);

  if (!open && value > 0) {
    return (
      <p className="mt-3 flex items-center gap-2 rounded-2xl bg-slate-50 px-3 text-sm font-semibold">
        <span className="text-xl" aria-hidden="true">{FACES[value - 1].face}</span>
        {STR.tutor.loadValue(value, STR.tutor.loadLabels[value - 1])}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="ml-auto min-h-[44px] px-2 font-bold text-violet-700"
        >
          {STR.tutor.loadChange}
        </button>
      </p>
    );
  }

  return (
    <fieldset className="mt-3 rounded-2xl bg-slate-50 p-3">
      <legend className="sr-only">{STR.tutor.loadQuestion}</legend>
      <p className="text-sm font-bold" aria-hidden="true">{STR.tutor.loadQuestion}</p>
      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {FACES.map(({ face, color, picked }, index) => (
          <button
            key={face}
            type="button"
            aria-label={`${index + 1}: ${STR.tutor.loadLabels[index]}`}
            aria-pressed={value === index + 1}
            onClick={() => {
              onChange(index + 1);
              setOpen(false);
            }}
            className={`min-h-[52px] rounded-2xl border-2 text-2xl ${value === index + 1 ? picked : color}`}
          >
            {face}
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs font-semibold text-muted">
        <span>{STR.tutor.loadLabels[0]}</span>
        <span>{STR.tutor.loadLabels[4]}</span>
      </div>
    </fieldset>
  );
}
