import React, { useMemo, useState } from 'react';
import {
  Search,
  ShieldCheck,
  Truck,
  MessageCircle,
  Tag,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/defaultProducts';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { buildWhatsAppUrl, getDiscountPercent } from '../utils/helpers';
import type { SupplementProduct } from '../types';

export const StorePage: React.FC = () => {
  const { products, siteContent } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'discount'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [quickView, setQuickView] = useState<SupplementProduct | null>(null);

  const filtered = useMemo(() => {
    let list = [...products];

    if (category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.inStock && p.stock > 0);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.flavors.some((f) => f.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'discount':
        list.sort((a, b) => getDiscountPercent(b.mrp, b.price) - getDiscountPercent(a.mrp, a.price));
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }, [products, category, inStockOnly, search, sortBy]);

  return (
    <div className="bg-obsidian min-h-screen pb-20">
      {/* Store Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-[#1b0b0d] via-surface to-obsidian">
        <div className="absolute inset-0 hero-grid opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 bg-gold/15 border border-gold/40 text-gold text-xs font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5" /> 7 Days Fitness Nutrition Store
              </div>
              <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase text-white leading-[0.95]">
                100% Genuine <span className="text-crimson">Supplements</span>
              </h1>
              <p className="text-zinc-300 text-sm sm:text-base max-w-xl">
                Sealed, authentic Whey Protein, Mass Gainers, Pre-Workouts, Creatine, Amino Acids & Gym Accessories.
                Free pickup at Glory Tower, ITI Square or fast local Balasore delivery.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200 bg-card border border-border px-3 py-2 rounded-xl">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Authenticity Guaranteed
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200 bg-card border border-border px-3 py-2 rounded-xl">
                  <Truck className="w-4 h-4 text-gold" /> Same-Day Balasore Delivery
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold bg-gold/10 border border-gold/40 px-3 py-2 rounded-xl">
                  <Tag className="w-4 h-4" /> Code: <strong>{siteContent.couponCode}</strong> ({siteContent.couponDiscountPercent}% OFF)
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-card/90 border border-border max-w-sm w-full space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Not sure what to pick?
              </div>
              <p className="text-sm text-zinc-200">
                Ask {siteContent.contactPerson} for a supplement stack matched to your exact body weight, budget & goal.
              </p>
              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  `Hi ${siteContent.contactPerson}! I need help choosing the right supplement stack from the 7 Days Fitness Store.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3 rounded-xl text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Ask Coach on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Filters Toolbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between mb-6">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search whey, creatine, flavor, brand..."
              className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-300 bg-card border border-border px-3 py-2.5 rounded-xl cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-crimson rounded"
              />
              In Stock Only
            </label>

            <div className="inline-flex items-center gap-2 bg-card border border-border rounded-xl px-3 py-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none"
              >
                <option value="featured" className="bg-card">Sort: Featured</option>
                <option value="price-asc" className="bg-card">Price: Low to High</option>
                <option value="price-desc" className="bg-card">Price: High to Low</option>
                <option value="discount" className="bg-card">Biggest Discount</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-3 mb-6 scrollbar-none">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                category === cat
                  ? 'bg-crimson text-white border-crimson shadow-[0_4px_15px_rgba(225,29,42,0.3)]'
                  : 'bg-card text-zinc-400 border-border hover:text-white hover:border-zinc-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-4">
          <span>
            Showing <strong className="text-white">{filtered.length}</strong> product
            {filtered.length === 1 ? '' : 's'}
            {category !== 'All' && ` in ${category}`}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center rounded-3xl bg-card border border-border">
            <p className="text-lg font-bold text-white">No supplements match your search</p>
            <p className="text-sm text-zinc-400 mt-1 mb-5">Try clearing filters or searching another keyword.</p>
            <button
              onClick={() => {
                setSearch('');
                setCategory('All');
                setInStockOnly(false);
              }}
              className="bg-crimson hover:bg-crimson-dark text-white font-bold px-5 py-2.5 rounded-xl text-sm"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} onQuickView={setQuickView} />
            ))}
          </div>
        )}
      </div>

      <ProductQuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
};
