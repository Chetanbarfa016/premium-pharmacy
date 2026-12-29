import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Image as ImageIcon,
  Layers,
  MapPin,
  Palette,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Star,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import aboutPharmacyImg from '../assets/images/about-pharmacy.jpg';
import heroPharmacyImg from '../assets/images/hero-pharmacy.jpg';
import { useLanguage } from '../context/useLanguage';
import { THEME_PRESETS, useSiteSettings } from '../context/useSiteSettings';
import { useTheme } from '../context/useTheme';
import { getProductImage } from '../data/imageMap';
import { processImageFile } from '../utils/imageUtils';

const IMAGE_KEYS = [
  { value: 'prescription', en: 'Prescription Care', hi: 'प्रिस्क्रिप्शन केयर' },
  { value: 'otc', en: 'OTC & First Aid', hi: 'ओटीसी व फ़र्स्ट एड' },
  { value: 'vitamins', en: 'Vitamins & Supplements', hi: 'विटामिन व सप्लीमेंट्स' },
  { value: 'personalCare', en: 'Personal Care', hi: 'पर्सनल केयर' },
  { value: 'babyCare', en: 'Baby Care', hi: 'बेबी केयर' },
  { value: 'equipment', en: 'Healthcare Equipment', hi: 'हेल्थकेयर उपकरण' },
];

const TABS = [
  { id: 'brand', icon: Store, en: 'Brand & Logo', hi: 'ब्रांड व लोगो' },
  { id: 'theme', icon: Palette, en: 'Theme & Colors', hi: 'थीम व रंग' },
  { id: 'photos', icon: ImageIcon, en: 'Photos', hi: 'फ़ोटो' },
  { id: 'contact', icon: MapPin, en: 'Contact & Hours', hi: 'संपर्क व समय' },
  { id: 'products', icon: Layers, en: 'Products', hi: 'उत्पाद' },
  { id: 'offers', icon: Sparkles, en: 'Services & Offers', hi: 'सेवाएँ व ऑफ़र' },
  { id: 'backup', icon: Star, en: 'Reviews & Backup', hi: 'रिव्यू व बैकअप' },
];

const inputCls =
  'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white';
const labelCls = 'flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300';

