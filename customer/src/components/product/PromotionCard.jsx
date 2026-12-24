import { HiOutlineGift } from 'react-icons/hi2';
import { getPromotionTiers, getPDPTierStatuses, renderProductCardBenefit } from '../../utils/promotionRenderer.js';

const PromotionCard = ({ promotion, cartQuantity = 0 }) => {
  if (!promotion) return null;

  const tiers = getPromotionTiers(promotion);
  const tierStatuses = getPDPTierStatuses(promotion, cartQuantity);
  const benefitText = renderProductCardBenefit(promotion);

  if (!benefitText && (!tiers || tiers.length === 0)) return null;

  const isTiered = tiers && tiers.length > 0;

  return (
    <div className="border border-[#c9a35a]/[0.35] bg-[#fbf5ea] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-[#c9a35a]/[0.5] text-[#8a5a1c]">
          <HiOutlineGift size={16} />
        </span>
        <div className="flex-1">
          {isTiered ? (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a5a1c]">
                Save more
              </p>
              <p className="mt-1 text-[12px] text-[#402820]/[0.6]">The more you add, the more you save</p>
              <div className="mt-3 space-y-2">
                {tierStatuses.map((tier, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between border px-3 py-2 text-[12.5px] ${
                      tier.isUnlocked
                        ? 'border-[#12372a]/[0.25] bg-[#12372a]/[0.06]'
                        : tier.isNext
                          ? 'border-[#c9a35a]/[0.5] bg-white'
                          : 'border-transparent bg-white/[0.5]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {tier.isUnlocked ? (
                        <span className="flex h-4 w-4 items-center justify-center bg-[#12372a] text-[10px] text-[#fffaf4]">✓</span>
                      ) : tier.isNext ? (
                        <span className="flex h-4 w-4 items-center justify-center border border-[#c9a35a] text-[9px] font-bold text-[#8a5a1c]">★</span>
                      ) : (
                        <span className="flex h-4 w-4 items-center justify-center border border-[#402820]/[0.2] text-[9px] text-[#402820]/[0.4]">{index + 1}</span>
                      )}
                      <span className={`font-medium ${tier.isUnlocked ? 'text-[#12372a]' : 'text-[#402820]/[0.7]'}`}>
                        {tier.label}
                      </span>
                    </div>
                    <span className={`font-semibold ${tier.isNext ? 'text-[#8a5a1c]' : 'text-[#402820]/[0.6]'}`}>
                      {tier.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-[13px] font-medium text-[#2a1d17]">{benefitText}</p>
          )}

          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#402820]/[0.5]">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Applied automatically at checkout
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromotionCard;
