import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Baby,
  ClipboardList,
  Droplets,
  HeartPulse,
  Pill,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useLanguage } from '../context/useLanguage';
import { SERVICES } from '../data/services';
import { buildWhatsAppUrl } from '../data/storeConfig';

const ICON_MAP = {
  ClipboardList,
  Pill,
  HeartPulse,
  Sparkles,
  Droplets,
  Baby,
  Activity,
  Truck,
};

const ACCENT_STYLES = {
  emerald: {
    badgeBg:
      'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500/30',
    iconBg: 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-600/20',
    hoverBorder: 'hover:border-emerald-200 dark:hover:border-emerald-500/40',
    linkText:
      'text-emerald-700 group-hover:text-emerald-800 dark:text-emerald-400 dark:group-hover:text-emerald-300',
  },
  blue: {
    badgeBg:
      'bg-sky-50 text-sky-700 border-sky-100 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-500/30',
    iconBg: 'bg-gradient-to-br from-sky-500 to-blue-600 shadow-sky-600/20',
    hoverBorder: 'hover:border-sky-200 dark:hover:border-sky-500/40',
    linkText:
      'text-sky-700 group-hover:text-sky-800 dark:text-sky-400 dark:group-hover:text-sky-300',
  },
  teal: {
    badgeBg:
      'bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-500/30',
    iconBg: 'bg-gradient-to-br from-teal-500 to-emerald-600 shadow-teal-600/20',
    hoverBorder: 'hover:border-teal-200 dark:hover:border-teal-500/40',
    linkText:
      'text-teal-700 group-hover:text-teal-800 dark:text-teal-400 dark:group-hover:text-teal-300',
  },
};

export default function ServicesSection() {
  const { t } = useLanguage();

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="clinical-grid-bg relative border-y border-slate-100 bg-slate-50/70 py-20 transition-colors duration-300 dark:border-slate-800/80 dark:bg-[#0a1424] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-800 uppercase dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300">
            {t.services.badge}
          </span>
          <h2
            id="services-heading"
            className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            {t.services.heading}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            {t.services.subtitle}
          </p>
        </div>

        {/* 8 Service Cards */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service, index) => {
            const Icon = ICON_MAP[service.icon] || Pill;
            const style = ACCENT_STYLES[service.accent] || ACCENT_STYLES.emerald;
            const localized = t.services.items[service.id] || service;

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: index * 0.04 }}
                whileHover={{ y: -6 }}
                className={`premium-card-ring group relative flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 transition-all duration-300 dark:border-slate-800 dark:bg-[#0d1829] ${style.hoverBorder}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg transition-transform duration-300 group-hover:scale-110 ${style.iconBg}`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    {(localized.badge || service.badge) && (
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badgeBg}`}
                      >
                        {localized.badge || service.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {localized.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {localized.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <a
                    href={buildWhatsAppUrl(localized.enquiryText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${style.linkText}`}
                  >
                    {t.services.enquireLink}
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
