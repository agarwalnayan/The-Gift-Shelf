import { Link } from 'react-router-dom';
import { HiOutlineCheck, HiOutlineCreditCard, HiOutlineMapPin, HiOutlineShoppingBag } from 'react-icons/hi2';

const STEPS = [
  { key: 'bag', label: 'Bag', icon: HiOutlineShoppingBag, to: '/cart' },
  { key: 'address', label: 'Address & Gift Note', icon: HiOutlineMapPin, href: '#checkout-address' },
  { key: 'payment', label: 'Payment', icon: HiOutlineCreditCard, href: '#checkout-payment' },
];

/**
 * Quiet, premium checkout progress indicator — espresso active step, pine
 * completed steps, and fine gold-free hairline connectors.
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
      className="relative mb-7 overflow-hidden rounded-[1.5rem] border border-[#402820]/10 bg-white/95 px-4 py-4 shadow-[0_20px_50px_-35px_rgba(42,29,23,0.45)] backdrop-blur sm:px-7"
    >
      <ol className="relative flex items-center justify-between gap-2">
        {STEPS.map((step, index) => {
          const isCompleted = index < activeIdx;
          const isCurrent = index === activeIdx;
          const Icon = step.icon;

          const content = (
            <span className="flex items-center gap-2 sm:gap-2.5">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isCompleted
                    ? 'border-[#12372a] bg-[#12372a] text-[#fffaf4]'
                    : isCurrent
                      ? 'border-[#2a1d17] bg-[#2a1d17] text-[#fffaf4] shadow-[0_8px_18px_-10px_rgba(42,29,23,0.8)]'
                      : 'border-[#402820]/15 bg-[#faf5ec] text-[#402820]/45'
                }`}
              >
                {isCompleted ? <HiOutlineCheck size={15} /> : <Icon size={15} />}
              </span>
              <span
                className={`text-xs font-semibold sm:text-sm ${
                  isCurrent
                    ? 'text-[#2a1d17]'
                    : isCompleted
                      ? 'text-[#166534]'
                      : 'text-[#402820]/50'
                } ${index === 1 ? 'hidden sm:inline' : 'inline'}`}
              >
                {step.label}
              </span>
            </span>
          );

          return (
            <li key={step.key} className="flex flex-1 items-center last:flex-none">
              {step.to ? (
                <Link to={step.to} className="rounded-full transition-opacity hover:opacity-75">
                  {content}
                </Link>
              ) : (
                <a
                  href={step.href}
                  onClick={(event) => scrollToSection(event, step.href)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="rounded-full transition-opacity hover:opacity-75"
                >
                  {content}
                </a>
              )}
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`mx-2 h-px flex-1 rounded-full sm:mx-4 ${
                    index < activeIdx ? 'bg-[#12372a]/60' : 'bg-[#402820]/10'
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
