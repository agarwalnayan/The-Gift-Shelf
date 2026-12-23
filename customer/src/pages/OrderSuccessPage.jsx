import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  HiOutlineArrowRight,
  HiOutlineCheck,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
  HiOutlineSpeakerWave,
} from 'react-icons/hi2';
import { FaWhatsapp } from 'react-icons/fa';
import { useWinterAmbience } from '../context/WinterAmbienceContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getOrderByIdApi } from '../api/orderApi.js';

const OrderSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const { user } = useAuth();
  const { playCelebrationChime } = useWinterAmbience();

  const { orderId: stateOrderId, accountCreated, paymentMethod: statePaymentMethod, total: stateTotal, whatsappLink: stateWhatsappLink } = location.state || {};
  const resolvedOrderId = stateOrderId || params.orderId;
  const [order, setOrder] = useState(null);
  const [orderLoading, setOrderLoading] = useState(Boolean(resolvedOrderId && user));
  const [storedWhatsappLink, setStoredWhatsappLink] = useState(() => {
    if (!resolvedOrderId) return null;
    try {
      return sessionStorage.getItem(`tgs_whatsapp_link_${resolvedOrderId}`);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let cancelled = false;
    if (!resolvedOrderId || !user) {
      setOrderLoading(false);
      return;
    }
    setOrderLoading(true);
    getOrderByIdApi(resolvedOrderId)
      .then(({ data }) => {
        if (!cancelled) setOrder(data.data.order);
      })
      .catch(() => {
        // Order may belong to another account or be unreachable; fall back
        // to the neutral state below rather than claiming it is paid.
      })
      .finally(() => {
        if (!cancelled) setOrderLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [resolvedOrderId, user]);

  const orderNumber = resolvedOrderId ? resolvedOrderId.toString().slice(-8).toUpperCase() : 'CONFIRMED';

  const paymentMethod = statePaymentMethod || order?.paymentMethod || null;
  const total = order?.totalPrice ?? (typeof stateTotal === 'number' ? stateTotal : null);
  const whatsappLink = stateWhatsappLink || storedWhatsappLink;
  const isPaid = order?.paymentStatus === 'paid' || order?.isPaid;
  const isPendingPayment = order ? order.paymentStatus === 'pending' || order.paymentStatus === 'failed' : false;

  const paymentLabel = order
    ? isPaid
      ? 'Paid Securely Online'
      : order.paymentMethod === 'whatsapp'
        ? 'Confirm & Pay on WhatsApp'
        : isPendingPayment
          ? 'Payment Not Confirmed'
          : 'Payment Pending'
    : paymentMethod === 'whatsapp'
      ? 'Confirm & Pay on WhatsApp'
      : paymentMethod === 'razorpay'
        ? 'Payment Confirmed'
        : 'Processing';

  const orderStatusLabel = order
    ? order.orderStatus === 'cancelled'
      ? 'Cancelled'
      : order.orderStatus === 'pending'
        ? 'Awaiting Confirmation'
        : `Order ${order.orderStatus}`
    : paymentMethod === 'whatsapp'
      ? 'Awaiting Chat Confirmation'
      : 'Confirmed';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#fbf7f1] px-4 py-12 sm:px-6 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-24 h-96 w-96 rounded-full bg-[#e8bd67]/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-[#12372a]/[0.07] blur-3xl" />

      <div className="relative z-10 mx-auto max-w-2xl">
        {/* Confirmation header */}
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#c9a35a]/40 bg-white text-[#12372a] shadow-[0_20px_45px_-25px_rgba(42,29,23,0.5)]">
            <HiOutlineCheck size={30} />
          </div>

          <div className="mt-6 flex items-center justify-center gap-3">
            <span aria-hidden="true" className="h-px w-6 bg-[#c9a35a]" />
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e1b32]">
              <HiOutlineSparkles size={12} />
              Order Confirmed
            </p>
            <span aria-hidden="true" className="h-px w-6 bg-[#c9a35a]" />
          </div>

          <h1 className="mt-4 font-display text-[2.3rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#2a1d17] sm:text-[2.9rem]">
            Thank you for{' '}
            <em className="font-medium italic text-[#8e1b32]">gifting with us.</em>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#402820]/65">
            Your order is received and being prepared with care at The Gift Shelf.
          </p>

          <button
            type="button"
            onClick={() => playCelebrationChime(true)}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#402820]/15 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-[#402820]/65 backdrop-blur transition-colors hover:border-[#402820]/30 hover:text-[#2a1d17]"
          >
            <HiOutlineSpeakerWave size={14} />
            Play gentle chime
          </button>
        </div>

        {/* Order ticket */}
        <div className="mt-8 overflow-hidden rounded-[2rem] border border-[#402820]/10 bg-white/95 shadow-[0_35px_80px_-45px_rgba(42,29,23,0.5)] backdrop-blur">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0b2019] via-[#123328] to-[#2b1518] px-6 py-5 text-[#fffaf4]">
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-[#e8bd67]/20 blur-3xl" />
            <p className="relative text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f3d59b]/85">
              Order #{orderNumber}
            </p>
            <h2 className="relative mt-1 font-display text-2xl font-semibold text-[#fffaf4]">
              Wrapped with care.
            </h2>
          </div>

          <div className="space-y-4 p-6 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-[#402820]/10 pb-3.5">
              <span className="text-[#402820]/60">Order ID</span>
              <span className="font-mono font-semibold text-[#2a1d17]">#{orderNumber}</span>
            </div>

            {typeof total === 'number' && total > 0 && (
              <div className="flex items-center justify-between gap-4 border-b border-[#402820]/10 pb-3.5">
                <span className="text-[#402820]/60">Order Total</span>
                <span className="font-semibold tabular-nums text-[#2a1d17]">₹{total.toFixed(2)}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 border-b border-[#402820]/10 pb-3.5">
              <span className="text-[#402820]/60">Payment Status</span>
              <span className={`flex items-center gap-1.5 font-semibold ${isPendingPayment ? 'text-[#8e1b32]' : 'text-[#166534]'}`}>
                <HiOutlineCheck size={16} />
                {paymentLabel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[#402820]/60">Order Status</span>
              <span className="rounded-full bg-[#12372a]/10 px-3 py-1 text-xs font-semibold text-[#12372a]">
                {orderLoading ? 'Checking…' : orderStatusLabel}
              </span>
            </div>
          </div>
        </div>

        {paymentMethod === 'whatsapp' && whatsappLink && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#12372a] px-6 py-3.5 text-sm font-semibold text-[#fffaf4] shadow-[0_18px_38px_-18px_rgba(18,55,42,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#166534]"
          >
            <FaWhatsapp size={19} />
            Confirm Your Order on WhatsApp
          </a>
        )}

        {isPendingPayment && order?.orderStatus === 'cancelled' && (
          <div className="mt-5 rounded-[1.75rem] border border-[#c9a35a]/35 bg-[#faf5ec] p-5 text-sm leading-relaxed text-[#402820]/80">
            This order was cancelled because the payment window expired. If money was deducted, contact support with order #{orderNumber} — we will verify and refund it.
          </div>
        )}

        {accountCreated && (
          <div className="mt-5 rounded-[1.75rem] border border-[#166534]/20 bg-[#f2f7f3] p-5">
            <div className="flex items-start gap-3">
              <HiOutlineCheck size={22} className="mt-0.5 shrink-0 text-[#166534]" />
              <div>
                <h3 className="font-display text-lg font-semibold text-[#12372a]">TGS Account Created</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#14552d]/85">
                  Sign in anytime to track your orders and manage saved addresses.
                </p>
                <button
                  onClick={() => navigate('/login')}
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#12372a] px-4 py-2 text-xs font-semibold text-[#fffaf4] transition-colors hover:bg-[#166534]"
                >
                  Login to Your Account
                  <HiOutlineArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 rounded-[1.75rem] border border-[#402820]/10 bg-white/95 p-6 shadow-[0_25px_60px_-45px_rgba(42,29,23,0.45)]">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
            <h3 className="font-display text-xl font-semibold text-[#2a1d17]">What happens next</h3>
          </div>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#402820]/70">
            <li className="flex items-start gap-2.5">
              <HiOutlineCheck size={18} className="mt-0.5 shrink-0 text-[#166534]" />
              <span>An order confirmation email will arrive shortly.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <HiOutlineCheck size={18} className="mt-0.5 shrink-0 text-[#166534]" />
              <span>We prepare and pack your order securely for dispatch.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <HiOutlineCheck size={18} className="mt-0.5 shrink-0 text-[#166534]" />
              <span>Tracking details are shared as soon as your shipment leaves our studio.</span>
            </li>
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => navigate('/products')}
            className="btn-primary flex flex-1 items-center justify-center gap-2 py-3.5"
          >
            <HiOutlineShoppingBag size={18} />
            Continue Shopping
          </button>
          {resolvedOrderId ? (
            <button
              onClick={() => navigate(`/account/orders/${resolvedOrderId}`)}
              className="flex-1 rounded-full border border-[#402820]/20 bg-white/60 px-6 py-3.5 text-sm font-semibold text-[#2a1d17] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#402820]/45 hover:bg-white"
            >
              Track Order Details
            </button>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="flex-1 rounded-full border border-[#402820]/20 bg-white/60 px-6 py-3.5 text-sm font-semibold text-[#2a1d17] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#402820]/45 hover:bg-white"
            >
              Login to Your Account
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
