import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Clock,
  Handshake,
  MessageCircleHeart,
  ShieldCheck,
  Smile,
} from 'lucide-react';
import { useLanguage } from '../context/useLanguage';
import { WHY_CHOOSE_US } from '../data/whyChooseUs';

const ICON_MAP = {
  ShieldCheck,
  Smile,
  Handshake,
  Clock,
  BadgeCheck,
  MessageCircleHeart,
};

export default function WhyChooseUs() {
  const { t } = useLanguage();

  return (
    <section
      id="why-choose-us"
      aria-labelledby="why-heading"
      className="bg-white py-20 transition-colors duration-300 dark:bg-[#07101d] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-800 uppercase dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300">
            {t.whyUs.badge}
          </span>
          <h2
            id="why-heading"
            className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            {t.whyUs.heading}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            {t.whyUs.subtitle}
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || ShieldCheck;
            const isEven = idx % 2 === 0;
            const localized = t.whyUs.items[item.id] || item;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="premium-card-ring group rounded-3xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50/70 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 dark:border-slate-800 dark:from-[#0d1829] dark:to-[#0a1424] dark:hover:border-sky-500/40"
              >
                <div
                  className={`flex h-13 w-13 items-center justify-center rounded-2xl text-white shadow-md transition-transform duration-300 group-hover:scale-105 ${
                    isEven
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-600/20'
                      : 'bg-gradient-to-br from-sky-500 to-blue-600 shadow-sky-600/20'
                  }`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-slate-900 dark:text-white">
                  {localized.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {localized.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
