import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';

export default function BrandLogo({ variant = 'auto', size = 'md' }) {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const iconSize = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-lg' : 'text-xl';

  const isForceLight = variant === 'light';
  const brandName = settings.brand.brandName?.trim() || t.brand.name;
  const brandSuffix =
    settings.brand.brandSuffix?.trim() !== ''
      ? settings.brand.brandSuffix.trim()
      : settings.brand.brandName?.trim()
        ? ''
        : t.brand.suffix;
  const subtag = settings.brand.subtag?.trim() || t.brand.subtag;
  const customLogo = settings.brand.logoUrl?.trim();

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {customLogo ? (
        <span
          className={`${iconSize} relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900`}
        >
          <img
            src={customLogo}
            alt={`${brandName} logo`}
            className="h-full w-full object-contain p-0.5"
          />
        </span>
      ) : (
        <span
          className={`${iconSize} brand-gradient-bg relative flex shrink-0 items-center justify-center rounded-xl shadow-md ring-1 ring-white/25`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 32 32" className="h-5 w-5 text-white" fill="none">
            <path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8V5z" fill="currentColor" />
            <circle cx="24" cy="8" r="2.2" fill="#a7f3d0" />
          </svg>
        </span>
      )}
      <span className="flex flex-col leading-none">
        <span
          className={`font-display ${titleSize} font-bold tracking-tight ${
            isForceLight ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
        >
          {brandName}
          {brandSuffix && (
            <span className={isForceLight ? 'text-emerald-300' : 'brand-primary-text'}>
              {' '}
              {brandSuffix}
            </span>
          )}
        </span>
        <span
          className={`mt-0.5 text-[10px] font-medium tracking-[0.16em] uppercase ${
            isForceLight ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {subtag}
        </span>
      </span>
    </span>
  );
}
