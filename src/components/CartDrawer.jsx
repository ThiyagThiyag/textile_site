import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Sparkles,
  Truck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/useStore';

const SHIPPING_OPTIONS = [
  {
    id: 'standard',
    name: 'Standard Insured Courier',
    eta: '4–6 Business Days · Flat folded in acid-free tissue',
    price: 18,
  },
  {
    id: 'express',
    name: 'Express Air Freight',
    eta: '2–3 Business Days · Priority customs clearance',
    price: 38,
  },
  {
    id: 'atelier_white_glove',
    name: 'Atelier White-Glove Roll Crate',
    eta: '2–4 Business Days · Rolled on cedar cores (zero crease)',
    price: 65,
  },
];

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    applyPromoCode,
    promoError,
    clearPromoError,
    completeOrder,
  } = useStore();

  const [step, setStep] = useState('cart'); // 'cart' | 'shipping' | 'delivery' | 'payment' | 'confirmation'
  const [promoInput, setPromoInput] = useState('');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [address, setAddress] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'United States',
  });

  const [payment, setPayment] = useState({
    cardName: '',
    cardNumber: '4242 •••• •••• 4242',
    expiry: '08/29',
    cvc: '842',
  });

  const progressPct = Math.min(
    100,
    Math.round((cart.discountedSubtotal / (cart.freeShippingThreshold || 250)) * 100)
  );

  const selectedDelivery = SHIPPING_OPTIONS.find((s) => s.id === shippingMethod) || SHIPPING_OPTIONS[0];
  const deliveryCost =
    shippingMethod === 'standard' && cart.qualifiesFreeShipping ? 0 : selectedDelivery.price;
  const grandTotal = cart.discountedSubtotal + (cart.items.length ? deliveryCost : 0);

  const handleClose = () => {
    closeCart();
    setTimeout(() => {
      if (step === 'confirmation') setStep('cart');
      setCheckoutError('');
    }, 300);
  };

  const handlePromoSubmit = async (e) => {
    e.preventDefault();
    await applyPromoCode(promoInput);
  };

  const handleShippingNext = (e) => {
    e.preventDefault();
    if (!address.fullName.trim() || !address.email.trim() || !address.address.trim() || !address.city.trim()) {
      setCheckoutError('Please complete your full name, email, street address, and city.');
      return;
    }
    setCheckoutError('');
    setStep('delivery');
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setCheckoutError('');
    try {
      const order = await completeOrder({
        shippingAddress: address,
        shippingMethod,
      });
      setConfirmedOrder(order);
      setStep('confirmation');
    } catch (err) {
      setCheckoutError(err.message || 'Unable to complete order. Please verify details.');
    } finally {
      setSubmitting(false);
    }
  };

  const stepIndex = { cart: 0, shipping: 1, delivery: 2, payment: 3, confirmation: 4 }[step];

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#1F2421]/45 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E8E1D3] bg-[#FBF9F5] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E8E1D3] px-6 py-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#A6865B]">
                  Maison Valençon
                </p>
                <h2 className="font-serif text-xl font-medium text-[#3A4F41]">
                  {step === 'cart' && `Atelier Bag (${cart.totalItems}m)`}
                  {step === 'shipping' && 'Step 1 · Shipping Details'}
                  {step === 'delivery' && 'Step 2 · Courier & Packaging'}
                  {step === 'payment' && 'Step 3 · Settlement & Review'}
                  {step === 'confirmation' && 'Order Confirmed'}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E1D3] text-[#1F2421] transition-colors hover:bg-[#E8E1D3]/60"
                aria-label="Close bag"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Checkout Step Indicator */}
            {step !== 'cart' && step !== 'confirmation' && (
              <div className="border-b border-[#E8E1D3] bg-[#F9F6F0] px-6 py-3">
                <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-[#666B67]">
                  <span className={stepIndex >= 1 ? 'text-[#3A4F41] font-semibold' : ''}>1. Address</span>
                  <span className="h-px w-6 bg-[#C5A880]/50" />
                  <span className={stepIndex >= 2 ? 'text-[#3A4F41] font-semibold' : ''}>2. Courier</span>
                  <span className="h-px w-6 bg-[#C5A880]/50" />
                  <span className={stepIndex >= 3 ? 'text-[#3A4F41] font-semibold' : ''}>3. Payment</span>
                </div>
              </div>
            )}

            {/* Free Shipping Progress Bar (Bag View) */}
            {step === 'cart' && (
              <div className="border-b border-[#E8E1D3] bg-[#F9F6F0] px-6 py-4">
                <div className="flex items-center justify-between text-xs text-[#1F2421]">
                  <span className="flex items-center gap-2 font-medium">
                    <Truck className="h-4 w-4 text-[#3A4F41]" />
                    {cart.items.length === 0 ? (
                      'Complimentary insured shipping over $250'
                    ) : cart.qualifiesFreeShipping ? (
                      <span className="text-[#3A4F41]">Complimentary Insured Shipping Unlocked</span>
                    ) : (
                      <span>
                        Add <strong className="text-[#3A4F41]">${cart.freeShippingRemaining}</strong> for free shipping
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] font-semibold text-[#A6865B]">{progressPct}%</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E1D3]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[#3A4F41] to-[#C5A880]"
                  />
                </div>
              </div>
            )}

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {/* CART VIEW */}
              {step === 'cart' && (
                <>
                  {cart.items.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E8E1D3] bg-[#F9F6F0] text-[#C5A880]">
                        <ShoppingBag className="h-7 w-7" strokeWidth={1.5} />
                      </div>
                      <h3 className="mt-5 font-serif text-xl text-[#3A4F41]">Your cutting table is empty</h3>
                      <p className="mt-2 max-w-xs text-sm text-[#666B67]">
                        Explore our mulberry silks, Belgian linens, and handwoven cottons cut fresh to the meter.
                      </p>
                      <button
                        type="button"
                        onClick={handleClose}
                        className="mt-6 rounded-full bg-[#3A4F41] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FBF9F5] hover:bg-[#28382D]"
                      >
                        Browse Fabrics
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <AnimatePresence initial={false}>
                        {cart.items.map((item) => (
                          <motion.div
                            key={`${item.productId}-${item.swatchName}`}
                            layout
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: 40 }}
                            className="flex gap-4 rounded-xl border border-[#E8E1D3] bg-[#F9F6F0]/70 p-3.5"
                          >
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-24 w-20 shrink-0 rounded-lg object-cover"
                            />
                            <div className="flex flex-1 flex-col justify-between">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#A6865B]">
                                    {item.category}
                                  </p>
                                  <h4 className="font-serif text-sm font-medium text-[#1F2421]">
                                    {item.title}
                                  </h4>
                                  <div className="mt-1 flex items-center gap-1.5 text-xs text-[#666B67]">
                                    <span
                                      className="inline-block h-3 w-3 rounded-full border border-[#1F2421]/20"
                                      style={{ backgroundColor: item.swatchHex }}
                                    />
                                    <span>{item.swatchName}</span>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeItem(item.productId, item.swatchName)}
                                  className="text-[#666B67] hover:text-[#3A4F41]"
                                  aria-label="Remove item"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>

                              <div className="mt-3 flex items-center justify-between">
                                <div className="inline-flex items-center rounded-full border border-[#E8E1D3] bg-[#FBF9F5]">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(item.productId, item.swatchName, item.quantity - 1)
                                    }
                                    className="px-2.5 py-1 text-[#3A4F41] hover:bg-[#E8E1D3]/40 rounded-l-full"
                                    aria-label="Decrease meters"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="px-2.5 text-xs font-medium text-[#1F2421]">
                                    {item.quantity}m
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(item.productId, item.swatchName, item.quantity + 1)
                                    }
                                    className="px-2.5 py-1 text-[#3A4F41] hover:bg-[#E8E1D3]/40 rounded-r-full"
                                    aria-label="Increase meters"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                                <span className="font-serif text-base font-semibold text-[#3A4F41]">
                                  ${item.price * item.quantity}
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>

                      {/* Promo Code Form */}
                      <form onSubmit={handlePromoSubmit} className="pt-2">
                        <label className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#666B67]">
                          Atelier Privilege Code
                        </label>
                        <div className="mt-1.5 flex gap-2">
                          <div className="relative flex-1">
                            <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#C5A880]" />
                            <input
                              type="text"
                              value={promoInput}
                              onChange={(e) => {
                                setPromoInput(e.target.value);
                                clearPromoError();
                              }}
                              placeholder="Try ATELIER15 or SILK10"
                              className="w-full rounded-full border border-[#E8E1D3] bg-[#F9F6F0] py-2 pr-3 pl-9 text-xs uppercase tracking-wider text-[#1F2421] placeholder:normal-case placeholder:tracking-normal focus:border-[#3A4F41] focus:outline-none"
                            />
                          </div>
                          <button
                            type="submit"
                            className="rounded-full border border-[#3A4F41] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#3A4F41] transition-colors hover:bg-[#3A4F41] hover:text-[#FBF9F5]"
                          >
                            Apply
                          </button>
                        </div>
                        {promoError && <p className="mt-1.5 text-xs text-red-700">{promoError}</p>}
                        {cart.promoCode && (
                          <div className="mt-2 flex items-center justify-between rounded-lg bg-[#3A4F41]/10 px-3 py-1.5 text-xs text-[#3A4F41]">
                            <span>
                              Code <strong>{cart.promoCode}</strong> ({cart.discountPercent}% off) active
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setPromoInput('');
                                applyPromoCode('');
                              }}
                              className="underline hover:text-[#28382D]"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </form>
                    </div>
                  )}
                </>
              )}

              {/* STEP 1: SHIPPING */}
              {step === 'shipping' && (
                <form id="shipping-form" onSubmit={handleShippingNext} className="space-y-4">
                  <div>
                    <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                      Full Name / Atelier Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={address.fullName}
                      onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                      placeholder="Clara Beaumont"
                      className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={address.email}
                        onChange={(e) => setAddress({ ...address, email: e.target.value })}
                        placeholder="clara@atelier.fr"
                        className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={address.phone}
                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                        placeholder="+1 (555) 234-9081"
                        className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={address.address}
                      onChange={(e) => setAddress({ ...address, address: e.target.value })}
                      placeholder="42 Mercer Street, Suite 4B"
                      className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={address.city}
                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        placeholder="New York"
                        className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                        Postal Code *
                      </label>
                      <input
                        type="text"
                        required
                        value={address.postalCode}
                        onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                        placeholder="10013"
                        className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                      Country *
                    </label>
                    <input
                      type="text"
                      required
                      value={address.country}
                      onChange={(e) => setAddress({ ...address, country: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                    />
                  </div>
                  {checkoutError && <p className="text-xs text-red-700">{checkoutError}</p>}
                </form>
              )}

              {/* STEP 2: DELIVERY */}
              {step === 'delivery' && (
                <div className="space-y-3.5">
                  <p className="text-xs leading-relaxed text-[#666B67]">
                    Choose how your fabric bolts are prepared and dispatched from our textile vault.
                  </p>
                  {SHIPPING_OPTIONS.map((option) => {
                    const isFree = option.id === 'standard' && cart.qualifiesFreeShipping;
                    const active = shippingMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setShippingMethod(option.id)}
                        className={`w-full rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? 'border-[#3A4F41] bg-[#3A4F41]/5 ring-1 ring-[#3A4F41]'
                            : 'border-[#E8E1D3] bg-[#F9F6F0]/60 hover:border-[#C5A880]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-serif text-base font-medium text-[#1F2421]">
                            {option.name}
                          </span>
                          <span className="font-serif text-sm font-semibold text-[#3A4F41]">
                            {isFree ? 'Complimentary' : `$${option.price}`}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#666B67]">{option.eta}</p>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STEP 3: PAYMENT */}
              {step === 'payment' && (
                <form id="payment-form" onSubmit={handlePlaceOrder} className="space-y-4">
                  <div className="rounded-2xl border border-[#C5A880]/40 bg-gradient-to-br from-[#3A4F41] to-[#28382D] p-5 text-[#FBF9F5] shadow-md">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#C5A880]">
                      <span>Atelier Encrypted Payment</span>
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <p className="mt-4 font-mono text-base tracking-widest">{payment.cardNumber}</p>
                    <div className="mt-4 flex items-center justify-between text-xs text-[#F9F6F0]/80">
                      <span>{payment.cardName || address.fullName || 'VALUED PATRON'}</span>
                      <span>EXP {payment.expiry}</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      required
                      value={payment.cardName || address.fullName}
                      onChange={(e) => setPayment({ ...payment, cardName: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                        Expiry
                      </label>
                      <input
                        type="text"
                        required
                        value={payment.expiry}
                        onChange={(e) => setPayment({ ...payment, expiry: e.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium uppercase tracking-[0.14em] text-[#666B67]">
                        CVC
                      </label>
                      <input
                        type="text"
                        required
                        value={payment.cvc}
                        onChange={(e) => setPayment({ ...payment, cvc: e.target.value })}
                        className="mt-1.5 w-full rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] px-4 py-2.5 text-sm focus:border-[#3A4F41] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E8E1D3] bg-[#F9F6F0] p-4 text-xs text-[#666B67]">
                    <p className="font-medium text-[#1F2421]">Dispatching to:</p>
                    <p className="mt-1">
                      {address.fullName} · {address.address}, {address.city} {address.postalCode},{' '}
                      {address.country}
                    </p>
                    <p className="mt-1 text-[#3A4F41] font-medium">{selectedDelivery.name}</p>
                  </div>

                  {checkoutError && <p className="text-xs text-red-700">{checkoutError}</p>}
                </form>
              )}

              {/* STEP 4: CONFIRMATION */}
              {step === 'confirmation' && confirmedOrder && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-6 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-[#3A4F41] text-[#C5A880]"
                  >
                    <CheckCircle2 className="h-8 w-8" />
                  </motion.div>
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A6865B]">
                    Order Reference · {confirmedOrder.orderNumber}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-medium text-[#3A4F41]">
                    Thank you, {confirmedOrder.shippingAddress.fullName}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-[#666B67]">
                    Our master cutters are preparing your bolts. A confirmation dossier has been dispatched to{' '}
                    <span className="text-[#1F2421] font-medium">{confirmedOrder.shippingAddress.email}</span>.
                  </p>

                  <div className="mt-6 w-full rounded-2xl border border-[#E8E1D3] bg-[#F9F6F0] p-4 text-left">
                    <div className="flex items-center justify-between border-b border-[#E8E1D3] pb-2.5 text-xs font-semibold uppercase tracking-wider text-[#3A4F41]">
                      <span>Fabric Summary</span>
                      <span>Total ${confirmedOrder.total}</span>
                    </div>
                    <ul className="mt-3 space-y-2 text-xs text-[#666B67]">
                      {confirmedOrder.items.map((it) => (
                        <li key={`${it.productId}-${it.swatchName}`} className="flex justify-between">
                          <span>
                            {it.quantity}m × {it.title} ({it.swatchName})
                          </span>
                          <span className="font-medium text-[#1F2421]">${it.price * it.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#3A4F41] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FBF9F5] hover:bg-[#28382D]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#C5A880]" />
                    Continue Exploring
                  </button>
                </motion.div>
              )}
            </div>

            {/* Footer Totals & Navigation Buttons */}
            {cart.items.length > 0 && step !== 'confirmation' && (
              <div className="border-t border-[#E8E1D3] bg-[#F9F6F0] px-6 py-5">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#666B67]">
                    <span>Subtotal</span>
                    <span>${cart.subtotal}</span>
                  </div>
                  {cart.discountAmount > 0 && (
                    <div className="flex justify-between text-[#3A4F41]">
                      <span>Privilege ({cart.promoCode})</span>
                      <span>−${cart.discountAmount}</span>
                    </div>
                  )}
                  {step !== 'cart' && (
                    <div className="flex justify-between text-[#666B67]">
                      <span>Courier</span>
                      <span>{deliveryCost === 0 ? 'Complimentary' : `$${deliveryCost}`}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#E8E1D3] pt-2.5 font-serif text-lg font-semibold text-[#3A4F41]">
                    <span>{step === 'cart' ? 'Estimated Total' : 'Total'}</span>
                    <span>${step === 'cart' ? cart.discountedSubtotal : grandTotal}</span>
                  </div>
                </div>

                <div className="mt-4 flex gap-3">
                  {step !== 'cart' && (
                    <button
                      type="button"
                      onClick={() =>
                        setStep(step === 'shipping' ? 'cart' : step === 'delivery' ? 'shipping' : 'delivery')
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#3A4F41]/30 px-4 py-3 text-xs font-medium uppercase tracking-wider text-[#3A4F41] hover:bg-[#E8E1D3]/50"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back
                    </button>
                  )}

                  {step === 'cart' && (
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3A4F41] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FBF9F5] shadow-md transition-colors hover:bg-[#28382D]"
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="h-4 w-4 text-[#C5A880]" />
                    </button>
                  )}

                  {step === 'shipping' && (
                    <button
                      type="submit"
                      form="shipping-form"
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3A4F41] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FBF9F5] transition-colors hover:bg-[#28382D]"
                    >
                      <span>Continue to Courier</span>
                      <ArrowRight className="h-4 w-4 text-[#C5A880]" />
                    </button>
                  )}

                  {step === 'delivery' && (
                    <button
                      type="button"
                      onClick={() => setStep('payment')}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3A4F41] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FBF9F5] transition-colors hover:bg-[#28382D]"
                    >
                      <span>Continue to Payment</span>
                      <ArrowRight className="h-4 w-4 text-[#C5A880]" />
                    </button>
                  )}

                  {step === 'payment' && (
                    <button
                      type="submit"
                      form="payment-form"
                      disabled={submitting}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3A4F41] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FBF9F5] transition-colors hover:bg-[#28382D] disabled:opacity-60"
                    >
                      <span>{submitting ? 'Confirming Order...' : `Complete Order · $${grandTotal}`}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
