import type { ReactNode } from 'react';

interface Props {
  icon: string;
  title: string;
  /** kelas warna untuk lingkaran ikon, mis. "bg-sky-100" */
  iconBg: string;
  /** kelas warna garis atas kartu, mis. "from-sky-500 to-cyan-500" */
  gradient: string;
  children: ReactNode;
  className?: string;
  live?: boolean;
}

/** Kartu bagian halaman: ikon + judul + garis warna. Satu bagian = satu fungsi. */
export default function Section({ icon, title, iconBg, gradient, children, className = '', live }: Props) {
  return (
    <section
      aria-live={live ? 'polite' : undefined}
      className={`mt-5 overflow-hidden rounded-3xl border-2 border-white bg-white shadow-md ${className}`}
    >
      <div className={`h-2 bg-gradient-to-r ${gradient}`} aria-hidden="true" />
      <div className="p-5">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <span className={`flex h-10 w-10 items-center justify-center rounded-full text-xl ${iconBg}`} aria-hidden="true">
            {icon}
          </span>
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
