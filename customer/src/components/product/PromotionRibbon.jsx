import { renderProductCardBenefit } from '../../utils/promotionRenderer.js';

const PromotionRibbon = ({ promotion, compact = false }) => {
  if (!promotion) return null;

  const displayText = renderProductCardBenefit(promotion);

  if (!displayText) return null;

  return (
    <div
      className={`absolute left-2 top-2 inline-flex items-center px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] sm:left-2.5 sm:top-2.5 sm:px-2.5 sm:py-1 ${
        compact ? 'left-1.5 top-1.5 px-1.5 py-0.5 text-[8px]' : ''
      }`}
      style={{
        backgroundColor: promotion.backgroundColor || '#742029',
        color: promotion.textColor || '#fffaf4',
      }}
    >
      {promotion.icon && <span className="mr-1">{promotion.icon}</span>}
      {displayText}
    </div>
  );
};

export default PromotionRibbon;
