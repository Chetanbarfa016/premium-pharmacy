import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../data/storeConfig';

export default function WhatsAppFloat() {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();

  return (
    <motion.a
      href={buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE, settings.contact.whatsappBusinessNumber)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsappFloat.ariaLabel}
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.35 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      className="brand-primary-bg group fixed right-5 bottom-5 z-50 inline-flex items-center gap-2.5 rounded-full p-3.5 text-white shadow-xl ring-4 ring-white/90 transition-shadow hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 dark:ring-[#07101d]/90 sm:px-5 sm:py-3.5"
    >
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span
          className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/40 opacity-50"
          aria-hidden="true"
        />
        <MessageCircle className="relative h-6 w-6 fill-white/15" aria-hidden="true" />
      </span>
      <span className="hidden text-sm font-semibold tracking-tight sm:inline">
        {t.whatsappFloat.label}
      </span>
    </motion.a>
  );
}
