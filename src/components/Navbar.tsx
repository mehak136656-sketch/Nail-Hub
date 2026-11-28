import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AppRoute } from '../types';
import { useStore } from '../context/StoreContext';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, onNavigate }) => {
  const { cartCount, setIsCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; route: AppRoute; activeKey: AppRoute['page'] }[] = [
    { label: 'Shop', route: { page: 'shop', category: 'All' }, activeKey: 'shop' },
    { label: 'Consultation', route: { page: 'consultation' }, activeKey: 'consultation' },
    { label: 'About', route: { page: 'about' }, activeKey: 'about' },
    { label: 'Contact', route: { page: 'contact' }, activeKey: 'contact' },
    { label: 'Admin', route: { page: 'admin' }, activeKey: 'admin' },
  ];

  const handleLinkClick = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9FA]/95 backdrop-blur-md border-b border-[#E6DEE4]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-18 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick({ page: 'home' })}
          className="font-display text-2xl font-semibold tracking-tight text-[#1F171A] hover:text-[#8E3A59] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3A59] rounded"
        >
          Nail Hub by Mehak
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const isActive =
              currentRoute.page === item.activeKey ||
              (item.activeKey === 'consultation' && currentRoute.page === 'recommendations');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3A59] ${
                  isActive
                    ? 'text-[#1F171A] border-[#8E3A59]'
                    : 'text-[#63565C] border-transparent hover:text-[#1F171A] hover:border-[#D5C8D0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#36282D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E3A59] min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2.5 text-[#1F171A] border border-[#E6DEE4] rounded-lg hover:bg-[#F3EFF2] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#E6DEE4] bg-white px-6 py-4 space-y-2"
        >
          <button
            type="button"
            onClick={() => handleLinkClick({ page: 'home' })}
            className="block w-full text-left py-2.5 text-base font-medium text-[#1F171A] hover:text-[#8E3A59]"
          >
            Home
          </button>
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLinkClick(item.route)}
              className="block w-full text-left py-2.5 text-base font-medium text-[#1F171A] hover:text-[#8E3A59]"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};
