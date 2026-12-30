import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Cloud,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Inbox,
  Layers,
  LocateFixed,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Navigation,
  Palette,
  Phone,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Star,
  Store,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import aboutPharmacyImg from '../assets/images/about-pharmacy.jpg';
import heroPharmacyImg from '../assets/images/hero-pharmacy.jpg';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/useLanguage';
import { THEME_PRESETS, useSiteSettings } from '../context/useSiteSettings';
import { useTheme } from '../context/useTheme';
import { getProductImage } from '../data/imageMap';
import { buildMapUrls, buildWhatsAppUrl, parseGoogleMapsInput } from '../data/storeConfig';
import { supabase } from '../lib/supabaseClient';
import { uploadPharmacyImage } from '../utils/imageUtils';

const IMAGE_KEYS = [
  { value: 'prescription', en: 'Prescription Care', hi: 'प्रिस्क्रिप्शन केयर' },
  { value: 'otc', en: 'OTC & First Aid', hi: 'ओटीसी व फ़र्स्ट एड' },
  { value: 'vitamins', en: 'Vitamins & Supplements', hi: 'विटामिन व सप्लीमेंट्स' },
  { value: 'personalCare', en: 'Personal Care', hi: 'पर्सनल केयर' },
  { value: 'babyCare', en: 'Baby Care', hi: 'बेबी केयर' },
  { value: 'equipment', en: 'Healthcare Equipment', hi: 'हेल्थकेयर उपकरण' },
];

const TABS = [
  { id: 'enquiries', icon: Inbox, en: 'Enquiries', hi: 'पूछताछ' },
  { id: 'brand', icon: Store, en: 'Brand & Logo', hi: 'ब्रांड व लोगो' },
  { id: 'theme', icon: Palette, en: 'Theme & Colors', hi: 'थीम व रंग' },
  { id: 'photos', icon: ImageIcon, en: 'Photos', hi: 'फ़ोटो' },
  { id: 'contact', icon: MapPin, en: 'Contact & Map', hi: 'संपर्क व मैप' },
  { id: 'products', icon: Layers, en: 'Products', hi: 'उत्पाद' },
  { id: 'offers', icon: Sparkles, en: 'Services & Offers', hi: 'सेवाएँ व ऑफ़र' },
  { id: 'backup', icon: Star, en: 'Reviews & Backup', hi: 'रिव्यू व बैकअप' },
];

const inputCls =
  'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white';
const labelCls = 'flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300';

