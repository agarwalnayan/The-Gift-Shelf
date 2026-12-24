import { Link } from 'react-router-dom';
import {
  HiOutlineCursorArrowRays,
  HiOutlinePencilSquare,
  HiOutlineGiftTop,
  HiOutlineTruck,
  HiOutlineArrowRight,
} from 'react-icons/hi2';

const steps = [
  {
    icon: HiOutlineCursorArrowRays,
    title: 'Choose a keepsake',
    description: 'Browse the shelf and pick the piece that already feels like them.',
  },
  {
    icon: HiOutlinePencilSquare,
    title: 'Make it theirs',
    description: 'Add a name, date, photo or private note — we will engrave or print it with care.',
  },
  {
    icon: HiOutlineGiftTop,
    title: 'Wrapped by hand',
    description: 'Your gift is finished, checked and wrapped in our signature gift-ready box.',
  },
  {
    icon: HiOutlineTruck,
    title: 'Sent with meaning',
    description: 'Tracked delivery across India, so you know exactly when the moment arrives.',
  },
];

/**
 * The personalisation ritual — a calm four-step editorial strip that explains
 * how a shelf find becomes a keepsake.
 */
const PersonalizationProcess = () => {
  return (
    <section className="relative overflow-hidden border-y border-[#402820]/[0.1] bg-[#f5ede1]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-1/2 hidden h-[340px] w-[340px] -translate-y-1/2 rounded-full border border-[#c9a35a]/[0.2] lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 top-1/2 hidden h-[220px] w-[220px] -translate-y-1/2 rounded-full border border-[#c9a35a]/[0.2] lg:block"
      />

      <div className="container-tgs relative grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:py-24">
        <div className="max-w-lg">
          <p className="tgs-kicker">The personalisation ritual</p>
          <h2 className="mt-4 font-display text-[2.1rem] font-medium leading-[1.03] tracking-[-0.025em] text-[#2a1d17] sm:text-[3rem]">
            From a shelf find to a{' '}
            <em className="font-normal italic text-[#742029]">keepsake.</em>
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-[#402820]/[0.65]">
            Four unhurried steps stand between your idea and the moment it is unwrapped.
            Every order passes through the same pair of hands, and the same attention to the
            small things that make a gift feel personal.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link to="/products?personalization=true" className="btn-primary">
              Personalise a gift
              <HiOutlineArrowRight size={14} />
            </Link>
            <Link to="/about" className="tgs-link">
              Our approach
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-3 border-t border-[#402820]/[0.12] pt-5">
            <span aria-hidden="true" className="text-[13px] text-[#c9a35a]">✦</span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#402820]/[0.5]">
              Thoughtfully made · Gift-ready · Across India
            </p>
          </div>
        </div>

        <ol className="grid grid-cols-1 gap-x-8 gap-y-0 sm:grid-cols-2">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="group border-t border-[#402820]/[0.15] py-6 first:border-t sm:pt-6"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-[15px] font-medium italic text-[#742029]">
                  Step {String(index + 1).padStart(2, '0')}
                </span>
                <step.icon size={20} className="shrink-0 text-[#b78a3c]" />
              </div>
              <h3 className="mt-3 font-display text-[22px] font-medium leading-tight tracking-[-0.01em] text-[#2a1d17] sm:text-[24px]">
                {step.title}
              </h3>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-[#402820]/[0.62]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default PersonalizationProcess;
