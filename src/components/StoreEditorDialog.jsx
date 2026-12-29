import { useEffect, useRef, useState } from 'react';
import { Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { useLanguage } from '../context/useLanguage';

const IMAGE_KEYS = [
  'prescription',
  'otc',
  'vitamins',
  'personalCare',
  'babyCare',
  'equipment',
];

export default function StoreEditorDialog({
  openTab,
  onClose,
  products,
  offers,
  onSaveProducts,
  onSaveOffers,
  onResetDefaults,
}) {
  const { t } = useLanguage();
  const dialogRef = useRef(null);
  const [tab, setTab] = useState(openTab || 'products');
  const [draftProducts, setDraftProducts] = useState(products);
  const [draftOffers, setDraftOffers] = useState(offers);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openTab && !dialog.open) {
      dialog.showModal();
    }
  }, [openTab]);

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

  const handleProductChange = (idx, field, value) => {
    setDraftProducts((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  };

  const handleAddProduct = () => {
    setDraftProducts((prev) => [
      ...prev,
      {
        id: `prod-${Date.now()}`,
        name: 'New Healthcare Essential',
        category: 'Health & Wellness',
        badge: 'Featured Item',
        shortDescription: 'Describe this product category clearly without unverified claims.',
        imageKey: 'vitamins',
        enquiryPrompt: 'Hello, I would like to enquire about New Healthcare Essential.',
      },
    ]);
  };

  const handleRemoveProduct = (idx) => {
    setDraftProducts((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleBannerChange = (field, value) => {
    setDraftOffers((prev) => ({
      ...prev,
      banner: { ...prev.banner, [field]: value },
    }));
  };

  const handleCampaignChange = (idx, field, value) => {
    setDraftOffers((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c, i) => (i === idx ? { ...c, [field]: value } : c)),
    }));
  };

  const handleSaveAll = () => {
    onSaveProducts(draftProducts);
    onSaveOffers(draftOffers);
    dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="editor-dialog-title"
      className="w-[min(95vw,56rem)] rounded-3xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl dark:border-slate-700 dark:bg-[#0d1829] dark:text-slate-100"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
        <div>
          <h1
            id="editor-dialog-title"
            className="font-display text-xl font-bold text-slate-900 dark:text-white"
          >
            {t.editor.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.editor.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setTab('products')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'products'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.editor.productsTab} ({draftProducts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('offers')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'offers'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.editor.offersTab}
            </button>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t.a11y.closeDialog}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="max-h-[65vh] space-y-6 overflow-y-auto px-6 py-6">
        {tab === 'products' ? (
          <div className="space-y-5">
            {draftProducts.map((product, idx) => (
              <div
                key={product.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    {t.editor.productPrefix}
                    {idx + 1}
                  </span>
                  {draftProducts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(idx)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.editor.remove}
                    </button>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.editor.productName}
                    <input
                      type="text"
                      value={product.name}
                      onChange={(e) => handleProductChange(idx, 'name', e.target.value)}
                      className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </label>

                  <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.editor.category}
                    <input
                      type="text"
                      value={product.category}
                      onChange={(e) => handleProductChange(idx, 'category', e.target.value)}
                      className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </label>

                  <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.editor.badge}
                    <input
                      type="text"
                      value={product.badge}
                      onChange={(e) => handleProductChange(idx, 'badge', e.target.value)}
                      className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </label>

                  <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.editor.studioImage}
                    <select
                      value={product.imageKey}
                      onChange={(e) => handleProductChange(idx, 'imageKey', e.target.value)}
                      className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      {IMAGE_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {t.editor.imageOptions[key]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300 sm:col-span-2">
                    {t.editor.shortDesc}
                    <textarea
                      rows={2}
                      value={product.shortDescription}
                      onChange={(e) =>
                        handleProductChange(idx, 'shortDescription', e.target.value)
                      }
                      className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </label>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddProduct}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-dashed border-emerald-400 bg-emerald-50/60 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/70 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.editor.addProduct}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-500/30 dark:bg-sky-950/30">
              <p className="mb-3 text-xs font-bold tracking-wide text-sky-800 uppercase dark:text-sky-300">
                {t.editor.mainBanner}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.editor.eyebrow}
                  <input
                    type="text"
                    value={draftOffers.banner.eyebrow}
                    onChange={(e) => handleBannerChange('eyebrow', e.target.value)}
                    className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </label>
                <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.editor.badgeText}
                  <input
                    type="text"
                    value={draftOffers.banner.badgeText}
                    onChange={(e) => handleBannerChange('badgeText', e.target.value)}
                    className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </label>
                <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300 sm:col-span-2">
                  {t.editor.headline}
                  <input
                    type="text"
                    value={draftOffers.banner.headline}
                    onChange={(e) => handleBannerChange('headline', e.target.value)}
                    className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </label>
                <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300 sm:col-span-2">
                  {t.editor.subtext}
                  <textarea
                    rows={2}
                    value={draftOffers.banner.subtext}
                    onChange={(e) => handleBannerChange('subtext', e.target.value)}
                    className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </label>
              </div>
            </div>

            {draftOffers.campaigns.map((camp, idx) => (
              <div
                key={camp.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <p className="mb-3 text-xs font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  {t.editor.campaignPrefix}
                  {idx + 1}
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.editor.tag}
                    <input
                      type="text"
                      value={camp.tag}
                      onChange={(e) => handleCampaignChange(idx, 'tag', e.target.value)}
                      className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </label>
                  <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.editor.highlightPill}
                    <input
                      type="text"
                      value={camp.highlight}
                      onChange={(e) => handleCampaignChange(idx, 'highlight', e.target.value)}
                      className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </label>
                  <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300 sm:col-span-2">
                    {t.editor.campaignTitle}
                    <input
                      type="text"
                      value={camp.title}
                      onChange={(e) => handleCampaignChange(idx, 'title', e.target.value)}
                      className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </label>
                  <label className="flex flex-col text-xs font-semibold text-slate-700 dark:text-slate-300 sm:col-span-2">
                    {t.editor.description}
                    <textarea
                      rows={2}
                      value={camp.description}
                      onChange={(e) => handleCampaignChange(idx, 'description', e.target.value)}
                      className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            onResetDefaults();
            dialogRef.current?.close();
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {t.editor.resetDefaults}
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="inline-flex min-h-[44px] items-center rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {t.editor.cancel}
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-sky-600 px-6 py-2 text-xs font-semibold text-white shadow-sm hover:from-emerald-700 hover:to-sky-700"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {t.editor.saveChanges}
          </button>
        </div>
      </div>
    </dialog>
  );
}