export default function AdminPortal({ onExitAdmin }) {
  const { lang, setLang } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const {
    settings,
    enquiries,
    storageWarning,
    saveError,
    isCloudSyncing,
    lastSavedAt,
    saveAllChanges,
    resetAllSettings,
    exportConfigJson,
    importConfigJson,
    updateEnquiryStatus,
    deleteEnquiry,
    clearEnquiries,
  } = useSiteSettings();

  const isHi = lang === 'hi';

  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('enquiries');
  const [draftState, setDraftState] = useState(null);
  const [uploadingSlot, setUploadingSlot] = useState('');
  const [toast, setToast] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Map Studio state
  const [smartMapInput, setSmartMapInput] = useState('');
  const [locatingGps, setLocatingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data?.session || null);
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const draft = draftState ?? settings;
  const hasUnsavedChanges = draftState !== null;
  const newEnquiryCount = enquiries.filter((e) => e.status === 'new').length;
  const mapUrls = buildMapUrls(draft.contact);

  const mutateDraft = (updater) => {
    setDraftState((prev) => {
      const base = prev ?? structuredClone(settings);
      return typeof updater === 'function' ? updater(base) : updater;
    });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) {
      setLoginError('Supabase client is not configured.');
      return;
    }

    setLoginError('');
    setLoginSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error || !data?.session) {
        setLoginError(
          error?.message ||
            (isHi ? 'गलत ईमेल या पासवर्ड। कृपया पुनः प्रयास करें।' : 'Invalid email or password.'),
        );
        setLoginSubmitting(false);
        return;
      }

      setSession(data.session);
      setLoginSubmitting(false);
    } catch (err) {
      setLoginError(err?.message || 'Sign in failed.');
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setLoginPassword('');
  };

  const setBrandField = (field, value) => {
    mutateDraft((prev) => ({
      ...prev,
      brand: { ...prev.brand, [field]: value },
    }));
  };

  const setThemeColors = (primaryColor, secondaryColor, presetId = 'custom') => {
    mutateDraft((prev) => ({
      ...prev,
      theme: { presetId, primaryColor, secondaryColor },
    }));
  };

  const setMediaField = (field, value) => {
    mutateDraft((prev) => ({
      ...prev,
      media: { ...prev.media, [field]: value },
    }));
  };

  const setContactField = (field, value) => {
    mutateDraft((prev) => ({
      ...prev,
      contact: { ...prev.contact, [field]: value },
    }));
  };

  const handleCloudImageUpload = async (file, slotName, folder, onSuccess, resizeOpts) => {
    if (!file) return;
    setErrorMsg('');
    setUploadingSlot(slotName);
    try {
      const cloudUrl = await uploadPharmacyImage(file, folder, resizeOpts);
      onSuccess(cloudUrl);
      setToast({
        type: 'success',
        text: isHi
          ? 'फ़ोटो क्लाउड पर अपलोड हो गई — लाइव करने के लिए "Save & Publish Live" दबाएँ।'
          : 'Photo uploaded to cloud — click "Save & Publish Live" to publish.',
      });
    } catch (err) {
      setErrorMsg(err.message || 'Image upload failed.');
    } finally {
      setUploadingSlot('');
    }
  };

  const handleSave = async () => {
    const res = await saveAllChanges(draft);
    if (res.ok) {
      setDraftState(null);
      setToast({
        type: 'success',
        text: isHi
          ? 'सभी बदलाव Supabase क्लाउड डेटाबेस पर लाइव सेव हो गए!'
          : 'All changes published live to Supabase cloud database!',
      });
    } else {
      setToast({
        type: 'error',
        text: res.error || (isHi ? 'क्लाउड सेव विफल रहा।' : 'Failed to publish to cloud.'),
      });
    }
  };

  const handleExport = async () => {
    await saveAllChanges(draft);
    setDraftState(null);
    const json = exportConfigJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pharmacy-website-config.json';
    a.click();
    URL.revokeObjectURL(url);
    setToast({
      type: 'success',
      text: isHi ? 'कॉन्फ़िग JSON फ़ाइल डाउनलोड हो गई।' : 'Configuration JSON exported.',
    });
  };

  const handleImport = async (file) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const text = await file.text();
      const res = await importConfigJson(text);
      setDraftState(null);
      setToast({
        type: res.ok ? 'success' : 'error',
        text: res.ok
          ? isHi
            ? 'कॉन्फ़िग इम्पोर्ट होकर क्लाउड पर सेव हो गया!'
            : 'Configuration imported and synced to cloud!'
          : res.error,
      });
    } catch {
      setErrorMsg(
        isHi ? 'अमान्य JSON फ़ाइल। कृपया सही बैकअप फ़ाइल चुनें।' : 'Invalid JSON backup file.',
      );
    }
  };

  const handleResetAll = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const res = await resetAllSettings();
    setConfirmReset(false);
    setDraftState(null);
    setToast({
      type: res.ok ? 'success' : 'error',
      text: res.ok
        ? isHi
          ? 'सभी सेटिंग्स डिफ़ॉल्ट पर रीसेट हो गई हैं।'
          : 'All settings reset to defaults.'
        : res.error,
    });
  };

  const handleApplySmartMap = () => {
    const parsed = parseGoogleMapsInput(smartMapInput);
    if (!parsed) return;
    setGpsError('');
    if (parsed.lat && parsed.lng) {
      mutateDraft((prev) => ({
        ...prev,
        contact: {
          ...prev.contact,
          mapLatitude: parsed.lat,
          mapLongitude: parsed.lng,
          mapZoom: parsed.zoom || prev.contact.mapZoom || 15,
          directionsUrl:
            parsed.linkUrl || `https://maps.google.com/?q=${parsed.lat},${parsed.lng}`,
        },
      }));
    } else if (parsed.query) {
      mutateDraft((prev) => ({
        ...prev,
        contact: {
          ...prev.contact,
          embedQuery: parsed.query,
          mapLatitude: '',
          mapLongitude: '',
          directionsUrl:
            parsed.linkUrl || `https://maps.google.com/?q=${encodeURIComponent(parsed.query)}`,
        },
      }));
    }
    setSmartMapInput('');
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError(isHi ? 'इस डिवाइस में GPS उपलब्ध नहीं है।' : 'GPS location not supported.');
      return;
    }
    setGpsError('');
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        mutateDraft((prev) => ({
          ...prev,
          contact: {
            ...prev.contact,
            mapLatitude: lat,
            mapLongitude: lng,
            mapZoom: 16,
            directionsUrl: `https://maps.google.com/?q=${lat},${lng}`,
          },
        }));
        setLocatingGps(false);
      },
      () => {
        setGpsError(
          isHi
            ? 'लोकेशन अनुमति अस्वीकार हुई। कृपया मैन्युअल लिंक पेस्ट करें।'
            : 'Location permission denied. Please paste a Google Maps link instead.',
        );
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleSyncMapFromAddress = () => {
    const addr = [draft.contact.addressLine1, draft.contact.addressLine2]
      .filter(Boolean)
      .join(', ')
      .trim();
    if (!addr) return;
    setGpsError('');
    mutateDraft((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        embedQuery: addr,
        mapLatitude: '',
        mapLongitude: '',
        directionsUrl: `https://maps.google.com/?q=${encodeURIComponent(addr)}`,
      },
    }));
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500 dark:bg-[#07101d] dark:text-slate-400">
        {isHi ? 'एडमिन कंसोल लोड हो रहा है…' : 'Loading Admin Console…'}
      </div>
    );
  }

  // ==================== SUPABASE AUTH LOGIN SCREEN ====================
  if (!session) {
    return (
      <div className="relative flex min-h-screen flex-col justify-between bg-gradient-to-br from-sky-50 via-white to-emerald-50 px-4 py-8 transition-colors duration-300 dark:from-[#060f1d] dark:via-[#07101d] dark:to-[#071a22]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {isHi ? 'वेबसाइट पर वापस जाएँ' : 'Back to Storefront'}
          </button>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  lang === 'en'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  lang === 'hi'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                हिन्दी
              </button>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <main className="mx-auto my-8 w-full max-w-md">
          <div className="premium-card-ring rounded-3xl border border-slate-200/90 bg-white p-8 dark:border-slate-800 dark:bg-[#0d1829]">
            <div className="flex flex-col items-center text-center">
              <BrandLogo />
              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300">
                <Lock className="h-3 w-3" aria-hidden="true" />
                {isHi ? 'Supabase क्लाउड एडमिन लॉगिन' : 'Supabase Cloud Admin Login'}
              </span>
              <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
                {isHi ? 'एडमिन पैनल लॉगिन' : 'Admin Panel Sign In'}
              </h1>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {isHi
                  ? 'वेबसाइट सेटिंग्स, फ़ोटो और ग्राहक पूछताछ मैनेज करने के लिए अपने Supabase एडमिन ईमेल व पासवर्ड से लॉगिन करें।'
                  : 'Sign in with your Supabase Admin email and password to sync changes across all devices.'}
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="mt-5 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <label className={labelCls}>
                {isHi ? 'एडमिन ईमेल (Admin Email)' : 'Admin Email'}
                <input
                  type="email"
                  required
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    setLoginError('');
                  }}
                  placeholder="admin@yourpharmacy.com"
                  className={inputCls}
                />
              </label>

              <label className={labelCls}>
                {isHi ? 'पासवर्ड (Password)' : 'Password'}
                <div className="relative mt-1">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      setLoginError('');
                    }}
                    placeholder={isHi ? 'पासवर्ड डालें' : 'Enter password'}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-11 pl-3.5 text-sm font-normal text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={loginSubmitting}
                className="brand-gradient-bg mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {loginSubmitting
                  ? isHi
                    ? 'लॉगिन हो रहा है...'
                    : 'Signing In...'
                  : isHi
                    ? 'लॉगिन करें'
                    : 'Sign In to Admin Panel'}
              </button>
            </form>
          </div>
        </main>

        <p className="text-center text-xs text-slate-400">
          {isHi ? 'Supabase क्लाउड सिंक • प्राइवेट एडमिन डैशबोर्ड' : 'Supabase Cloud Sync • Private Admin Portal'}
        </p>
      </div>
    );
  }

  const savedLabel = lastSavedAt
    ? `${isHi ? 'क्लाउड सेव' : 'Cloud synced'} ${lastSavedAt.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    : isHi
      ? 'क्लाउड सिंक सक्रिय'
      : 'Cloud Sync Ready';

  // ==================== AUTHENTICATED ADMIN DASHBOARD ====================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors duration-300 dark:bg-[#07101d] dark:text-slate-100">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xl dark:border-slate-800 dark:bg-[#0b1628]/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            {saveError ? (
              <span className="hidden items-center gap-1.5 rounded-full bg-rose-500/12 px-3 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300 md:inline-flex">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="max-w-xs truncate">{saveError}</span>
              </span>
            ) : hasUnsavedChanges ? (
              <span className="hidden items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300 md:inline-flex">
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" aria-hidden="true" />
                {isHi ? 'बिना सेव किए बदलाव हैं' : 'Unsaved changes'}
              </span>
            ) : (
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300 md:inline-flex">
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                {savedLabel}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isCloudSyncing}
              onClick={handleSave}
              className={`brand-gradient-bg inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:opacity-95 disabled:opacity-60 ${
                hasUnsavedChanges ? 'ring-2 ring-amber-400/60' : ''
              }`}
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isCloudSyncing
                  ? isHi
                    ? 'सेव हो रहा है…'
                    : 'Publishing…'
                  : isHi
                    ? 'सेव और लाइव करें'
                    : 'Save & Publish Live'}
              </span>
            </button>

            <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  lang === 'en'
                    ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-900 dark:text-emerald-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  lang === 'hi'
                    ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-900 dark:text-emerald-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {isHi ? 'वेबसाइट देखें' : 'View Website'}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {isHi ? 'लॉगआउट' : 'Logout'}
            </button>
          </div>
        </div>

        {/* Horizontally scrollable Tablist */}
        <div className="border-t border-slate-100 bg-slate-50/80 dark:border-slate-800/80 dark:bg-slate-900/50">
          <div
            role="tablist"
            aria-label={isHi ? 'एडमिन पैनल अनुभाग' : 'Admin panel sections'}
            className="mx-auto flex max-w-7xl overflow-x-auto px-4 sm:px-6"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`admin-tab-${tab.id}`}
                  aria-selected={selected}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setConfirmReset(false);
                  }}
                  className={`relative flex flex-none items-center gap-2 px-4 py-3.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 sm:text-sm ${
                    selected
                      ? 'brand-primary-text border-b-[3px] border-current'
                      : 'border-b-[3px] border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{isHi ? tab.hi : tab.en}</span>
                  {tab.id === 'enquiries' && newEnquiryCount > 0 && (
                    <span className="brand-primary-bg inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white">
                      {newEnquiryCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {(errorMsg || storageWarning || saveError) && (
          <div className="mb-6 space-y-2 rounded-2xl border border-rose-200 bg-rose-50/90 px-5 py-3.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
            <p className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg || saveError || storageWarning}</span>
            </p>
          </div>
        )}

        {/* TAB 0: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div role="tabpanel" aria-labelledby="admin-tab-enquiries" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1829]">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {isHi
                    ? `ग्राहक पूछताछ (Enquiries — कुल ${enquiries.length})`
                    : `Customer Enquiries (${enquiries.length} Total)`}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {isHi
                    ? 'किसी भी मोबाइल या कंप्यूटर से Contact Us फ़ॉर्म भरने पर पूछताछ रियल-टाइम में यहाँ दिखाई देती हैं।'
                    : 'Enquiries submitted from any customer device sync live here via Supabase Realtime.'}
                </p>
              </div>
              {enquiries.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        isHi
                          ? 'क्या आप वाकई सभी पूछताछ हटाना चाहते हैं?'
                          : 'Are you sure you want to delete all enquiries?',
                      )
                    ) {
                      clearEnquiries();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {isHi ? 'सभी हटाएँ' : 'Clear All'}
                </button>
              )}
            </div>

            {enquiries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#0d1829]">
                <Inbox
                  className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600"
                  aria-hidden="true"
                />
                <p className="mt-3 font-display text-base font-semibold text-slate-800 dark:text-white">
                  {isHi ? 'अभी कोई पूछताछ नहीं आई है' : 'No enquiries yet'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {isHi
                    ? 'जब कोई ग्राहक Contact फ़ॉर्म भरेगा, तो उसका नाम, नंबर, विषय और संदेश यहाँ दिखेगा।'
                    : 'When a visitor submits the Contact Us form, their name, phone, topic, and message will appear here.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {enquiries.map((item) => {
                  const dateText = new Date(item.createdAt).toLocaleString();
                  const replyMsg = `Hello ${item.fullName}, thank you for your enquiry (${item.subject}) at ${settings.brand.brandName || 'our pharmacy'}.`;
                  const customerDigits = String(item.phone || '').replace(/\D/g, '');

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0d1829]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                              {item.fullName}
                            </h3>
                            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                              {item.subject}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                item.status === 'new'
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : item.status === 'contacted'
                                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                              }`}
                            >
                              {item.status.toUpperCase()}
                            </span>
                          </div>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{dateText}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label="Update enquiry status"
                            value={item.status}
                            onChange={(e) => updateEnquiryStatus(item.id, e.target.value)}
                            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                          >
                            <option value="new">{isHi ? 'नया (New)' : 'New'}</option>
                            <option value="contacted">
                              {isHi ? 'संपर्क किया (Contacted)' : 'Contacted'}
                            </option>
                            <option value="resolved">{isHi ? 'पूर्ण (Resolved)' : 'Resolved'}</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => deleteEnquiry(item.id)}
                            aria-label="Delete enquiry"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
                        {item.message}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                        <a
                          href={`tel:${item.phone.replace(/[^+\d]/g, '')}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                        >
                          <Phone className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                          {item.phone}
                        </a>
                        {item.email && (
                          <a
                            href={`mailto:${item.email}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                          >
                            <Mail className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                            {item.email}
                          </a>
                        )}
                        {customerDigits.length >= 7 && (
                          <a
                            href={buildWhatsAppUrl(replyMsg, customerDigits)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="brand-primary-bg inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold text-white hover:opacity-90"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            {isHi ? 'ग्राहक को WhatsApp पर जवाब दें' : 'Reply on WhatsApp'}
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 1: BRAND & LOGO */}
        {activeTab === 'brand' && (
          <div role="tabpanel" aria-labelledby="admin-tab-brand" className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1829]">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'मेडिकल स्टोर का नाम और लोगो' : 'Medical Store Name & Logo'}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <label className={labelCls}>
                  {isHi ? 'स्टोर का मुख्य नाम' : 'Store Main Name'}
                  <input
                    type="text"
                    placeholder="e.g., Sharma / Apollo"
                    value={draft.brand.brandName}
                    onChange={(e) => setBrandField('brandName', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'नाम का दूसरा भाग (Suffix)' : 'Name Suffix (Optional)'}
                  <input
                    type="text"
                    placeholder="e.g., Medical Store / Pharmacy"
                    value={draft.brand.brandSuffix}
                    onChange={(e) => setBrandField('brandSuffix', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'छोटी टैगलाइन (Subtag)' : 'Brand Subtag'}
                  <input
                    type="text"
                    placeholder="e.g., Care & Wellness"
                    value={draft.brand.subtag}
                    onChange={(e) => setBrandField('subtag', e.target.value)}
                    className={inputCls}
                  />
                </label>
              </div>

              <div className="mt-5 grid items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/60 sm:grid-cols-12">
                <div className="flex items-center gap-3 sm:col-span-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950">
                    {draft.brand.logoUrl ? (
                      <img
                        src={draft.brand.logoUrl}
                        alt="Custom Logo Preview"
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <span
                        className="flex h-full w-full items-center justify-center text-xl font-bold text-white"
                        style={{
                          backgroundImage: `linear-gradient(135deg, ${draft.theme.primaryColor}, ${draft.theme.secondaryColor})`,
                        }}
                      >
                        +
                      </span>
                    )}
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {isHi ? 'कस्टम लोगो' : 'Custom Logo'}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {isHi ? 'क्लाउड स्टोरेज में अपलोड होगा' : 'Uploads to Cloud Storage'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:col-span-8">
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    {uploadingSlot === 'logo'
                      ? isHi
                        ? 'अपलोड हो रहा है…'
                        : 'Uploading…'
                      : isHi
                        ? 'लोगो अपलोड करें'
                        : 'Upload Logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="visually-hidden"
                      onChange={(e) =>
                        handleCloudImageUpload(
                          e.target.files?.[0],
                          'logo',
                          'brand',
                          (url) => setBrandField('logoUrl', url),
                          { maxWidth: 420, maxHeight: 420, quality: 0.88 },
                        )
                      }
                    />
                  </label>
                  <input
                    type="url"
                    placeholder={
                      isHi ? 'या लोगो इमेज URL पेस्ट करें...' : 'Or paste logo image URL...'
                    }
                    value={draft.brand.logoUrl}
                    onChange={(e) => setBrandField('logoUrl', e.target.value)}
                    className="min-w-[180px] flex-1 rounded-full border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  {draft.brand.logoUrl && (
                    <button
                      type="button"
                      onClick={() => setBrandField('logoUrl', '')}
                      className="rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                    >
                      {isHi ? 'हटाएँ' : 'Reset'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1829]">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'हीरो सेक्शन टेक्स्ट' : 'Hero Section Text'}
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>
                  {isHi ? 'शीर्ष बैज' : 'Top Welcome Badge'}
                  <input
                    type="text"
                    value={draft.brand.heroBadge}
                    onChange={(e) => setBrandField('heroBadge', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'सबटाइटल' : 'Hero Subtitle'}
                  <input
                    type="text"
                    value={draft.brand.heroSubtitle}
                    onChange={(e) => setBrandField('heroSubtitle', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'मुख्य शीर्षक (पहला भाग)' : 'Headline Start'}
                  <input
                    type="text"
                    value={draft.brand.heroHeadingStart}
                    onChange={(e) => setBrandField('heroHeadingStart', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'मुख्य शीर्षक (रंगीन भाग)' : 'Headline Highlight'}
                  <input
                    type="text"
                    value={draft.brand.heroHeadingAccent}
                    onChange={(e) => setBrandField('heroHeadingAccent', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={`${labelCls} sm:col-span-2`}>
                  {isHi ? 'हीरो विवरण' : 'Hero Description'}
                  <textarea
                    rows={2}
                    value={draft.brand.heroDescription}
                    onChange={(e) => setBrandField('heroDescription', e.target.value)}
                    className={inputCls}
                  />
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1829]">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'हमारे बारे में (About Us) टेक्स्ट' : 'About Us Section Text'}
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={`${labelCls} sm:col-span-2`}>
                  {isHi ? 'अबाउट शीर्षक' : 'About Heading'}
                  <input
                    type="text"
                    value={draft.brand.aboutHeading}
                    onChange={(e) => setBrandField('aboutHeading', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={`${labelCls} sm:col-span-2`}>
                  {isHi ? 'अबाउट विवरण' : 'About Description'}
                  <textarea
                    rows={2}
                    value={draft.brand.aboutDescription}
                    onChange={(e) => setBrandField('aboutDescription', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'मिशन शीर्षक' : 'Mission Title'}
                  <input
                    type="text"
                    value={draft.brand.missionTitle}
                    onChange={(e) => setBrandField('missionTitle', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'विज़न शीर्षक' : 'Vision Title'}
                  <input
                    type="text"
                    value={draft.brand.visionTitle}
                    onChange={(e) => setBrandField('visionTitle', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'मिशन विवरण' : 'Mission Description'}
                  <textarea
                    rows={2}
                    value={draft.brand.missionDesc}
                    onChange={(e) => setBrandField('missionDesc', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'विज़न विवरण' : 'Vision Description'}
                  <textarea
                    rows={2}
                    value={draft.brand.visionDesc}
                    onChange={(e) => setBrandField('visionDesc', e.target.value)}
                    className={inputCls}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: THEME & COLORS */}
        {activeTab === 'theme' && (
          <div role="tabpanel" aria-labelledby="admin-tab-theme" className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1829]">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'प्रीमियम कलर थीम चुनें' : 'Select Luxury Color Preset'}
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {THEME_PRESETS.map((preset) => {
                  const active =
                    draft.theme.primaryColor.toLowerCase() === preset.primary.toLowerCase() &&
                    draft.theme.secondaryColor.toLowerCase() === preset.secondary.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setThemeColors(preset.primary, preset.secondary, preset.id)}
                      className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-sky-500 bg-sky-50/40 ring-2 ring-sky-500/30 dark:bg-slate-950'
                          : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950/70'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {isHi ? preset.nameHi : preset.nameEn}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {preset.primary} · {preset.secondary}
                        </p>
                      </div>
                      <span className="flex items-center -space-x-1.5">
                        <span
                          className="h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-900"
                          style={{ backgroundColor: preset.primary }}
                        />
                        <span
                          className="h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-900"
                          style={{ backgroundColor: preset.secondary }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 sm:grid-cols-2">
                <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-950">
                  <div>
                    <span className="block text-xs font-bold text-slate-800 dark:text-white">
                      {isHi ? 'प्राइमरी ब्रांड रंग' : 'Primary Brand Color'}
                    </span>
                    <span className="text-[11px] text-slate-500">{draft.theme.primaryColor}</span>
                  </div>
                  <input
                    type="color"
                    value={draft.theme.primaryColor}
                    onChange={(e) =>
                      setThemeColors(e.target.value, draft.theme.secondaryColor, 'custom')
                    }
                    className="h-10 w-14 cursor-pointer rounded-lg border-0 bg-transparent"
                  />
                </label>

                <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-950">
                  <div>
                    <span className="block text-xs font-bold text-slate-800 dark:text-white">
                      {isHi ? 'सेकेंडरी एक्सेंट रंग' : 'Secondary Accent Color'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {draft.theme.secondaryColor}
                    </span>
                  </div>
                  <input
                    type="color"
                    value={draft.theme.secondaryColor}
                    onChange={(e) =>
                      setThemeColors(draft.theme.primaryColor, e.target.value, 'custom')
                    }
                    className="h-10 w-14 cursor-pointer rounded-lg border-0 bg-transparent"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PHOTOS */}
        {activeTab === 'photos' && (
          <div role="tabpanel" aria-labelledby="admin-tab-photos" className="space-y-6">
            {[
              {
                key: 'heroImage',
                title: isHi ? 'मुख्य हीरो फ़ोटो (Hero Photo)' : 'Hero Main Store Photo',
                fallback: heroPharmacyImg,
              },
              {
                key: 'aboutImage',
                title: isHi ? 'हमारे बारे में फ़ोटो (About Photo)' : 'About Us Section Photo',
                fallback: aboutPharmacyImg,
              },
            ].map((slot) => (
              <div
                key={slot.key}
                className="grid items-center gap-5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1829] sm:grid-cols-12"
              >
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 sm:col-span-4">
                  <img
                    src={draft.media[slot.key] || slot.fallback}
                    alt={slot.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="space-y-3 sm:col-span-8">
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {slot.title}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {uploadingSlot === slot.key
                        ? isHi
                          ? 'अपलोड हो रहा है…'
                          : 'Uploading…'
                        : isHi
                          ? 'क्लाउड पर अपलोड करें'
                          : 'Upload to Cloud'}
                      <input
                        type="file"
                        accept="image/*"
                        className="visually-hidden"
                        onChange={(e) =>
                          handleCloudImageUpload(
                            e.target.files?.[0],
                            slot.key,
                            'storefront',
                            (url) => setMediaField(slot.key, url),
                          )
                        }
                      />
                    </label>
                    {draft.media[slot.key] && (
                      <button
                        type="button"
                        onClick={() => setMediaField(slot.key, '')}
                        className="rounded-full border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                      >
                        {isHi ? 'डिफ़ॉल्ट फ़ोटो वापस लाएँ' : 'Reset to Default'}
                      </button>
                    )}
                  </div>
                  <label className={labelCls}>
                    {isHi ? 'या इमेज URL पेस्ट करें' : 'Or Paste Direct Image URL'}
                    <input
                      type="url"
                      placeholder="https://..."
                      value={draft.media[slot.key]}
                      onChange={(e) => setMediaField(slot.key, e.target.value)}
                      className={inputCls}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: CONTACT, HOURS & MAP LOCATION STUDIO */}
        {activeTab === 'contact' && (
          <div role="tabpanel" aria-labelledby="admin-tab-contact" className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1829]">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'WhatsApp, फ़ोन, ईमेल और पता' : 'WhatsApp, Phone, Email & Address'}
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>
                  {isHi ? 'WhatsApp नंबर (बिना +)' : 'WhatsApp Number (digits only)'}
                  <input
                    type="text"
                    value={draft.contact.whatsappBusinessNumber}
                    onChange={(e) => setContactField('whatsappBusinessNumber', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'डिस्प्ले फ़ोन नंबर' : 'Display Phone Number'}
                  <input
                    type="text"
                    value={draft.contact.displayPhone}
                    onChange={(e) => setContactField('displayPhone', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'ईमेल पता' : 'Email Address'}
                  <input
                    type="email"
                    value={draft.contact.email}
                    onChange={(e) => setContactField('email', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'पता लाइन 1' : 'Address Line 1'}
                  <input
                    type="text"
                    value={draft.contact.addressLine1}
                    onChange={(e) => setContactField('addressLine1', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={`${labelCls} sm:col-span-2`}>
                  {isHi ? 'पता लाइन 2' : 'Address Line 2'}
                  <input
                    type="text"
                    value={draft.contact.addressLine2}
                    onChange={(e) => setContactField('addressLine2', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={`${labelCls} sm:col-span-2`}>
                  {isHi ? 'फ़ुटर बायो (वैकल्पिक)' : 'Footer Bio (Optional)'}
                  <textarea
                    rows={2}
                    value={draft.contact.footerBio}
                    onChange={(e) => setContactField('footerBio', e.target.value)}
                    className={inputCls}
                  />
                </label>
              </div>
            </div>

            {/* Map Location Studio */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1829]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {isHi ? 'स्टोर मैप लोकेशन स्टूडियो' : 'Store Map Location Studio'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isHi
                      ? 'Google Maps लिंक/कोऑर्डिनेट्स पेस्ट करें या GPS से अपनी दुकान पिन करें।'
                      : 'Paste any Google Maps link/coordinates or pin your shop via GPS.'}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {mapUrls.hasValidCoords
                    ? `GPS: ${draft.contact.mapLatitude}, ${draft.contact.mapLongitude}`
                    : mapUrls.queryTerm}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={smartMapInput}
                  onChange={(e) => setSmartMapInput(e.target.value)}
                  placeholder={
                    isHi
                      ? 'Google Maps लिंक, <iframe> या "26.9124, 75.7873" पेस्ट करें…'
                      : 'Paste Google Maps URL, <iframe>, or "26.9124, 75.7873"…'
                  }
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleApplySmartMap}
                  className="brand-primary-bg inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {isHi ? 'मैप लागू करें' : 'Apply Location'}
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={locatingGps}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <LocateFixed className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  {locatingGps
                    ? isHi
                      ? 'GPS खोज रहे हैं…'
                      : 'Detecting GPS…'
                    : isHi
                      ? 'मेरी वर्तमान GPS लोकेशन उपयोग करें'
                      : 'Use Current GPS Location'}
                </button>
                <button
                  type="button"
                  onClick={handleSyncMapFromAddress}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Navigation className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                  {isHi ? 'पते से मैप सिंक करें' : 'Sync from Store Address'}
                </button>
              </div>

              {gpsError && <p className="mt-2 text-xs font-semibold text-rose-600">{gpsError}</p>}

              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <label className={labelCls}>
                  {isHi ? 'अक्षांश (Latitude)' : 'Latitude'}
                  <input
                    type="text"
                    placeholder="e.g., 26.9124"
                    value={draft.contact.mapLatitude || ''}
                    onChange={(e) => setContactField('mapLatitude', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'देशांतर (Longitude)' : 'Longitude'}
                  <input
                    type="text"
                    placeholder="e.g., 75.7873"
                    value={draft.contact.mapLongitude || ''}
                    onChange={(e) => setContactField('mapLongitude', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'मैप ज़ूम स्तर' : `Map Zoom (${mapUrls.zoom})`}
                  <input
                    type="range"
                    min="8"
                    max="19"
                    value={mapUrls.zoom}
                    onChange={(e) => setContactField('mapZoom', Number(e.target.value))}
                    className="mt-3 w-full"
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'खोज क्वेरी (Fallback)' : 'Search Query'}
                  <input
                    type="text"
                    value={draft.contact.embedQuery}
                    onChange={(e) => setContactField('embedQuery', e.target.value)}
                    className={inputCls}
                  />
                </label>
              </div>

              <label className={`${labelCls} mt-3`}>
                {isHi ? 'Google Maps डायरेक्शन लिंक' : 'Google Maps Directions URL'}
                <input
                  type="url"
                  value={draft.contact.directionsUrl}
                  onChange={(e) => setContactField('directionsUrl', e.target.value)}
                  className={inputCls}
                />
              </label>

              <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                <iframe
                  title="Live Store Map Preview"
                  src={mapUrls.embedUrl}
                  loading="lazy"
                  className="h-52 w-full border-0"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1829]">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'दुकान खुलने का समय' : 'Opening Hours'}
              </h2>
              <div className="mt-3 space-y-2.5">
                {draft.contact.hours.map((row, idx) => (
                  <div key={idx} className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={row.day}
                      onChange={(e) => {
                        const nextHours = draft.contact.hours.map((h, i) =>
                          i === idx ? { ...h, day: e.target.value } : h,
                        );
                        setContactField('hours', nextHours);
                      }}
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={row.time}
                      onChange={(e) => {
                        const nextHours = draft.contact.hours.map((h, i) =>
                          i === idx ? { ...h, time: e.target.value } : h,
                        );
                        setContactField('hours', nextHours);
                      }}
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1829]">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'सोशल मीडिया लिंक' : 'Social Media Links'}
              </h2>
              <div className="mt-3 space-y-2.5">
                {draft.contact.social.map((soc, idx) => (
                  <div key={soc.name} className="grid items-center gap-2.5 sm:grid-cols-3">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {soc.name}
                    </span>
                    <input
                      type="url"
                      value={soc.href}
                      onChange={(e) => {
                        const nextSocial = draft.contact.social.map((s, i) =>
                          i === idx ? { ...s, href: e.target.value } : s,
                        );
                        setContactField('social', nextSocial);
                      }}
                      className={`${inputCls} sm:col-span-2`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: PRODUCTS */}
        {activeTab === 'products' && (
          <div role="tabpanel" aria-labelledby="admin-tab-products" className="space-y-5">
            {draft.products.map((product, idx) => {
              const previewSrc = product.customImage?.trim() || getProductImage(product.imageKey);
              return (
                <div
                  key={product.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1829]"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                      {isHi ? `उत्पाद #${idx + 1}` : `Product #${idx + 1}`}
                    </span>
                    {draft.products.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((prev) => ({
                            ...prev,
                            products: prev.products.filter((_, i) => i !== idx),
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {isHi ? 'हटाएँ' : 'Remove'}
                      </button>
                    )}
                  </div>

                  <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/60">
                    <img
                      src={previewSrc}
                      alt={product.name}
                      className="h-16 w-20 rounded-lg object-cover"
                    />
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-slate-950">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        {uploadingSlot === product.id
                          ? isHi
                            ? 'अपलोड…'
                            : 'Uploading…'
                          : isHi
                            ? 'फ़ोटो अपलोड'
                            : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="visually-hidden"
                          onChange={(e) =>
                            handleCloudImageUpload(
                              e.target.files?.[0],
                              product.id,
                              'products',
                              (url) =>
                                mutateDraft((prev) => ({
                                  ...prev,
                                  products: prev.products.map((p, i) =>
                                    i === idx ? { ...p, customImage: url } : p,
                                  ),
                                })),
                              { maxWidth: 800, maxHeight: 600, quality: 0.8 },
                            )
                          }
                        />
                      </label>
                      {product.customImage && (
                        <button
                          type="button"
                          onClick={() =>
                            mutateDraft((prev) => ({
                              ...prev,
                              products: prev.products.map((p, i) =>
                                i === idx ? { ...p, customImage: '' } : p,
                              ),
                            }))
                          }
                          className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:border-rose-500/30 dark:text-rose-400"
                        >
                          {isHi ? 'स्टूडियो फ़ोटो चुनें' : 'Use Studio Photo'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={labelCls}>
                      {isHi ? 'उत्पाद का नाम' : 'Product Name'}
                      <input
                        type="text"
                        value={product.name}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            products: prev.products.map((p, i) =>
                              i === idx ? { ...p, name: e.target.value } : p,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={labelCls}>
                      {isHi ? 'श्रेणी' : 'Category'}
                      <input
                        type="text"
                        value={product.category}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            products: prev.products.map((p, i) =>
                              i === idx ? { ...p, category: e.target.value } : p,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={labelCls}>
                      {isHi ? 'बैज' : 'Promotional Badge'}
                      <input
                        type="text"
                        value={product.badge}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            products: prev.products.map((p, i) =>
                              i === idx ? { ...p, badge: e.target.value } : p,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={labelCls}>
                      {isHi ? 'डिफ़ॉल्ट स्टूडियो फ़ोटो' : 'Default Studio Image'}
                      <select
                        value={product.imageKey}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            products: prev.products.map((p, i) =>
                              i === idx ? { ...p, imageKey: e.target.value } : p,
                            ),
                          }))
                        }
                        className={inputCls}
                      >
                        {IMAGE_KEYS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {isHi ? opt.hi : opt.en}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={`${labelCls} sm:col-span-2`}>
                      {isHi ? 'संक्षिप्त विवरण' : 'Short Description'}
                      <textarea
                        rows={2}
                        value={product.shortDescription}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            products: prev.products.map((p, i) =>
                              i === idx ? { ...p, shortDescription: e.target.value } : p,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() =>
                mutateDraft((prev) => ({
                  ...prev,
                  products: [
                    ...prev.products,
                    {
                      id: `prod-${Date.now()}`,
                      name: isHi ? 'नया हेल्थकेयर उत्पाद' : 'New Healthcare Essential',
                      category: isHi ? 'हेल्थ और वेलनेस' : 'Health & Wellness',
                      badge: isHi ? 'प्रमुख' : 'Featured Item',
                      shortDescription: isHi
                        ? 'इस उत्पाद श्रेणी का संक्षिप्त विवरण लिखें।'
                        : 'Describe this product category clearly.',
                      imageKey: 'vitamins',
                      customImage: '',
                      enquiryPrompt: 'Hello, I would like to enquire about this product.',
                    },
                  ],
                }))
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-dashed border-emerald-400 bg-emerald-50/60 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/70 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-300"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {isHi ? 'नया उत्पाद जोड़ें' : 'Add New Product'}
            </button>
          </div>
        )}

        {/* TAB 6: SERVICES & OFFERS */}
        {activeTab === 'offers' && (
          <div role="tabpanel" aria-labelledby="admin-tab-offers" className="space-y-6">
            <div className="rounded-2xl border border-sky-200 bg-white p-5 dark:border-sky-500/30 dark:bg-[#0d1829]">
              <h2 className="mb-3 text-xs font-bold tracking-wide text-sky-800 uppercase dark:text-sky-300">
                {isHi ? 'मुख्य प्रमोशनल बैनर' : 'Main Promotional Banner'}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>
                  {isHi ? 'शीर्ष लेबल' : 'Eyebrow Label'}
                  <input
                    type="text"
                    value={draft.offers.banner.eyebrow}
                    onChange={(e) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        offers: {
                          ...prev.offers,
                          banner: { ...prev.offers.banner, eyebrow: e.target.value },
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  {isHi ? 'बैज टेक्स्ट' : 'Badge Text'}
                  <input
                    type="text"
                    value={draft.offers.banner.badgeText}
                    onChange={(e) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        offers: {
                          ...prev.offers,
                          banner: { ...prev.offers.banner, badgeText: e.target.value },
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </label>
                <label className={`${labelCls} sm:col-span-2`}>
                  {isHi ? 'बैनर शीर्षक' : 'Banner Headline'}
                  <input
                    type="text"
                    value={draft.offers.banner.headline}
                    onChange={(e) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        offers: {
                          ...prev.offers,
                          banner: { ...prev.offers.banner, headline: e.target.value },
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </label>
                <label className={`${labelCls} sm:col-span-2`}>
                  {isHi ? 'बैनर विवरण' : 'Banner Subtext'}
                  <textarea
                    rows={2}
                    value={draft.offers.banner.subtext}
                    onChange={(e) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        offers: {
                          ...prev.offers,
                          banner: { ...prev.offers.banner, subtext: e.target.value },
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'ऑफ़र अभियान कार्ड्स' : 'Promotional Campaign Cards'}
              </h2>
              {draft.offers.campaigns.map((camp, idx) => (
                <div
                  key={camp.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1829]"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={labelCls}>
                      {isHi ? 'टैग' : 'Tag'}
                      <input
                        type="text"
                        value={camp.tag}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            offers: {
                              ...prev.offers,
                              campaigns: prev.offers.campaigns.map((c, i) =>
                                i === idx ? { ...c, tag: e.target.value } : c,
                              ),
                            },
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={labelCls}>
                      {isHi ? 'हाइलाइट पिल' : 'Highlight Pill'}
                      <input
                        type="text"
                        value={camp.highlight}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            offers: {
                              ...prev.offers,
                              campaigns: prev.offers.campaigns.map((c, i) =>
                                i === idx ? { ...c, highlight: e.target.value } : c,
                              ),
                            },
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={`${labelCls} sm:col-span-2`}>
                      {isHi ? 'अभियान शीर्षक' : 'Campaign Title'}
                      <input
                        type="text"
                        value={camp.title}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            offers: {
                              ...prev.offers,
                              campaigns: prev.offers.campaigns.map((c, i) =>
                                i === idx ? { ...c, title: e.target.value } : c,
                              ),
                            },
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={`${labelCls} sm:col-span-2`}>
                      {isHi ? 'विवरण' : 'Description'}
                      <textarea
                        rows={2}
                        value={camp.description}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            offers: {
                              ...prev.offers,
                              campaigns: prev.offers.campaigns.map((c, i) =>
                                i === idx ? { ...c, description: e.target.value } : c,
                              ),
                            },
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'स्टोर सेवाएँ (Services)' : 'Pharmacy Services'}
              </h2>
              {draft.services.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1829]"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={labelCls}>
                      {isHi ? `सेवा #${idx + 1} नाम` : `Service #${idx + 1} Title`}
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            services: prev.services.map((s, i) =>
                              i === idx ? { ...s, title: e.target.value } : s,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={labelCls}>
                      {isHi ? 'बैज (वैकल्पिक)' : 'Badge (Optional)'}
                      <input
                        type="text"
                        value={srv.badge || ''}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            services: prev.services.map((s, i) =>
                              i === idx ? { ...s, badge: e.target.value } : s,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={`${labelCls} sm:col-span-2`}>
                      {isHi ? 'सेवा विवरण' : 'Service Description'}
                      <textarea
                        rows={2}
                        value={srv.description}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            services: prev.services.map((s, i) =>
                              i === idx ? { ...s, description: e.target.value } : s,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: REVIEWS & BACKUP */}
        {activeTab === 'backup' && (
          <div role="tabpanel" aria-labelledby="admin-tab-backup" className="space-y-6">
            <div className="rounded-2xl border border-sky-200 bg-white p-5 dark:border-sky-500/30 dark:bg-[#0d1829]">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi
                  ? 'वेबसाइट बैकअप (Export / Import JSON)'
                  : 'Website Config Backup (Export / Import JSON)'}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {isHi
                  ? 'अपने सभी बदलावों (फ़ोटो, नाम, लोगो, रंग, उत्पाद) की JSON बैकअप फ़ाइल डाउनलोड करें या इम्पोर्ट करें।'
                  : 'Download all customizations (brand, logo, photos, colors, products) as JSON or restore on another device.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {isHi ? 'बैकअप JSON डाउनलोड करें' : 'Export Config JSON'}
                </button>
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  {isHi ? 'JSON इम्पोर्ट करें' : 'Import Config JSON'}
                  <input
                    type="file"
                    accept="application/json,.json"
                    className="visually-hidden"
                    onChange={(e) => handleImport(e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'ग्राहक समीक्षाएँ (Testimonials)' : 'Customer Reviews & Testimonials'}
              </h2>
              {draft.testimonials.map((rev, idx) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1829]"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={!rev.isSample}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((r, i) =>
                              i === idx ? { ...r, isSample: !e.target.checked } : r,
                            ),
                          }))
                        }
                      />
                      {isHi
                        ? 'सत्यापित असली ग्राहक समीक्षा (Sample टैग हटाएँ)'
                        : 'Verified Real Customer (Hide Sample Pill)'}
                    </label>
                    {draft.testimonials.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.filter((_, i) => i !== idx),
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {isHi ? 'हटाएँ' : 'Remove'}
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className={labelCls}>
                      {isHi ? 'ग्राहक का नाम' : 'Customer Name'}
                      <input
                        type="text"
                        value={rev.name}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((r, i) =>
                              i === idx ? { ...r, name: e.target.value } : r,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={labelCls}>
                      {isHi ? 'भूमिका / शहर' : 'Role / Location'}
                      <input
                        type="text"
                        value={rev.role}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((r, i) =>
                              i === idx ? { ...r, role: e.target.value } : r,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                    <label className={labelCls}>
                      {isHi ? 'स्टार रेटिंग (1–5)' : 'Rating (1–5)'}
                      <select
                        value={rev.rating}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((r, i) =>
                              i === idx ? { ...r, rating: Number(e.target.value) } : r,
                            ),
                          }))
                        }
                        className={inputCls}
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} ★
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={`${labelCls} sm:col-span-3`}>
                      {isHi ? 'समीक्षा संदेश' : 'Review Quote'}
                      <textarea
                        rows={2}
                        value={rev.quote}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((r, i) =>
                              i === idx ? { ...r, quote: e.target.value } : r,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </label>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  mutateDraft((prev) => ({
                    ...prev,
                    testimonials: [
                      ...prev.testimonials,
                      {
                        id: `rev-${Date.now()}`,
                        isSample: false,
                        name: isHi ? 'नए ग्राहक' : 'New Customer',
                        role: isHi ? 'स्थानीय ग्राहक' : 'Verified Customer',
                        rating: 5,
                        serviceTag: isHi ? 'फ़ार्मेसी केयर' : 'Pharmacy Care',
                        quote: isHi
                          ? 'उत्कृष्ट सेवा और असली उत्पाद।'
                          : 'Great service and genuine healthcare products.',
                      },
                    ],
                  }))
                }
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-dashed border-emerald-400 bg-emerald-50/60 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/70 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-300"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {isHi ? 'नई समीक्षा जोड़ें' : 'Add Customer Review'}
              </button>
            </div>
          </div>
        )}

        {/* Sticky Save Bar at Bottom */}
        {activeTab !== 'enquiries' && (
          <div className="sticky bottom-4 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-lg backdrop-blur-md dark:border-slate-700 dark:bg-[#0d1829]/95">
            <button
              type="button"
              onClick={handleResetAll}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                confirmReset
                  ? 'border-rose-500 bg-rose-600 text-white hover:bg-rose-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {confirmReset
                ? isHi
                  ? 'पक्का? फिर क्लिक करें'
                  : 'Confirm Reset All?'
                : isHi
                  ? 'डिफ़ॉल्ट पर रीसेट करें'
                  : 'Reset All to Defaults'}
            </button>

            <button
              type="button"
              disabled={isCloudSyncing}
              onClick={handleSave}
              className="brand-gradient-bg inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2 text-xs font-semibold text-white shadow-md transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {isCloudSyncing
                ? isHi
                  ? 'सेव हो रहा है…'
                  : 'Publishing…'
                : isHi
                  ? 'सेव करें और लाइव लागू करें'
                  : 'Save & Publish Live'}
            </button>
          </div>
        )}
      </main>

      {/* Cloud Save Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className={`fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-2xl border px-5 py-3.5 text-xs font-semibold shadow-xl sm:text-sm ${
              toast.type === 'error'
                ? 'border-rose-700/60 bg-rose-950 text-rose-100'
                : 'border-emerald-500/40 bg-slate-950 text-emerald-50'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
