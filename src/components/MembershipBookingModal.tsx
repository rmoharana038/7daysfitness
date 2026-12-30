import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, MessageCircle, CalendarCheck } from 'lucide-react';
import type { MembershipPlan } from '../types';
import { useApp } from '../context/AppContext';
import {
  addMonthsToDate,
  buildWhatsAppUrl,
  formatINR,
  isValidPhone,
  submitNetlifyForm,
  todayISO,
} from '../utils/helpers';

interface Props {
  plan: MembershipPlan | null;
  onClose: () => void;
}

export const MembershipBookingModal: React.FC<Props> = ({ plan, onClose }) => {
  const { siteContent, addClient, showToast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [goal, setGoal] = useState(siteContent.services[0]?.name || 'Weight Loss');
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);

  // Reset confirmation screen whenever modal opens for a different plan
  useEffect(() => {
    if (plan) {
      setDone(false);
      setNotes('');
    }
  }, [plan?.id]);

  if (!plan) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    if (!isValidPhone(phone)) {
      showToast('Please enter a valid 10-digit mobile number.', 'error');
      return;
    }

    const start = todayISO();
    const expiry = addMonthsToDate(start, plan.durationMonths || 1);

    addClient({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      gender,
      planName: plan.name,
      goal,
      startDate: start,
      expiryDate: expiry,
      totalFee: plan.price,
      feePaid: 0,
      paymentStatus: 'Due',
      status: 'Pending',
      source: 'Website Booking',
      notes: notes.trim() || `Booked via website (${plan.discountLabel || 'Standard'})`,
    });

    await submitNetlifyForm('membership-booking', {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      gender,
      plan: plan.name,
      goal,
      price: formatINR(plan.price),
      notes: notes.trim(),
    });

    showToast('Slot booked! We saved your request.');
    setDone(true);
  };

  const whatsappUrl = buildWhatsAppUrl(
    siteContent.whatsappNumber,
    `Hi ${siteContent.contactPerson}! I want to book the *${plan.name}* (${formatINR(plan.price)}) at 7 Days Fitness Unisex Gym.\nName: ${name}\nPhone: ${phone}\nGoal: ${goal}\n${notes ? `Note: ${notes}` : ''}`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-3xl bg-surface border border-border overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-card border-b border-border flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-gold font-bold">Book Membership Slot</p>
            <h3 className="font-display text-2xl font-bold text-white uppercase">{plan.name}</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-obsidian border border-border text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {!done ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-crimson/10 border border-crimson/30">
                <div>
                  <div className="text-xs text-zinc-300">{plan.subtitle}</div>
                  {plan.discountLabel && (
                    <span className="inline-block mt-1 text-[10px] font-extrabold bg-gold text-obsidian px-2 py-0.5 rounded-full uppercase">
                      {plan.discountLabel}
                    </span>
                  )}
                </div>
                <div className="text-right">
                  {plan.originalPrice > plan.price && (
                    <div className="text-xs text-zinc-400 line-through">{formatINR(plan.originalPrice)}</div>
                  )}
                  <div className="font-display text-3xl font-extrabold text-white">{formatINR(plan.price)}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Phone / WhatsApp *</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Couple / Group / Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Primary Fitness Goal</label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                >
                  {siteContent.services.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Preferred Slot / Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Morning 6 AM batch / joining with friend"
                  className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-crimson hover:bg-crimson-dark text-white font-bold py-3.5 rounded-xl shadow-[0_6px_25px_rgba(225,29,42,0.35)] transition-all"
              >
                <CalendarCheck className="w-5 h-5" /> Confirm Slot Booking
              </button>
            </form>
          ) : (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-emerald-400" />
              </div>
              <div>
                <h4 className="font-display text-3xl font-bold text-white uppercase">Slot Reserved!</h4>
                <p className="text-sm text-zinc-400 mt-1">
                  We have saved your booking for <span className="text-white font-semibold">{plan.name}</span>.
                  Confirm instantly with {siteContent.contactPerson} on WhatsApp for priority onboarding!
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3.5 rounded-xl shadow-lg"
              >
                <MessageCircle className="w-5 h-5" /> Send Confirmation on WhatsApp
              </a>
              <button onClick={onClose} className="text-sm text-zinc-400 hover:text-white font-semibold">
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
