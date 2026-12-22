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
    <div className="relative z-10 w-full overflow-x-clip border-y border-[#402820]/10 bg-[#fffaf4] py-3.5">
      <div className="container-tgs">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:gap-x-8">
          {features.map((feature, index) => (
            <div key={feature} className="flex items-center gap-5 sm:gap-8">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#402820]/80 sm:text-[11px]">
                {feature}
              </span>
              {index < features.length - 1 && (
                <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-[#b78a3c]/60 sm:inline-block" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrustStrip;
