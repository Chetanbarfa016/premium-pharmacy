import { useEffect, useState } from 'react';
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettingsContext,
} from './useSiteSettings';

const SETTINGS_STORAGE_KEY = 'vitalcare_site_settings_v2';

function mergeWithDefaults(parsed) {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_SITE_SETTINGS;
  return {
    brand: { ...DEFAULT_SITE_SETTINGS.brand, ...(parsed.brand || {}) },
    theme: { ...DEFAULT_SITE_SETTINGS.theme, ...(parsed.theme || {}) },
    media: { ...DEFAULT_SITE_SETTINGS.media, ...(parsed.media || {}) },
    contact: {
      ...DEFAULT_SITE_SETTINGS.contact,
      ...(parsed.contact || {}),
      hours: Array.isArray(parsed.contact?.hours)
        ? parsed.contact.hours
        : DEFAULT_SITE_SETTINGS.contact.hours,
      social: Array.isArray(parsed.contact?.social)
        ? parsed.contact.social
        : DEFAULT_SITE_SETTINGS.contact.social,
    },
    services: Array.isArray(parsed.services) ? parsed.services : DEFAULT_SITE_SETTINGS.services,
    products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_SITE_SETTINGS.products,
    offers:
      parsed.offers && parsed.offers.banner && Array.isArray(parsed.offers.campaigns)
        ? parsed.offers
        : DEFAULT_SITE_SETTINGS.offers,
    testimonials: Array.isArray(parsed.testimonials)
      ? parsed.testimonials
      : DEFAULT_SITE_SETTINGS.testimonials,
  };
}

function loadSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw));
    }
    const legacyProducts = window.localStorage.getItem('vitalcare_custom_products_v1');
    const legacyOffers = window.localStorage.getItem('vitalcare_custom_offers_v1');
    if (legacyProducts || legacyOffers) {
      return mergeWithDefaults({
        products: legacyProducts ? JSON.parse(legacyProducts) : undefined,
        offers: legacyOffers ? JSON.parse(legacyOffers) : undefined,
      });
    }
  } catch {
    // Ignore storage errors gracefully
  }
  return DEFAULT_SITE_SETTINGS;
}

function applyThemeCssVariables(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const primary = theme?.primaryColor || '#059669';
  const secondary = theme?.secondaryColor || '#0284c7';
  root.style.setProperty('--brand-primary', primary);
  root.style.setProperty('--brand-secondary', secondary);
}

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings);
  const [storageWarning, setStorageWarning] = useState('');

  useEffect(() => {
    applyThemeCssVariables(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === SETTINGS_STORAGE_KEY && e.newValue) {
        try {
          setSettings(mergeWithDefaults(JSON.parse(e.newValue)));
        } catch {
          // Ignore malformed storage updates
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const persistSettings = (nextSettings) => {
    const normalized = mergeWithDefaults(nextSettings);
    setSettings(normalized);
    setStorageWarning('');
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
      return true;
    } catch {
      setStorageWarning(
        'Browser storage limit reached. Try smaller photos or export your configuration JSON.',
      );
      return false;
    }
  };

  const updateSettings = (updater) => {
    const next = typeof updater === 'function' ? updater(settings) : updater;
    return persistSettings(next);
  };

  const resetAllSettings = () => {
    setSettings(DEFAULT_SITE_SETTINGS);
    setStorageWarning('');
    try {
      window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
      window.localStorage.removeItem('vitalcare_custom_products_v1');
      window.localStorage.removeItem('vitalcare_custom_offers_v1');
    } catch {
      // Ignore storage errors
    }
  };

  const exportConfigJson = () => JSON.stringify(settings, null, 2);

  const importConfigJson = (rawJson) => {
    const parsed = JSON.parse(rawJson);
    return persistSettings(parsed);
  };

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        storageWarning,
        updateSettings,
        resetAllSettings,
        exportConfigJson,
        importConfigJson,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}
