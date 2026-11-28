import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { INSPIRATION_HANDS_IMAGE } from '../data/seedProducts';
import { AppRoute } from '../types';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
          <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
            Our Story
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-[#1F171A] leading-tight text-balance">
            Built by a nail artist who wanted clarity, clean chemistry, and zero guesswork.
          </h1>
          <p className="text-base text-[#63565C] leading-relaxed">
            Nail Hub by Mehak began inside Mehak’s private studio after watching countless DIY lovers and aspiring technicians buy mismatched gel bottles, under-powered lamps, and stiff brushes that lifted within days.
          </p>
          <p className="text-base text-[#63565C] leading-relaxed">
            Every formula and instrument in our catalog is vetted for true wavelength compatibility, HEMA-free gentleness, and balanced ergonomics—whether you are painting your very first sheer French tip or running back-to-back salon appointments.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'consultation' })}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#8E3A59] text-white text-sm font-medium rounded-lg hover:bg-[#742C47] transition-colors"
            >
              <span>Find Your Perfect Nail Products</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'contact' })}
              className="px-5 py-3 border border-[#E6DEE4] bg-white text-sm font-medium text-[#1F171A] rounded-lg hover:bg-[#F3EFF2] transition-colors"
            >
              Visit or Contact Studio
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E6DEE4] bg-[#F3EFF2] min-h-[380px]">
          <img
            src={INSPIRATION_HANDS_IMAGE}
            alt="Nail Hub by Mehak studio manicure detail"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Mission, Vision & Clean Studio Standards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-7 pt-10 border-t border-[#E6DEE4]">
        <div className="bg-white border border-[#E6DEE4] rounded-xl p-7 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#1F171A]">Our Mission</h2>
          <p className="text-sm text-[#63565C] leading-relaxed">
            To replace overwhelming beauty aisles with guided nail consultations and studio-tested products that cure cleanly, wear for weeks, and protect natural nail health.
          </p>
        </div>

        <div className="bg-white border border-[#E6DEE4] rounded-xl p-7 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#1F171A]">Our Vision</h2>
          <p className="text-sm text-[#63565C] leading-relaxed">
            A trusted destination where beginners learn confident technique and salon owners source reliable, cruelty-free pigments and curing hardware in one curated hub.
          </p>
        </div>

        <div className="bg-white border border-[#E6DEE4] rounded-xl p-7 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#1F171A]">Studio Standards</h2>
          <ul className="space-y-2 text-sm text-[#63565C]">
            {[
              '100% HEMA-Free & TPO-Free gel systems',
              'Tested 365nm + 405nm dual curing parity',
              'Vegan, cruelty-free botanical nail care',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#8E3A59] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
