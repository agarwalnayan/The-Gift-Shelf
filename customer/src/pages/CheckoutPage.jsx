import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { HiOutlineGift, HiOutlinePlus, HiOutlineShieldCheck } from 'react-icons/hi2';
import { FaWhatsapp } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useMarketing } from '../context/MarketingContext.jsx';
import { createOrderApi, verifyPaymentApi } from '../api/orderApi.js';
import { deleteAddressApi } from '../api/authApi.js';
import AddressCard from '../components/checkout/AddressCard.jsx';
import AddressFormModal from '../components/checkout/AddressFormModal.jsx';
import CouponInput from '../components/cart/CouponInput.jsx';
import FreeShippingBar from '../components/cart/FreeShippingBar.jsx';
import Button from '../components/common/Button.jsx';
import Loader from '../components/common/Loader.jsx';
import CustomizationValue from '../components/common/CustomizationValue.jsx';
import OrderReviewModal from '../components/checkout/OrderReviewModal.jsx';
import WinterCheckoutStepper from '../components/winter/WinterCheckoutStepper.jsx';
import FestiveParallaxElements from '../components/winter/FestiveParallaxElements.jsx';
import { renderProductCardBenefit } from '../utils/promotionRenderer.js';
import { trackEcommerceEvent } from '../services/analytics.js';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const CheckoutPage = () => {
  const { user, setUser } = useAuth();
  const { cart, discount, promotionDiscount, appliedPromotion, isLoading: isCartLoading } = useCart();
  const { commerce } = useMarketing();
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [giftMessage, setGiftMessage] = useState(() => localStorage.getItem('tgs_gift_order_note') || '');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [hasTrackedCheckout, setHasTrackedCheckout] = useState(false);

  const addresses = user?.addresses || [];
  const items = cart.items || [];

  useEffect(() => {
    if (!selectedAddressId && addresses.length > 0) {
      const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddress._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addresses.length]);

  const paymentOptions = commerce?.paymentOptions ?? { razorpay: true, whatsapp: true };
  const whatsappCharge = commerce?.whatsappCharge ?? 50;

  useEffect(() => {
    if (paymentMethod === 'razorpay' && !paymentOptions.razorpay && paymentOptions.whatsapp) {
      setPaymentMethod('whatsapp');
    } else if (paymentMethod === 'whatsapp' && !paymentOptions.whatsapp && paymentOptions.razorpay) {
      setPaymentMethod('razorpay');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentOptions.razorpay, paymentOptions.whatsapp]);

  const itemsPrice = useMemo(
    () => items.reduce((sum, item) => sum + (item.priceAtAddition + (item.customizationPrice || 0)) * item.quantity, 0),
    [items]
  );
  const totalDiscount = discount + promotionDiscount;
  const discountedSubtotal = Math.max(0, itemsPrice - totalDiscount);
  const shippingThreshold = commerce?.freeShippingThreshold ?? 999;
  const shippingCharge = commerce?.shippingCharge ?? 49;
  
  // Check if free shipping promotion applies
  const hasFreeShipping = appliedPromotion?.freeShipping;
  const shipping = hasFreeShipping ? 0 : (discountedSubtotal >= shippingThreshold ? 0 : shippingCharge);
  const surcharge = paymentMethod === 'whatsapp' ? whatsappCharge : 0;
  const total = Number((discountedSubtotal + shipping + surcharge).toFixed(2));

  useEffect(() => {
    if (items.length > 0 && total > 0 && !hasTrackedCheckout && !isCartLoading) {
      trackEcommerceEvent('begin_checkout', {
        currency: 'INR',
        value: total,
        items: items.map(item => ({
          item_id: item.product._id,
          item_name: item.product.name,
          item_category: item.product.category?.name,
          item_variant: item.variantSku || undefined,
          price: item.priceAtAddition + (item.customizationPrice || 0),
          quantity: item.quantity
        }))
      });
      setHasTrackedCheckout(true);
    }
  }, [items, total, hasTrackedCheckout, isCartLoading]);

  const personalizedItems = items.filter((item) => item.customizations?.length > 0);

  const handleAddressSaved = (updatedAddresses) => {
    setUser((prev) => ({ ...prev, addresses: updatedAddresses }));
    if (!selectedAddressId && updatedAddresses.length > 0) {
      setSelectedAddressId(updatedAddresses[updatedAddresses.length - 1]._id);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const { data } = await deleteAddressApi(addressId);
      setUser((prev) => ({ ...prev, addresses: data.data.addresses }));
      if (selectedAddressId === addressId) setSelectedAddressId(null);
      toast.success('Address removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove address');
    }
  };

  const buildShippingAddress = () => {
    const address = addresses.find((a) => a._id === selectedAddressId);
    if (!address) return null;
    const { fullName, phone, line1, line2, city, state, postalCode, country } = address;
    return { fullName, phone, email: user?.email, line1, line2, city, state, postalCode, country };
  };

  const handleReviewClick = () => {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address');
      return;
    }
    setIsReviewModalOpen(true);
  };

  const confirmAndPlaceOrder = async () => {
    if (isPlacingOrder) {
      return;
    }

    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address');
      return;
    }
    const shippingAddress = buildShippingAddress();

    setIsPlacingOrder(true);
    try {
      const { data } = await createOrderApi({
        shippingAddress,
        paymentMethod,
        giftMessage,
        orderNotes,
        promotionId: appliedPromotion?.promotionId || null,
      });
      const { order } = data.data;

      if (paymentMethod === 'whatsapp') {
        trackEcommerceEvent('purchase', {
          transaction_id: order._id,
          currency: 'INR',
          value: total,
          shipping: shipping,
          tax: 0,
          items: items.map(item => ({
            item_id: item.product._id,
            item_name: item.product.name,
            item_category: item.product.category?.name,
            item_variant: item.variantSku || undefined,
            price: item.priceAtAddition + (item.customizationPrice || 0),
            quantity: item.quantity
          }))
        });
        toast.success('Order placed! Confirm it on WhatsApp to finish up.');
        if (data.data.whatsappLink) window.open(data.data.whatsappLink, '_blank', 'noopener,noreferrer');
        setIsReviewModalOpen(false);
        navigate(`/order-success/${order._id}`, {
          state: { orderId: order._id, paymentMethod: 'whatsapp', total },
        });
        return;
      }

      const { razorpayOrder } = data.data;
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        toast.error('Unable to load payment gateway. Please try again.');
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'The Gift Shelf',
        description: `Order #${order._id.slice(-8).toUpperCase()}`,
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            await verifyPaymentApi({
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            trackEcommerceEvent('purchase', {
              transaction_id: order._id,
              currency: 'INR',
              value: total,
              shipping: shipping,
              tax: 0,
              items: items.map(item => ({
                item_id: item.product._id,
                item_name: item.product.name,
                item_category: item.product.category?.name,
                item_variant: item.variantSku || undefined,
                price: item.priceAtAddition + (item.customizationPrice || 0),
                quantity: item.quantity
              }))
            });
            toast.success('Payment successful! Your order is confirmed.');
            navigate(`/order-success/${order._id}`, {
              state: { orderId: order._id, paymentMethod: 'razorpay', total },
            });
          } catch (error) {
            toast.error(error.response?.data?.message || 'Payment verification failed');
          }
        },
        prefill: { name: user?.name, email: user?.email, contact: shippingAddress.phone },
        theme: { color: '#a9743d' },
      };

      const razorpayCheckout = new window.Razorpay(options);
      razorpayCheckout.on('payment.failed', () => {
        toast.error('Payment failed. Your cart has been preserved — please try again.');
      });
      razorpayCheckout.open();
      setIsReviewModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (isCartLoading) return <Loader fullScreen />;

  if (items.length === 0) {
    return (
      <div className="container-tgs py-16 text-center">
        <p className="font-display text-xl font-semibold text-charcoal">Your cart is empty</p>
        <Button className="mt-6" onClick={() => navigate('/products')}>
          Continue Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#fffaf4] via-[#faf6f0] to-[#f2f7f3] pb-24 pt-8 sm:py-12">
      <FestiveParallaxElements variant="checkout" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#166534]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-20 h-72 w-72 rounded-full bg-[#b91c3d]/10 blur-3xl" />
      <div className="container-tgs relative">
      <div className="mb-6 flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#12372a] to-[#8e1b32] text-[#f9edcf] shadow-lg">
          <HiOutlineGift size={24} />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8e1b32]">Secure winter checkout</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-charcoal sm:text-3xl">Finish your winter gift</h1>
          <p className="mt-1 text-sm text-charcoal/60">A few final details, and we’ll wrap &amp; dispatch your order with care.</p>
        </div>
      </div>

      <WinterCheckoutStepper activeStep={selectedAddressId ? 'payment' : 'address'} />

      {commerce?.checkoutMessage && (
        <div className="mb-6 rounded-xl bg-primary-50 px-4 py-3 text-sm text-primary-700">
          {commerce.checkoutMessage}
        </div>
      )}

      <div className="grid gap-6 sm:gap-8 md:grid-cols-3 md:items-start md:gap-10 lg:gap-12">
        {/* Left column */}
        <div className="min-w-0 space-y-6 sm:space-y-8 md:col-span-2">
          <section id="checkout-address" className="scroll-mt-24">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="min-w-0 truncate font-display text-lg font-semibold text-charcoal">Delivery Address</h2>
              <button
                onClick={() => {
                  setEditingAddress(null);
                  setIsAddressModalOpen(true);
                }}
                className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 whitespace-nowrap"
              >
                <HiOutlinePlus size={16} />
                Add New
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-charcoal/20 p-4 text-center text-sm text-charcoal/60 sm:p-6">
                No saved addresses yet. Add one to continue.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((address) => (
                  <AddressCard
                    key={address._id}
                    address={address}
                    isSelected={selectedAddressId === address._id}
                    onSelect={setSelectedAddressId}
                    onEdit={(addr) => {
                      setEditingAddress(addr);
                      setIsAddressModalOpen(true);
                    }}
                    onDelete={handleDeleteAddress}
                  />
                ))}
              </div>
            )}
          </section>

          {personalizedItems.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-lg font-semibold text-charcoal">Personalization Summary</h2>
              <div className="space-y-3 rounded-2xl border border-charcoal/10 bg-white p-4">
                {personalizedItems.map((item) => (
                  <div key={item._id} className="border-b border-charcoal/5 pb-3 last:border-0 last:pb-0">
                    <p className="text-sm font-medium text-charcoal">{item.product.name}</p>
                    <div className="mt-1.5 space-y-1">
                      {item.customizations.map((c) => (
                        <div key={c.key} className="text-xs text-charcoal/60">
                          <span className="font-medium text-charcoal/80">{c.label}: </span>
                          <CustomizationValue customization={c} thumbSize="h-10 w-10" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-3 font-display text-lg font-semibold text-charcoal">Gift Message (optional)</h2>
            <textarea
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Write a little note for the recipient…"
              className="input-field w-full"
            />
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg font-semibold text-charcoal">Order Notes (optional)</h2>
            <textarea
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              maxLength={300}
              rows={2}
              placeholder="Delivery instructions, preferences, anything we should know…"
              className="input-field w-full"
            />
          </section>

          <section>
            <h2 className="mb-3 font-display text-lg font-semibold text-charcoal">Shipping Method</h2>
            <div className="rounded-2xl border border-primary-500 bg-primary-50/50 p-4 text-sm">
              <p className="font-medium text-charcoal">
                {shipping === 0 ? 'Free Shipping' : `Standard Shipping — ₹${shipping}`}
              </p>
              <p className="mt-1 text-charcoal/60">Delivered in 4–7 business days</p>
            </div>
          </section>

          <section id="checkout-payment" className="scroll-mt-24">
            <h2 className="mb-3 font-display text-lg font-semibold text-charcoal">Payment Method</h2>
            <div className="space-y-3">
              {paymentOptions.razorpay && (
                <label
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition-colors ${paymentMethod === 'razorpay' ? 'border-primary-500 bg-primary-50/50' : 'border-charcoal/10 bg-white'
                    }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      className="shrink-0"
                      checked={paymentMethod === 'razorpay'}
                      onChange={() => setPaymentMethod('razorpay')}
                    />
                    <div className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-charcoal">
                        <HiOutlineShieldCheck className="shrink-0" size={17} /> <span className="truncate">Pay Online Securely</span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-charcoal/50">Cards, UPI, Netbanking & Wallets</span>
                    </div>
                  </div>
                </label>
              )}

              {paymentOptions.whatsapp && (
                <label
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition-colors ${paymentMethod === 'whatsapp' ? 'border-primary-500 bg-primary-50/50' : 'border-charcoal/10 bg-white'
                    }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      className="shrink-0"
                      checked={paymentMethod === 'whatsapp'}
                      onChange={() => setPaymentMethod('whatsapp')}
                    />
                    <div className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-charcoal">
                        <FaWhatsapp className="shrink-0" size={17} /> <span className="truncate">Order via WhatsApp</span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-charcoal/50">
                        Personal assistance via chat (+₹{whatsappCharge})
                      </span>
                    </div>
                  </div>
                </label>
              )}
            </div>
          </section>
        </div>

        {/* Right column — sticky order summary */}
        <div className="min-w-0 rounded-[1.75rem] border border-[#b21f36]/10 bg-white/95 p-5 shadow-[0_20px_60px_-35px_rgba(178,31,54,.45)] backdrop-blur lg:sticky lg:top-28">
          <h3 className="font-display text-lg font-semibold text-charcoal">Order Summary</h3>

          <div className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item._id} className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <img src={item.product.images?.[0]?.url} alt={item.product.name} className="h-14 w-14 rounded-lg object-cover" />
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-charcoal text-[10px] font-semibold text-cream">
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-charcoal">{item.product.name}</p>
                  {item.customizations?.length > 0 && (
                    <p className="text-xs text-primary-600">Personalized</p>
                  )}
                </div>
                <p className="shrink-0 text-sm font-semibold text-charcoal">
                  ₹{((item.priceAtAddition + (item.customizationPrice || 0)) * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-charcoal/10 pt-4">
            <FreeShippingBar subtotal={discountedSubtotal} />
          </div>

          <div className="mt-5">
            <CouponInput couponCode={cart.couponCode} />
          </div>

          <div className="mt-5 space-y-2 border-t border-charcoal/10 pt-4 text-sm">
            <div className="flex justify-between text-charcoal/70">
              <span>Subtotal</span>
              <span>₹{itemsPrice.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount {cart.couponCode ? `(${cart.couponCode})` : ''}</span>
                <span>-₹{discount.toFixed(2)}</span>
              </div>
            )}
             {promotionDiscount > 0 && appliedPromotion && (
               <div className="flex justify-between text-green-600">
                 <span>{renderProductCardBenefit(appliedPromotion)}</span>
                 <span>-₹{promotionDiscount.toFixed(2)}</span>
               </div>
             )}
            <div className="flex justify-between text-charcoal/70">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
            </div>
            {surcharge > 0 && (
              <div className="flex justify-between text-charcoal/70">
                <span>Concierge assistance</span>
                <span>₹{surcharge}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-charcoal/10 pt-3 text-base font-semibold text-charcoal">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <Button onClick={handleReviewClick} isLoading={isPlacingOrder} className="mt-6 w-full">
            {paymentMethod === 'whatsapp' ? 'Review & Place via WhatsApp' : `Review & Pay ₹${total}`}
          </Button>

          {(commerce?.returnPolicy || commerce?.replacementPolicy) && (
            <p className="mt-4 text-center text-xs text-charcoal/40">
              Read our{' '}
              <a href="/returns" className="underline hover:text-primary-600">
                return &amp; replacement policy
              </a>
            </p>
          )}
        </div>
      </div>

      <AddressFormModal
        isOpen={isAddressModalOpen}
        address={editingAddress}
        onClose={() => setIsAddressModalOpen(false)}
        onSaved={handleAddressSaved}
      />

      <OrderReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onConfirm={confirmAndPlaceOrder}
        addresses={addresses}
        selectedAddressId={selectedAddressId}
        items={items}
        paymentMethod={paymentMethod}
        giftMessage={giftMessage}
        orderNotes={orderNotes}
        shipping={shipping}
        total={total}
        isPlacingOrder={isPlacingOrder}
      />

      {/* Sticky mobile checkout CTA bar (above MobileBottomNav) */}
      <div className="fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] z-30 border-t border-[#b78a3c]/25 bg-[#fffaf4]/95 px-4 py-3 shadow-[0_-10px_28px_-14px_rgba(64,40,32,0.3)] backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#402820]/55">Total</p>
            <p className="text-lg font-bold leading-tight text-[#402820]">₹{total}</p>
          </div>
          <Button onClick={handleReviewClick} isLoading={isPlacingOrder} className="flex-1 py-3">
            {paymentMethod === 'whatsapp' ? 'Review via WhatsApp' : `Review & Pay ₹${total}`}
          </Button>
        </div>
      </div>
      </div>
    </div>
  );
};

export default CheckoutPage;