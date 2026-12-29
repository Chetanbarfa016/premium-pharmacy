import { useEffect, useState } from 'react';
import {
  Languages,
  Menu,
  MessageCircle,
  Moon,
  Phone,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';
import { useTheme } from '../context/useTheme';
import { buildWhatsAppUrl } from '../data/storeConfig';

export default function Navbar({ onOpenAdmin }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const { settings } = useSiteSettings();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const navLinks = [
    { label: t.nav.links.home, href: '#home' },
    { label: t.nav.links.about, href: '#about' },
    { label: t.nav.links.services, href: '#services' },
    { label: t.nav.links.products, href: '#products' },
    { label: t.nav.links.offers, href: '#offers' },
    { label: t.nav.links.contact, href: '#contact' },
  ];

  const fullAddress = [settings.contact.addressLine1, settings.contact.addressLine2]
    .filter(Boolean)
    .join(', ');
  const displayPhone = settings.contact.displayPhone;
  const waNumber = settings.contact.whatsappBusinessNumber;
  const storeFullName =
    [settings.brand.brandName, settings.brand.brandSuffix].filter(Boolean).join(' ').trim() ||
    t.brand.fullName;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-slate-200/90 bg-white/92 shadow-sm shadow-slate-900/5 backdrop-blur-xl dark:border-slate-800/90 dark:bg-[#07101d]/92 dark:shadow-black/30'
          : 'border-b border-slate-100 bg-white/95 dark:border-slate-800/70 dark:bg-[#07101d]/95'
      }`}
    >
      {/* Dynamic brand reading progress bar */}
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="brand-gradient-bg h-[2.5px] w-full origin-left"
      />

      {/* Subtle top utility bar */}
      <div className="hidden border-b border-slate-100 bg-gradient-to-r from-emerald-50/80 via-white to-sky-50/80 dark:border-slate-800/80 dark:from-emerald-950/30 dark:via-[#091424] dark:to-sky-950/30 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-xs text-slate-600 dark:text-slate-300">
          <p className="flex items-center gap-2">
            <span
              className="brand-primary-bg inline-block h-2 w-2 rounded-full"
              aria-hidden="true"
            />
            <span>{fullAddress}</span>
          </p>
          <div className="flex items-center gap-5">
            <a
              href={`tel:${displayPhone.replace(/[^+\d]/g, '')}`}
              className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-emerald-700 dark:text-slate-200 dark:hover:text-emerald-400"
            >
              <Phone className="brand-primary-text h-3.5 w-3.5" aria-hidden="true" />
              {displayPhone}
            </a>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              |
            </span>
            <span className="brand-primary-text font-medium">{t.nav.openDaily}</span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav
        aria-label={t.a11y.primaryNav}
        className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6"
      >
        <a
          href="#home"
          className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
          aria-label={`${storeFullName} ${t.nav.links.home}`}
        >
          <BrandLogo />
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-0.5 xl:gap-1 lg:flex">
          {navLinks.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-emerald-50/80 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:text-slate-200 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right Controls: Language Pill + Theme Toggle + Admin Panel + WhatsApp CTA */}
        <div className="flex items-center gap-2">
          {/* Bilingual EN / HI Segmented Switcher */}
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100/90 p-0.5 dark:border-slate-700/80 dark:bg-slate-800/80"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              aria-label={t.a11y.switchLangToEn}
              className={`inline-flex min-h-[34px] items-center rounded-full px-2.5 text-xs font-semibold transition-all ${
                lang === 'en'
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-900 dark:text-emerald-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              aria-pressed={lang === 'hi'}
              aria-label={t.a11y.switchLangToHi}
              className={`inline-flex min-h-[34px] items-center rounded-full px-2.5 text-xs font-semibold transition-all ${
                lang === 'hi'
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-900 dark:text-emerald-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              हिन्दी
            </button>
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? t.a11y.switchToLight : t.a11y.switchToDark}
            title={isDark ? t.a11y.switchToLight : t.a11y.switchToDark}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800/90 dark:text-amber-300 dark:hover:border-emerald-500/50 dark:hover:bg-slate-800"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {/* Admin Panel Quick Button */}
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label={lang === 'hi' ? 'एडमिन पैनल खोलें' : 'Open Admin Panel'}
            title={lang === 'hi' ? 'एडमिन पैनल (वेबसाइट मैनेज करें)' : 'Admin Panel (Manage Website)'}
            className="hidden h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-xs transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-sky-500/50 dark:hover:bg-slate-800 sm:inline-flex"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">{lang === 'hi' ? 'एडमिन' : 'Admin'}</span>
          </button>

          {/* Desktop WhatsApp CTA */}
          <a
            href={buildWhatsAppUrl(undefined, waNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="brand-gradient-bg hidden min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:opacity-95 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 lg:inline-flex"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {t.nav.whatsappNow}
          </a>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? t.a11y.closeMenu : t.a11y.openMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden border-t border-slate-100 bg-white/98 shadow-xl dark:border-slate-800 dark:bg-[#0b1628]/98 lg:hidden"
          >
            <div className="mx-auto max-w-7xl space-y-3 px-4 py-5 sm:px-6">
              <ul className="space-y-1">
                {navLinks.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[46px] items-center rounded-xl px-4 py-2.5 text-base font-medium text-slate-800 transition-colors hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-100 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>

              {/* Quick Preferences Row in Drawer */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <Languages className="brand-primary-text h-4 w-4" aria-hidden="true" />
                  <span>{lang === 'en' ? 'English / हिन्दी' : 'हिन्दी / English'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {isDark ? (
                      <>
                        <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                        {t.nav.themeLight}
                      </>
                    ) : (
                      <>
                        <Moon className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                        {t.nav.themeDark}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAdmin();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/60 dark:text-sky-300"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    {lang === 'hi' ? 'एडमिन पैनल' : 'Admin Panel'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800 sm:grid-cols-2">
                <a
                  href={`tel:${displayPhone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <Phone className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  {t.nav.callStore}
                </a>
                <a
                  href={buildWhatsAppUrl(undefined, waNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brand-gradient-bg inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-md"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {t.nav.whatsappNow}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
