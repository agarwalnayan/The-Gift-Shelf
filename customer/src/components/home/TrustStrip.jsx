import { useMarketing } from '../../context/MarketingContext.jsx';

const TrustStrip = () => {
  const { commerce } = useMarketing();
  const rawThreshold = commerce?.freeShippingThreshold;
  const numericThreshold = rawThreshold === undefined || rawThreshold === null ? 999 : Number(rawThreshold);

  const shippingLabel =
    Number.isFinite(numericThreshold) && numericThreshold > 0
      ? `FREE SHIPPING OVER ₹${numericThreshold}`
      : 'FREE PAN-INDIA SHIPPING';

  const features = [
    'FREE PERSONALISATION',
    shippingLabel,
    'CRAFTED WITH CARE',
    'SECURE CHECKOUT',
  ];

  return (
    <div className="relative z-10 border-y border-[#402820]/10 bg-[#fffaf4] py-3.5">
      <div className="container-tgs">
        <div className="flex items-center justify-center gap-5 overflow-x-auto scrollbar-hide sm:gap-10">
          {features.map((feature, index) => (
            <div key={feature} className="flex shrink-0 items-center gap-5 sm:gap-10">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#402820]/80">
                {feature}
              </span>
              {index < features.length - 1 && (
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#b78a3c]/60" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrustStrip;
