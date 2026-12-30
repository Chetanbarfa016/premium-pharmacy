import { createContext, useContext } from 'react';
import { DEFAULT_OFFERS, DEFAULT_PRODUCTS } from '../data/defaultCatalog';
import { SERVICES } from '../data/services';
import { STORE_CONFIG } from '../data/storeConfig';
import { SAMPLE_TESTIMONIALS } from '../data/testimonials';

export const THEME_PRESETS = [
  {
    id: 'emerald-sky',
    nameEn: 'Emerald & Sky (Default)',
    nameHi: 'एमराल्ड और स्काई (डिफ़ॉल्ट)',
    primary: '#059669',
    secondary: '#0284c7',
  },
  {
    id: 'royal-sapphire',
    nameEn: 'Royal Sapphire & Indigo',
    nameHi: 'रॉयल सफ़ायर और इंडिगो',
    primary: '#2563eb',
    secondary: '#4f46e5',
  },
  {
    id: 'ayurveda-forest',
    nameEn: 'Forest Teal & Amber Gold',
    nameHi: 'फ़ॉरेस्ट टील और एम्बर गोल्ड',
    primary: '#0d9488',
    secondary: '#d97706',
  },
  {
    id: 'rose-care',
    nameEn: 'Wellness Rose & Plum',
    nameHi: 'वेलनेस रोज़ और प्लम',
    primary: '#e11d48',
    secondary: '#7c3aed',
  },
  {
    id: 'clinical-cyan',
    nameEn: 'Clinical Cyan & Slate',
    nameHi: 'क्लिनिकल सियान और स्लेट',
    primary: '#0891b2',
    secondary: '#0f766e',
  },
];

export const DEFAULT_SITE_SETTINGS = {
  brand: {
    brandName: '',
    brandSuffix: '',
    subtag: '',
    logoUrl: '',
    heroBadge: '',
    heroHeadingStart: '',
    heroHeadingAccent: '',
    heroSubtitle: '',
    heroDescription: '',
    aboutHeading: '',
    aboutDescription: '',
    missionTitle: '',
    missionDesc: '',
    visionTitle: '',
    visionDesc: '',
  },
  theme: {
    presetId: 'emerald-sky',
    primaryColor: '#059669',
    secondaryColor: '#0284c7',
  },
  media: {
    heroImage: '',
    aboutImage: '',
  },
  contact: {
    whatsappBusinessNumber: STORE_CONFIG.whatsappBusinessNumber,
    displayPhone: STORE_CONFIG.displayPhone,
    email: STORE_CONFIG.email,
    addressLine1: STORE_CONFIG.address.line1,
    addressLine2: STORE_CONFIG.address.line2,
    directionsUrl: STORE_CONFIG.address.directionsUrl,
    embedQuery: STORE_CONFIG.address.embedQuery,
    mapLatitude: STORE_CONFIG.address.mapLatitude,
    mapLongitude: STORE_CONFIG.address.mapLongitude,
    mapZoom: STORE_CONFIG.address.mapZoom,
    hours: STORE_CONFIG.hours,
    social: STORE_CONFIG.social,
    footerBio: '',
  },
  services: SERVICES,
  products: DEFAULT_PRODUCTS,
  offers: DEFAULT_OFFERS,
  testimonials: SAMPLE_TESTIMONIALS,
};

export const SiteSettingsContext = createContext(null);

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) throw new Error('useSiteSettings must be used within SiteSettingsProvider');
  return ctx;
}
