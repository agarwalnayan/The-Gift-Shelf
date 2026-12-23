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
    'Free personalisation',
    shippingLabel,
    'Crafted with care',
    'Secure checkout',
    'Thoughtful gifting, delivered across India',
  ];

  const renderGroup = (hidden = false) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {features.map((feature) => (
        <div key={feature} className="flex items-center">
          <span className="whitespace-nowrap px-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#402820]/75 sm:px-8 sm:text-[11px]">
            {feature}
          </span>
          <span aria-hidden="true" className="text-[9px] text-[#c9a35a]">
            ✦
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="tgs-ticker relative z-10 w-full overflow-hidden border-y border-[#402820]/10 bg-[#fffaf4] py-3.5">
      <div className="tgs-ticker-track flex w-max items-center">
        {renderGroup()}
        {renderGroup(true)}
      </div>
    </div>
  );
};

export default TrustStrip;
