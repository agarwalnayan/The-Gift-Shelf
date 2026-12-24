import { Link } from 'react-router-dom';
import { HiOutlineCheck, HiOutlineCreditCard, HiOutlineMapPin, HiOutlineShoppingBag } from 'react-icons/hi2';

const STEPS = [
  { key: 'bag', label: 'Bag', icon: HiOutlineShoppingBag, to: '/cart' },
  { key: 'address', label: 'Address & Gift Note', icon: HiOutlineMapPin, href: '#checkout-address' },
  { key: 'payment', label: 'Payment', icon: HiOutlineCreditCard, href: '#checkout-payment' },
];

/**
 * Quiet, editorial checkout progress indicator — numbered/pine steps on a
 * single hairline rule.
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
      className="mb-8 border-y border-[#402820]/[0.12] py-4"
    >
      <ol className="flex items-center justify-between gap-2">
        {STEPS.map((step, index) => {
          const isCompleted = index < activeIdx;
          const isCurrent = index === activeIdx;
          const Icon = step.icon;

          const content = (
            <span className="flex items-center gap-2 sm:gap-2.5">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center border transition-colors ${
                  isCompleted
                    ? 'border-[#12372a] bg-[#12372a] text-[#fffaf4]'
                    : isCurrent
                      ? 'border-[#742029] bg-[#742029] text-[#fffaf4]'
                      : 'border-[#402820]/[0.15] text-[#402820]/[0.4]'
                }`}
              >
                {isCompleted ? <HiOutlineCheck size={13} /> : <Icon size={13} />}
              </span>
              <span
                className={`text-[10px] font-semibold uppercase tracking-[0.13em] ${
                  isCurrent
                    ? 'text-[#2a1d17]'
                    : isCompleted
                      ? 'text-[#12372a]'
                      : 'text-[#402820]/[0.45]'
                } ${index === 1 ? 'hidden sm:inline' : 'inline'}`}
              >
                {step.label}
              </span>
            </span>
          );

          return (
            <li key={step.key} className="flex flex-1 items-center last:flex-none">
              {step.to ? (
                <Link to={step.to} className="transition-opacity hover:opacity-75">
                  {content}
                </Link>
              ) : (
                <a
                  href={step.href}
                  onClick={(event) => scrollToSection(event, step.href)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="transition-opacity hover:opacity-75"
                >
                  {content}
                </a>
              )}
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`mx-2 h-px flex-1 sm:mx-4 ${
                    index < activeIdx ? 'bg-[#12372a]/[0.5]' : 'bg-[#402820]/[0.12]'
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
