import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  AppRoute,
  BudgetTier,
  ColorPalette,
  ExperienceLevel,
  NailLength,
  NailShape,
  NailStyle,
  RecommendationAudience,
} from '../types';
import { generateRecommendations } from '../utils/recommendationEngine';
import consultationQuestions from '../data/consultationQuestions.json';

interface ConsultationPageProps {
  onNavigate: (route: AppRoute) => void;
}

const EXPERIENCE_OPTIONS = consultationQuestions.experienceOptions as {
  value: ExperienceLevel;
  desc: string;
}[];
const PRODUCT_INTEREST_OPTIONS: string[] = consultationQuestions.productInterestOptions;
const STYLE_OPTIONS = consultationQuestions.styleOptions as NailStyle[];
const BUDGET_OPTIONS = consultationQuestions.budgetOptions as BudgetTier[];
const OWNED_OPTIONS: string[] = consultationQuestions.ownedOptions;
const SHAPE_OPTIONS = consultationQuestions.shapeOptions as NailShape[];
const LENGTH_OPTIONS = consultationQuestions.lengthOptions as NailLength[];
const PALETTE_OPTIONS = consultationQuestions.paletteOptions as ColorPalette[];
const AUDIENCE_OPTIONS = consultationQuestions.audienceOptions as RecommendationAudience[];

