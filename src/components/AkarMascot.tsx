import { useId } from 'react';

interface Props {
  /** lebar & tinggi dalam px */
  size?: number;
  className?: string;
}

/**
 * "Si Akar" — maskot NalarKu: tanda akar (√) yang punya wajah.
 * Wajahnya berada di "dalam akar", mengingatkan siswa pada bentuk √(isi).
 * Satu-satunya gerak: kedipan mata sesekali (mati saat reduced motion).
 */
export default function AkarMascot({ size = 40, className = '' }: Props) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={`akar-${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#7C3AED" />
          <stop offset="0.55" stopColor="#DB2777" />
          <stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      {/* isi akar: wajah */}
      <rect x="31" y="17" width="28" height="35" rx="11" fill="#FEF3C7" />
      <circle cx="37" cy="40" r="3" fill="#FBCFE8" />
      <circle cx="53" cy="40" r="3" fill="#FBCFE8" />
      <g className="akar-eyes">
        <circle cx="40" cy="31" r="3.6" fill="#1E1B4B" />
        <circle cx="50" cy="31" r="3.6" fill="#1E1B4B" />
        <circle cx="41.2" cy="29.8" r="1.2" fill="#fff" />
        <circle cx="51.2" cy="29.8" r="1.2" fill="#fff" />
      </g>
      <path d="M40.5 40 Q45 44.5 49.5 40" fill="none" stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" />
      {/* tanda akar */}
      <path
        d="M5 37 L13 33 L23 54 L33 11 H60"
        fill="none"
        stroke={`url(#akar-${id})`}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
