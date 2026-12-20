import { HiOutlineCheckCircle, HiOutlineTruck } from 'react-icons/hi2';
import { useMarketing } from '../../context/MarketingContext.jsx';

/**
 * Progress bar strictly backed by the Admin-configured `freeShippingThreshold`
 * (SiteSettings.commerce.freeShippingThreshold). No unimplemented gift-wrap
 * milestones are shown.
 */
const FreeShippingBar = ({ subtotal }) => {
  const { commerce } = useMarketing();
  const rawThreshold = commerce?.freeShippingThreshold;
  const shippingThreshold = rawThreshold === undefined || rawThreshold === null ? 999 : Number(rawThreshold);

  const remaining = Math.max(0, shippingThreshold - subtotal);
  const progress = shippingThreshold > 0 ? Math.min(100, (subtotal / shippingThreshold) * 100) : 100;
  const shippingUnlocked = shippingThreshold <= 0 || remaining === 0;

  return (
    <div className="rounded-xl border border-[#b78a3c]/25 bg-gradient-to-r from-[#faf6f0] via-[#fffaf4] to-[#f2f7f3] p-3.5">
      <div className="flex items-center gap-2.5 text-sm">
        {shippingUnlocked ? (
          <HiOutlineCheckCircle size={18} className="shrink-0 text-[#166534]" />
        ) : (
          <HiOutlineTruck size={18} className="shrink-0 text-[#8e1b32]" />
        )}
        <p className={shippingUnlocked ? 'font-semibold text-[#166534]' : 'font-medium text-[#402820]'}>
          {shippingUnlocked ? (
            'Free shipping unlocked on this order'
          ) : (
            <>
              Add <strong className="text-[#8e1b32]">₹{remaining.toFixed(0)}</strong> more for free shipping
            </>
          )}
        </p>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#402820]/10">
        <div
          className="winter-progress-shimmer h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default FreeShippingBar;
