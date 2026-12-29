import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Search, Settings2, Tag } from 'lucide-react';
import { useLanguage } from '../context/useLanguage';
import { useSiteSettings } from '../context/useSiteSettings';
import { DEFAULT_PRODUCTS } from '../data/defaultCatalog';
import { getProductImage } from '../data/imageMap';
import { buildWhatsAppUrl } from '../data/storeConfig';

const ALL_CATEGORY = '__ALL__';

function getLocalizedProduct(product, defaultsMap) {
  const baseDefault = DEFAULT_PRODUCTS.find((d) => d.id === product.id);
  const translated = defaultsMap?.[product.id];
  if (!baseDefault || !translated) return product;

  const isUnmodifiedDefault =
    product.name === baseDefault.name &&
    product.category === baseDefault.category &&
    product.badge === baseDefault.badge &&
    product.shortDescription === baseDefault.shortDescription;

  if (!isUnmodifiedDefault) return product;

  return {
    ...product,
    ...translated,
  };
}

export default function ProductsSection({ products, onOpenEditor }) {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);
  const [searchTerm, setSearchTerm] = useState('');

  const waNumber = settings.contact.whatsappBusinessNumber;

  const localizedProducts = useMemo(
    () => products.map((p) => getLocalizedProduct(p, t.products.defaultsById)),
    [products, t.products.defaultsById],
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(localizedProducts.map((p) => p.category)));
    return [ALL_CATEGORY, ...unique];
  }, [localizedProducts]);

  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : ALL_CATEGORY;

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return localizedProducts.filter((product) => {
      const matchesCategory =
        activeCategory === ALL_CATEGORY || product.category === activeCategory;
      const matchesTerm =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        product.shortDescription.toLowerCase().includes(term);
      return matchesCategory && matchesTerm;
    });
  }, [localizedProducts, activeCategory, searchTerm]);

  return (
    <section
      id="products"
      aria-labelledby="products-heading"
      className="bg-white py-20 transition-colors duration-300 dark:bg-[#07101d] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading Row */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-800 uppercase dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Tag className="brand-primary-text h-3.5 w-3.5" aria-hidden="true" />
              {t.products.badge}
            </span>
            <h2
              id="products-heading"
              className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
            >
              {t.products.heading}
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
              {t.products.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenEditor('products')}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-sky-500/50 dark:hover:bg-slate-800 lg:self-auto"
          >
            <Settings2 className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            {t.products.editBtn}
          </button>
        </div>

        {/* Category Filter + Search Bar */}
        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label={t.products.filterGroupLabel}
            className="flex flex-wrap gap-2"
          >
            {categories.map((category) => {
              const active = activeCategory === category;
              const label = category === ALL_CATEGORY ? t.products.allCategory : category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? 'brand-gradient-bg text-white shadow-md'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-200 hover:bg-emerald-50/60 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <search className="w-full lg:w-72">
            <form onSubmit={(e) => e.preventDefault()} className="relative">
              <label htmlFor="product-search" className="visually-hidden">
                {t.products.searchLabel}
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="product-search"
                type="search"
                name="q"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.products.searchPlaceholder}
                autoCorrect="off"
                spellCheck={false}
                className="w-full rounded-full border border-slate-200 bg-slate-50/80 py-2.5 pr-4 pl-10 text-sm text-slate-800 transition-colors placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-sky-400 dark:focus:bg-slate-900"
              />
            </form>
          </search>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-10 text-center dark:border-slate-700 dark:bg-slate-900/40">
            <p className="font-display text-lg font-semibold text-slate-800 dark:text-white">
              {t.products.emptyTitle}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t.products.emptySubtitle}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(ALL_CATEGORY);
                setSearchTerm('');
              }}
              className="mt-4 inline-flex min-h-[42px] items-center rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              {t.products.resetFilters}
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, index) => {
              const imgSrc =
                product.customImage?.trim() || getProductImage(product.imageKey);

              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="premium-card-ring group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-200 dark:border-slate-800 dark:bg-[#0d1829] dark:hover:border-emerald-500/40"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-sky-50/50 dark:bg-slate-900">
                    <img
                      src={imgSrc}
                      alt={`${product.name} — ${product.category}`}
                      loading="lazy"
                      width="640"
                      height="480"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {product.badge && (
                      <span className="glass-panel absolute top-3.5 left-3.5 rounded-full border border-white/80 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm dark:border-slate-700/80 dark:text-emerald-300">
                        {product.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-sky-700 uppercase dark:text-sky-400">
                        {product.category}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-slate-900 dark:text-white">
                        {product.name}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {product.shortDescription}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <a
                        href={buildWhatsAppUrl(
                          product.enquiryPrompt ||
                            `${t.products.defaultEnquiryPrefix} ${product.name}`,
                          waNumber,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="brand-gradient-bg inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-95 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        {t.products.enquireNow}
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
