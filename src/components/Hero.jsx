import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  HeartHandshake,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import heroPharmacyImg from '../assets/images/hero-pharmacy.jpg';
import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';
import { buildWhatsAppUrl } from '../data/storeConfig';

const TRUST_ICONS = [ShieldCheck, HeartHandshake, MessageCircle, Clock];

export default function Hero() {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();

  const waNumber = settings.contact.whatsappBusinessNumber;
  const heroPhoto = settings.media.heroImage?.trim() || heroPharmacyImg;
  const customStoreName = [settings.brand.brandName, settings.brand.brandSuffix]
    .filter(Boolean)
    .join(' ')
    .trim();

  const badgeText =
    settings.brand.heroBadge?.trim() ||
    (customStoreName ? customStoreName : t.hero.badge);
  const headingStart = settings.brand.heroHeadingStart?.trim() || t.hero.headingStart;
  const headingAccent = settings.brand.heroHeadingAccent?.trim() || t.hero.headingAccent;
  const subtitle = settings.brand.heroSubtitle?.trim() || t.hero.subtitle;
  const description = settings.brand.heroDescription?.trim() || t.hero.description;

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-gradient-to-b from-sky-50/80 via-white to-emerald-50/40 pt-10 pb-16 transition-colors duration-300 dark:from-[#0a192e] dark:via-[#07101d] dark:to-[#071821] sm:pt-14 sm:pb-24"
    >
      {/* Decorative soft gradient orbs */}
      <div
        className="pointer-events-none absolute -top-28 -left-28 h-96 w-96 rounded-full bg-emerald-300/25 blur-3xl dark:bg-emerald-500/15"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-24 -right-24 h-96 w-96 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/15"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-white/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-800 shadow-sm backdrop-blur-sm dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300">
                <Sparkles className="brand-primary-text h-3.5 w-3.5" aria-hidden="true" />
                <span>{badgeText}</span>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/70 bg-sky-50/80 px-3 py-1.5 text-[11px] font-semibold text-sky-800 dark:border-sky-500/25 dark:bg-sky-950/40 dark:text-sky-300">
                <BadgeCheck className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                {t.hero.premiumTag}
              </span>
            </div>

            <h1
              id="hero-heading"
              className="mt-6 font-display text-4xl leading-[1.12] font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl"
            >
              {headingStart}{' '}
              <span className="brand-gradient-text">{headingAccent}</span>
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-relaxed font-medium text-slate-700 dark:text-slate-200 sm:text-xl">
              {subtitle}
            </p>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
              {description}
            </p>

            {/* Primary CTA Trio */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={buildWhatsAppUrl(undefined, waNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="brand-gradient-bg inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:opacity-95 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:text-base"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                {t.hero.whatsappCta}
              </a>

              <a
                href="#services"
                className="brand-secondary-bg inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 sm:text-base"
              >
                {t.hero.servicesCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#contact"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-emerald-500/50 dark:hover:bg-slate-800 sm:text-base"
              >
                <PhoneCall className="brand-primary-text h-4 w-4" aria-hidden="true" />
                {t.hero.contactCta}
              </a>
            </div>
          </motion.div>

          {/* Right Hero Photography Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: 'easeOut', delay: 0.1 }}
            className="relative lg:col-span-6"
          >
            <div
              className="pointer-events-none absolute -inset-3 rounded-[2.4rem] bg-gradient-to-tr from-emerald-500/15 via-transparent to-sky-500/15 blur-xl dark:from-emerald-500/20 dark:to-sky-500/20"
              aria-hidden="true"
            />

            <div className="premium-card-ring relative overflow-hidden rounded-[2rem] border border-white/80 bg-slate-100 dark:border-slate-700/70 dark:bg-slate-900">
              <img
                src={heroPhoto}
                alt={t.hero.imageAlt}
                fetchPriority="high"
                width="1200"
                height="900"
                className="aspect-[4/3] w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-slate-950/40 via-transparent to-emerald-500/10"
                aria-hidden="true"
              />

              {/* Top-Right Authenticity Floating Badge */}
              <div className="glass-panel absolute top-4 right-4 hidden items-center gap-2.5 rounded-2xl border border-white/70 px-3.5 py-2 shadow-lg dark:border-slate-700/70 sm:flex">
                <span className="brand-primary-bg flex h-8 w-8 items-center justify-center rounded-xl text-white">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="leading-tight">
                  <p className="font-display text-xs font-bold text-slate-900 dark:text-white">
                    {t.hero.floatingBadgeTitle}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    {t.hero.floatingBadgeSub}
                  </p>
                </div>
              </div>

              {/* Glassmorphism Floating Overlay Pill */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.45 }}
                className="glass-panel absolute right-4 bottom-4 left-4 rounded-2xl border border-white/80 p-4 shadow-lg dark:border-slate-700/80 sm:right-6 sm:bottom-6 sm:left-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {t.hero.overlayTitle}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {t.hero.overlaySubtitle}
                    </p>
                  </div>
                  <a
                    href={buildWhatsAppUrl(undefined, waNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brand-primary-bg inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.hero.overlayCta}
                  </a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Animated Trust Indicators */}
        <div className="mt-12 grid grid-cols-2 gap-4 lg:mt-16 lg:grid-cols-4">
          {t.hero.trustIndicators.map((item, idx) => {
            const Icon = TRUST_ICONS[idx] || ShieldCheck;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + idx * 0.08, duration: 0.4 }}
                whileHover={{ y: -3 }}
                className="premium-card-ring flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 p-4 backdrop-blur-sm transition-all hover:border-emerald-300/80 dark:border-slate-800 dark:bg-[#0d1829]/90 dark:hover:border-emerald-500/40"
              >
                <div className="brand-primary-text flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-sky-50 ring-1 ring-emerald-200/70 dark:from-emerald-950/70 dark:to-sky-950/70 dark:ring-emerald-500/30">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.detail}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
