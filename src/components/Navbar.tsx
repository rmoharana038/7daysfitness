import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingBag, ShieldCheck, Flame, PhoneCall } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const { siteContent, cartCount, setCartOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isStore = location.pathname.startsWith('/store');

  const scrollToSection = (sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Editable Top Offer Strip */}
      {siteContent.offerBanner.enabled && (
        <div className="bg-gradient-to-r from-crimson-dark via-crimson to-crimson-dark text-white text-xs sm:text-sm py-2 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            <span className="inline-flex items-center gap-1 font-bold bg-gold text-obsidian px-2 py-0.5 rounded-full text-[11px] uppercase tracking-wider">
              <Flame className="w-3 h-3" /> {siteContent.offerBanner.badge}
            </span>
            <span className="font-semibold">
              {siteContent.offerBanner.title}{' '}
              <span className="text-gold font-extrabold">({siteContent.offerBanner.highlightPrice})</span>
            </span>
            <button
              onClick={() => scrollToSection('pricing')}
              className="underline font-bold hover:text-gold transition-colors"
            >
              Book Now →
            </button>
          </div>
        </div>
      )}

      {/* Main Nav */}
      <nav className="glass-panel border-b border-border/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <img
              src="/assets/logo.jpg"
              alt="7 Days Fitness Logo"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover border border-crimson/40 shadow-lg group-hover:border-crimson transition-colors"
            />
            <div className="leading-tight">
              <div className="font-display font-extrabold text-xl sm:text-2xl uppercase tracking-wide text-white">
                <span className="text-crimson">7</span> DAYS <span className="text-zinc-200">FITNESS</span>
              </div>
              <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                Unisex Gym • Balasore
              </div>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-7 text-sm font-semibold text-zinc-300">
            <button onClick={() => scrollToSection('hero')} className="hover:text-white transition-colors">
              Home
            </button>
            <button onClick={() => scrollToSection('services')} className="hover:text-white transition-colors">
              Services
            </button>
            <button onClick={() => scrollToSection('pricing')} className="hover:text-white transition-colors">
              Membership Plans
            </button>
            <Link
              to="/store"
              className={`inline-flex items-center gap-1.5 transition-colors ${
                isStore ? 'text-crimson font-bold' : 'hover:text-white'
              }`}
            >
              Supplement Store
              <span className="text-[10px] bg-gold/20 text-gold border border-gold/40 px-1.5 py-0.5 rounded font-bold">
                NEW
              </span>
            </Link>
            <button onClick={() => scrollToSection('contact')} className="hover:text-white transition-colors">
              Contact
            </button>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={`tel:+91${siteContent.phone.replace(/\D/g, '')}`}
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white bg-card border border-border px-3 py-2 rounded-xl transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-crimson" />
              {siteContent.phone}
            </a>

            <button
              onClick={() => setCartOpen(true)}
              aria-label="Open Cart"
              className="relative p-2.5 rounded-xl bg-card border border-border hover:border-crimson/60 text-white transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-crimson text-white text-[11px] font-bold flex items-center justify-center shadow-lg">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              to="/admin"
              title="Admin Portal (Clients & Store Sales)"
              className="hidden sm:inline-flex items-center gap-1.5 p-2.5 sm:px-3 sm:py-2 rounded-xl bg-card border border-border hover:border-gold/50 text-zinc-300 hover:text-gold text-xs font-semibold transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden xl:inline">Admin</span>
            </Link>

            <button
              onClick={() => scrollToSection('pricing')}
              className="hidden sm:inline-flex items-center bg-crimson hover:bg-crimson-dark text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-[0_4px_20px_rgba(225,29,42,0.35)] transition-all hover:scale-[1.02]"
            >
              Join Now
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl bg-card border border-border text-white"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-border bg-surface px-4 py-4 space-y-2">
            <button
              onClick={() => scrollToSection('hero')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-zinc-200 hover:bg-card font-medium"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('services')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-zinc-200 hover:bg-card font-medium"
            >
              Services (All 10 Programs)
            </button>
            <button
              onClick={() => scrollToSection('pricing')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-zinc-200 hover:bg-card font-medium"
            >
              Membership Plans & Offers
            </button>
            <Link
              to="/store"
              onClick={() => setMobileOpen(false)}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-gold bg-gold/10 border border-gold/25 font-semibold"
            >
              🛒 Supplement Store
            </Link>
            <button
              onClick={() => scrollToSection('contact')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-zinc-200 hover:bg-card font-medium"
            >
              Contact & Location
            </button>
            <div className="pt-2 border-t border-border flex flex-wrap gap-2">
              <Link
                to="/admin/clients"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg bg-card border border-border text-xs font-semibold text-zinc-300"
              >
                Clients Admin
              </Link>
              <Link
                to="/admin/store"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg bg-card border border-border text-xs font-semibold text-zinc-300"
              >
                Store Admin
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
