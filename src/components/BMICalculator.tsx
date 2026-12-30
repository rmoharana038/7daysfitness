import React, { useState } from 'react';
import { Calculator, ArrowRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/helpers';

export const BMICalculator: React.FC = () => {
  const { siteContent } = useApp();
  const [height, setHeight] = useState('172');
  const [weight, setWeight] = useState('72');
  const [goal, setGoal] = useState<'fat-loss' | 'muscle-gain' | 'weight-gain' | 'cutting'>('muscle-gain');

  const hMeters = Number(height) / 100;
  const wKg = Number(weight);
  const bmi = hMeters > 0 && wKg > 0 ? wKg / (hMeters * hMeters) : 0;

  let bmiLabel = 'Enter valid stats';
  let bmiColor = 'text-zinc-400';
  let recommendedProgram = 'Weight Training + Diet Plan';
  let recommendedSupplement = 'Pro Series Whey Protein Blend';

  if (bmi > 0) {
    if (bmi < 18.5) {
      bmiLabel = 'Underweight';
      bmiColor = 'text-sky-400';
      recommendedProgram = 'Weight Gain + Bulking + Diet Plan';
      recommendedSupplement = 'Titan Serious Mass Gainer';
    } else if (bmi < 25) {
      bmiLabel = 'Healthy Range';
      bmiColor = 'text-emerald-400';
      recommendedProgram = goal === 'cutting' ? 'Cutting + Strength Training' : 'Muscle Gain + Strength Training';
      recommendedSupplement = goal === 'cutting' ? 'Isolate Zero Carb Whey' : 'Micronized Creatine + Whey';
    } else if (bmi < 30) {
      bmiLabel = 'Overweight';
      bmiColor = 'text-amber-400';
      recommendedProgram = 'Weight Loss + Cardio + Diet Plan';
      recommendedSupplement = 'Isolate Whey + Thermo Shred';
    } else {
      bmiLabel = 'High BMI';
      bmiColor = 'text-crimson';
      recommendedProgram = 'Weight Loss + Personal Trainer + Diet Plan';
      recommendedSupplement = 'Multivitamin + Thermo Shred';
    }
  }

  const dailyProtein = wKg > 0 ? Math.round(wKg * (goal === 'fat-loss' || goal === 'cutting' ? 1.8 : 1.6)) : 0;

  return (
    <section id="bmi" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="rounded-3xl bg-gradient-to-br from-surface via-card to-obsidian border border-border overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left Form */}
          <div className="p-8 sm:p-10">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold bg-gold/10 border border-gold/30 px-3 py-1 rounded-full mb-4">
              <Calculator className="w-3.5 h-3.5" /> Free Fitness Tool
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white leading-tight">
              Calculate Your <span className="text-crimson">BMI & Plan</span>
            </h2>
            <p className="text-sm text-zinc-400 mt-2 mb-6">
              Get an instant BMI check, daily protein target, and our coach-recommended program & supplement stack.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Height (cm)</label>
                <input
                  type="number"
                  min={100}
                  max={240}
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full bg-obsidian border border-border rounded-xl px-4 py-3 text-white font-bold focus:outline-none focus:border-crimson"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Weight (kg)</label>
                <input
                  type="number"
                  min={25}
                  max={220}
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-obsidian border border-border rounded-xl px-4 py-3 text-white font-bold focus:outline-none focus:border-crimson"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">Target Goal</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'fat-loss', label: 'Weight Loss' },
                  { id: 'muscle-gain', label: 'Muscle Gain' },
                  { id: 'weight-gain', label: 'Weight Gain / Bulk' },
                  { id: 'cutting', label: 'Cutting / Shred' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGoal(opt.id as typeof goal)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                      goal === opt.id
                        ? 'bg-crimson text-white border-crimson'
                        : 'bg-obsidian text-zinc-400 border-border hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Result */}
          <div className="p-8 sm:p-10 bg-obsidian/70 border-t lg:border-t-0 lg:border-l border-border flex flex-col justify-center">
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Your BMI Score</p>
                <div className="font-display text-6xl font-extrabold text-white mt-1">
                  {bmi > 0 ? bmi.toFixed(1) : '--'}
                </div>
              </div>
              <span className={`text-sm font-bold px-3 py-1 rounded-full bg-card border border-border ${bmiColor}`}>
                {bmiLabel}
              </span>
            </div>

            <div className="space-y-3 mb-7">
              <div className="p-3.5 rounded-2xl bg-card border border-border flex items-center justify-between">
                <span className="text-xs text-zinc-400 font-medium">Daily Protein Target</span>
                <span className="font-bold text-white">{dailyProtein > 0 ? `~${dailyProtein}g / day` : '--'}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-card border border-border flex items-center justify-between gap-4">
                <span className="text-xs text-zinc-400 font-medium shrink-0">Recommended Program</span>
                <span className="font-bold text-crimson text-right text-sm">{recommendedProgram}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-card border border-border flex items-center justify-between gap-4">
                <span className="text-xs text-zinc-400 font-medium shrink-0">Supplement Match</span>
                <span className="font-bold text-gold text-right text-sm">{recommendedSupplement}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={buildWhatsAppUrl(
                  siteContent.whatsappNumber,
                  `Hi ${siteContent.contactPerson}! ${bmi > 0 ? `My BMI is ${bmi.toFixed(1)} (${bmiLabel}), height ${height}cm, weight ${weight}kg.` : 'I need help picking a workout plan.'} Goal: ${goal}. Please suggest the best plan & diet chart at 7 Days Fitness!`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3 px-4 rounded-xl text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Free Diet Consult
              </a>
              <Link
                to="/store"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-card border border-border hover:border-gold text-white font-bold py-3 px-4 rounded-xl text-sm transition-colors"
              >
                Shop Stack <ArrowRight className="w-4 h-4 text-gold" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
