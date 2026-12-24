import { useEffect, useMemo, useRef, useState } from 'react';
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
import EmptyState from '../components/common/EmptyState.jsx';
import CustomizationValue from '../components/common/CustomizationValue.jsx';
import OrderReviewModal from '../components/checkout/OrderReviewModal.jsx';
import WinterCheckoutStepper from '../components/winter/WinterCheckoutStepper.jsx';
import { renderProductCardBenefit } from '../utils/promotionRenderer.js';
import { trackEcommerceEvent } from '../services/analytics.js';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), 15000);
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => finish(true);
    script.onerror = () => finish(false);
    document.body.appendChild(script);
  });

const CheckoutPage = () => {
  const { user, setUser } = useAuth();
  const { cart, discount, promotionDiscount, appliedPromotion, isLoading: isCartLoading, refreshCart } = useCart();
  const { commerce } = useMarketing();
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [giftMessage, setGiftMessage] = useState(() => localStorage.getItem('tgs_gift_order_note') || '');
  const [orderNotes, setOrderNotes] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [hasTrackedCheckout, setHasTrackedCheckout] = useState(false);
  // Created-but-unpaid Razorpay order. Re-used when the customer reopens
  // checkout instead of creating a duplicate pending order.
  const [pendingRazorpay, setPendingRazorpay] = useState(null);
  // Paid response whose verification request failed/timed out. Re-submitted
  // on retry rather than placing a brand-new order.
  const [pendingVerification, setPendingVerification] = useState(null);
  const paymentInFlightRef = useRef(false);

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
    if (!selectedAddressId && !pendingVerification) {
      toast.error('Please select or add a delivery address');
      return;
    }
    setIsReviewModalOpen(true);
  };

  const trackPurchase = (order, method, orderTotal, orderShipping) => {
    trackEcommerceEvent('purchase', {
      transaction_id: order._id,
      currency: 'INR',
      value: orderTotal,
      shipping: orderShipping,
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
  };

  const openRazorpayCheckout = async (pending, currentItems) => {
    const { order, razorpayOrder, total: pendingTotal, shipping: pendingShipping } = pending;

    const isScriptLoaded = await loadRazorpayScript();
    if (!isScriptLoaded) {
      paymentInFlightRef.current = false;
      setIsPlacingOrder(false);
      toast.error('Unable to load payment gateway. Please check your connection and try again.');
      return;
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: 'The Gift Shelf',
      description: `Order #${order._id.slice(-8).toUpperCase()}`,
      order_id: razorpayOrder.id,
      handler: (response) => {
        verifyRazorpayPayment(
          order,
          response,
          pendingTotal,
          pendingShipping,
          currentItems
        );
      },
      modal: {
        ondismiss: () => {
          paymentInFlightRef.current = false;
          setIsPlacingOrder(false);
          toast('Payment window closed. Your order is saved — click “Complete payment” to try again.');
        },
      },
      prefill: { name: user?.name, email: user?.email, contact: pending.shippingAddress?.phone },
      theme: { color: '#a9743d' },
    };

    const razorpayCheckout = new window.Razorpay(options);
    razorpayCheckout.on('payment.failed', (response) => {
      paymentInFlightRef.current = false;
      setIsPlacingOrder(false);
      toast.error(
        response?.error?.description ||
          'Payment failed. Your order has been saved — you can retry payment from this page.'
      );
    });
    razorpayCheckout.open();
  };

  const verifyRazorpayPayment = async (
    order,
    response,
    orderTotal,
    orderShipping,
    currentItems
  ) => {
    const payload = {
      orderId: order._id,
      razorpayOrderId: response.razorpay_order_id,
      razorpayPaymentId: response.razorpay_payment_id,
      razorpaySignature: response.razorpay_signature,
    };

    try {
      const { data } = await verifyPaymentApi(payload);
      const paidOrder = data.data.order || order;
      trackPurchase(paidOrder, 'razorpay', orderTotal, orderShipping);
      setPendingRazorpay(null);
      setPendingVerification(null);
      paymentInFlightRef.current = false;
      setIsPlacingOrder(false);
      await refreshCart().catch(() => {});
      try {
        localStorage.removeItem('tgs_gift_order_note');
      } catch {
        // storage unavailable — ignore
      }
      toast.success('Payment successful! Your order is confirmed.');
      navigate(`/order-success/${order._id}`, {
        state: { orderId: order._id, paymentMethod: 'razorpay', total: orderTotal },
      });
    } catch (error) {
      // The payment may have succeeded even though our confirmation request
      // failed. Keep the signed response so the customer can retry
      // verification without creating a second order.
      setPendingVerification({
        payload,
        total: orderTotal,
        shipping: orderShipping,
        items: currentItems,
      });
      paymentInFlightRef.current = false;
      setIsPlacingOrder(false);
      toast.error(
        error.response?.data?.message ||
          'We could not confirm your payment yet. Please click “Retry payment confirmation” — do not place a new order.'
      );
    }
  };

  const retryVerification = async () => {
    if (!pendingVerification || paymentInFlightRef.current) return;
    const { payload, total: pendingTotal, shipping: pendingShipping } = pendingVerification;
    paymentInFlightRef.current = true;
    setIsPlacingOrder(true);
    try {
      const { data } = await verifyPaymentApi(payload);
      const paidOrder = data.data.order;
      trackPurchase(paidOrder, 'razorpay', pendingTotal, pendingShipping);
      setPendingRazorpay(null);
      setPendingVerification(null);
      await refreshCart().catch(() => {});
      try {
        localStorage.removeItem('tgs_gift_order_note');
      } catch {
        // ignore
      }
      toast.success('Payment confirmed! Your order is on its way.');
      navigate(`/order-success/${paidOrder._id}`, {
        state: { orderId: paidOrder._id, paymentMethod: 'razorpay', total: pendingTotal },
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Still unable to confirm payment. Please wait a moment and try again.'
      );
    } finally {
      paymentInFlightRef.current = false;
      setIsPlacingOrder(false);
    }
  };

  const confirmAndPlaceOrder = async () => {
    if (paymentInFlightRef.current) return;

    if (!termsAccepted) {
      toast.error('Please accept the Terms & Conditions to place your order');
      return;
    }

    if (pendingVerification) {
      await retryVerification();
      return;
    }

    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address');
      return;
    }
    const shippingAddress = buildShippingAddress();
    if (!shippingAddress) {
      toast.error('Please select or add a delivery address');
      return;
    }

    // Reuse an already-created unpaid Razorpay order rather than creating
    // duplicate orders on retry.
    if (paymentMethod === 'razorpay' && pendingRazorpay) {
      paymentInFlightRef.current = true;
      setIsPlacingOrder(true);
      setIsReviewModalOpen(false);
      await openRazorpayCheckout(pendingRazorpay, items);
      return;
    }

    paymentInFlightRef.current = true;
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
        trackPurchase(order, 'whatsapp', total, shipping);
        try {
          localStorage.removeItem('tgs_gift_order_note');
        } catch {
          // ignore
        }
        toast.success('Order placed! Confirm it on WhatsApp to finish up.');
        setIsReviewModalOpen(false);
        paymentInFlightRef.current = false;
        setIsPlacingOrder(false);
        const whatsappLink = data.data.whatsappLink || null;
        if (whatsappLink) {
          try {
            sessionStorage.setItem(`tgs_whatsapp_link_${order._id}`, whatsappLink);
          } catch {
            // storage unavailable — link still travels via router state
          }
        }
        await refreshCart().catch(() => {});
        navigate(`/order-success/${order._id}`, {
          state: {
            orderId: order._id,
            paymentMethod: 'whatsapp',
            total,
            whatsappLink,
          },
        });
        return;
      }

      const pending = {
        order,
        razorpayOrder: data.data.razorpayOrder,
        total,
        shipping,
        shippingAddress,
      };
      setPendingRazorpay(pending);
      setIsReviewModalOpen(false);
      await openRazorpayCheckout(pending, items);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
      paymentInFlightRef.current = false;
      setIsPlacingOrder(false);
    }
  };

  if (isCartLoading) return <Loader fullScreen />;

  if (items.length === 0) {
    return (
      <div className="container-tgs page-shell">
        <EmptyState
          illustration={
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#c9a35a]/[0.4] bg-[#fbf5ea] text-[#742029]">
              <HiOutlineGift size={30} strokeWidth={1.4} />
            </div>
          }
          title="Your gift bag is empty"
          description="Add something thoughtful from the shelf, then come back to finish checkout."
          action={<Button onClick={() => navigate('/products')}>Continue shopping</Button>}
        />
      </div>
    );
  }

  return (
    <div className="bg-transparent pb-28 pt-6 sm:pb-14 sm:pt-10 lg:pb-16">
      <div className="container-tgs">
        <div className="mb-7 border-b border-[#402820]/[0.12] pb-7">
          <p className="page-eyebrow">Secure checkout</p>
          <h1 className="page-title">
            Finish your <em className="font-normal italic text-[#742029]">gift.</em>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#402820]/[0.65]">
            A few final details, and we&rsquo;ll wrap &amp; dispatch your order with care.
          </p>
        </div>

        <WinterCheckoutStepper activeStep={selectedAddressId ? 'payment' : 'address'} />

        {commerce?.checkoutMessage && (
          <div className="mb-6 border border-[#c9a35a]/[0.35] bg-[#fbf5ea] px-4 py-3 text-sm text-[#402820]/[0.8]">
            {commerce.checkoutMessage}
          </div>
        )}

        {(pendingVerification || pendingRazorpay) && (
          <div role="status" className="mb-6 border border-[#c9a35a]/[0.45] bg-[#fbf5ea] px-4 py-3.5 text-sm leading-relaxed text-[#6b4a1c]">
            {pendingVerification
              ? 'We could not confirm your payment automatically. If money was deducted, click “Review” then “Retry payment confirmation” — do not place a new order.'
              : 'A payment for your order was started but not completed. Click “Review” then “Complete payment” to finish paying for the same order.'}
          </div>
        )}

      <div className="grid gap-6 sm:gap-8 md:grid-cols-3 md:items-start md:gap-10 lg:gap-12">
        {/* Left column */}
        <div className="min-w-0 space-y-6 sm:space-y-8 md:col-span-2">
          <section id="checkout-address" className="scroll-mt-24">
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#402820]/[0.1] pb-2">
              <h2 className="flex min-w-0 items-center gap-3 font-display text-[21px] font-medium tracking-[-0.01em] text-[#2a1d17]">
                <span aria-hidden="true" className="h-px w-5 shrink-0 bg-[#c9a35a]" />
                <span className="truncate">Delivery Address</span>
              </h2>
              <button
                onClick={() => {
                  setEditingAddress(null);
                  setIsAddressModalOpen(true);
                }}
                className="flex shrink-0 items-center gap-1 border border-[#402820]/[0.18] bg-transparent px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2a1d17] transition-colors hover:border-[#12372a] hover:bg-[#12372a] hover:text-[#fffaf4]"
              >
                <HiOutlinePlus size={14} />
                Add New
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="border border-dashed border-[#c9a35a]/[0.45] bg-[#fbf5ea]/[0.6] p-6 text-center text-sm text-[#402820]/[0.6]">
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
              <h2 className="mb-3 flex items-center gap-3 font-display text-[21px] font-medium tracking-[-0.01em] text-[#2a1d17]">
                <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
                Personalization Summary
              </h2>
              <div className="surface-card space-y-4 p-5">
                {personalizedItems.map((item) => (
                  <div key={item._id} className="border-b border-[#402820]/[0.1] pb-4 last:border-0 last:pb-0">
                    <p className="text-sm font-medium text-[#2a1d17]">{item.product.name}</p>
                    <div className="mt-2 space-y-1.5">
                      {item.customizations.map((c) => (
                        <div key={c.key} className="text-xs text-[#402820]/[0.6]">
                          <span className="font-semibold text-[#402820]/[0.8]">{c.label}: </span>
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
            <h2 className="mb-3 flex items-center gap-3 font-display text-[21px] font-medium tracking-[-0.01em] text-[#2a1d17]">
              <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
              Gift Message <span className="font-body text-xs font-normal normal-case tracking-normal text-[#402820]/[0.45]">(optional)</span>
            </h2>
            <textarea
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Write a little note for the recipient…"
              className="input-field w-full resize-y"
            />
          </section>

          <section>
            <h2 className="mb-3 flex items-center gap-3 font-display text-[21px] font-medium tracking-[-0.01em] text-[#2a1d17]">
              <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
              Order Notes <span className="font-body text-xs font-normal normal-case tracking-normal text-[#402820]/[0.45]">(optional)</span>
            </h2>
            <textarea
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              maxLength={300}
              rows={2}
              placeholder="Delivery instructions, preferences, anything we should know…"
              className="input-field w-full resize-y"
            />
          </section>

          <section>
            <h2 className="mb-3 flex items-center gap-3 font-display text-[21px] font-medium tracking-[-0.01em] text-[#2a1d17]">
              <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
              Shipping Method
            </h2>
            <div className="border border-[#c9a35a]/[0.35] bg-[#fbf5ea] p-4 text-sm">
              <p className="font-semibold text-[#2a1d17]">
                {shipping === 0 ? 'Free Standard Shipping' : `Standard Shipping — ₹${shipping}`}
              </p>
              <p className="mt-1 text-[#402820]/[0.6]">Delivered in 4–7 business days, packed with care.</p>
            </div>
          </section>

          <section id="checkout-payment" className="scroll-mt-24">
            <h2 className="mb-3 flex items-center gap-3 font-display text-[21px] font-medium tracking-[-0.01em] text-[#2a1d17]">
              <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
              Payment Method
            </h2>
            <div className="space-y-3">
              {paymentOptions.razorpay && (
                <label
                  className={`flex cursor-pointer items-center justify-between border p-4 transition-colors ${
                    paymentMethod === 'razorpay'
                      ? 'border-[#12372a] bg-[#f2f6f3]'
                      : 'border-[#402820]/[0.12] bg-[#fffdf8] hover:border-[#402820]/[0.3]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      className="shrink-0 accent-[#12372a]"
                      checked={paymentMethod === 'razorpay'}
                      onChange={() => setPaymentMethod('razorpay')}
                    />
                    <div className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-[#2a1d17]">
                        <HiOutlineShieldCheck className="shrink-0 text-[#166534]" size={17} />{' '}
                        <span className="truncate">Pay Online Securely</span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[#402820]/[0.55]">
                        Cards, UPI, Netbanking &amp; Wallets
                      </span>
                    </div>
                  </div>
                </label>
              )}

              {paymentOptions.whatsapp && (
                <label
                  className={`flex cursor-pointer items-center justify-between border p-4 transition-colors ${
                    paymentMethod === 'whatsapp'
                      ? 'border-[#12372a] bg-[#f2f6f3]'
                      : 'border-[#402820]/[0.12] bg-[#fffdf8] hover:border-[#402820]/[0.3]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      className="shrink-0 accent-[#12372a]"
                      checked={paymentMethod === 'whatsapp'}
                      onChange={() => setPaymentMethod('whatsapp')}
                    />
                    <div className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-[#2a1d17]">
                        <FaWhatsapp className="shrink-0 text-[#166534]" size={17} />{' '}
                        <span className="truncate">Order via WhatsApp</span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[#402820]/[0.55]">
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
        <div className="surface-card min-w-0 p-5 sm:p-6 lg:sticky lg:top-28">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
            <h3 className="font-display text-xl font-semibold text-[#2a1d17]">Order Summary</h3>
          </div>

          <div className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item._id} className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <img
                    src={item.product.images?.[0]?.url}
                    alt={item.product.name}
                    className="h-14 w-14 border border-[#402820]/[0.1] bg-[#f1e7da] object-cover"
                  />
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#2a1d17] text-[10px] font-semibold text-[#fffaf4]">
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#2a1d17]">{item.product.name}</p>
                  {item.customizations?.length > 0 && (
                    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#8e1b32]">Personalised</p>
                  )}
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums text-[#2a1d17]">
                  ₹{((item.priceAtAddition + (item.customizationPrice || 0)) * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-[#402820]/[0.1] pt-4">
            <FreeShippingBar subtotal={discountedSubtotal} />
          </div>

          <div className="mt-5">
            <CouponInput couponCode={cart.couponCode} />
          </div>

          <div className="mt-5 space-y-2.5 border-t border-[#402820]/[0.1] pt-4 text-sm">
            <div className="flex justify-between text-[#402820]/[0.65]">
              <span>Subtotal</span>
              <span className="tabular-nums">₹{itemsPrice.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#166534]">
                <span>Discount {cart.couponCode ? `(${cart.couponCode})` : ''}</span>
                <span className="tabular-nums">-₹{discount.toFixed(2)}</span>
              </div>
            )}
            {promotionDiscount > 0 && appliedPromotion && (
              <div className="flex justify-between text-[#166534]">
                <span>{renderProductCardBenefit(appliedPromotion)}</span>
                <span className="tabular-nums">-₹{promotionDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#402820]/[0.65]">
              <span>Shipping</span>
              <span className={shipping === 0 ? 'font-medium text-[#166534]' : undefined}>
                {shipping === 0 ? 'Free' : `₹${shipping}`}
              </span>
            </div>
            {surcharge > 0 && (
              <div className="flex justify-between text-[#402820]/[0.65]">
                <span>Concierge assistance</span>
                <span className="tabular-nums">₹{surcharge}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-[#402820]/[0.1] pt-4 text-base font-semibold text-[#2a1d17]">
              <span>Total</span>
              <span className="font-display text-2xl tabular-nums">₹{total}</span>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 border border-[#c9a35a]/[0.35] bg-[#fbf5ea] p-3">
            <input
              id="checkout-terms"
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-1 shrink-0 accent-[#12372a]"
            />
            <label htmlFor="checkout-terms" className="text-xs leading-relaxed text-[#402820]/[0.7] cursor-pointer">
              I agree to the <a href="/terms-of-service" className="underline underline-offset-1 text-[#8e1b32] hover:text-[#12372a]">Terms & Conditions</a> and <a href="/returns" className="underline underline-offset-1 text-[#8e1b32] hover:text-[#12372a]">Exchange Policy</a>. No returns or cancellations once ordered — exchange only for manufacturing defects, missing or incorrect items, with a 360° uncut opening video within 24 hours of delivery.
            </label>
          </div>
          <Button onClick={handleReviewClick} isLoading={isPlacingOrder} className="mt-3 w-full py-3.5" disabled={!termsAccepted}>
            {pendingVerification
              ? 'Retry payment confirmation'
              : paymentMethod === 'whatsapp'
                ? 'Review & Place via WhatsApp'
                : pendingRazorpay
                  ? 'Complete payment'
                  : `Review & Pay ₹${total}`}
          </Button>

          {(commerce?.returnPolicy || commerce?.replacementPolicy) && (
            <p className="mt-4 text-center text-xs text-[#402820]/[0.45]">
              Read our{' '}
              <a href="/returns" className="underline underline-offset-2 hover:text-[#8e1b32]">
                replacement policy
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
        discount={discount}
        promotionDiscount={promotionDiscount}
        total={total}
        isPlacingOrder={isPlacingOrder}
      />

      {/* Sticky mobile checkout CTA bar (above MobileBottomNav) */}
      <div className="fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] z-30 border-t border-[#402820]/[0.12] bg-[#fffdf8]/[0.97] px-4 py-3 backdrop-blur-sm md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.5]">Total</p>
            <p className="font-display text-xl font-semibold leading-tight tabular-nums text-[#2a1d17]">₹{total}</p>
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