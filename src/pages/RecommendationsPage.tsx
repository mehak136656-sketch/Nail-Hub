import React, { useMemo } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppRoute } from '../types';
import { generateRecommendations } from '../utils/recommendationEngine';
import { ProductVisual } from '../components/ProductVisual';

interface RecommendationsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const RecommendationsPage: React.FC<RecommendationsPageProps> = ({
  onNavigate,
}) => {
  const { products, savedConsultation, addToCart } = useStore();

  const recommendationSet = useMemo(() => {
    if (!savedConsultation) return null;
    return generateRecommendations(savedConsultation, products);
  }, [savedConsultation, products]);

  if (!savedConsultation || !recommendationSet) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center space-y-5">
        <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
          Personalized Nail Profile
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#1F171A]">
          Take our 10-step consultation first
        </h1>
        <p className="text-sm text-[#63565C] max-w-md mx-auto leading-relaxed">
          Share your skill level, preferred styles, nail shape, and existing kit so Mehak’s engine can match compatible products and explain each pairing.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'consultation' })}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#8E3A59] text-white text-sm font-medium rounded-lg hover:bg-[#742C47] transition-colors"
        >
          <span>Start Consultation</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const { primary, complementary } = recommendationSet;

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 space-y-14">
      {/* Header & Saved Preferences Summary */}
      <div className="bg-white border border-[#E6DEE4] rounded-2xl p-7 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
            Curated For Your Profile
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#1F171A]">
            Your Personalized Nail Routine
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#63565C]">
            <span>{savedConsultation.experienceLevel}</span>
            <span aria-hidden="true">·</span>
            <span>{savedConsultation.preferredStyles.join(', ')}</span>
            <span aria-hidden="true">·</span>
            <span>
              {savedConsultation.nailLength} {savedConsultation.nailShape}
            </span>
            <span aria-hidden="true">·</span>
            <span>{savedConsultation.colorPalette}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Budget: {savedConsultation.budgetTier}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ page: 'consultation' })}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#1F171A] border border-[#E6DEE4] rounded-lg hover:bg-[#F3EFF2] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Edit Preferences</span>
        </button>
      </div>

      {/* Primary Matches */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-3xl font-semibold text-[#1F171A]">
            Primary Recommendations
          </h2>
          <p className="text-sm text-[#63565C]">
            Selected directly from your skill level, preferred finishes, and existing tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {primary.map(({ product, reasons }) => (
            <article
              key={product.id}
              className="bg-white border border-[#E6DEE4] rounded-2xl overflow-hidden flex flex-col sm:flex-row"
            >
              <button
                type="button"
                onClick={() => onNavigate({ page: 'product', productId: product.id })}
                className="sm:w-52 aspect-[4/3] sm:aspect-auto bg-[#F3EFF2] shrink-0 overflow-hidden"
              >
                <ProductVisual product={product} />
              </button>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#63565C]">
                    <span>{product.category}</span>
                    <span className="font-semibold text-[#1F171A] tabular-nums">
                      ${product.price.toFixed(2)}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[#1F171A]">
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'product', productId: product.id })}
                      className="text-left hover:text-[#8E3A59] transition-colors"
                    >
                      {product.name}
                    </button>
                  </h3>

                  <p className="text-xs text-[#63565C] leading-relaxed">
                    {product.shortDescription}
                  </p>

                  <div className="pt-2 border-t border-[#F3EFF2] space-y-1.5">
                    <p className="text-xs text-[#1F171A] leading-relaxed">
                      <span className="font-semibold text-[#8E3A59]">Why recommended: </span>
                      {reasons.join(' ')}
                    </p>
                    <p className="text-xs text-[#63565C] leading-relaxed">
                      <span className="font-medium text-[#1F171A]">Compatibility: </span>
                      {product.compatibilityNotes}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'product', productId: product.id })}
                    className="px-3.5 py-2 text-xs font-medium text-[#1F171A] border border-[#E6DEE4] rounded-lg hover:bg-[#F3EFF2] transition-colors whitespace-nowrap"
                  >
                    View Product
                  </button>
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    className="px-4 py-2 text-xs font-medium text-white bg-[#8E3A59] rounded-lg hover:bg-[#742C47] transition-colors whitespace-nowrap"
                  >
                    Add to Bag
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Complementary Products */}
      {complementary.length > 0 && (
        <section className="pt-10 border-t border-[#E6DEE4] space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-3xl font-semibold text-[#1F171A]">
              Complementary Essentials You May Need
            </h2>
            <p className="text-sm text-[#63565C]">
              Pairings that complete adhesion, curing, and cuticle recovery around your primary picks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {complementary.map(({ product, reasons }) => (
              <article
                key={product.id}
                className="bg-white border border-[#E6DEE4] rounded-xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'product', productId: product.id })}
                  className="aspect-[4/3] w-full bg-[#F3EFF2] overflow-hidden"
                >
                  <ProductVisual product={product} />
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#63565C]">
                      <span>{product.category}</span>
                      <span className="font-semibold text-[#1F171A] tabular-nums">
                        ${product.price.toFixed(2)}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#1F171A]">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#1F171A] leading-relaxed">
                      <span className="font-semibold text-[#8E3A59]">Pairing note: </span>
                      {reasons[0]}
                    </p>
                    <p className="text-xs text-[#63565C] leading-relaxed">
                      {product.compatibilityNotes}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-3 border-t border-[#F3EFF2]">
                    <button
                      type="button"
                      onClick={() => onNavigate({ page: 'product', productId: product.id })}
                      className="px-3 py-2 text-xs font-medium text-[#1F171A] border border-[#E6DEE4] rounded-lg hover:bg-[#F3EFF2]"
                    >
                      View Product
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="flex-1 px-3.5 py-2 text-xs font-medium text-white bg-[#1F171A] rounded-lg hover:bg-[#3A2B30]"
                    >
                      Add to Bag
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
