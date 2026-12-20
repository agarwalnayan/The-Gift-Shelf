import { useMarketing } from '../../context/MarketingContext.jsx';

const TrustStrip = () => {
  const { commerce } = useMarketing();
  const freeShippingThreshold = commerce?.freeShippingThreshold ?? 999;

  const features = [
    'FREE PERSONALISATION',
    `FREE SHIPPING OVER ₹${freeShippingThreshold}`,
    'PREMIUM PACKAGING',
    'SECURE PAYMENT',
  ];

  return (
    <div className="border-y border-[#b21f36]/10 bg-gradient-to-r from-[#fff7f4] via-white to-[#f2fff5] py-4">
      <div className="container-tgs">
        <div className="flex items-center justify-center gap-6 overflow-x-auto sm:gap-12">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-medium uppercase tracking-wide text-charcoal transition-colors hover:text-[#b21f36]">{feature}</span>
              {index < features.length - 1 && (
                <span className="text-charcoal/20 mx-2">•</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrustStrip;
