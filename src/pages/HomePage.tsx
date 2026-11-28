import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Star } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useStore } from '../context/StoreContext';
import { HERO_ATELIER_IMAGE, INSPIRATION_HANDS_IMAGE } from '../data/seedProducts';
import studioContent from '../data/studioContent.json';
import { AppRoute, PRODUCT_CATEGORIES, ProductCategory } from '../types';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

const STUDIO_TESTIMONIALS = studioContent.testimonials;

const INSPIRATION_STYLES = studioContent.inspirationStyles.map((item) => ({
  ...item,
  category: item.category as ProductCategory,
}));

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { products, savedConsultation } = useStore();
  const [activeCategory, setActiveCategory] = useState<'Featured' | 'Best Sellers' | ProductCategory>('Featured');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');

  const displayedProducts = useMemo(() => {
    if (activeCategory === 'Featured') {
      const feat = products.filter((p) => p.featured);
      return (feat.length > 0 ? feat : products).slice(0, 6);
    }
    if (activeCategory === 'Best Sellers') {
      const best = products.filter((p) => p.bestSeller);
      return (best.length > 0 ? best : products).slice(0, 6);
    }
    return products.filter((p) => p.category === activeCategory).slice(0, 6);
  }, [products, activeCategory]);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) return;
    setNewsletterStatus('submitting');
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: 'Studio Dispatch Subscriber',
        email: newsletterEmail.trim(),
        subject: 'Newsletter & New Shade Launch Subscription',
        message: 'Subscribed to Nail Hub by Mehak seasonal shade drops and nail care guides.',
        productInterest: 'Studio Dispatch',
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewsletterStatus('done');
      setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
    }
  };

  return (
    <div>
      {/* 1. Asymmetric Split Hero + 4-Column Category Bar */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-8 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#E6DEE4] rounded-2xl p-8 lg:p-12">
            <div className="space-y-6">
              <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
                Nail Hub by Mehak · Salon &amp; At-Home Studio
              </p>
              <h1
                className="font-display font-semibold text-[#1F171A] leading-[1.08] tracking-tight text-balance"
                style={{ fontSize: 'clamp(2.35rem, 4vw, 3.75rem)' }}
              >
                Sculpted nail artistry, tailored to your hands.
              </h1>
              <p className="text-base text-[#63565C] leading-relaxed max-w-xl">
                HEMA-free gel polishes, dual-wavelength cordless lamps, and precision brushes curated by Mehak—paired with a 10-step nail consultation so every product works together seamlessly.
              </p>
            </div>

            <div className="pt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    savedConsultation
                      ? { page: 'recommendations' }
                      : { page: 'consultation' }
                  )
                }
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#8E3A59] text-white text-sm font-medium rounded-lg hover:bg-[#742C47] transition-colors whitespace-nowrap min-h-[46px]"
              >
                <span>
                  {savedConsultation
                    ? 'View Your Recommendations'
                    : 'Find Your Perfect Nail Products'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop', category: 'All' })}
                className="px-5 py-3.5 text-sm font-medium text-[#1F171A] border border-[#E6DEE4] rounded-lg hover:bg-[#F3EFF2] transition-colors whitespace-nowrap min-h-[46px]"
              >
                Explore Full Catalog
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E6DEE4] bg-[#F3EFF2] min-h-[320px] lg:min-h-[480px]">
            <img
              src={HERO_ATELIER_IMAGE}
              alt="Sculpted almond pearl gel manicure beside frosted gel bottles and pearl UV lamp"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Full-width 4-column studio highlights strip below hero */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'UV/LED Curing Lamps',
              meta: '365nm + 405nm Dual Cure',
              cat: 'UV/LED Nail Lamps' as ProductCategory,
            },
            {
              title: 'HEMA-Free Gel Polishes',
              meta: '21-Day Gloss Retention',
              cat: 'Gel Nail Polishes' as ProductCategory,
            },
            {
              title: 'Fine-Liner Nail Brushes',
              meta: '000 Micro to 3 Detail',
              cat: 'Nail Art Brushes' as ProductCategory,
            },
            {
              title: 'Soft-Gel & Chrome Kits',
              meta: 'Almond, Oval & Coffin',
              cat: 'Nail Extensions' as ProductCategory,
            },
          ].map((strip) => (
            <button
              key={strip.title}
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: strip.cat })}
              className="text-left bg-white border border-[#E6DEE4] rounded-xl p-5 hover:border-[#8E3A59]/50 hover:bg-[#FAF9FA] transition-colors"
            >
              <p className="font-display text-lg font-semibold text-[#1F171A]">
                {strip.title}
              </p>
              <p className="text-xs text-[#63565C] mt-1">{strip.meta}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Featured & Best-Selling Collection + Category Filter */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-14 border-t border-[#E6DEE4]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#1F171A]">
              Curated Collection
            </h2>
            <p className="text-sm text-[#63565C] max-w-xl">
              Browse studio essentials by category, featured picks, or best-sellers tested daily at Nail Hub by Mehak.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F3EFF2] rounded-xl border border-[#E6DEE4]">
            {(['Featured', 'Best Sellers', ...PRODUCT_CATEGORIES.slice(0, 4)] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveCategory(tab)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === tab
                      ? 'bg-white text-[#1F171A] shadow-xs'
                      : 'text-[#63565C] hover:text-[#1F171A]'
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {displayedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: 'All' })}
            className="inline-flex items-center gap-2 px-6 py-3 border border-[#E6DEE4] bg-white text-sm font-medium text-[#1F171A] rounded-lg hover:bg-[#F3EFF2] transition-colors"
          >
            <span>View All {products.length} Products</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 3. Nail Art Inspiration, Personalized Consultation & Adjacent Customer Proof */}
      <section className="bg-white border-y border-[#E6DEE4] py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E6DEE4] bg-[#F3EFF2] min-h-[360px]">
              <img
                src={INSPIRATION_HANDS_IMAGE}
                alt="Editorial manicure with sheer milky-rose French tips and pearl chrome accents"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
                  Guided Preference Consultation
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#1F171A] text-balance">
                  Not sure which gels, lamp wattage, or brushes pair together?
                </h2>
                <p className="text-base text-[#63565C] leading-relaxed">
                  Share your experience level, favorite nail shape, color palette, and products you already own. Our consultation builds a compatible routine—and explains why every piece belongs on your table.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'consultation' })}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#3A2B30] transition-colors"
                  >
                    <span>Start 10-Step Consultation</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Inspiration Lookbook Grid */}
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#1F171A]">
                  Nail Art Inspiration
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {INSPIRATION_STYLES.map((look) => (
                    <button
                      key={look.title}
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'shop', category: look.category })
                      }
                      className="text-left p-4 bg-[#FAF9FA] border border-[#E6DEE4] rounded-xl hover:border-[#8E3A59]/50 transition-colors"
                    >
                      <p className="font-display text-lg font-semibold text-[#1F171A]">
                        {look.title}
                      </p>
                      <p className="text-xs text-[#63565C] mt-1">{look.note}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Adjacent Client Reviews */}
          <div className="pt-10 border-t border-[#E6DEE4]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h3 className="font-display text-2xl lg:text-3xl font-semibold text-[#1F171A]">
                  Verified Studio Reviews
                </h3>
                <p className="text-sm text-[#63565C]">
                  Real wear results from working nail technicians and at-home artists.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STUDIO_TESTIMONIALS.map((review) => (
                <article
                  key={review.name}
                  className="bg-[#FAF9FA] border border-[#E6DEE4] rounded-xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-[#8E3A59]" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <p className="text-sm text-[#1F171A] leading-relaxed">
                      “{review.quote}”
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E6DEE4] space-y-1">
                    <p className="text-xs font-semibold text-[#1F171A]">
                      {review.name}
                    </p>
                    <p className="text-xs text-[#63565C]">{review.role}</p>
                    <p className="text-xs text-[#8E3A59] font-medium">
                      {review.outcome}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Studio Dispatch / Newsletter & Direct Enquiry */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-14">
        <div className="bg-[#F3EFF2] border border-[#E6DEE4] rounded-2xl p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-2">
            <h2 className="font-display text-3xl font-semibold text-[#1F171A]">
              Receive seasonal shade drops &amp; nail prep notes
            </h2>
            <p className="text-sm text-[#63565C] max-w-lg">
              Join Mehak’s studio list for HEMA-free polish launches, curing charts, or reach out directly for bulk salon enquiries.
            </p>
          </div>

          <div className="lg:col-span-5">
            {newsletterStatus === 'done' ? (
              <div className="flex items-center gap-2 text-sm text-[#1F171A] bg-white border border-[#E6DEE4] rounded-xl p-4">
                <CheckCircle2 className="w-5 h-5 text-[#8E3A59] shrink-0" />
                <span>You are subscribed to Nail Hub by Mehak updates.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="flex-1 px-4 py-3 text-sm bg-white border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59] min-h-[44px]"
                />
                <button
                  type="submit"
                  disabled={newsletterStatus === 'submitting'}
                  className="px-5 py-3 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#3A2B30] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  {newsletterStatus === 'submitting' ? 'Joining...' : 'Subscribe'}
                </button>
              </form>
            )}
            {newsletterStatus === 'error' && (
              <p className="text-xs text-[#8E3A59] mt-2">
                Could not save subscription. Please try via the Contact page.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
