import { useLanguage } from '../context/useLanguage';

export default function BrandLogo({ variant = 'auto', size = 'md' }) {
  const { t } = useLanguage();
  const iconSize = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-lg' : 'text-xl';

  const isForceLight = variant === 'light';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${iconSize} relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-sky-600 shadow-md shadow-emerald-600/25 ring-1 ring-white/25`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5 text-white" fill="none">
          <path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8V5z" fill="currentColor" />
          <circle cx="24" cy="8" r="2.2" fill="#a7f3d0" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display ${titleSize} font-bold tracking-tight ${
            isForceLight ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
        >
          {t.brand.name}
          <span
            className={
              isForceLight
                ? 'text-emerald-300'
                : 'text-emerald-600 dark:text-emerald-400'
            }
          >
            {' '}
            {t.brand.suffix}
          </span>
        </span>
        <span
          className={`mt-0.5 text-[10px] font-medium tracking-[0.16em] uppercase ${
            isForceLight
              ? 'text-slate-300'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {t.brand.subtag}
        </span>
      </span>
    </span>
  );
}
