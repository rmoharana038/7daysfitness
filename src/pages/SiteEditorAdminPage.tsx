import React, { useEffect, useState } from 'react';
import { Save, RotateCcw, Download, Flame, Phone, Globe, Tag, Lock, Eye, EyeOff } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { useApp } from '../context/AppContext';
import type { SiteContent } from '../types';
import { downloadJSON, hashPasscode } from '../utils/helpers';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';

export const SiteEditorAdminPage: React.FC = () => {
  const { siteContent, updateSiteContent, resetSiteContent, showToast } = useApp();
  const [draft, setDraft] = useState<SiteContent>(structuredClone(siteContent));
  const [newPasscode, setNewPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);

  useEffect(() => {
    setDraft(structuredClone(siteContent));
  }, [siteContent]);

  const updateField = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateOffer = <K extends keyof SiteContent['offerBanner']>(
    key: K,
    value: SiteContent['offerBanner'][K]
  ) => {
    setDraft((prev) => ({
      ...prev,
      offerBanner: { ...prev.offerBanner, [key]: value },
    }));
  };

  const updatePlanPrice = (id: string, field: 'price' | 'originalPrice' | 'discountLabel', value: string) => {
    setDraft((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === id
          ? {
              ...p,
              [field]: field === 'discountLabel' ? value : Number(value) || 0,
            }
          : p
      ),
    }));
  };

  const updateService = (id: string, field: 'name' | 'shortDesc', value: string) => {
    setDraft((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let nextHash = draft.adminPasscodeHash;
    const trimmedPass = newPasscode.trim();
    if (trimmedPass.length > 0) {
      if (trimmedPass.length < 6) {
        showToast('New admin passcode must be at least 6 characters.', 'error');
        return;
      }
      nextHash = await hashPasscode(trimmedPass);
    }
    const clamped: SiteContent = {
      ...draft,
      adminPasscodeHash: nextHash,
      couponDiscountPercent: Math.min(90, Math.max(0, Number(draft.couponDiscountPercent) || 0)),
      localDeliveryFee: Math.max(0, Number(draft.localDeliveryFee) || 0),
      plans: draft.plans.map((p) => ({
        ...p,
        price: Math.max(0, Number(p.price) || 0),
        originalPrice: Math.max(0, Number(p.originalPrice) || 0),
      })),
    };
    delete clamped.adminPasscode;
    updateSiteContent(clamped);
    setNewPasscode('');
  };

  const handleExportSiteJSON = () => {
    downloadJSON('site-content.json', draft);
    showToast('Downloaded site-content.json');
  };

  return (
    <AdminLayout>
      <form onSubmit={handleSave} className="space-y-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Editable Website CMS</p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white">
              Website Content <span className="text-crimson">Editor</span>
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportSiteJSON}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-card border border-border hover:border-gold text-xs font-bold text-zinc-200"
            >
              <Download className="w-4 h-4 text-gold" /> Export JSON
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirm('Reset all website text, pricing & offers to default?')) {
                  resetSiteContent();
                  setDraft(structuredClone(DEFAULT_SITE_CONTENT));
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-card border border-border hover:border-zinc-500 text-xs font-bold text-zinc-300"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold shadow-lg"
            >
              <Save className="w-4 h-4" /> Save Changes Live
            </button>
          </div>
        </div>

        {/* Hero & Branding */}
        <section className="p-6 rounded-2xl bg-card border border-border space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-crimson" /> Brand & Hero Section
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Gym Name</label>
              <input
                value={draft.gymName}
                onChange={(e) => updateField('gymName', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Tagline</label>
              <input
                value={draft.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Hero Headline (Line 1)</label>
              <input
                value={draft.heroTitle}
                onChange={(e) => updateField('heroTitle', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Hero Highlight (Colored)</label>
              <input
                value={draft.heroHighlight}
                onChange={(e) => updateField('heroHighlight', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">Hero Subtitle</label>
            <textarea
              rows={2}
              value={draft.heroSubtitle}
              onChange={(e) => updateField('heroSubtitle', e.target.value)}
              className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2 text-sm text-white"
            />
          </div>
        </section>

        {/* Offer Banner */}
        <section className="p-6 rounded-2xl bg-card border border-gold/40 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-gold" /> Promo / Offer Banner
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-gold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.offerBanner.enabled}
                onChange={(e) => updateOffer('enabled', e.target.checked)}
                className="accent-gold w-4 h-4"
              />
              Show Offer Banner
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Badge Text</label>
              <input
                value={draft.offerBanner.badge}
                onChange={(e) => updateOffer('badge', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Offer Title</label>
              <input
                value={draft.offerBanner.title}
                onChange={(e) => updateOffer('title', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">CTA Button Text</label>
              <input
                value={draft.offerBanner.ctaText}
                onChange={(e) => updateOffer('ctaText', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Highlight Price</label>
              <input
                value={draft.offerBanner.highlightPrice}
                onChange={(e) => updateOffer('highlightPrice', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Regular Price (Strike)</label>
              <input
                value={draft.offerBanner.regularPrice}
                onChange={(e) => updateOffer('regularPrice', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Subtitle</label>
              <input
                value={draft.offerBanner.subtitle}
                onChange={(e) => updateOffer('subtitle', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </section>

        {/* Contact & Social */}
        <section className="p-6 rounded-2xl bg-card border border-border space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
            <Phone className="w-5 h-5 text-emerald-400" /> Contact, WhatsApp & Social Links
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Phone Display</label>
              <input
                value={draft.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">WhatsApp Digits (with 91)</label>
              <input
                value={draft.whatsappNumber}
                onChange={(e) => updateField('whatsappNumber', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Contact Person</label>
              <input
                value={draft.contactPerson}
                onChange={(e) => updateField('contactPerson', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Email Address</label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Instagram URL</label>
              <input
                value={draft.instagramUrl}
                onChange={(e) => updateField('instagramUrl', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Google Map Link</label>
              <input
                value={draft.googleMapUrl}
                onChange={(e) => updateField('googleMapUrl', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Address</label>
              <input
                value={draft.address}
                onChange={(e) => updateField('address', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Opening Hours</label>
              <input
                value={draft.hours}
                onChange={(e) => updateField('hours', e.target.value)}
                className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </section>

        {/* Store Coupon & Admin Security */}
        <section className="p-6 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
              <Tag className="w-5 h-5 text-gold" /> Store Settings
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Coupon Code</label>
                <input
                  value={draft.couponCode}
                  onChange={(e) => updateField('couponCode', e.target.value.toUpperCase())}
                  className="w-full bg-obsidian border border-border rounded-xl px-3 py-2 text-sm text-gold uppercase font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Discount %</label>
                <input
                  type="number"
                  value={draft.couponDiscountPercent}
                  onChange={(e) => updateField('couponDiscountPercent', Number(e.target.value) || 0)}
                  className="w-full bg-obsidian border border-border rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Local Delivery ₹</label>
                <input
                  type="number"
                  value={draft.localDeliveryFee}
                  onChange={(e) => updateField('localDeliveryFee', Number(e.target.value) || 0)}
                  className="w-full bg-obsidian border border-border rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
              <Lock className="w-5 h-5 text-crimson" /> Admin Passcode
            </h2>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">
                New Passcode (leave blank to keep current)
              </label>
              <div className="relative">
                <input
                  type={showPasscode ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min 6 characters"
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  className="w-full bg-obsidian border border-border rounded-xl px-3.5 py-2 pr-10 text-sm text-white"
                />
                <button
                  type="button"
                  aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  onClick={() => setShowPasscode(!showPasscode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1.5">
                Stored as a SHA-256 hash — plaintext passcodes are never saved in your JSON backups.
              </p>
            </div>
          </div>
        </section>

        {/* Editable Membership Plans Pricing */}
        <section className="p-6 rounded-2xl bg-card border border-border space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Membership Plan Pricing
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draft.plans.map((p) => (
              <div key={p.id} className="p-3.5 rounded-xl bg-obsidian border border-border space-y-2">
                <div className="font-bold text-sm text-white">{p.name}</div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] text-zinc-500">Original ₹</label>
                    <input
                      type="number"
                      value={p.originalPrice}
                      onChange={(e) => updatePlanPrice(p.id, 'originalPrice', e.target.value)}
                      className="w-full bg-card border border-border rounded-lg px-2 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500">Final ₹</label>
                    <input
                      type="number"
                      value={p.price}
                      onChange={(e) => updatePlanPrice(p.id, 'price', e.target.value)}
                      className="w-full bg-card border border-border rounded-lg px-2 py-1.5 text-xs text-gold font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500">Badge</label>
                    <input
                      value={p.discountLabel || ''}
                      onChange={(e) => updatePlanPrice(p.id, 'discountLabel', e.target.value)}
                      placeholder="e.g. 20% OFF"
                      className="w-full bg-card border border-border rounded-lg px-2 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Editable Services */}
        <section className="p-6 rounded-2xl bg-card border border-border space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Editable Services ({draft.services.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draft.services.map((s) => (
              <div key={s.id} className="p-3.5 rounded-xl bg-obsidian border border-border space-y-2">
                <input
                  value={s.name}
                  onChange={(e) => updateService(s.id, 'name', e.target.value)}
                  className="w-full bg-card border border-border rounded-lg px-2.5 py-1.5 text-sm font-bold text-white"
                />
                <textarea
                  rows={2}
                  value={s.shortDesc}
                  onChange={(e) => updateService(s.id, 'shortDesc', e.target.value)}
                  className="w-full bg-card border border-border rounded-lg px-2.5 py-1.5 text-xs text-zinc-300"
                />
              </div>
            ))}
          </div>
        </section>
      </form>
    </AdminLayout>
  );
};
