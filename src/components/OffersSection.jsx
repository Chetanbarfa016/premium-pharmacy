import { motion } from 'framer-motion';
import { CalendarHeart, Gift, MessageCircle, Settings2, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';
import { DEFAULT_OFFERS } from '../data/defaultCatalog';
import { buildWhatsAppUrl } from '../data/storeConfig';

function getLocalizedBanner(banner, translatedBanner) {
  const def = DEFAULT_OFFERS.banner;
  const isUnmodified =
    banner.eyebrow === def.eyebrow &&
    banner.headline === def.headline &&
    banner.subtext === def.subtext &&
    banner.badgeText === def.badgeText;

  return isUnmodified && translatedBanner ? { ...banner, ...translatedBanner } : banner;
}

function getLocalizedCampaign(campaign, translatedMap) {
  const def = DEFAULT_OFFERS.campaigns.find((c) => c.id === campaign.id);
  const translated = translatedMap?.[campaign.id];
  if (!def || !translated) return campaign;

  const isUnmodified =
    campaign.tag === def.tag &&
    campaign.highlight === def.highlight &&
    campaign.title === def.title &&
    campaign.description === def.description;

  return isUnmodified ? { ...campaign, ...translated } : campaign;
}

export default function OffersSection({ offers, onOpenEditor }) {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const waNumber = settings.contact.whatsappBusinessNumber;

  const banner = getLocalizedBanner(offers.banner, t.offers.defaultBanner);
  const campaigns = offers.campaigns.map((c) =>
    getLocalizedCampaign(c, t.offers.defaultCampaignsById),
  );

  return (
    <section
      id="offers"
      aria-labelledby="offers-heading"
      className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-sky-50/40 to-white py-20 transition-colors duration-300 dark:from-[#0a1424] dark:via-[#081322] dark:to-[#07101d] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-800 uppercase dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300">
              <Gift className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              {t.offers.badge}
            </span>
            <h2
              id="offers-heading"
              className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
            >
              {t.offers.heading}
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
              {t.offers.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenEditor('offers')}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-emerald-500/50 dark:hover:bg-slate-800 lg:self-auto"
          >
            <Settings2 className="brand-primary-text h-4 w-4" aria-hidden="true" />
            {t.offers.editBtn}
          </button>
        </div>

        {/* Highlight Discount / Seasonal Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="relative mt-10 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-900 via-sky-950 to-emerald-950 p-8 text-white shadow-2xl shadow-sky-950/20 dark:border-emerald-500/20 sm:p-12"
        >
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-emerald-500/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-500/25 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{banner.eyebrow}</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                {banner.headline}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {banner.subtext}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-sky-100 uppercase backdrop-blur-sm">
                <CalendarHeart className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                {banner.badgeText}
              </span>
              <a
                href={buildWhatsAppUrl(banner.enquiryPrompt, waNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="brand-gradient-bg inline-flex min-h-[50px] items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                {banner.ctaLabel}
              </a>
            </div>
          </div>
        </motion.div>

        {/* Promotional Campaign Cards */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {campaigns.map((offer, index) => (
            <motion.article
              key={offer.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
              whileHover={{ y: -5 }}
              className="premium-card-ring flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 transition-all hover:border-emerald-200 dark:border-slate-800 dark:bg-[#0d1829] dark:hover:border-emerald-500/40"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {offer.tag}
                  </span>
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                    {offer.highlight}
                  </span>
                </div>

                <p className="mt-4 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  {offer.category}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-white">
                  {offer.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {offer.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                <a
                  href={buildWhatsAppUrl(offer.enquiryPrompt, waNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-600 hover:text-white focus-visible:outline-2 focus-visible:outline-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {t.offers.cardCta}
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
