import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import AboutUs from './components/AboutUs';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import Hero from './components/Hero';
import LegalDialog from './components/LegalDialog';
import Navbar from './components/Navbar';
import OffersSection from './components/OffersSection';
import ProductsSection from './components/ProductsSection';
import ServicesSection from './components/ServicesSection';
import StoreEditorDialog from './components/StoreEditorDialog';
import TestimonialsSection from './components/TestimonialsSection';
import WhatsAppFloat from './components/WhatsAppFloat';
import WhyChooseUs from './components/WhyChooseUs';
import { useLanguage } from './context/useLanguage';
import { DEFAULT_OFFERS, DEFAULT_PRODUCTS } from './data/defaultCatalog';

const PRODUCTS_STORAGE_KEY = 'vitalcare_custom_products_v1';
const OFFERS_STORAGE_KEY = 'vitalcare_custom_offers_v1';

function loadStoredJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export default function App() {
  const { t } = useLanguage();
  const [products, setProducts] = useState(() =>
    loadStoredJson(PRODUCTS_STORAGE_KEY, DEFAULT_PRODUCTS),
  );
  const [offers, setOffers] = useState(() =>
    loadStoredJson(OFFERS_STORAGE_KEY, DEFAULT_OFFERS),
  );
  const [legalDoc, setLegalDoc] = useState(null);
  const [editorTab, setEditorTab] = useState(null);

  const handleSaveProducts = (nextProducts) => {
    setProducts(nextProducts);
    try {
      window.localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(nextProducts));
    } catch {
      // Ignore storage quota errors gracefully
    }
  };

  const handleSaveOffers = (nextOffers) => {
    setOffers(nextOffers);
    try {
      window.localStorage.setItem(OFFERS_STORAGE_KEY, JSON.stringify(nextOffers));
    } catch {
      // Ignore storage quota errors gracefully
    }
  };

  const handleResetDefaults = () => {
    setProducts(DEFAULT_PRODUCTS);
    setOffers(DEFAULT_OFFERS);
    try {
      window.localStorage.removeItem(PRODUCTS_STORAGE_KEY);
      window.localStorage.removeItem(OFFERS_STORAGE_KEY);
    } catch {
      // Ignore storage errors gracefully
    }
  };

  return (
    <MotionConfig reducedMotion="user">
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
          <ProductsSection products={products} onOpenEditor={setEditorTab} />
          <OffersSection offers={offers} onOpenEditor={setEditorTab} />
          <WhyChooseUs />
          <TestimonialsSection />
          <ContactSection />
        </main>

        <Footer onOpenLegal={setLegalDoc} onOpenEditor={setEditorTab} />
        <WhatsAppFloat />

        <LegalDialog activeDoc={legalDoc} onClose={() => setLegalDoc(null)} />
        {editorTab && (
          <StoreEditorDialog
            key={editorTab}
            openTab={editorTab}
            onClose={() => setEditorTab(null)}
            products={products}
            offers={offers}
            onSaveProducts={handleSaveProducts}
            onSaveOffers={handleSaveOffers}
            onResetDefaults={handleResetDefaults}
          />
        )}
      </div>
    </MotionConfig>
  );
}
