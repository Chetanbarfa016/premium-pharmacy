import {
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  SlidersHorizontal,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';
import { buildWhatsAppUrl, STORE_CONFIG } from '../data/storeConfig';

function SocialIcon({ name }) {
  if (name === 'Instagram') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  if (name === 'Facebook') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export default function Footer({ onOpenLegal, onOpenEditor }) {
  const { lang, t } = useLanguage();
  const { settings } = useSiteSettings();

  const quickLinks = [
    { label: t.nav.links.home, href: '#home' },
    { label: t.nav.links.about, href: '#about' },
    { label: t.nav.links.services, href: '#services' },
    { label: t.nav.links.products, href: '#products' },
    { label: t.nav.links.offers, href: '#offers' },
    { label: t.nav.links.contact, href: '#contact' },
  ];

  const storeFullName =
    [settings.brand.brandName, settings.brand.brandSuffix].filter(Boolean).join(' ').trim() ||
    t.brand.fullName;
  const fullAddress = [settings.contact.addressLine1, settings.contact.addressLine2]
    .filter(Boolean)
    .join(', ');
  const waNumber = settings.contact.whatsappBusinessNumber;
  const bioText = settings.contact.footerBio?.trim() || t.footer.bio;

  return (
    <footer className="relative overflow-hidden border-t border-slate-800/80 bg-slate-950 text-slate-300 dark:bg-[#040912]">
      <div
        className="pointer-events-none absolute top-0 left-1/4 h-64 w-64 rounded-full bg-emerald-600/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-1/4 bottom-0 h-64 w-64 rounded-full bg-sky-600/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 lg:pb-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Bio */}
          <div className="lg:col-span-4">
            <a href="#home" aria-label={`${storeFullName} ${t.nav.links.home}`}>
              <BrandLogo variant="light" />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">{bioText}</p>
            <div className="mt-6 flex items-center gap-3">
              {settings.contact.social.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${storeFullName} — ${item.name}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-emerald-500/60 hover:bg-emerald-600/20 hover:text-white"
                >
                  <SocialIcon name={item.name} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold tracking-wider text-white uppercase">
              {t.footer.quickNav}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-block text-slate-400 transition-colors hover:text-emerald-300"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-5">
            <h3 className="font-display text-sm font-semibold tracking-wider text-white uppercase">
              {t.footer.contactInfo}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>{fullAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                <a
                  href={`tel:${settings.contact.displayPhone.replace(/[^+\d]/g, '')}`}
                  className="hover:text-white"
                >
                  {settings.contact.displayPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                <a href={`mailto:${settings.contact.email}`} className="hover:text-white">
                  {settings.contact.email}
                </a>
              </li>
              <li className="pt-1">
                <a
                  href={buildWhatsAppUrl(undefined, waNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brand-primary-bg inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {t.footer.whatsappDesk}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Store Owner Admin Panel Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800/90 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:pr-48">
          <p>
            © {STORE_CONFIG.copyrightYear} {storeFullName}. {t.footer.rights}
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="font-medium text-slate-400 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              {t.footer.privacy}
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="font-medium text-slate-400 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              {t.footer.terms}
            </button>
            <button
              type="button"
              onClick={() => onOpenEditor('brand')}
              className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'hi' ? 'एडमिन पैनल (वेबसाइट मैनेज करें)' : 'Admin Panel (Manage Website)'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
