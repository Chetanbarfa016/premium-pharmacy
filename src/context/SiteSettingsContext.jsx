import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettingsContext,
} from './useSiteSettings';

const SETTINGS_STORAGE_KEY = 'vitalcare_site_settings_v2';
const ENQUIRIES_STORAGE_KEY = 'vitalcare_enquiries_v1';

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
    services:
      Array.isArray(parsed.services) && parsed.services.length > 0
        ? parsed.services
        : DEFAULT_SITE_SETTINGS.services,
    products:
      Array.isArray(parsed.products) && parsed.products.length > 0
        ? parsed.products
        : DEFAULT_SITE_SETTINGS.products,
    offers:
      parsed.offers && parsed.offers.banner && Array.isArray(parsed.offers.campaigns)
        ? parsed.offers
        : DEFAULT_SITE_SETTINGS.offers,
    testimonials:
      Array.isArray(parsed.testimonials) && parsed.testimonials.length > 0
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

function loadEnquiries() {
  try {
    const raw = window.localStorage.getItem(ENQUIRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function serviceToRow(srv, idx) {
  return {
    id: srv.id,
    title: srv.title || '',
    icon: srv.icon || 'Pill',
    accent: srv.accent || 'emerald',
    badge: srv.badge || '',
    description: srv.description || '',
    enquiry_text: srv.enquiryText || '',
    sort_order: idx,
  };
}

function rowToService(row) {
  return {
    id: row.id,
    title: row.title || '',
    icon: row.icon || 'Pill',
    accent: row.accent || 'emerald',
    badge: row.badge || '',
    description: row.description || '',
    enquiryText: row.enquiry_text || '',
  };
}

function productToRow(prod, idx) {
  return {
    id: prod.id,
    name: prod.name || '',
    category: prod.category || '',
    badge: prod.badge || '',
    short_description: prod.shortDescription || '',
    image_key: prod.imageKey || 'vitamins',
    custom_image: prod.customImage || '',
    enquiry_prompt: prod.enquiryPrompt || '',
    sort_order: idx,
  };
}

function rowToProduct(row) {
  return {
    id: row.id,
    name: row.name || '',
    category: row.category || '',
    badge: row.badge || '',
    shortDescription: row.short_description || '',
    imageKey: row.image_key || 'vitamins',
    customImage: row.custom_image || '',
    enquiryPrompt: row.enquiry_prompt || '',
  };
}

function testimonialToRow(rev, idx) {
  return {
    id: rev.id,
    is_sample: Boolean(rev.isSample),
    name: rev.name || '',
    role: rev.role || '',
    rating: Number(rev.rating) || 5,
    service_tag: rev.serviceTag || '',
    quote: rev.quote || '',
    sort_order: idx,
  };
}

function rowToTestimonial(row) {
  return {
    id: row.id,
    isSample: Boolean(row.is_sample),
    name: row.name || '',
    role: row.role || '',
    rating: Number(row.rating) || 5,
    serviceTag: row.service_tag || '',
    quote: row.quote || '',
  };
}

function enquiryToRow(enq) {
  return {
    id: enq.id,
    full_name: enq.fullName || '',
    phone: enq.phone || '',
    email: enq.email || '',
    subject: enq.subject || '',
    message: enq.message || '',
    status: enq.status || 'new',
    created_at: enq.createdAt || new Date().toISOString(),
  };
}

function rowToEnquiry(row) {
  return {
    id: row.id,
    fullName: row.full_name || '',
    phone: row.phone || '',
    email: row.email || '',
    subject: row.subject || '',
    message: row.message || '',
    status: row.status || 'new',
    createdAt: row.created_at || new Date().toISOString(),
  };
}

async function syncTableRows(table, rows) {
  if (!supabase) return { ok: false, error: 'Supabase client not configured' };

  const { data: existing, error: fetchErr } = await supabase.from(table).select('id');
  if (fetchErr) return { ok: false, error: fetchErr.message };

  if (rows.length > 0) {
    const { error: upsertErr } = await supabase.from(table).upsert(rows, { onConflict: 'id' });
    if (upsertErr) return { ok: false, error: upsertErr.message };
  }

  const keepIds = new Set(rows.map((r) => r.id));
  const deleteIds = (existing || []).map((r) => r.id).filter((id) => !keepIds.has(id));
  if (deleteIds.length > 0) {
    const { error: delErr } = await supabase.from(table).delete().in('id', deleteIds);
    if (delErr) return { ok: false, error: delErr.message };
  }

  return { ok: true };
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
  const [enquiries, setEnquiries] = useState(loadEnquiries);
  const [storageWarning, setStorageWarning] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);

  useEffect(() => {
    applyThemeCssVariables(settings.theme);
  }, [settings.theme]);

  const writeSettingsCache = (next) => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      setStorageWarning('');
    } catch {
      setStorageWarning(
        'Browser cache limit reached. Cloud storage still keeps all published data safely.',
      );
    }
  };

  const fetchPublicCloudData = useCallback(async () => {
    if (!supabase) return;
    try {
      const [settingsRes, servicesRes, productsRes, testimonialsRes] = await Promise.all([
        supabase
          .from('pharmacy_settings')
          .select('data, updated_at')
          .eq('id', 'default')
          .maybeSingle(),
        supabase.from('pharmacy_services').select('*').order('sort_order', { ascending: true }),
        supabase.from('pharmacy_products').select('*').order('sort_order', { ascending: true }),
        supabase.from('pharmacy_testimonials').select('*').order('sort_order', { ascending: true }),
      ]);

      setSettings((prev) => {
        let next = { ...prev };
        if (!settingsRes.error && settingsRes.data?.data) {
          next = mergeWithDefaults({
            ...next,
            ...settingsRes.data.data,
            services: prev.services,
            products: prev.products,
            testimonials: prev.testimonials,
          });
          if (settingsRes.data.updated_at) {
            setLastSavedAt(new Date(settingsRes.data.updated_at));
          }
        }
        if (!servicesRes.error && Array.isArray(servicesRes.data) && servicesRes.data.length > 0) {
          next.services = servicesRes.data.map(rowToService);
        }
        if (!productsRes.error && Array.isArray(productsRes.data) && productsRes.data.length > 0) {
          next.products = productsRes.data.map(rowToProduct);
        }
        if (
          !testimonialsRes.error &&
          Array.isArray(testimonialsRes.data) &&
          testimonialsRes.data.length > 0
        ) {
          next.testimonials = testimonialsRes.data.map(rowToTestimonial);
        }
        writeSettingsCache(next);
        return next;
      });
    } catch {
      // Keep local cache gracefully if offline or schema not yet created
    }
  }, []);

  const fetchAdminEnquiries = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session) return;

      const { data, error } = await supabase
        .from('pharmacy_enquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        const mapped = data.map(rowToEnquiry);
        setEnquiries(mapped);
        try {
          window.localStorage.setItem(ENQUIRIES_STORAGE_KEY, JSON.stringify(mapped));
        } catch {
          // Ignore quota error
        }
      }
    } catch {
      // Ignore network errors gracefully
    }
  }, []);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      fetchPublicCloudData();
      fetchAdminEnquiries();
    }, 0);

    if (!supabase) {
      return () => window.clearTimeout(initTimer);
    }

    const channel = supabase
      .channel('pharmacy-public-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pharmacy_settings' }, () => {
        fetchPublicCloudData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pharmacy_services' }, () => {
        fetchPublicCloudData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pharmacy_products' }, () => {
        fetchPublicCloudData();
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pharmacy_testimonials' },
        () => {
          fetchPublicCloudData();
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pharmacy_enquiries' },
        () => {
          fetchAdminEnquiries();
        },
      )
      .subscribe();

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        fetchAdminEnquiries();
      }
    });

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchPublicCloudData();
        fetchAdminEnquiries();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const onStorage = (e) => {
      if (e.key === SETTINGS_STORAGE_KEY && e.newValue) {
        try {
          setSettings(mergeWithDefaults(JSON.parse(e.newValue)));
        } catch {
          // Ignore malformed updates
        }
      }
      if (e.key === ENQUIRIES_STORAGE_KEY) {
        setEnquiries(loadEnquiries());
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.clearTimeout(initTimer);
      supabase.removeChannel(channel);
      authSub?.subscription?.unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('storage', onStorage);
    };
  }, [fetchPublicCloudData, fetchAdminEnquiries]);

  const persistEnquiriesLocally = (nextList) => {
    setEnquiries(nextList);
    try {
      window.localStorage.setItem(ENQUIRIES_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore quota error
    }
  };

  const addEnquiry = (entry) => {
    const newEntry = {
      id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      status: 'new',
      fullName: String(entry.fullName || '').trim(),
      phone: String(entry.phone || '').trim(),
      email: String(entry.email || '').trim(),
      subject: String(entry.subject || '').trim(),
      message: String(entry.message || '').trim(),
    };
    persistEnquiriesLocally([newEntry, ...enquiries]);

    if (supabase) {
      supabase
        .from('pharmacy_enquiries')
        .insert(enquiryToRow(newEntry))
        .then(({ error }) => {
          if (error) {
            console.warn('Supabase pharmacy enquiry insert warning:', error.message);
          }
        });
    }

    return newEntry;
  };

  const updateEnquiryStatus = async (id, status) => {
    persistEnquiriesLocally(enquiries.map((e) => (e.id === id ? { ...e, status } : e)));
    if (supabase) {
      await supabase.from('pharmacy_enquiries').update({ status }).eq('id', id);
    }
  };

  const deleteEnquiry = async (id) => {
    persistEnquiriesLocally(enquiries.filter((e) => e.id !== id));
    if (supabase) {
      await supabase.from('pharmacy_enquiries').delete().eq('id', id);
    }
  };

  const clearEnquiries = async () => {
    persistEnquiriesLocally([]);
    if (supabase) {
      await supabase.from('pharmacy_enquiries').delete().neq('id', '');
    }
  };

  const saveAllChanges = async (draftOrUpdater) => {
    const rawNext =
      typeof draftOrUpdater === 'function' ? draftOrUpdater(settings) : draftOrUpdater;
    const normalized = mergeWithDefaults(rawNext);
    setSettings(normalized);
    writeSettingsCache(normalized);

    if (!supabase) {
      return { ok: true, localOnly: true };
    }

    setIsCloudSyncing(true);
    setSaveError('');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session) {
        const msg = 'Please sign in as Admin to publish changes to cloud.';
        setSaveError(msg);
        setIsCloudSyncing(false);
        return { ok: false, error: msg };
      }

      const settingsPayload = {
        brand: normalized.brand,
        theme: normalized.theme,
        media: normalized.media,
        contact: normalized.contact,
        offers: normalized.offers,
      };

      const { error: settingsErr } = await supabase.from('pharmacy_settings').upsert(
        {
          id: 'default',
          data: settingsPayload,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' },
      );
      if (settingsErr) {
        setSaveError(settingsErr.message);
        setIsCloudSyncing(false);
        return { ok: false, error: settingsErr.message };
      }

      const srvRes = await syncTableRows(
        'pharmacy_services',
        normalized.services.map(serviceToRow),
      );
      if (!srvRes.ok) {
        setSaveError(srvRes.error);
        setIsCloudSyncing(false);
        return srvRes;
      }

      const prodRes = await syncTableRows(
        'pharmacy_products',
        normalized.products.map(productToRow),
      );
      if (!prodRes.ok) {
        setSaveError(prodRes.error);
        setIsCloudSyncing(false);
        return prodRes;
      }

      const revRes = await syncTableRows(
        'pharmacy_testimonials',
        normalized.testimonials.map(testimonialToRow),
      );
      if (!revRes.ok) {
        setSaveError(revRes.error);
        setIsCloudSyncing(false);
        return revRes;
      }

      const now = new Date();
      setLastSavedAt(now);
      setIsCloudSyncing(false);
      return { ok: true, savedAt: now };
    } catch (err) {
      const msg = err?.message || 'Cloud sync failed';
      setSaveError(msg);
      setIsCloudSyncing(false);
      return { ok: false, error: msg };
    }
  };

  const updateSettings = (updater) => saveAllChanges(updater);

  const resetAllSettings = async () => {
    try {
      window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
      window.localStorage.removeItem('vitalcare_custom_products_v1');
      window.localStorage.removeItem('vitalcare_custom_offers_v1');
    } catch {
      // Ignore storage errors
    }
    return saveAllChanges(DEFAULT_SITE_SETTINGS);
  };

  const exportConfigJson = () => JSON.stringify(settings, null, 2);

  const importConfigJson = (rawJson) => {
    const parsed = JSON.parse(rawJson);
    return saveAllChanges(parsed);
  };

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        enquiries,
        storageWarning,
        saveError,
        isCloudSyncing,
        lastSavedAt,
        updateSettings,
        saveAllChanges,
        resetAllSettings,
        exportConfigJson,
        importConfigJson,
        addEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        clearEnquiries,
        refreshFromCloud: fetchPublicCloudData,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}
