import { useEffect, useRef } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';

export default function LegalDialog({ activeDoc, onClose }) {
  const { lang, t } = useLanguage();
  const { settings } = useSiteSettings();
  const dialogRef = useRef(null);

  const storeFullName =
    [settings.brand.brandName, settings.brand.brandSuffix].filter(Boolean).join(' ').trim() ||
    t.brand.fullName;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeDoc) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeDoc]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  const isPrivacy = activeDoc === 'privacy';

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="legal-dialog-title"
      className="w-[min(92vw,42rem)] rounded-3xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl dark:border-slate-700 dark:bg-[#0d1829] dark:text-slate-100"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="brand-primary-text flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1
            id="legal-dialog-title"
            className="font-display text-xl font-bold text-slate-900 dark:text-white"
          >
            {isPrivacy ? t.legal.privacyTitle : t.legal.termsTitle}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={t.a11y.closeDialog}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {isPrivacy ? (
          <>
            <p>
              <strong className="text-slate-900 dark:text-white">{storeFullName}</strong>{' '}
              {t.legal.privacy.introPrefix}
            </p>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.legal.privacy.s1Title}
            </h2>
            <p>{t.legal.privacy.s1Body}</p>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.legal.privacy.s2Title}
            </h2>
            <p>{t.legal.privacy.s2Body}</p>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.legal.privacy.s3Title}
            </h2>
            <p>
              {t.legal.privacy.s3BodyPrefix}{' '}
              <a
                href={`mailto:${settings.contact.email}`}
                className="font-medium text-sky-700 underline dark:text-sky-400"
              >
                {settings.contact.email}
              </a>{' '}
              {t.legal.privacy.s3BodyOr} {settings.contact.displayPhone}.
            </p>
          </>
        ) : (
          <>
            <p>
              {lang === 'hi' ? (
                <>
                  <strong className="text-slate-900 dark:text-white">{storeFullName}</strong>{' '}
                  {t.legal.terms.introPrefix} {t.legal.terms.introSuffix}
                </>
              ) : (
                <>
                  {t.legal.terms.introPrefix}{' '}
                  <strong className="text-slate-900 dark:text-white">{storeFullName}</strong>.{' '}
                  {t.legal.terms.introSuffix}
                </>
              )}
            </p>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.legal.terms.s1Title}
            </h2>
            <p>{t.legal.terms.s1Body}</p>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.legal.terms.s2Title}
            </h2>
            <p>{t.legal.terms.s2Body}</p>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {t.legal.terms.s3Title}
            </h2>
            <p>{t.legal.terms.s3Body}</p>
          </>
        )}
      </div>

      <div className="flex justify-end border-t border-slate-100 px-6 py-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="inline-flex min-h-[44px] items-center rounded-full bg-slate-900 px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          {t.legal.close}
        </button>
      </div>
    </dialog>
  );
}
