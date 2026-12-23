import { useLocation } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { useMarketing } from '../../context/MarketingContext.jsx';

const HIDDEN_PATHS = [
  '/cart',
  '/checkout',
  '/order-success',
  '/orders/success',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
];

/**
 * Floating WhatsApp concierge button — a familiar gifting-storefront cue for
 * quick order help and bulk gifting queries. Hidden during checkout/auth flows
 * so it never competes with the primary action.
 */
const WhatsAppFab = () => {
  const { commerce } = useMarketing();
  const { pathname } = useLocation();
  const rawNumber = String(commerce?.whatsappNumber || '917872030408').replace(/\D/g, '');

  if (!rawNumber) return null;
  if (HIDDEN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))) return null;
  if (pathname.includes('/order-success') || pathname.includes('/order-confirmation')) return null;

  const message = encodeURIComponent('Hi The Gift Shelf! I have a question about gifting.');
  const href = `https://wa.me/${rawNumber}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with The Gift Shelf on WhatsApp"
      className="group fixed bottom-24 right-4 z-30 inline-flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_14px_30px_-10px_rgba(18,140,126,0.75)] ring-4 ring-[#25D366]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#1fb959] hover:shadow-[0_18px_36px_-10px_rgba(18,140,126,0.85)] md:bottom-7 md:right-6"
      style={{ height: '3.25rem', width: '3.25rem' }}
    >
      <FaWhatsapp size={28} aria-hidden="true" />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-[#2a1d17] px-3.5 py-2 text-[11px] font-semibold tracking-wide text-[#fffaf4] opacity-0 shadow-lg transition-all duration-200 group-hover:opacity-100 lg:block">
        Gifting help on WhatsApp
      </span>
    </a>
  );
};

export default WhatsAppFab;
