import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import AboutUs from './components/AboutUs';
import AdminPanelDialog from './components/AdminPanelDialog';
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

export default function App() {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const [legalDoc, setLegalDoc] = useState(null);
  const [adminTab, setAdminTab] = useState(null);

  useEffect(() => {
    const customFull = [settings.brand.brandName, settings.brand.brandSuffix]
      .filter(Boolean)
      .join(' ')
      .trim();
    if (customFull) {
      document.title = `${customFull} — ${settings.brand.heroSubtitle || t.hero.subtitle}`;
    } else if (t?.meta?.title) {
      document.title = t.meta.title;
    }
  }, [settings.brand, t]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-slate-800 transition-colors duration-300 dark:bg-[#07101d] dark:text-slate-100">
        <a
          href="#main-content"
          className="visually-hidden focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-slate-900 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white dark:focus:bg-emerald-500 dark:focus:text-slate-950"
        >
          {t.a11y.skipToMain}
        </a>

        <Navbar onOpenAdmin={() => setAdminTab('brand')} />

        <main id="main-content">
          <Hero />
          <AboutUs />
          <ServicesSection />
          <ProductsSection
            products={settings.products}
            onOpenEditor={(tab) => setAdminTab(tab || 'products')}
          />
          <OffersSection
            offers={settings.offers}
            onOpenEditor={(tab) => setAdminTab(tab || 'offers')}
          />
          <WhyChooseUs />
          <TestimonialsSection />
          <ContactSection />
        </main>

        <Footer
          onOpenLegal={setLegalDoc}
          onOpenEditor={(tab) => setAdminTab(tab || 'brand')}
        />
        <WhatsAppFloat />

        <LegalDialog activeDoc={legalDoc} onClose={() => setLegalDoc(null)} />
        {adminTab && (
          <AdminPanelDialog
            key={adminTab}
            initialTab={adminTab}
            onClose={() => setAdminTab(null)}
          />
        )}
      </div>
    </MotionConfig>
  );
}
