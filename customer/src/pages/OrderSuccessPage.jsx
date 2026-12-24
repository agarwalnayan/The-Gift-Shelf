import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  HiOutlineArrowRight,
  HiOutlineCheck,
  HiOutlineShoppingBag,
} from 'react-icons/hi2';
import { FaWhatsapp } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext.jsx';
import { getOrderByIdApi } from '../api/orderApi.js';

const OrderSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const { user } = useAuth();

  const { orderId: stateOrderId, accountCreated, paymentMethod: statePaymentMethod, total: stateTotal, whatsappLink: stateWhatsappLink } = location.state || {};
  const resolvedOrderId = stateOrderId || params.orderId;
  const [order, setOrder] = useState(null);
  const [orderLoading, setOrderLoading] = useState(Boolean(resolvedOrderId && user));
  const [storedWhatsappLink] = useState(() => {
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
    <div className="min-h-screen bg-[#fbf7f1]">
      <header className="border-b border-[#402820]/[0.12]">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2.5" aria-label="The Gift Shelf home">
            <img src="/logo.png" alt="" className="h-9 w-9 rounded-full object-contain" />
            <span className="font-display text-[18px] font-semibold tracking-[-0.02em] text-[#2a1d17]">
              The Gift Shelf
            </span>
          </Link>
          <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#742029]">
            Order confirmation
          </span>
        </div>
      </header>

      <div className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-2xl">
          {/* Confirmation header */}
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#c9a35a]/[0.5] bg-[#fbf5ea] text-[#12372a]">
              <HiOutlineCheck size={28} strokeWidth={1.5} />
            </div>

            <p className="page-eyebrow mt-6 justify-center">Order confirmed</p>

            <h1 className="mt-3 font-display text-[2.3rem] font-medium leading-[1.06] tracking-[-0.025em] text-[#2a1d17] sm:text-[2.9rem]">
              Thank you for{' '}
              <em className="font-normal italic text-[#742029]">gifting with us.</em>
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#402820]/[0.65]">
              Your order is received and being prepared with care at The Gift Shelf.
            </p>
          </div>

          {/* Order ticket */}
          <div className="mt-9 border border-[#402820]/[0.12] bg-[#fffdf8]">
            <div className="relative overflow-hidden bg-[#12372a] px-6 py-5 text-[#fffaf4]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border border-[#f3d59b]/[0.15]"
              />
              <p className="relative text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#f3d59b]/[0.85]">
                Order #{orderNumber}
              </p>
              <h2 className="relative mt-1 font-display text-[24px] font-medium text-[#fffaf4]">
                Wrapped with care.
              </h2>
            </div>

            <div className="space-y-4 p-6 text-[13px]">
              <div className="flex items-center justify-between gap-4 border-b border-[#402820]/[0.1] pb-3.5">
                <span className="text-[#402820]/[0.6]">Order ID</span>
                <span className="font-mono font-semibold text-[#2a1d17]">#{orderNumber}</span>
              </div>

              {typeof total === 'number' && total > 0 && (
                <div className="flex items-center justify-between gap-4 border-b border-[#402820]/[0.1] pb-3.5">
                  <span className="text-[#402820]/[0.6]">Order total</span>
                  <span className="font-semibold tabular-nums text-[#2a1d17]">₹{total.toFixed(2)}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 border-b border-[#402820]/[0.1] pb-3.5">
                <span className="text-[#402820]/[0.6]">Payment status</span>
                <span className={`flex items-center gap-1.5 font-semibold ${isPendingPayment ? 'text-[#8e1b32]' : 'text-[#166534]'}`}>
                  <HiOutlineCheck size={15} />
                  {paymentLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#402820]/[0.6]">Order status</span>
                <span className="border border-[#12372a]/[0.2] bg-[#f2f6f3] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#12372a]">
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
              className="btn-primary mt-5 w-full"
            >
              <FaWhatsapp size={18} />
              Confirm your order on WhatsApp
            </a>
          )}

          {isPendingPayment && order?.orderStatus === 'cancelled' && (
            <div className="mt-5 border border-[#c9a35a]/[0.4] bg-[#fbf5ea] p-5 text-[13px] leading-relaxed text-[#402820]/[0.8]">
              This order was cancelled because the payment window expired. If money was deducted, contact support with order #{orderNumber} — we will verify and refund it.
            </div>
          )}

          {accountCreated && (
            <div className="mt-5 border border-[#166534]/[0.2] bg-[#f2f6f3] p-5">
              <div className="flex items-start gap-3">
                <HiOutlineCheck size={20} className="mt-0.5 shrink-0 text-[#166534]" />
                <div>
                  <h3 className="font-display text-[19px] font-medium text-[#12372a]">TGS account created</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#14552d]/[0.85]">
                    Sign in anytime to track your orders and manage saved addresses.
                  </p>
                  <button
                    onClick={() => navigate('/login')}
                    className="mt-3 inline-flex items-center gap-2 border border-[#12372a] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#12372a] transition-colors hover:bg-[#12372a] hover:text-[#fffaf4]"
                  >
                    Login to your account
                    <HiOutlineArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="mt-5 surface-card p-6">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
              <h3 className="font-display text-[21px] font-medium tracking-[-0.01em] text-[#2a1d17]">What happens next</h3>
            </div>
            <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-[#402820]/[0.7]">
              <li className="flex items-start gap-2.5">
                <HiOutlineCheck size={17} className="mt-0.5 shrink-0 text-[#166534]" />
                <span>An order confirmation email will arrive shortly.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <HiOutlineCheck size={17} className="mt-0.5 shrink-0 text-[#166534]" />
                <span>We prepare and pack your order securely for dispatch.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <HiOutlineCheck size={17} className="mt-0.5 shrink-0 text-[#166534]" />
                <span>Tracking details are shared as soon as your shipment leaves our studio.</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              onClick={() => navigate('/products')}
              className="btn-primary flex flex-1 items-center justify-center gap-2"
            >
              <HiOutlineShoppingBag size={17} />
              Continue shopping
            </button>
            {resolvedOrderId ? (
              <button
                onClick={() => navigate(`/account/orders/${resolvedOrderId}`)}
                className="btn-secondary flex-1"
              >
                Track order details
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="btn-secondary flex-1"
              >
                Login to your account
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
