import React, { useEffect, useState } from 'react';
import { X, ShoppingBag, MessageCircle, Check, Star, Minus, Plus, ShieldCheck } from 'lucide-react';
import type { SupplementProduct } from '../types';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, formatINR, getDiscountPercent, safeImageSrc } from '../utils/helpers';

interface Props {
  product: SupplementProduct | null;
  onClose: () => void;
}

export const ProductQuickViewModal: React.FC<Props> = ({ product, onClose }) => {
  const { addToCart, siteContent } = useApp();
  const [flavor, setFlavor] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setFlavor(product.flavors[0] || 'Standard');
      setQty(1);
    }
  }, [product]);

  if (!product) return null;

  const discountPct = getDiscountPercent(product.mrp, product.price);
  const available = product.inStock && product.stock > 0;

  const buyNowUrl = buildWhatsAppUrl(
    siteContent.whatsappNumber,
    `Hi ${siteContent.contactPerson}! I want to order *${product.name}*\nFlavor: ${flavor}\nWeight: ${product.weight}\nQty: ${qty}\nTotal: ${formatINR(product.price * qty)}\nPlease confirm availability!`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface border border-border shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-obsidian/80 border border-border text-zinc-300 hover:text-white"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image */}
          <div className="relative bg-[#141418] aspect-square md:aspect-auto flex items-center justify-center overflow-hidden">
            <img src={safeImageSrc(product.image)} alt={product.name} className="w-full h-full object-cover" />
            {discountPct > 0 && (
              <span className="absolute top-4 left-4 bg-crimson text-white text-xs font-extrabold px-3 py-1 rounded-full">
                SAVE {discountPct}%
              </span>
            )}
          </div>

          {/* Details */}
          <div className="p-6 sm:p-8 flex flex-col space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-400">
                <span className="text-crimson">{product.category}</span>
                <span className="inline-flex items-center gap-1 text-gold">
                  <Star className="w-3.5 h-3.5 fill-gold" /> {product.rating.toFixed(1)} ({product.reviewsCount})
                </span>
              </div>
              <h3 className="font-display text-3xl font-extrabold uppercase text-white mt-1 leading-tight">
                {product.name}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                {product.brand} • {product.weight}
              </p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-extrabold text-white">{formatINR(product.price)}</span>
              {product.mrp > product.price && (
                <span className="text-base text-zinc-500 line-through">{formatINR(product.mrp)}</span>
              )}
              <span className="text-[11px] font-semibold text-emerald-400">
                {available ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed">{product.description}</p>

            {/* Highlights */}
            {product.highlights.length > 0 && (
              <div className="grid grid-cols-1 gap-1.5 pt-1">
                {product.highlights.map((h, i) => (
                  <div key={i} className="text-xs text-zinc-300 flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-gold shrink-0" /> {h}
                  </div>
                ))}
              </div>
            )}

            {/* Flavor */}
            {product.flavors.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">Select Flavor / Variant</label>
                <div className="flex flex-wrap gap-2">
                  {product.flavors.map((fl) => (
                    <button
                      key={fl}
                      type="button"
                      onClick={() => setFlavor(fl)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        flavor === fl
                          ? 'bg-crimson text-white border-crimson'
                          : 'bg-card text-zinc-300 border-border hover:border-zinc-500'
                      }`}
                    >
                      {fl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Buttons */}
            <div className="pt-2 space-y-3 mt-auto">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-card border border-border rounded-xl p-1.5">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 flex items-center justify-center text-zinc-300 hover:text-white"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-white">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                    className="w-8 h-8 flex items-center justify-center text-zinc-300 hover:text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  disabled={!available}
                  onClick={() => {
                    addToCart(product.id, flavor, qty);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-crimson hover:bg-crimson-dark disabled:bg-zinc-800 text-white font-bold py-3 rounded-xl text-sm transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </button>
              </div>

              <a
                href={buyNowUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/50 text-[#25D366] font-bold py-2.5 rounded-xl text-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Quick Order via WhatsApp
              </a>

              <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 justify-center">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> 100% Authentic & Sealed • Free Gym Pickup
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
