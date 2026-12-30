import React from 'react';
import { ShoppingBag, Star, Eye } from 'lucide-react';
import type { SupplementProduct } from '../types';
import { formatINR, getDiscountPercent, safeImageSrc } from '../utils/helpers';
import { useApp } from '../context/AppContext';

interface Props {
  product: SupplementProduct;
  onQuickView: (product: SupplementProduct) => void;
}

export const ProductCard: React.FC<Props> = ({ product, onQuickView }) => {
  const { addToCart } = useApp();
  const discountPct = getDiscountPercent(product.mrp, product.price);
  const available = product.inStock && product.stock > 0;

  return (
    <div className="group rounded-2xl bg-card border border-border hover:border-crimson/50 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
      {/* Image */}
      <div className="relative aspect-square bg-[#141418] overflow-hidden">
        <img
          src={safeImageSrc(product.image)}
          alt={product.name}
          loading="lazy"
          onClick={() => onQuickView(product)}
          className="w-full h-full object-cover cursor-pointer transition-transform duration-500 group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="bg-crimson text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full shadow-md">
              {discountPct}% OFF
            </span>
          )}
          {product.featured && (
            <span className="bg-gold text-obsidian text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Bestseller
            </span>
          )}
        </div>

        {/* Low stock / Out of stock */}
        {!available ? (
          <div className="absolute inset-0 bg-obsidian/70 flex items-center justify-center">
            <span className="bg-zinc-900 border border-zinc-700 text-zinc-200 px-3 py-1 rounded-full text-xs font-bold uppercase">
              Out of Stock
            </span>
          </div>
        ) : product.stock <= 5 ? (
          <span className="absolute bottom-3 left-3 bg-amber-500/20 border border-amber-500/50 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm">
            Only {product.stock} left!
          </span>
        ) : null}

        <button
          onClick={() => onQuickView(product)}
          aria-label="Quick view"
          className="absolute top-3 right-3 p-2 rounded-xl bg-obsidian/80 border border-border text-zinc-200 opacity-0 group-hover:opacity-100 hover:bg-crimson hover:border-crimson transition-all"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">
          <span>{product.category}</span>
          <span className="inline-flex items-center gap-1 text-gold">
            <Star className="w-3 h-3 fill-gold" /> {product.rating.toFixed(1)}
          </span>
        </div>

        <button
          onClick={() => onQuickView(product)}
          className="text-left mt-1.5 font-bold text-white group-hover:text-crimson transition-colors line-clamp-2 leading-snug"
        >
          {product.name}
        </button>

        <p className="text-xs text-zinc-400 mt-1">
          {product.brand} • {product.weight}
        </p>

        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            {product.mrp > product.price && (
              <div className="text-xs text-zinc-500 line-through">{formatINR(product.mrp)}</div>
            )}
            <div className="font-display text-2xl font-extrabold text-white leading-none">
              {formatINR(product.price)}
            </div>
          </div>

          <button
            disabled={!available}
            onClick={() => addToCart(product.id, product.flavors[0] || 'Standard', 1)}
            className="inline-flex items-center gap-1.5 bg-crimson hover:bg-crimson-dark disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>
    </div>
  );
};