export const ConsultationPage: React.FC<ConsultationPageProps> = ({ onNavigate }) => {
  const { products, savedConsultation, saveConsultation, sessionId, user } = useStore();

  const [step, setStep] = useState(1);
  const totalSteps = 10;

  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Beginner');
  const [productInterests, setProductInterests] = useState<string[]>(['Gel polish']);
  const [preferredStyles, setPreferredStyles] = useState<NailStyle[]>(['Minimal', 'French tips']);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('$75 - $150');
  const [ownedProducts, setOwnedProducts] = useState<string[]>(['None yet']);
  const [targetProductId, setTargetProductId] = useState<string | null>(null);
  const [nailShape, setNailShape] = useState<NailShape>('Almond');
  const [nailLength, setNailLength] = useState<NailLength>('Medium');
  const [colorPalette, setColorPalette] = useState<ColorPalette>('Sheer Nudes & Milky Rose');
  const [recommendationAudience, setRecommendationAudience] =
    useState<RecommendationAudience>('Beginners');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (savedConsultation) {
      setExperienceLevel(savedConsultation.experienceLevel);
      setProductInterests(
        savedConsultation.productInterests.length
          ? savedConsultation.productInterests
          : ['Gel polish']
      );
      setPreferredStyles(
        savedConsultation.preferredStyles.length
          ? savedConsultation.preferredStyles
          : ['Minimal']
      );
      setBudgetTier(savedConsultation.budgetTier);
      setOwnedProducts(
        savedConsultation.ownedProducts.length
          ? savedConsultation.ownedProducts
          : ['None yet']
      );
      setTargetProductId(savedConsultation.targetProductId ?? null);
      setNailShape(savedConsultation.nailShape);
      setNailLength(savedConsultation.nailLength);
      setColorPalette(savedConsultation.colorPalette);
      setRecommendationAudience(savedConsultation.recommendationAudience);
    }
  }, [savedConsultation]);

  const toggleMulti = <T extends string>(
    list: T[],
    setter: React.Dispatch<React.SetStateAction<T[]>>,
    value: T,
    exclusiveValue?: T
  ) => {
    if (exclusiveValue && value === exclusiveValue) {
      setter([exclusiveValue]);
      return;
    }
    setter((prev) => {
      const cleaned = exclusiveValue ? prev.filter((item) => item !== exclusiveValue) : prev;
      if (cleaned.includes(value)) {
        return cleaned.length > 1 ? cleaned.filter((item) => item !== value) : cleaned;
      }
      return [...cleaned, value];
    });
  };

  const handleFinish = async () => {
    setErrorMsg(null);
    setSaving(true);
    try {
      const result = generateRecommendations(
        {
          sessionId,
          userId: user?.uid ?? null,
          experienceLevel,
          productInterests,
          preferredStyles,
          budgetTier,
          ownedProducts,
          targetProductId,
          nailShape,
          nailLength,
          colorPalette,
          recommendationAudience,
        },
        products
      );

      await saveConsultation({
        experienceLevel,
        productInterests,
        preferredStyles,
        budgetTier,
        ownedProducts,
        targetProductId,
        nailShape,
        nailLength,
        colorPalette,
        recommendationAudience,
        recommendedProductIds: result.recommendedIds,
      });

      onNavigate({ page: 'recommendations' });
    } catch {
      setErrorMsg('Unable to save your consultation right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const progressPercent = Math.round((step / totalSteps) * 100);

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
          Nail Preference Consultation
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#1F171A]">
          Find Your Perfect Nail Products
        </h1>
        <p className="text-sm text-[#63565C]">
          Answer 10 quick questions so we can match compatible formulas, tools, and shades to your routine—without collecting personal contact details.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#63565C] tabular-nums">
          <span>
            Question {step} of {totalSteps}
          </span>
          <span>{progressPercent}% complete</span>
        </div>
        <div className="h-1.5 w-full bg-[#E6DEE4] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#8E3A59] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Step Card */}
      <div className="bg-white border border-[#E6DEE4] rounded-2xl p-7 lg:p-10 space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              1. What is your nail art experience?
            </h2>
            <div className="space-y-3">
              {EXPERIENCE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setExperienceLevel(opt.value)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    experienceLevel === opt.value
                      ? 'border-[#8E3A59] bg-[#F8EFF3]'
                      : 'border-[#E6DEE4] bg-[#FAF9FA] hover:border-[#8E3A59]/50'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#1F171A]">{opt.value}</p>
                  <p className="text-xs text-[#63565C] mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              2. What type of nail products are you interested in?
            </h2>
            <p className="text-xs text-[#63565C]">Select one or more categories.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRODUCT_INTEREST_OPTIONS.map((opt) => {
                const selected = productInterests.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleMulti(productInterests, setProductInterests, opt)}
                    className={`flex items-center justify-between p-4 rounded-xl border text-left transition-colors ${
                      selected
                        ? 'border-[#8E3A59] bg-[#F8EFF3] text-[#1F171A]'
                        : 'border-[#E6DEE4] bg-[#FAF9FA] text-[#63565C] hover:text-[#1F171A]'
                    }`}
                  >
                    <span className="text-sm font-medium">{opt}</span>
                    {selected && <Check className="w-4 h-4 text-[#8E3A59]" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              3. What nail style do you prefer?
            </h2>
            <p className="text-xs text-[#63565C]">Select all styles you love wearing or creating.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {STYLE_OPTIONS.map((opt) => {
                const selected = preferredStyles.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleMulti(preferredStyles, setPreferredStyles, opt)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-colors ${
                      selected
                        ? 'border-[#8E3A59] bg-[#F8EFF3] text-[#1F171A]'
                        : 'border-[#E6DEE4] bg-[#FAF9FA] text-[#63565C] hover:text-[#1F171A]'
                    }`}
                  >
                    <span className="text-sm font-medium">{opt}</span>
                    {selected && <Check className="w-4 h-4 text-[#8E3A59]" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              4. What is your preferred budget?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BUDGET_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setBudgetTier(opt)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    budgetTier === opt
                      ? 'border-[#8E3A59] bg-[#F8EFF3] text-[#1F171A]'
                      : 'border-[#E6DEE4] bg-[#FAF9FA] text-[#63565C] hover:text-[#1F171A]'
                  }`}
                >
                  <span className="text-sm font-semibold tabular-nums">{opt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              5. Do you already own any nail products?
            </h2>
            <p className="text-xs text-[#63565C]">
              Helps us avoid recommending duplicates and flag essential curing or prep companions.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {OWNED_OPTIONS.map((opt) => {
                const selected = ownedProducts.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleMulti(ownedProducts, setOwnedProducts, opt, 'None yet')}
                    className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-colors ${
                      selected
                        ? 'border-[#8E3A59] bg-[#F8EFF3] text-[#1F171A]'
                        : 'border-[#E6DEE4] bg-[#FAF9FA] text-[#63565C] hover:text-[#1F171A]'
                    }`}
                  >
                    <span className="text-sm font-medium">{opt}</span>
                    {selected && <Check className="w-4 h-4 text-[#8E3A59]" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              6. Which product are you currently interested in?
            </h2>
            <p className="text-xs text-[#63565C]">
              Pick a starting item so we can recommend compatible pairings, or choose to start fresh.
            </p>
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => setTargetProductId(null)}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                  targetProductId === null
                    ? 'border-[#8E3A59] bg-[#F8EFF3]'
                    : 'border-[#E6DEE4] bg-[#FAF9FA]'
                }`}
              >
                <p className="text-sm font-semibold text-[#1F171A]">
                  Help me choose from scratch
                </p>
                <p className="text-xs text-[#63565C]">
                  Recommend the best set based on my answers alone
                </p>
              </button>
              {products.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTargetProductId(p.id)}
                  className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                    targetProductId === p.id
                      ? 'border-[#8E3A59] bg-[#F8EFF3]'
                      : 'border-[#E6DEE4] bg-[#FAF9FA]'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1F171A]">{p.name}</p>
                    <p className="text-xs text-[#63565C]">{p.category}</p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#1F171A]">
                    ${p.price.toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              7. What is your preferred nail shape?
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SHAPE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setNailShape(opt)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    nailShape === opt
                      ? 'border-[#8E3A59] bg-[#F8EFF3] text-[#1F171A]'
                      : 'border-[#E6DEE4] bg-[#FAF9FA] text-[#63565C] hover:text-[#1F171A]'
                  }`}
                >
                  <span className="text-sm font-semibold">{opt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              8. What is your preferred nail length?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {LENGTH_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setNailLength(opt)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    nailLength === opt
                      ? 'border-[#8E3A59] bg-[#F8EFF3] text-[#1F171A]'
                      : 'border-[#E6DEE4] bg-[#FAF9FA] text-[#63565C] hover:text-[#1F171A]'
                  }`}
                >
                  <span className="text-sm font-semibold">{opt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 9 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              9. What is your preferred nail color palette?
            </h2>
            <div className="space-y-3">
              {PALETTE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setColorPalette(opt)}
                  className={`w-full p-4 rounded-xl border text-left transition-colors ${
                    colorPalette === opt
                      ? 'border-[#8E3A59] bg-[#F8EFF3] text-[#1F171A]'
                      : 'border-[#E6DEE4] bg-[#FAF9FA] text-[#63565C] hover:text-[#1F171A]'
                  }`}
                >
                  <span className="text-sm font-semibold">{opt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 10 && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              10. Would you like recommendations for beginners, professionals, or both?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {AUDIENCE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setRecommendationAudience(opt)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    recommendationAudience === opt
                      ? 'border-[#8E3A59] bg-[#F8EFF3] text-[#1F171A]'
                      : 'border-[#E6DEE4] bg-[#FAF9FA] text-[#63565C] hover:text-[#1F171A]'
                  }`}
                >
                  <span className="text-sm font-semibold">{opt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {errorMsg && <p className="text-xs text-[#8E3A59] font-medium">{errorMsg}</p>}

        {/* Step Controls */}
        <div className="pt-6 border-t border-[#E6DEE4] flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1F171A] border border-[#E6DEE4] rounded-lg hover:bg-[#F3EFF2] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          {step < totalSteps ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(totalSteps, s + 1))}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#3A2B30] transition-colors"
            >
              <span>Next Question</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleFinish}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#8E3A59] text-white text-sm font-medium rounded-lg hover:bg-[#742C47] disabled:opacity-60 transition-colors"
            >
              <span>{saving ? 'Building Your Match...' : 'See Personalized Recommendations'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
