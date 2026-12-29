import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import AboutUs from './components/AboutUs';
import AdminPortal from './components/AdminPortal';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import Hero from './components/Hero';
import LegalDialog from './components/LegalDialog';
import Navbar from './components/Navbar';
import OffersSection from './components/OffersSection';
import ProductsSection from './components/ProductsSection';
import ServicesSection from './components/ServicesSection';
import TestimonialsSection from './components/TestimonialsSection';
import WhatsAppFloat from './components/WhatsAppFloat';
import WhyChooseUs from './components/WhyChooseUs';
import { useLanguage } from './context/useLanguage';
import { useSiteSettings } from './context/useSiteSettings';

function checkIsAdminRoute() {
  if (typeof window === 'undefined') return false;
  const { hash, search, pathname } = window.location;
  const normalizedHash = hash.toLowerCase();
  if (normalizedHash === '#/admin' || normalizedHash === '#admin' || normalizedHash.startsWith('#/admin/')) {
    return true;
  }
  const params = new URLSearchParams(search);
  if (params.has('admin')) return true;
  if (/\/admin\/?$/i.test(pathname)) return true;
  return false;
}

export default function App() {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const [legalDoc, setLegalDoc] = useState(null);
  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdminRoute);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    const customFull = [settings.brand.brandName, settings.brand.brandSuffix]
      .filter(Boolean)
      .join(' ')
      .trim();
    const baseTitle = customFull
      ? `${customFull} — ${settings.brand.heroSubtitle || t.hero.subtitle}`
      : t?.meta?.title;

    if (isAdminRoute) {
      document.title = `Admin Portal — ${customFull || t.brand.fullName}`;
    } else if (baseTitle) {
      document.title = baseTitle;
    }
  }, [settings.brand, t, isAdminRoute]);

  const handleExitAdmin = () => {
    const url = new URL(window.location.href);
    url.hash = '';
    url.searchParams.delete('admin');
    if (/\/admin\/?$/i.test(url.pathname)) {
      url.pathname = url.pathname.replace(/\/admin\/?$/i, '/');
    }
    window.history.pushState({}, '', url.toString());
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <MotionConfig reducedMotion="user">
      {isAdminRoute ? (
        <AdminPortal onExitAdmin={handleExitAdmin} />
      ) : (
        <div className="min-h-screen bg-white text-slate-800 transition-colors duration-300 dark:bg-[#07101d] dark:text-slate-100">
          <a
            href="#main-content"
            className="visually-hidden focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-slate-900 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white dark:focus:bg-emerald-500 dark:focus:text-slate-950"
          >
            {t.a11y.skipToMain}
          </a>

          <Navbar />

          <main id="main-content">
            <Hero />
            <AboutUs />
            <ServicesSection />
            <ProductsSection products={settings.products} />
            <OffersSection offers={settings.offers} />
            <WhyChooseUs />
            <TestimonialsSection />
            <ContactSection />
          </main>

          <Footer onOpenLegal={setLegalDoc} />
          <WhatsAppFloat />

          <LegalDialog activeDoc={legalDoc} onClose={() => setLegalDoc(null)} />
        </div>
      )}
    </MotionConfig>
  );
}
