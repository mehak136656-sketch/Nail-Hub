import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, Star } from 'lucide-react';
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { useStore } from '../context/StoreContext';
import { AppRoute, ProductReview } from '../types';
import { ProductVisual } from '../components/ProductVisual';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailsPageProps {
  productId: string;
  onNavigate: (route: AppRoute) => void;
}

export const ProductDetailsPage: React.FC<ProductDetailsPageProps> = ({
  productId,
  onNavigate,
}) => {
  const { products, addToCart, user, signInWithGoogle } = useStore();
  const product = useMemo(
    () => products.find((p) => p.id === productId) || products[0],
    [products, productId]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
    if (product?.variants?.length) {
      setSelectedVariant(product.variants[0]);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', product.id),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setReviews(
          snap.docs.map((d) => ({
            ...(d.data() as Omit<ProductReview, 'id'>),
            id: d.id,
          }))
        );
      },
      (err) => {
        // Fallback if index isn't built yet or read error
        console.warn('Reviews query notice:', err.message);
      }
    );
    return () => unsub();
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold">Product not found</h1>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'All' })}
          className="px-5 py-2.5 bg-[#1F171A] text-white text-sm rounded-lg"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const complementaryProducts = products.filter((p) =>
    product.complementaryProductIds.includes(p.id)
  );
  const relatedProducts = products.filter(
    (p) =>
      p.id !== product.id &&
      (product.relatedProductIds.includes(p.id) || p.category === product.category)
  ).slice(0, 3);

  const imageSlots = product.images.length > 0 ? product.images : ['svg-fallback'];

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) return;
    setReviewError(null);
    if (reviewComment.trim().length < 5) {
      setReviewError('Please write at least 5 characters for your review.');
      return;
    }

    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        productId: product.id,
        userId: user.uid,
        authorName: user.displayName || user.email?.split('@')[0] || 'Studio Customer',
        rating: reviewRating,
        comment: reviewComment.trim(),
        createdAt: serverTimestamp(),
      });
      setReviewComment('');
      setReviewSuccess(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'reviews');
      } catch {
        setReviewError(
          'Unable to submit review. Ensure this product is saved in Firestore first.'
        );
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 space-y-16">
      <div>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop', category: 'All' })}
          className="inline-flex items-center gap-2 text-sm text-[#63565C] hover:text-[#1F171A] transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Catalog</span>
        </button>

        {/* Contiguous Purchase Module: Gallery Left, Purchase Controls Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Product Gallery */}
          <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
            <div className="aspect-[4/3] w-full bg-[#F3EFF2] border border-[#E6DEE4] rounded-2xl overflow-hidden">
              <ProductVisual product={product} imageIndex={activeImageIdx} />
            </div>
            {imageSlots.length > 1 && (
              <div className="flex items-center gap-3">
                {imageSlots.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`w-24 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors ${
                      activeImageIdx === idx
                        ? 'border-[#8E3A59]'
                        : 'border-[#E6DEE4] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ProductVisual product={product} imageIndex={idx} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Purchase & Specification Module */}
          <div className="lg:col-span-5 bg-white border border-[#E6DEE4] rounded-2xl p-7 lg:p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#63565C]">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#8E3A59] text-[#8E3A59]" aria-hidden="true" />
                  {product.rating.toFixed(1)} ({product.reviewCount + reviews.length} reviews)
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#1F171A]">
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <h1 className="font-display text-3xl lg:text-4xl font-semibold text-[#1F171A] leading-tight">
                {product.name}
              </h1>

              <p className="text-2xl font-semibold text-[#1F171A] tabular-nums pt-1">
                ${product.price.toFixed(2)}
              </p>
            </div>

            <p className="text-sm text-[#63565C] leading-relaxed">{product.description}</p>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#1F171A]">
                  Shade / Variant:{' '}
                  <span className="font-normal text-[#63565C]">{selectedVariant}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                        selectedVariant === variant
                          ? 'bg-[#1F171A] text-white border-[#1F171A]'
                          : 'bg-[#FAF9FA] text-[#1F171A] border-[#E6DEE4] hover:border-[#8E3A59]'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Add to Bag */}
            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center border border-[#E6DEE4] rounded-lg bg-[#FAF9FA]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-[#63565C] hover:text-[#1F171A]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="p-3 text-[#63565C] hover:text-[#1F171A]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => addToCart(product, selectedVariant, quantity)}
                className="flex-1 py-3 px-6 bg-[#8E3A59] text-white text-sm font-medium rounded-lg hover:bg-[#742C47] disabled:bg-[#D5C8D0] transition-colors min-h-[46px]"
              >
                {product.inStock ? 'Add to Bag' : 'Currently Out of Stock'}
              </button>
            </div>

            <div className="pt-4 border-t border-[#E6DEE4] space-y-4 text-sm">
              <div>
                <h2 className="font-semibold text-[#1F171A] mb-1.5">Compatibility</h2>
                <p className="text-[#63565C] text-xs leading-relaxed">
                  {product.compatibilityNotes}
                </p>
              </div>

              <div>
                <h2 className="font-semibold text-[#1F171A] mb-1.5">Specifications</h2>
                <ul className="space-y-1.5 text-xs text-[#63565C]">
                  {product.specifications.map((spec) => (
                    <li key={spec} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#8E3A59] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-semibold text-[#1F171A] mb-1.5">Usage Instructions</h2>
                <p className="text-[#63565C] text-xs leading-relaxed">
                  {product.usageInstructions}
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs border-t border-[#F3EFF2]">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'consultation' })}
                className="text-[#8E3A59] font-medium hover:underline"
              >
                Check compatibility in Consultation
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact', prefillProduct: product.name })}
                className="text-[#63565C] hover:text-[#1F171A]"
              >
                Ask Mehak about this item
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Complementary Products */}
      {complementaryProducts.length > 0 && (
        <section className="pt-12 border-t border-[#E6DEE4] space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-medium tracking-widest uppercase text-[#8E3A59]">
              Complete the System
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#1F171A]">
              Recommended Complementary Products
            </h2>
            <p className="text-sm text-[#63565C]">
              Pair {product.name} with these compatible studio companions.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {complementaryProducts.map((comp) => (
              <ProductCard key={comp.id} product={comp} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-[#E6DEE4] space-y-6">
          <h2 className="font-display text-3xl font-semibold text-[#1F171A]">
            Related Products
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      <section className="pt-12 border-t border-[#E6DEE4] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-3xl font-semibold text-[#1F171A]">
            Customer Reviews
          </h2>
          <p className="text-sm text-[#63565C]">
            Verified feedback from Nail Hub by Mehak customers.
          </p>

          {user && user.emailVerified ? (
            <form
              onSubmit={handleReviewSubmit}
              className="bg-white border border-[#E6DEE4] rounded-xl p-5 space-y-4"
            >
              <p className="text-sm font-semibold text-[#1F171A]">Write a Review</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#63565C]">Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= reviewRating
                          ? 'fill-[#8E3A59] text-[#8E3A59]'
                          : 'text-[#D5C8D0]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                required
                placeholder="Share how this performed in your manicure or studio..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9FA] border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
              />
              {reviewError && <p className="text-xs text-[#8E3A59]">{reviewError}</p>}
              {reviewSuccess && (
                <p className="text-xs text-[#1F171A]">Thank you — your review is live.</p>
              )}
              <button
                type="submit"
                disabled={submittingReview}
                className="px-4 py-2.5 bg-[#1F171A] text-white text-xs font-medium rounded-lg hover:bg-[#3A2B30] disabled:opacity-60"
              >
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          ) : (
            <div className="bg-[#F3EFF2] border border-[#E6DEE4] rounded-xl p-5 space-y-3">
              <p className="text-sm font-medium text-[#1F171A]">
                Have you tried {product.name}?
              </p>
              <p className="text-xs text-[#63565C]">
                Sign in with Google to leave a verified customer review.
              </p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-4 py-2 bg-white border border-[#E6DEE4] text-xs font-medium text-[#1F171A] rounded-lg hover:bg-[#FAF9FA]"
              >
                Sign in with Google
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white border border-[#E6DEE4] rounded-xl p-6 text-sm text-[#63565C]">
              Rated {product.rating.toFixed(1)} out of 5 across {product.reviewCount} studio orders. Be the first to post a verified online review here.
            </div>
          ) : (
            reviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-white border border-[#E6DEE4] rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1F171A]">{rev.authorName}</p>
                  <div className="flex items-center gap-0.5 text-[#8E3A59]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[#63565C] leading-relaxed">{rev.comment}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
