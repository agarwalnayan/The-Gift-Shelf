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
 * Quiet gifting concierge button. Styled in the house pine rather than a
 * bright floating badge so it sits naturally beside the storefront.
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
      className="group fixed bottom-[5.4rem] right-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#f3d59b]/[0.5] bg-[#12372a] text-[#f3d59b] shadow-[0_10px_24px_-12px_rgba(18,55,42,0.8)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#742029] hover:text-[#fffaf4] md:bottom-6 md:right-6 md:h-12 md:w-12"
    >
      <FaWhatsapp size={22} aria-hidden="true" />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap border border-[#402820]/[0.15] bg-[#fffdf8] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2a1d17] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 lg:block">
        Gifting help on WhatsApp
      </span>
    </a>
  );
};

export default WhatsAppFab;
