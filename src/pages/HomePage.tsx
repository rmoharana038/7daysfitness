import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Flame,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Clock,
  ExternalLink,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ServiceIcon } from '../components/ServiceIcon';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { MembershipBookingModal } from '../components/MembershipBookingModal';
import { BMICalculator } from '../components/BMICalculator';
import { buildWhatsAppUrl, formatINR, isValidPhone, safeHref, submitNetlifyForm } from '../utils/helpers';
import type { MembershipPlan, SupplementProduct } from '../types';

export const HomePage: React.FC = () => {
  const { siteContent, products, showToast } = useApp();
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<SupplementProduct | null>(null);
  const [flyerModal, setFlyerModal] = useState<string | null>(null);
  const [serviceFilter, setServiceFilter] = useState<string>('All');

  // Contact form
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cSubject, setCSubject] = useState('Membership Inquiry');
  const [cMessage, setCMessage] = useState('');
  const [cSent, setCSent] = useState(false);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const admissionPlans = siteContent.plans.filter((p) => p.group === 'admission');
  const withoutAdmPlans = siteContent.plans.filter((p) => p.group === 'without_admission');
  const specialPlans = siteContent.plans.filter((p) => p.group === 'special');
  const ptPlans = siteContent.plans.filter((p) => p.group === 'personal_training');

  const filteredServices =
    serviceFilter === 'All'
      ? siteContent.services
      : siteContent.services.filter((s) => s.category === serviceFilter);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPhone(cPhone)) {
      showToast('Please enter a valid 10-digit phone number.', 'error');
      return;
    }
    const ok = await submitNetlifyForm('contact', {
      name: cName.trim(),
      email: cEmail.trim(),
      phone: cPhone.trim(),
      subject: cSubject,
      message: cMessage.trim(),
    });
    if (!ok && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      showToast('Could not send message right now. Please message us on WhatsApp.', 'error');
      return;
    }
    setCSent(true);
    showToast('Message sent! We will get back to you soon.');
    setCName('');
    setCEmail('');
    setCPhone('');
    setCMessage('');
  };

  return (
    <div className="bg-obsidian">
      {/* HERO SECTION */}
      <section id="hero" className="relative min-h-[86vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <img
          src="/assets/hero-gym.jpg"
          alt="7 Days Fitness Unisex Gym Interior"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70 scale-[1.01]"
        />
        {/* Dramatic gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/40" />
        <div className="absolute inset-0 hero-grid opacity-40" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-crimson/20 border border-crimson/50 text-crimson-light text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" /> {siteContent.tagline}
              </span>
              {siteContent.offerBanner.enabled && (
                <span className="inline-flex items-center gap-1 bg-gold text-obsidian text-xs font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-full">
                  <Flame className="w-3.5 h-3.5" /> 50% OFF Admission
                </span>
              )}
            </div>

            <h1 className="font-display text-6xl sm:text-7xl lg:text-8xl font-extrabold uppercase leading-[0.92] tracking-tight text-white">
              {siteContent.heroTitle}{' '}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-crimson via-red-500 to-gold">
                {siteContent.heroHighlight}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl">
              {siteContent.heroSubtitle}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap gap-3.5 pt-2">
              <button
                onClick={() => {
                  const offerPlan = admissionPlans[0];
                  if (offerPlan) setSelectedPlan(offerPlan);
                }}
                className="inline-flex items-center gap-2 bg-crimson hover:bg-crimson-dark text-white font-bold px-7 py-4 rounded-2xl text-sm sm:text-base shadow-[0_10px_35px_rgba(225,29,42,0.45)] transition-all hover:scale-[1.02]"
              >
                {siteContent.offerBanner.enabled
                  ? siteContent.offerBanner.ctaText
                  : 'Book Membership'}
                <ArrowRight className="w-5 h-5" />
              </button>

              <Link
                to="/store"
                className="inline-flex items-center gap-2 bg-card/90 hover:bg-zinc-800 border border-border hover:border-gold/60 text-white font-bold px-6 py-4 rounded-2xl text-sm sm:text-base backdrop-blur-md transition-all"
              >
                Shop Supplements
              </Link>

              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  `Hi ${siteContent.contactPerson}! I want to visit 7 Days Fitness Unisex Gym in Balasore.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/50 text-[#25D366] font-bold px-5 py-4 rounded-2xl text-sm backdrop-blur-md transition-all"
              >
                <MessageCircle className="w-5 h-5" /> WhatsApp
              </a>
            </div>

            {/* Location & Phone pill */}
            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-zinc-400">
              <a
                href={siteContent.googleMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <MapPin className="w-4 h-4 text-crimson" /> Glory Tower, ITI Square, Balasore
              </a>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gold" /> {siteContent.hours}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="relative z-20 -mt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 rounded-3xl bg-surface/95 border border-border backdrop-blur-xl shadow-2xl">
          {siteContent.stats.map((st, idx) => (
            <div key={idx} className="text-center p-2">
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                {st.value}
              </div>
              <div className="text-xs sm:text-sm text-zinc-400 font-medium mt-0.5">{st.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* OFFICIAL NEW YEAR OFFER HIGHLIGHT */}
      {siteContent.offerBanner.enabled && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-br from-[#1f0d0f] via-card to-obsidian border border-crimson/40 overflow-hidden shadow-[0_20px_60px_rgba(225,29,42,0.12)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 p-8 sm:p-12 space-y-6">
                <span className="inline-flex items-center gap-2 bg-gold text-obsidian text-xs font-extrabold uppercase tracking-widest px-3.5 py-1.5 rounded-full">
                  <Flame className="w-4 h-4" /> {siteContent.offerBanner.badge}
                </span>
                <h2 className="font-display text-4xl sm:text-6xl font-extrabold uppercase text-white leading-[0.95]">
                  {siteContent.offerBanner.title}
                </h2>
                <p className="text-zinc-300 text-base sm:text-lg max-w-xl">
                  {siteContent.offerBanner.subtitle} Start your fitness journey at Balasore’s premier unisex gym with
                  50% off admission fee.
                </p>

                <div className="flex flex-wrap items-baseline gap-4 p-4 rounded-2xl bg-obsidian/70 border border-border w-fit">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-zinc-400 block">Offer Slot Price</span>
                    <span className="font-display text-5xl font-extrabold text-gold">
                      {siteContent.offerBanner.highlightPrice}
                    </span>
                  </div>
                  <div className="pl-4 border-l border-border">
                    <span className="text-xs uppercase tracking-widest text-zinc-500 block">Regular Admission</span>
                    <span className="font-display text-2xl font-bold text-zinc-500 line-through">
                      {siteContent.offerBanner.regularPrice}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => admissionPlans[0] && setSelectedPlan(admissionPlans[0])}
                    className="bg-crimson hover:bg-crimson-dark text-white font-bold px-7 py-3.5 rounded-xl shadow-lg transition-all hover:scale-[1.02]"
                  >
                    Book Your Slot Today
                  </button>
                  <button
                    onClick={() => setFlyerModal('/assets/offer-flyer.jpg')}
                    className="bg-card hover:bg-zinc-800 border border-border text-zinc-200 font-semibold px-5 py-3.5 rounded-xl text-sm transition-colors"
                  >
                    View Official Offer Flyer
                  </button>
                  <button
                    onClick={() => setFlyerModal('/assets/rate-card.jpg')}
                    className="bg-card hover:bg-zinc-800 border border-border text-zinc-200 font-semibold px-5 py-3.5 rounded-xl text-sm transition-colors"
                  >
                    View Standard Rate Card
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 p-6 lg:p-8 flex justify-center">
                <button
                  onClick={() => setFlyerModal('/assets/offer-flyer.jpg')}
                  className="group relative max-w-xs w-full rounded-2xl overflow-hidden border-2 border-gold/40 shadow-2xl hover:border-gold transition-all"
                >
                  <img
                    src="/assets/offer-flyer.jpg"
                    alt="7 Days Fitness New Year Dhamaka Offer"
                    className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 text-center text-xs font-bold text-gold opacity-0 group-hover:opacity-100 transition-opacity">
                    Click to enlarge flyer
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ALL 10 SERVICES SECTION */}
      <section id="services" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-crimson mb-2">
              Programs Built For Results
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-extrabold uppercase text-white leading-none">
              Our <span className="text-crimson">Training Services</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {['All', 'Transformation', 'Training', 'Nutrition & Coaching'].map((cat) => (
              <button
                key={cat}
                onClick={() => setServiceFilter(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                  serviceFilter === cat
                    ? 'bg-crimson text-white border-crimson'
                    : 'bg-card text-zinc-400 border-border hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="group p-5 rounded-2xl bg-card border border-border hover:border-crimson/60 flex flex-col transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-12 h-12 rounded-2xl bg-crimson/15 border border-crimson/30 flex items-center justify-center text-crimson group-hover:bg-crimson group-hover:text-white transition-colors mb-4">
                <ServiceIcon name={service.icon} className="w-6 h-6" />
              </div>

              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                {service.category}
              </span>
              <h3 className="font-display text-2xl font-bold uppercase text-white mt-0.5 leading-tight">
                {service.name}
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed mt-2 flex-1">{service.shortDesc}</p>

              <ul className="mt-4 pt-3 border-t border-border/70 space-y-1.5">
                {service.highlights.slice(0, 2).map((h, i) => (
                  <li key={i} className="text-[11px] text-zinc-300 flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-gold shrink-0" /> {h}
                  </li>
                ))}
              </ul>

              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  `Hi ${siteContent.contactPerson}! I want details about the *${service.name}* program at 7 Days Fitness Unisex Gym.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-between text-xs font-bold text-crimson hover:text-gold transition-colors"
              >
                Inquire Program <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>

        {/* Strength Zone Visual Feature */}
        <div className="mt-10 relative rounded-3xl overflow-hidden border border-border min-h-[260px] flex items-center">
          <img
            src="/assets/strength-zone.jpg"
            alt="Strength and Cardio Zone at 7 Days Fitness"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/80 to-transparent" />
          <div className="relative z-10 p-8 sm:p-12 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-gold">
              Unisex Safe & Welcoming Atmosphere
            </span>
            <h3 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-white mt-1 leading-tight">
              Train Hard. Recover Smart. Stay Consistent 7 Days a Week.
            </h3>
            <p className="text-sm text-zinc-300 mt-3">
              Whether you’re stepping into a gym for the first time or pushing for heavy personal records, our coaches
              support every goal under one roof.
            </p>
          </div>
        </div>
      </section>

      {/* MEMBERSHIP PLANS & PRICING */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold mb-2">
            Transparent Pricing • No Hidden Fees
          </p>
          <h2 className="font-display text-4xl sm:text-6xl font-extrabold uppercase text-white leading-none">
            Membership <span className="text-crimson">Packages</span>
          </h2>
          <p className="text-sm text-zinc-400 mt-3">
            Choose from Admission Offer plans, flexible Without-Admission packages, Couple & Group discounts, or 1-on-1
            Personal Training.
          </p>
        </div>

        {/* Row 1: With Admission */}
        <div className="mb-10">
          <h3 className="font-display text-2xl font-bold uppercase text-white mb-4 flex items-center gap-2">
            <Flame className="w-5 h-5 text-gold" /> With Admission Category
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {admissionPlans.map((plan) => (
              <div
                key={plan.id}
                className={`relative p-7 rounded-3xl border flex flex-col ${
                  plan.isOffer
                    ? 'bg-gradient-to-br from-[#231012] via-card to-obsidian border-gold/60 shadow-[0_12px_45px_rgba(245,184,0,0.12)]'
                    : 'bg-card border-border'
                }`}
              >
                {plan.discountLabel && (
                  <span className="absolute -top-3 right-6 bg-gold text-obsidian text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
                    {plan.discountLabel}
                  </span>
                )}
                <h4 className="font-display text-3xl font-extrabold uppercase text-white">{plan.name}</h4>
                <p className="text-xs text-zinc-400 mt-1">{plan.subtitle}</p>
                <div className="mt-5 flex items-baseline gap-3">
                  <span className="font-display text-5xl font-extrabold text-white">{formatINR(plan.price)}</span>
                  {plan.originalPrice > plan.price && (
                    <span className="text-lg text-zinc-500 line-through">{formatINR(plan.originalPrice)}</span>
                  )}
                </div>
                <ul className="mt-6 space-y-2.5 flex-1">
                  {plan.features.map((f, i) => (
                    <li key={i} className="text-sm text-zinc-300 flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-gold shrink-0 mt-0.5" /> {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => setSelectedPlan(plan)}
                  className={`mt-7 w-full py-3.5 rounded-xl font-bold text-sm transition-all ${
                    plan.isOffer
                      ? 'bg-gold hover:bg-gold-dark text-obsidian'
                      : 'bg-crimson hover:bg-crimson-dark text-white'
                  }`}
                >
                  Book This Plan
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Without Admission Packages */}
        <div className="mb-10">
          <h3 className="font-display text-2xl font-bold uppercase text-white mb-4">
            Without Admission Packages
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {withoutAdmPlans.map((plan) => (
              <div
                key={plan.id}
                className={`relative p-6 rounded-2xl border flex flex-col transition-transform hover:-translate-y-1 ${
                  plan.popular ? 'bg-gradient-to-b from-crimson/15 to-card border-crimson/70' : 'bg-card border-border'
                }`}
              >
                {plan.discountLabel && (
                  <span className="self-start mb-2 text-[10px] font-extrabold uppercase tracking-wider bg-crimson/20 text-crimson-light border border-crimson/40 px-2.5 py-0.5 rounded-full">
                    {plan.discountLabel}
                  </span>
                )}
                <h4 className="font-display text-2xl font-extrabold uppercase text-white">{plan.name}</h4>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-extrabold text-white">{formatINR(plan.price)}</span>
                  {plan.originalPrice > plan.price && (
                    <span className="text-sm text-zinc-500 line-through">{formatINR(plan.originalPrice)}</span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-400 mt-1">
                  ≈ {formatINR(Math.round(plan.price / plan.durationMonths))}/month
                </p>
                <ul className="mt-4 space-y-2 flex-1">
                  {plan.features.map((f, i) => (
                    <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-crimson shrink-0 mt-0.5" /> {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => setSelectedPlan(plan)}
                  className="mt-5 w-full py-2.5 rounded-xl bg-obsidian border border-border hover:bg-crimson hover:border-crimson text-white font-bold text-xs transition-colors"
                >
                  Select Plan
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Row 3: Couple/Group & Personal Training */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Couple & Group */}
          <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
            <h3 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-gold" /> Couple & Group Discounts
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {specialPlans.map((plan) => (
                <div key={plan.id} className="p-4 rounded-2xl bg-obsidian border border-border flex flex-col">
                  <span className="self-start text-[10px] font-extrabold bg-gold text-obsidian px-2 py-0.5 rounded-full uppercase">
                    {plan.discountLabel}
                  </span>
                  <h4 className="font-display text-2xl font-bold uppercase text-white mt-2">{plan.name}</h4>
                  <p className="text-xs text-zinc-400 mt-1 flex-1">{plan.subtitle}</p>
                  <button
                    onClick={() => setSelectedPlan(plan)}
                    className="mt-4 w-full py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold transition-colors"
                  >
                    Claim Discount
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Personal Training */}
          <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
            <h3 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-crimson" /> Personal Training Package
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ptPlans.map((plan) => (
                <div key={plan.id} className="p-4 rounded-2xl bg-obsidian border border-border flex flex-col">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-zinc-400">
                      {plan.durationMonths} {plan.durationMonths === 1 ? 'Month' : 'Months'} PT
                    </span>
                    {plan.discountLabel && (
                      <span className="text-[10px] font-extrabold bg-crimson text-white px-2 py-0.5 rounded-full uppercase">
                        {plan.discountLabel}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-extrabold text-white">{formatINR(plan.price)}</span>
                    {plan.originalPrice > plan.price && (
                      <span className="text-sm text-zinc-500 line-through">{formatINR(plan.originalPrice)}</span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 flex-1">{plan.subtitle}</p>
                  <button
                    onClick={() => setSelectedPlan(plan)}
                    className="mt-4 w-full py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold transition-colors"
                  >
                    Book Personal Trainer
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED SUPPLEMENTS PREVIEW */}
      <section className="py-20 bg-surface/60 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold mb-2">
                100% Authentic • Gym Pickup & Balasore Delivery
              </p>
              <h2 className="font-display text-4xl sm:text-6xl font-extrabold uppercase text-white leading-none">
                Supplement <span className="text-crimson">Store</span>
              </h2>
            </div>
            <Link
              to="/store"
              className="inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-obsidian font-extrabold px-5 py-3 rounded-xl text-sm transition-colors self-start sm:self-auto"
            >
              Visit Full Store ({products.length} Items) <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </div>
      </section>

      {/* BMI CALCULATOR */}
      <BMICalculator />

      {/* CONTACT, MAP & INSTAGRAM SECTION */}
      <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-crimson mb-2">
            Visit Or Message Us Anytime
          </p>
          <h2 className="font-display text-4xl sm:text-6xl font-extrabold uppercase text-white leading-none">
            Get In <span className="text-crimson">Touch</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Info + Map */}
          <div className="lg:col-span-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <a
                href={`tel:+91${siteContent.phone.replace(/\D/g, '')}`}
                className="p-5 rounded-2xl bg-card border border-border hover:border-crimson/60 transition-colors"
              >
                <Phone className="w-5 h-5 text-crimson mb-2" />
                <div className="text-xs text-zinc-400">Call / Inquiry ({siteContent.contactPerson})</div>
                <div className="font-bold text-white mt-0.5">+91 {siteContent.phone}</div>
              </a>
              <a
                href={`mailto:${siteContent.email}`}
                className="p-5 rounded-2xl bg-card border border-border hover:border-crimson/60 transition-colors"
              >
                <Mail className="w-5 h-5 text-crimson mb-2" />
                <div className="text-xs text-zinc-400">Email Contact</div>
                <div className="font-bold text-white text-[13px] mt-0.5 break-words">{siteContent.email}</div>
              </a>
              <a
                href={safeHref(siteContent.instagramUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-5 rounded-2xl bg-card border border-border hover:border-pink-500/60 transition-colors"
              >
                <Instagram className="w-5 h-5 text-pink-500 mb-2" />
                <div className="text-xs text-zinc-400">Follow on Instagram</div>
                <div className="font-bold text-white mt-0.5 inline-flex items-center gap-1">
                  {siteContent.instagramHandle} <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                </div>
              </a>
              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  `Hi ${siteContent.contactPerson}! I want to know more about 7 Days Fitness Unisex Gym.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="p-5 rounded-2xl bg-card border border-border hover:border-[#25D366]/60 transition-colors"
              >
                <MessageCircle className="w-5 h-5 text-[#25D366] mb-2" />
                <div className="text-xs text-zinc-400">Instant WhatsApp</div>
                <div className="font-bold text-[#25D366] mt-0.5">Chat With Trainer →</div>
              </a>
            </div>

            {/* Map Embed */}
            <div className="rounded-3xl overflow-hidden border border-border bg-card">
              <div className="p-4 flex items-center justify-between gap-3 border-b border-border">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-5 h-5 text-crimson shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white text-sm">7 Days Fitness Unisex Gym</div>
                    <div className="text-xs text-zinc-400">{siteContent.address}</div>
                  </div>
                </div>
                <a
                  href={safeHref(siteContent.googleMapUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 bg-crimson hover:bg-crimson-dark text-white text-xs font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5"
                >
                  Open Map <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <iframe
                title="7 Days Fitness Location Map"
                src={safeHref(siteContent.googleMapEmbedUrl, '')}
                sandbox="allow-scripts allow-same-origin allow-popups"
                className="w-full h-64 border-0 grayscale contrast-125 opacity-90 hover:grayscale-0 transition-all"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Right Email Contact Form (Netlify Forms) */}
          <div className="lg:col-span-6 p-7 sm:p-9 rounded-3xl bg-card border border-border">
            <h3 className="font-display text-3xl font-extrabold uppercase text-white mb-1">
              Send Us an Email
            </h3>
            <p className="text-xs text-zinc-400 mb-6">
              Ask about memberships, diet plans, personal training, or bulk supplement orders.
            </p>

            {cSent ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h4 className="font-display text-3xl font-bold text-white uppercase">Message Received!</h4>
                <p className="text-sm text-zinc-400">
                  Thank you for contacting 7 Days Fitness. {siteContent.contactPerson} will reach out shortly.
                </p>
                <button
                  onClick={() => setCSent(false)}
                  className="text-xs font-bold text-crimson hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form name="contact" method="POST" data-netlify="true" onSubmit={handleContactSubmit} className="space-y-4">
                <input type="hidden" name="form-name" value="contact" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Your Name *</label>
                    <input
                      required
                      type="text"
                      name="name"
                      value={cName}
                      onChange={(e) => setCName(e.target.value)}
                      placeholder="Full name"
                      className="w-full bg-obsidian border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-crimson"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Phone / WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      name="phone"
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                      placeholder="9861XXXXXX"
                      className="w-full bg-obsidian border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-crimson"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Email Address *</label>
                    <input
                      required
                      type="email"
                      name="email"
                      value={cEmail}
                      onChange={(e) => setCEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-obsidian border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-crimson"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Inquiry Topic</label>
                    <select
                      name="subject"
                      value={cSubject}
                      onChange={(e) => setCSubject(e.target.value)}
                      className="w-full bg-obsidian border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-crimson"
                    >
                      <option>Membership Inquiry</option>
                      <option>New Year 50% Off Offer</option>
                      <option>Personal Training</option>
                      <option>Diet Plan Consultation</option>
                      <option>Supplement Order Query</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Message *</label>
                  <textarea
                    required
                    rows={4}
                    name="message"
                    value={cMessage}
                    onChange={(e) => setCMessage(e.target.value)}
                    placeholder="Tell us about your fitness goal or question..."
                    className="w-full bg-obsidian border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-crimson resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 bg-crimson hover:bg-crimson-dark text-white font-bold py-3.5 rounded-xl shadow-[0_8px_25px_rgba(225,29,42,0.3)] transition-all"
                >
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Modals */}
      <MembershipBookingModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} />
      <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />

      {/* Flyer Lightbox */}
      {flyerModal && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setFlyerModal(null)}
        >
          <button
            onClick={() => setFlyerModal(null)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-card border border-border text-white"
            aria-label="Close flyer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={flyerModal}
            alt="Official Gym Flyer"
            className="max-h-[90vh] w-auto rounded-2xl shadow-2xl border border-border"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
