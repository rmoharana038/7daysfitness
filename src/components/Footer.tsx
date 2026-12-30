import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Instagram, MapPin, Phone, Mail, Clock, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { safeHref } from '../utils/helpers';

export const Footer: React.FC = () => {
  const { siteContent } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const goToSection = (sectionId: string) => {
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
    <footer className="bg-surface border-t border-border text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img
                src="/assets/logo.jpg"
                alt="7 Days Fitness"
                className="w-12 h-12 rounded-xl object-cover border border-crimson/40"
              />
              <div>
                <div className="font-display text-2xl font-extrabold uppercase text-white tracking-wide">
                  <span className="text-crimson">7</span> DAYS FITNESS
                </div>
                <div className="text-xs uppercase tracking-widest text-zinc-500">Unisex Gym • Balasore</div>
              </div>
            </Link>
            <p className="text-sm leading-relaxed">
              Dedicated to real transformations with structured strength training, cardio, personalized diet plans,
              expert 1-on-1 coaching, and 100% genuine supplements.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={safeHref(siteContent.instagramUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-card border border-border hover:border-crimson/60 hover:text-white text-xs font-semibold transition-colors"
              >
                <Instagram className="w-4 h-4 text-crimson" />
                {siteContent.instagramHandle}
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-display text-lg uppercase font-bold text-white tracking-wider mb-4">
              Our Services
            </h4>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {siteContent.services.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => goToSection('services')}
                    className="hover:text-crimson transition-colors text-left"
                  >
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg uppercase font-bold text-white tracking-wider mb-4">
              Store
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/store" className="hover:text-white inline-flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-gold" /> Supplement Store
                </Link>
              </li>
              <li>
                <button type="button" onClick={() => goToSection('pricing')} className="hover:text-white text-left">
                  Membership & Offers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToSection('bmi')} className="hover:text-white text-left">
                  BMI & Goal Calculator
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-lg uppercase font-bold text-white tracking-wider mb-4">
              Visit Us
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-crimson shrink-0 mt-0.5" />
                <a
                  href={safeHref(siteContent.googleMapUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {siteContent.address}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-crimson shrink-0" />
                <a href={`tel:+91${siteContent.phone.replace(/\D/g, '')}`} className="hover:text-white">
                  +91 {siteContent.phone} ({siteContent.contactPerson})
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-crimson shrink-0" />
                <a href={`mailto:${siteContent.email}`} className="hover:text-white break-words">
                  {siteContent.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-crimson shrink-0" />
                <span>{siteContent.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} {siteContent.gymName} Unisex Gym, Balasore. All rights reserved.</p>
          <p>
            Coupon Code: <span className="text-gold font-bold">{siteContent.couponCode}</span> for{' '}
            {siteContent.couponDiscountPercent}% off supplements
          </p>
        </div>
      </div>
    </footer>
  );
};
