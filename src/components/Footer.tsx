import React from 'react';
import { MapPin, Mail, MessageCircle } from 'lucide-react';
import { AppRoute } from '../types';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#F3EFF2] border-t border-[#E6DEE4] text-[#1F171A]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <p className="font-display text-2xl font-semibold tracking-tight">
            Nail Hub by Mehak
          </p>
          <p className="text-sm text-[#63565C] leading-relaxed max-w-sm">
            Salon-engineered gel polishes, dual-wavelength curing instruments, and guided nail artistry consultations curated for beginners and working nail artists.
          </p>
          <p className="text-xs text-[#63565C]">
            Atelier 4B, Pearl District Beauty Row · Portland, OR
          </p>
        </div>

        <div className="md:col-span-3 space-y-3">
          <p className="text-sm font-semibold text-[#1F171A]">Explore</p>
          <ul className="space-y-2 text-sm text-[#63565C]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'All' })}
                className="hover:text-[#8E3A59] transition-colors"
              >
                Product Catalog
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'consultation' })}
                className="hover:text-[#8E3A59] transition-colors"
              >
                Find Your Perfect Nail Products
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'recommendations' })}
                className="hover:text-[#8E3A59] transition-colors"
              >
                My Recommendations
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'about' })}
                className="hover:text-[#8E3A59] transition-colors"
              >
                About Mehak
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'admin' })}
                className="hover:text-[#8E3A59] transition-colors"
              >
                Admin Dashboard
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <p className="text-sm font-semibold text-[#1F171A]">Studio Contact</p>
          <ul className="space-y-2.5 text-sm text-[#63565C]">
            <li>
              <a
                href="mailto:mehak136656@gmail.com"
                className="inline-flex items-center gap-2 hover:text-[#8E3A59] transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>mehak136656@gmail.com</span>
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/15035550192?text=Hi%20Mehak%2C%20I%20would%20like%20help%20choosing%20nail%20products."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#8E3A59] transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp Studio Concierge</span>
              </a>
            </li>
            <li>
              <a
                href="https://maps.google.com/?q=Pearl+District+Portland+OR"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#8E3A59] transition-colors"
              >
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>View Salon on Google Maps</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E6DEE4] px-6 lg:px-10 py-5 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#63565C]">
        <p>© {new Date().getFullYear()} Nail Hub by Mehak. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'contact' })}
            className="hover:text-[#1F171A] transition-colors"
          >
            Enquiries
          </button>
          <span aria-hidden="true">·</span>
          <span>HEMA-Free Formulations</span>
          <span aria-hidden="true">·</span>
          <span>Cruelty-Free Beauty</span>
        </div>
      </div>
    </footer>
  );
};
