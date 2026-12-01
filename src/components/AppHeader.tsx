import { Link } from 'react-router-dom';
import { STR } from '../lib/strings';
import AkarMascot from './AkarMascot';

interface Props {
  /** Jika diisi, tampilkan tombol kembali ke path ini */
  backTo?: string;
  title?: string;
  /** kelas gradien Tailwind, mis. "from-sky-500 to-cyan-500" */
  gradient?: string;
}

export default function AppHeader({ backTo, title, gradient = 'from-violet-600 via-fuchsia-600 to-pink-600' }: Props) {
  return (
    <header className={`sticky top-0 z-10 bg-gradient-to-r ${gradient} text-white shadow-md`}>
      <div className="mx-auto flex h-14 max-w-screen-sm items-center gap-2 px-4">
        {backTo ? (
          <Link
            to={backTo}
            aria-label={STR.back}
            className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/20"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow">
            <AkarMascot size={30} />
          </span>
        )}
        <span className="font-display truncate text-xl font-extrabold drop-shadow-sm">{title ?? STR.appName}</span>
      </div>
    </header>
  );
}
