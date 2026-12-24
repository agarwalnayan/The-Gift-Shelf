import { HiOutlineSparkles, HiOutlineGiftTop, HiOutlineTruck, HiOutlineShieldCheck } from 'react-icons/hi2';
import { useMarketing } from '../../context/MarketingContext.jsx';

const TrustStrip = () => {
  const { commerce } = useMarketing();
  const rawThreshold = commerce?.freeShippingThreshold;
  const numericThreshold = rawThreshold === undefined || rawThreshold === null ? 999 : Number(rawThreshold);

  const shippingLabel =
    Number.isFinite(numericThreshold) && numericThreshold > 0
      ? `Free shipping over ₹${numericThreshold}`
      : 'Free pan-India shipping';

  const features = [
    { icon: HiOutlineSparkles, label: 'Hand-personalised to order' },
    { icon: HiOutlineGiftTop, label: 'Gift-ready packaging' },
    { icon: HiOutlineTruck, label: shippingLabel },
    { icon: HiOutlineShieldCheck, label: 'Secure checkout' },
  ];

  return (
    <section className="border-b border-[#402820]/[0.1] bg-[#fffdf8]">
      <div className="container-tgs grid grid-cols-2 gap-x-4 gap-y-4 py-5 sm:grid-cols-4 sm:py-6">
        {features.map((feature, index) => (
          <div
            key={feature.label}
            className={`flex items-center gap-2.5 ${
              index > 0 ? 'sm:border-l sm:border-[#402820]/[0.1] sm:pl-6' : ''
            }`}
          >
            <feature.icon size={18} className="shrink-0 text-[#b78a3c]" />
            <span className="text-[9.5px] font-semibold uppercase leading-snug tracking-[0.16em] text-[#402820]/[0.7] sm:text-[10px]">
              {feature.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TrustStrip;
