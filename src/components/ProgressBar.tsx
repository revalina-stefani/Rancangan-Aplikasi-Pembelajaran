interface Props {
  /** 0–100 */
  value: number;
  label: string;
}

export default function ProgressBar({ value, label }: Props) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      aria-label={label}
      className="h-3 w-full overflow-hidden rounded-full bg-white/40"
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-yellow-300 via-lime-300 to-emerald-300 transition-[width] duration-200"
        style={{ width: `${Math.max(v, 4)}%` }}
      />
    </div>
  );
}
