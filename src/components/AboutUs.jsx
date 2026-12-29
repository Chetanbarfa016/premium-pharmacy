import { motion } from 'framer-motion';
import { CheckCircle2, Compass, Eye, HeartHandshake, ShieldCheck } from 'lucide-react';
import aboutPharmacyImg from '../assets/images/about-pharmacy.jpg';
import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';

export default function AboutUs() {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();

  const aboutPhoto = settings.media.aboutImage?.trim() || aboutPharmacyImg;
  const aboutHeading = settings.brand.aboutHeading?.trim() || t.about.heading;
  const aboutDescription = settings.brand.aboutDescription?.trim() || t.about.description;
  const missionTitle = settings.brand.missionTitle?.trim() || t.about.missionTitle;
  const missionDesc = settings.brand.missionDesc?.trim() || t.about.missionDesc;
  const visionTitle = settings.brand.visionTitle?.trim() || t.about.visionTitle;
  const visionDesc = settings.brand.visionDesc?.trim() || t.about.visionDesc;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-white py-20 transition-colors duration-300 dark:bg-[#07101d] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Visual Column */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative lg:col-span-6"
          >
            <div className="premium-card-ring relative overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              <img
                src={aboutPhoto}
                alt={t.about.imageAlt}
                loading="lazy"
                width="900"
                height="700"
                className="aspect-[4/3] w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>

            {/* Glassmorphism floating highlight card */}
            <div className="glass-panel mt-4 rounded-2xl border border-white/80 p-5 shadow-xl shadow-slate-900/10 dark:border-slate-700/80 dark:shadow-black/40 sm:absolute sm:-right-4 sm:-bottom-6 sm:mt-0 sm:max-w-xs">
              <div className="flex items-start gap-3.5">
                <div className="brand-gradient-bg flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-md">
                  <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {t.about.highlightTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.about.highlightDesc}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Content Column */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-800 uppercase dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300">
              <ShieldCheck className="brand-primary-text h-3.5 w-3.5" aria-hidden="true" />
              {t.about.badge}
            </span>

            <h2
              id="about-heading"
              className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
            >
              {aboutHeading}
            </h2>

            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {aboutDescription}
            </p>

            {/* Mission & Vision Cards */}
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/70 to-white p-5 shadow-sm dark:border-emerald-500/20 dark:from-emerald-950/40 dark:to-[#0d1829]">
                <div className="flex items-center gap-2.5">
                  <span className="brand-primary-bg flex h-9 w-9 items-center justify-center rounded-lg text-white">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {missionTitle}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {missionDesc}
                </p>
              </div>

              <div className="rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/70 to-white p-5 shadow-sm dark:border-sky-500/20 dark:from-sky-950/40 dark:to-[#0d1829]">
                <div className="flex items-center gap-2.5">
                  <span className="brand-secondary-bg flex h-9 w-9 items-center justify-center rounded-lg text-white">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {visionTitle}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {visionDesc}
                </p>
              </div>
            </div>

            {/* Quality & Satisfaction checklist */}
            <ul className="mt-7 space-y-2.5">
              {t.about.pillars.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                >
                  <CheckCircle2
                    className="brand-primary-text mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
