import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useStore } from '../context/StoreContext';
import { AppRoute } from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  onNavigate: (route: AppRoute) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onNavigate }) => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isCartOpen) return null;

  const freeShippingThreshold = 75;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);

  const handleRequestOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (customerName.trim().length < 2 || !customerEmail.includes('@')) {
      setErrorMsg('Please enter your full name and a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const summaryLines = cart
        .map(
          (item) =>
            `${item.quantity}x ${item.product.name} (${item.variant}) — $${(
              item.product.price * item.quantity
            ).toFixed(2)}`
        )
        .join('\n');

      const docRef = await addDoc(collection(db, 'enquiries'), {
        name: customerName.trim(),
        email: customerEmail.trim(),
        subject: `Bag Order Reservation (${cartCount} items — $${cartSubtotal.toFixed(2)})`,
        message: `Items requested:\n${summaryLines}\n\nNotes: ${
          deliveryNotes.trim() || 'Standard studio dispatch'
        }`,
        productInterest: cart[0]?.product.name || 'Studio Bag',
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setOrderRef(docRef.id.slice(0, 8).toUpperCase());
      clearCart();
      setCheckoutOpen(false);
    } catch {
      setErrorMsg('Unable to submit your reservation right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="fixed inset-0 bg-[#1F171A]/40 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-white h-full border-l border-[#E6DEE4] flex flex-col z-10">
        <div className="px-6 py-5 border-b border-[#E6DEE4] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1F171A]">
              Your Studio Bag
            </h2>
            <p className="text-xs text-[#63565C] tabular-nums">
              {cartCount} {cartCount === 1 ? 'item' : 'items'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close shopping bag"
            className="p-2 text-[#63565C] hover:text-[#1F171A] rounded-lg hover:bg-[#F3EFF2] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free delivery note */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#F3EFF2] border-b border-[#E6DEE4] text-xs text-[#1F171A]">
            {remainingForFreeShipping === 0 ? (
              <span>Complimentary studio courier delivery unlocked.</span>
            ) : (
              <span>
                Add{' '}
                <strong className="tabular-nums">
                  ${remainingForFreeShipping.toFixed(2)}
                </strong>{' '}
                more for complimentary studio delivery.
              </span>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {orderRef ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F8EFF3] text-[#8E3A59] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#1F171A]">
                Order #{orderRef} Confirmed
              </h3>
              <p className="text-sm text-[#63565C] leading-relaxed">
                Thank you, {customerName}. Mehak’s studio team has received your reservation
                and will confirm dispatch or pickup details at{' '}
                <span className="text-[#1F171A] font-medium">{customerEmail}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderRef(null);
                  setIsCartOpen(false);
                }}
                className="px-5 py-2.5 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#3A2B30] transition-colors"
              >
                Continue Exploring
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F3EFF2] text-[#63565C] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#1F171A]">
                Your bag is empty
              </h3>
              <p className="text-sm text-[#63565C] max-w-xs mx-auto">
                Explore salon-grade gel polishes, cordless lamps, or take our 10-step nail consultation.
              </p>
              <div className="flex flex-col gap-2 pt-2 max-w-xs mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    onNavigate({ page: 'shop', category: 'All' });
                  }}
                  className="px-4 py-2.5 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#3A2B30] transition-colors"
                >
                  Browse Products
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    onNavigate({ page: 'consultation' });
                  }}
                  className="px-4 py-2.5 border border-[#E6DEE4] text-[#1F171A] text-sm font-medium rounded-lg hover:bg-[#F3EFF2] transition-colors"
                >
                  Find Your Perfect Nail Products
                </button>
              </div>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div
                  key={`${item.product.id}-${item.variant}`}
                  className="flex gap-4 pb-5 border-b border-[#F3EFF2]"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F3EFF2] shrink-0">
                    <ProductVisual product={item.product} />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#1F171A] truncate">
                        {item.product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.variant)}
                        aria-label={`Remove ${item.product.name}`}
                        className="text-[#63565C] hover:text-[#8E3A59] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#63565C] truncate">{item.variant}</p>
                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center border border-[#E6DEE4] rounded-lg">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.product.id, item.variant, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#63565C] hover:text-[#1F171A]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.product.id, item.variant, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#63565C] hover:text-[#1F171A]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#1F171A] tabular-nums">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {checkoutOpen && (
                <form
                  onSubmit={handleRequestOrder}
                  className="bg-[#FAF9FA] border border-[#E6DEE4] rounded-xl p-4 space-y-3"
                >
                  <h4 className="font-display text-lg font-semibold text-[#1F171A]">
                    Studio Order Reservation
                  </h4>
                  <p className="text-xs text-[#63565C]">
                    Cash on delivery or studio invoice confirmation — no card required online.
                  </p>
                  {errorMsg && (
                    <p className="text-xs text-[#8E3A59] font-medium">{errorMsg}</p>
                  )}
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
                  />
                  <textarea
                    rows={2}
                    placeholder="Delivery address, phone, or pickup preference"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E6DEE4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8E3A59]"
                  />
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(false)}
                      className="px-3 py-2 text-xs font-medium text-[#63565C] border border-[#E6DEE4] rounded-lg hover:bg-white"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 px-4 py-2 text-xs font-medium text-white bg-[#8E3A59] rounded-lg hover:bg-[#742C47] disabled:opacity-60"
                    >
                      {submitting ? 'Submitting...' : 'Confirm Order Request'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>

        {cart.length > 0 && !orderRef && (
          <div className="px-6 py-5 border-t border-[#E6DEE4] bg-[#FAF9FA] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#63565C]">Subtotal</span>
              <span className="text-lg font-semibold text-[#1F171A] tabular-nums">
                ${cartSubtotal.toFixed(2)}
              </span>
            </div>
            {!checkoutOpen && (
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="w-full py-3 bg-[#8E3A59] text-white text-sm font-medium rounded-lg hover:bg-[#742C47] transition-colors"
              >
                Reserve Studio Order
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
