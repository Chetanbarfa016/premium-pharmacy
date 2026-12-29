import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Info, Quote, Star } from 'lucide-react';
import { useLanguage } from '../context/useLanguage';
import { SAMPLE_TESTIMONIALS } from '../data/testimonials';

export default function TestimonialsSection() {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = SAMPLE_TESTIMONIALS.length;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, total]);

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const current = SAMPLE_TESTIMONIALS[activeIndex];
  const secondary = SAMPLE_TESTIMONIALS[(activeIndex + 1) % total];

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="border-y border-slate-100 bg-gradient-to-b from-emerald-50/40 via-white to-sky-50/40 py-20 transition-colors duration-300 dark:border-slate-800/80 dark:from-[#071821] dark:via-[#07101d] dark:to-[#0a1628] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-800 uppercase dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Info className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              {t.testimonials.badge}
            </span>
            <h2
              id="testimonials-heading"
              className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
            >
              {t.testimonials.heading}
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              {t.testimonials.subtitle}
            </p>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={t.a11y.prevTestimonial}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500/50 dark:hover:bg-slate-700"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={t.a11y.nextTestimonial}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500/50 dark:hover:bg-slate-700"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Carousel Cards */}
        <div
          className="mt-12 grid gap-6 lg:grid-cols-2"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
          aria-roledescription="carousel"
          aria-label="Customer testimonials"
        >
          {[current, secondary].map((item, slotIdx) => {
            const localized = t.testimonials.items[item.id] || item;
            return (
              <AnimatePresence mode="wait" key={`${slotIdx}-${item.id}`}>
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className={`premium-card-ring relative flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-8 dark:border-slate-800 dark:bg-[#0d1829] ${
                    slotIdx === 1 ? 'hidden lg:flex' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div
                        className="flex items-center gap-1"
                        aria-label={t.a11y.starsLabel.replace('{rating}', String(item.rating))}
                      >
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-4 w-4 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-[11px] font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/60 dark:text-sky-300">
                        {t.testimonials.samplePill}
                      </span>
                    </div>

                    <Quote
                      className="mt-6 h-8 w-8 text-emerald-200 dark:text-emerald-500/30"
                      aria-hidden="true"
                    />
                    <blockquote className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-200 sm:text-lg">
                      “{localized.quote}”
                    </blockquote>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-sky-600 font-display text-sm font-bold text-white"
                        aria-hidden="true"
                      >
                        {item.name
                          .split(' ')
                          .map((part) => part[0])
                          .join('')}
                      </div>
                      <div>
                        <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                          {localized.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {localized.role}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {localized.serviceTag}
                    </span>
                  </div>
                </motion.article>
              </AnimatePresence>
            );
          })}
        </div>

        {/* Carousel Dot Indicators */}
        <div className="mt-8 flex items-center justify-center gap-2">
          {SAMPLE_TESTIMONIALS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={t.testimonials.dotLabel
                  .replace('{index}', String(idx + 1))
                  .replace('{total}', String(total))}
                aria-current={isActive ? 'true' : undefined}
                className={`h-2.5 rounded-full transition-all ${
                  isActive
                    ? 'w-8 bg-gradient-to-r from-emerald-600 to-sky-600 dark:from-emerald-400 dark:to-sky-400'
                    : 'w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
