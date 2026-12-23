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
import OrderSuccessCelebration from '../components/winter/OrderSuccessCelebration.jsx';
import { LuxuryGiftShowcaseGraphic } from '../components/winter/FestiveSVGs.jsx';
import JingleBellBadge from '../components/winter/JingleBellBadge.jsx';
import AmbienceToggle from '../components/winter/AmbienceToggle.jsx';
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
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#0c241b] via-[#12372a] to-[#561321] px-4 py-12">
      <OrderSuccessCelebration />

      <div className="fixed right-4 top-4 z-30">
        <AmbienceToggle inline />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-[#e8bd67]/16 blur-3xl" />
        <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-[#8e1b32]/25 blur-3xl" />
      </div>

      <div className="relative z-20 mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-3">
            <JingleBellBadge size="sm" />
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-[#f3d59b]/45 bg-[#fffaf4]/12 text-[#f9edcf] shadow-xl backdrop-blur">
              <HiOutlineCheck size={34} />
            </div>
            <JingleBellBadge size="sm" />
          </div>

          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f3d59b]">
            <HiOutlineSparkles size={13} />
            Order Confirmed
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#fffaf4] sm:text-4xl">
            Thank you for gifting with us.
          </h1>
          <p className="mt-2 text-sm text-white/75">
            Your order is received and being prepared with care at The Gift Shelf.
          </p>

          <button
            type="button"
            onClick={() => playCelebrationChime(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#f3d59b]/35 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#f9edcf] backdrop-blur hover:bg-white/20"
          >
            <HiOutlineSpeakerWave size={14} />
            Play gentle chime
          </button>
        </div>

        <div className="pointer-events-none mb-5 flex justify-center">
          <LuxuryGiftShowcaseGraphic className="h-auto w-56 opacity-95" />
        </div>

        <div className="mb-6 rounded-2xl border border-[#f3d59b]/30 bg-[#fffaf4]/96 p-6 shadow-2xl backdrop-blur">
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between border-b border-[#402820]/10 pb-3.5">
              <span className="text-[#402820]/65">Order ID</span>
              <span className="font-mono font-bold text-[#402820]">#{orderNumber}</span>
            </div>

            {typeof total === 'number' && total > 0 && (
              <div className="flex items-center justify-between border-b border-[#402820]/10 pb-3.5">
                <span className="text-[#402820]/65">Order Total</span>
                <span className="font-semibold text-[#402820]">₹{total.toFixed(2)}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-b border-[#402820]/10 pb-3.5">
              <span className="text-[#402820]/65">Payment Status</span>
              <span className="flex items-center gap-1.5 font-semibold text-[#166534]">
                <HiOutlineCheck size={16} />
                {paymentLabel}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#402820]/65">Order Status</span>
              <span className="rounded-full bg-[#166534]/10 px-3 py-1 text-xs font-semibold text-[#166534]">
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
            className="mb-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-bold text-[#0b3d20] shadow-lg transition-all hover:-translate-y-0.5"
          >
            <FaWhatsapp size={20} />
            Confirm Your Order on WhatsApp
          </a>
        )}

        {isPendingPayment && order?.orderStatus === 'cancelled' && (
          <div className="mb-6 rounded-2xl border border-[#f3d59b]/40 bg-[#fffaf4]/96 p-5 text-sm text-[#402820]">
            This order was cancelled because the payment window expired. If money was deducted, contact support with order #{orderNumber} — we will verify and refund it.
          </div>
        )}

        {accountCreated && (
          <div className="mb-6 rounded-2xl border border-[#166534]/25 bg-[#f2f7f3] p-5">
            <div className="flex items-start gap-3">
              <HiOutlineCheck size={22} className="mt-0.5 text-[#166534]" />
              <div>
                <h3 className="font-semibold text-[#12372a]">TGS Account Created</h3>
                <p className="mt-1 text-sm text-[#14552d]/85">
                  Sign in anytime to track your orders and manage saved addresses.
                </p>
                <button
                  onClick={() => navigate('/login')}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#166534] px-4 py-2 text-sm font-medium text-white hover:bg-[#12372a]"
                >
                  Login to Your Account
                  <HiOutlineArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 rounded-2xl border border-[#f3d59b]/30 bg-[#fffaf4]/96 p-6 shadow-xl backdrop-blur">
          <h3 className="mb-3 font-display text-lg font-semibold text-[#402820]">What happens next</h3>
          <ul className="space-y-2.5 text-sm text-[#402820]/75">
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

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => navigate('/products')}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f9edcf] to-[#e8bd67] px-6 py-3.5 text-sm font-bold text-[#402820] shadow-lg transition-all hover:-translate-y-0.5"
          >
            <HiOutlineShoppingBag size={18} />
            Continue Shopping
          </button>
          {resolvedOrderId ? (
            <button
              onClick={() => navigate(`/account/orders/${resolvedOrderId}`)}
              className="flex-1 rounded-xl border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition-all hover:bg-white/20"
            >
              Track Order Details
            </button>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="flex-1 rounded-xl border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition-all hover:bg-white/20"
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