export default function AdminPanelDialog({ initialTab = 'brand', onClose }) {
  const { lang, setLang } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const {
    settings,
    storageWarning,
    updateSettings,
    resetAllSettings,
    exportConfigJson,
    importConfigJson,
  } = useSiteSettings();

  const isHi = lang === 'hi';
  const dialogRef = useRef(null);
  const [activeTab, setActiveTab] = useState(
    TABS.some((tab) => tab.id === initialTab) ? initialTab : 'brand',
  );
  const [draft, setDraft] = useState(() => structuredClone(settings));
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  const setBrandField = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      brand: { ...prev.brand, [field]: value },
    }));
  };

  const setThemeColors = (primaryColor, secondaryColor, presetId = 'custom') => {
    setDraft((prev) => ({
      ...prev,
      theme: { presetId, primaryColor, secondaryColor },
    }));
  };

  const setMediaField = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      media: { ...prev.media, [field]: value },
    }));
  };

  const setContactField = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      contact: { ...prev.contact, [field]: value },
    }));
  };

  const handleImageUpload = async (file, onSuccess, resizeOpts) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const dataUrl = await processImageFile(file, resizeOpts);
      onSuccess(dataUrl);
      setStatusMsg(isHi ? 'फ़ोटो तैयार है — सहेजने के लिए "Save & Apply" दबाएँ।' : 'Photo ready — click "Save & Apply" to publish.');
    } catch (err) {
      setErrorMsg(err.message || 'Image upload failed.');
    }
  };

  const handleSave = () => {
    const ok = updateSettings(draft);
    if (ok) {
      setStatusMsg(isHi ? 'सभी बदलाव लाइव हो गए हैं!' : 'All changes saved and applied live!');
      setTimeout(() => {
        dialogRef.current?.close();
      }, 350);
    }
  };

  const handleExport = () => {
    updateSettings(draft);
    const json = exportConfigJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pharmacy-website-config.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(isHi ? 'कॉन्फ़िग JSON फ़ाइल डाउनलोड हो गई।' : 'Configuration JSON exported.');
  };

  const handleImport = async (file) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const text = await file.text();
      importConfigJson(text);
      setDraft(JSON.parse(text));
      setStatusMsg(isHi ? 'कॉन्फ़िग सफलतापूर्वक इम्पोर्ट हो गया!' : 'Configuration imported and applied!');
    } catch {
      setErrorMsg(isHi ? 'अमान्य JSON फ़ाइल। कृपया सही बैकअप फ़ाइल चुनें।' : 'Invalid JSON backup file.');
    }
  };

  const handleResetAll = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetAllSettings();
    setConfirmReset(false);
    dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="admin-panel-title"
      className="w-[min(96vw,64rem)] rounded-3xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl dark:border-slate-700 dark:bg-[#0d1829] dark:text-slate-100"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
        <div>
          <h1
            id="admin-panel-title"
            className="font-display text-lg font-bold text-slate-900 dark:text-white sm:text-xl"
          >
            {isHi ? 'मेडिकल स्टोर एडमिन पैनल' : 'Medical Store Admin Panel'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isHi
              ? 'नाम, लोगो, फ़ोटो, थीम रंग, संपर्क, उत्पाद, सेवाएँ और ऑफ़र एक जगह से बदलें।'
              : 'Manage store name, logo, photos, theme colors, contact, products, services & offers.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={isHi ? 'एडमिन पैनल बंद करें' : 'Close Admin Panel'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Single-row horizontally scrollable Tablist (Modern Web Guidance) */}
      <div
        role="tablist"
        aria-label={isHi ? 'एडमिन पैनल अनुभाग' : 'Admin panel sections'}
        className="flex overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-4 dark:border-slate-800 dark:bg-slate-900/60"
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
            </button>
          );
        })}
      </div>

      {/* Status / Warning Banners */}
      {(statusMsg || errorMsg || storageWarning) && (
        <div className="space-y-1 border-b border-slate-100 px-6 py-2.5 text-xs dark:border-slate-800">
          {statusMsg && (
            <p className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
              <Check className="h-4 w-4" aria-hidden="true" />
              {statusMsg}
            </p>
          )}
          {(errorMsg || storageWarning) && (
            <p className="flex items-center gap-1.5 font-semibold text-rose-600 dark:text-rose-400">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              {errorMsg || storageWarning}
            </p>
          )}
        </div>
      )}

      {/* Tab Panels */}
      <div className="max-h-[60vh] overflow-y-auto px-6 py-6">
        {/* TAB 1: BRAND & LOGO */}
        {activeTab === 'brand' && (
          <div role="tabpanel" aria-labelledby="admin-tab-brand" className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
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

              {/* Logo Upload / URL */}
              <div className="mt-5 grid items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950 sm:grid-cols-12">
                <div className="flex items-center gap-3 sm:col-span-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
                    {draft.brand.logoUrl ? (
                      <img
                        src={draft.brand.logoUrl}
                        alt="Custom Logo Preview"
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <span
                        className="flex h-full w-full items-center justify-center text-white"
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
                      {isHi ? 'PNG/JPG/SVG अपलोड करें' : 'Upload PNG/JPG/SVG'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:col-span-8">
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    {isHi ? 'लोगो अपलोड करें' : 'Upload Logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="visually-hidden"
                      onChange={(e) =>
                        handleImageUpload(
                          e.target.files?.[0],
                          (url) => setBrandField('logoUrl', url),
                          { maxWidth: 320, maxHeight: 320, quality: 0.9 },
                        )
                      }
                    />
                  </label>
                  <input
                    type="url"
                    placeholder={isHi ? 'या लोगो इमेज URL पेस्ट करें...' : 'Or paste logo image URL...'}
                    value={draft.brand.logoUrl}
                    onChange={(e) => setBrandField('logoUrl', e.target.value)}
                    className="min-w-[180px] flex-1 rounded-full border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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

            {/* Hero Copy Overrides */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'हीरो सेक्शन टेक्स्ट (खाली छोड़ने पर डिफ़ॉल्ट रहेगा)' : 'Hero Section Text (Leave blank for bilingual default)'}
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

            {/* About Copy Overrides */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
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
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50">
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
                          ? 'border-sky-500 bg-white ring-2 ring-sky-500/30 dark:bg-slate-950'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950/70'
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

              {/* Custom Color Pickers */}
              <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 sm:grid-cols-2">
                <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-950">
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

                <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-950">
                  <div>
                    <span className="block text-xs font-bold text-slate-800 dark:text-white">
                      {isHi ? 'सेकेंडरी एक्सेंट रंग' : 'Secondary Accent Color'}
                    </span>
                    <span className="text-[11px] text-slate-500">{draft.theme.secondaryColor}</span>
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

              {/* Live Gradient Preview */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {isHi ? 'लाइव बटन और ग्रेडिएंट प्रीव्यू' : 'Live Button & Gradient Preview'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isHi ? 'सेव करने पर पूरी वेबसाइट में लागू होगा' : 'Applies across buttons, logo, headings & progress bar'}
                  </p>
                </div>
                <span
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white shadow-md"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${draft.theme.primaryColor}, ${draft.theme.secondaryColor})`,
                  }}
                >
                  {draft.brand.brandName || 'VitalCare'} CTA Preview
                </span>
              </div>
            </div>

            {/* Mode & Language Controls inside Admin */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {isHi ? 'डार्क / लाइट मोड' : 'Dark / Light Mode'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isDark ? (isHi ? 'अभी डार्क मोड है' : 'Currently Dark') : isHi ? 'अभी लाइट मोड है' : 'Currently Light'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {isDark ? (isHi ? 'लाइट करें' : 'Switch Light') : isHi ? 'डार्क करें' : 'Switch Dark'}
                </button>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {isHi ? 'वेबसाइट भाषा' : 'Website Language'}
                  </p>
                  <p className="text-[11px] text-slate-500">English / हिन्दी</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      lang === 'en'
                        ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                        : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('hi')}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      lang === 'hi'
                        ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                        : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PHOTOS & MEDIA */}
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
                className="grid items-center gap-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50 sm:grid-cols-12"
              >
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 sm:col-span-4">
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
                      {isHi ? 'नई फ़ोटो अपलोड करें' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="visually-hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], (url) =>
                            setMediaField(slot.key, url),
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
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isHi
                ? 'टिप: प्रत्येक प्रोडक्ट की अलग फ़ोटो आप "Products" टैब में जाकर अपलोड कर सकते हैं।'
                : 'Tip: You can also upload custom photos for each individual product inside the Products tab.'}
            </p>
          </div>
        )}

        {/* TAB 4: CONTACT & HOURS */}
        {activeTab === 'contact' && (
          <div role="tabpanel" aria-labelledby="admin-tab-contact" className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'WhatsApp, फ़ोन, ईमेल और पता' : 'WhatsApp, Phone, Email & Address'}
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>
                  {isHi ? 'WhatsApp नंबर (कंट्री कोड सहित, बिना +)' : 'WhatsApp Number (digits only, with country code)'}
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
                  {isHi ? 'Google Maps सर्च क्वेरी (मैप पिन के लिए)' : 'Google Maps Embed Query'}
                  <input
                    type="text"
                    value={draft.contact.embedQuery}
                    onChange={(e) => setContactField('embedQuery', e.target.value)}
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
                <label className={labelCls}>
                  {isHi ? 'पता लाइन 2' : 'Address Line 2'}
                  <input
                    type="text"
                    value={draft.contact.addressLine2}
                    onChange={(e) => setContactField('addressLine2', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={`${labelCls} sm:col-span-2`}>
                  {isHi ? 'Google Maps डायरेक्शन लिंक' : 'Google Maps Directions URL'}
                  <input
                    type="url"
                    value={draft.contact.directionsUrl}
                    onChange={(e) => setContactField('directionsUrl', e.target.value)}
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

            {/* Opening Hours */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'दुकान खुलने का समय (Opening Hours)' : 'Opening Hours'}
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

            {/* Social Media Links */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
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

        {/* TAB 5: PRODUCTS (WITH CUSTOM PHOTO UPLOAD) */}
        {activeTab === 'products' && (
          <div role="tabpanel" aria-labelledby="admin-tab-products" className="space-y-5">
            {draft.products.map((product, idx) => {
              const previewSrc = product.customImage?.trim() || getProductImage(product.imageKey);
              return (
                <div
                  key={product.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                      {isHi ? `उत्पाद #${idx + 1}` : `Product #${idx + 1}`}
                    </span>
                    {draft.products.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            products: prev.products.filter((_, i) => i !== idx),
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {isHi ? 'हटाएँ' : 'Remove'}
                      </button>
                    )}
                  </div>

                  {/* Product Photo Uploader */}
                  <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
                    <img
                      src={previewSrc}
                      alt={product.name}
                      className="h-16 w-20 rounded-lg object-cover"
                    />
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-slate-950">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        {isHi ? 'फ़ोटो अपलोड' : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="visually-hidden"
                          onChange={(e) =>
                            handleImageUpload(
                              e.target.files?.[0],
                              (url) =>
                                setDraft((prev) => ({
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
                            setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                setDraft((prev) => ({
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
            {/* Banner */}
            <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-500/30 dark:bg-sky-950/30">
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
                      setDraft((prev) => ({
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
                      setDraft((prev) => ({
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
                      setDraft((prev) => ({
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
                      setDraft((prev) => ({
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

            {/* Campaigns */}
            <div className="space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'ऑफ़र अभियान कार्ड्स' : 'Promotional Campaign Cards'}
              </h2>
              {draft.offers.campaigns.map((camp, idx) => (
                <div
                  key={camp.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={labelCls}>
                      {isHi ? 'टैग' : 'Tag'}
                      <input
                        type="text"
                        value={camp.tag}
                        onChange={(e) =>
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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

            {/* Services Editor */}
            <div className="space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'स्टोर सेवाएँ (Services)' : 'Pharmacy Services'}
              </h2>
              {draft.services.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={labelCls}>
                      {isHi ? `सेवा #${idx + 1} नाम` : `Service #${idx + 1} Title`}
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) =>
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
            {/* JSON Backup / Import */}
            <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-500/30 dark:bg-sky-950/30">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'वेबसाइट बैकअप (Export / Import JSON)' : 'Website Config Backup (Export / Import JSON)'}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {isHi
                  ? 'अपने सभी बदलावों (फ़ोटो, नाम, लोगो, रंग, उत्पाद) की JSON बैकअप फ़ाइल डाउनलोड करें या किसी दूसरे डिवाइस पर लोड करें।'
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

            {/* Testimonials Manager */}
            <div className="space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {isHi ? 'ग्राहक समीक्षाएँ (Testimonials)' : 'Customer Reviews & Testimonials'}
              </h2>
              {draft.testimonials.map((rev, idx) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={!rev.isSample}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            testimonials: prev.testimonials.map((r, i) =>
                              i === idx ? { ...r, isSample: !e.target.checked } : r,
                            ),
                          }))
                        }
                      />
                      {isHi ? 'सत्यापित असली ग्राहक समीक्षा (Sample टैग हटाएँ)' : 'Verified Real Customer (Hide Sample Pill)'}
                    </label>
                    {draft.testimonials.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                          setDraft((prev) => ({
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
                  setDraft((prev) => ({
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
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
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
              ? 'सब कुछ डिफ़ॉल्ट पर रीसेट करें'
              : 'Reset All to Defaults'}
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="inline-flex min-h-[44px] items-center rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isHi ? 'रद्द करें' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="brand-gradient-bg inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {isHi ? 'सेव करें और लाइव देखें' : 'Save & Apply Live'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
