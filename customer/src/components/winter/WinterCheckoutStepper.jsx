import { Link } from 'react-router-dom';
import { HiOutlineCheck, HiOutlineCreditCard, HiOutlineMapPin, HiOutlineShoppingBag } from 'react-icons/hi2';
import { SnowCapCorner } from './FestiveSVGs.jsx';

const STEPS = [
  { key: 'bag', label: 'Bag', icon: HiOutlineShoppingBag, to: '/cart' },
  { key: 'address', label: 'Address & Gift Note', icon: HiOutlineMapPin, href: '#checkout-address' },
  { key: 'payment', label: 'Payment', icon: HiOutlineCreditCard, href: '#checkout-payment' },
];

/**
 * Clean, snow-dusted checkout progress stepper keeping checkout distraction-free
 * while maintaining the warm TGS winter identity.
 */
const WinterCheckoutStepper = ({ activeStep = 'address' }) => {
  const activeIdx = Math.max(0, STEPS.findIndex((step) => step.key === activeStep));

  const scrollToSection = (event, href) => {
    if (!href?.startsWith('#')) return;
    const target = document.getElementById(href.slice(1));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Checkout progress"
      className="snow-dusted-border relative mb-7 overflow-hidden rounded-2xl border border-[#b78a3c]/25 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6"
    >
      <SnowCapCorner className="pointer-events-none absolute left-0 top-0 h-4 w-12 opacity-90" />
      <SnowCapCorner className="pointer-events-none absolute right-0 top-0 h-4 w-12 opacity-90" flip />

      <ol className="relative flex items-center justify-between gap-2">
        {STEPS.map((step, index) => {
          const isCompleted = index < activeIdx;
          const isCurrent = index === activeIdx;
          const Icon = step.icon;

          const content = (
            <span className="flex items-center gap-2 sm:gap-2.5">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                  isCompleted
                    ? 'border-[#166534] bg-[#166534] text-white'
                    : isCurrent
                      ? 'border-[#8e1b32] bg-[#8e1b32] text-white shadow-sm'
                      : 'border-[#402820]/15 bg-[#faf6f0] text-[#402820]/45'
                }`}
              >
                {isCompleted ? <HiOutlineCheck size={15} /> : <Icon size={15} />}
              </span>
              <span
                className={`text-xs font-semibold sm:text-sm ${
                  isCurrent
                    ? 'text-[#8e1b32]'
                    : isCompleted
                      ? 'text-[#166534]'
                      : 'text-[#402820]/55'
                } ${index === 1 ? 'hidden sm:inline' : 'inline'}`}
              >
                {step.label}
              </span>
            </span>
          );

          return (
            <li key={step.key} className="flex flex-1 items-center last:flex-none">
              {step.to ? (
                <Link to={step.to} className="hover:opacity-80">
                  {content}
                </Link>
              ) : (
                <a
                  href={step.href}
                  onClick={(event) => scrollToSection(event, step.href)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="hover:opacity-80"
                >
                  {content}
                </a>
              )}
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`mx-2 h-0.5 flex-1 rounded-full sm:mx-4 ${
                    index < activeIdx ? 'bg-[#166534]' : 'bg-[#402820]/12'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default WinterCheckoutStepper;
