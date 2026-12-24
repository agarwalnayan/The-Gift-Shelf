import { Link } from 'react-router-dom';
import {
  HiOutlineSparkles,
  HiOutlineHandRaised,
  HiOutlineClock,
  HiOutlineHeart,
  HiOutlineArrowRight,
} from 'react-icons/hi2';

const reasons = [
  {
    icon: HiOutlineSparkles,
    title: 'Thoughtfully curated',
    description: 'Every product is hand-picked for quality and meaning — never mass-produced filler.',
  },
  {
    icon: HiOutlineHandRaised,
    title: 'Made just for you',
    description: 'Deep personalisation options mean no two gifts are ever quite alike.',
  },
  {
    icon: HiOutlineClock,
    title: 'Reliable timelines',
    description: 'Clear production and delivery estimates so you never miss the moment.',
  },
  {
    icon: HiOutlineHeart,
    title: 'Loved by gifters',
    description: 'Thousands of celebrations made memorable with gifts from The Gift Shelf.',
  },
];

const WhyChooseSection = () => {
  return (
    <section className="relative overflow-hidden bg-[#5c1422] text-[#fbf7f1]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50">
        <div className="absolute -left-28 -top-28 h-[420px] w-[420px] rounded-full border border-[#f3d59b]/[0.1]" />
        <div className="absolute -left-10 -top-10 h-[250px] w-[250px] rounded-full border border-[#f3d59b]/[0.1]" />
        <div className="absolute -bottom-32 right-1/4 h-[420px] w-[420px] rounded-full border border-[#f3d59b]/[0.1]" />
      </div>

      <div className="container-tgs relative py-16 sm:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 xl:gap-24">
          <div>
            <p className="tgs-kicker-light">The Gift Shelf promise</p>
            <h2 className="mt-4 font-display text-[2.2rem] font-medium leading-[1.03] tracking-[-0.025em] text-[#fbf7f1] sm:text-[3.15rem]">
              Gifts made to be{' '}
              <em className="font-normal italic text-[#f3d59b]">remembered.</em>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#fbf7f1]/[0.65]">
              A calm, considered way to find something that feels unmistakably theirs — from the first browse to the moment it is unwrapped.
            </p>
            <Link to="/about" className="tgs-link-light mt-8">
              Read our story
              <HiOutlineArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 sm:gap-y-10">
            {reasons.map((reason, index) => (
              <div key={reason.title} className="border-t border-[#f3d59b]/[0.25] pt-5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[13px] italic text-[#f3d59b]">
                    No. {String(index + 1).padStart(2, '0')}
                  </span>
                  <reason.icon size={20} className="text-[#f3d59b]" />
                </div>
                <h3 className="mt-4 font-display text-[22px] font-medium leading-tight text-[#fbf7f1]">
                  {reason.title}
                </h3>
                <p className="mt-2.5 text-[13px] leading-relaxed text-[#fbf7f1]/[0.6]">
                  {reason.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseSection;
