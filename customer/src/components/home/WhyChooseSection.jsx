import { HiOutlineSparkles, HiOutlineHandRaised, HiOutlineClock, HiOutlineHeart } from 'react-icons/hi2';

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
    <section className="border-t border-[#402820]/10 bg-[#f7f1e8]">
      <div className="container-tgs py-14 sm:py-20">
        <div className="mx-auto mb-10 max-w-xl text-center sm:mb-12">
          <span className="page-eyebrow justify-center">The Gift Shelf Promise</span>
          <h2 className="mt-2.5 font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.015em] text-[#2a1d17] sm:text-4xl">
            Why Choose The Gift Shelf
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#402820]/60">
            A calm, considered way to find a gift that feels unmistakably theirs.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {reasons.map((reason, index) => (
            <div
              key={reason.title}
              className="group relative overflow-hidden rounded-[1.5rem] border border-[#402820]/10 bg-[#fffaf4]/90 p-6 shadow-[0_20px_45px_-38px_rgba(42,29,23,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-[#c9a35a]/45 sm:p-7"
            >
              <span className="absolute right-5 top-5 font-display text-[13px] tracking-[0.18em] text-[#402820]/20">
                0{index + 1}
              </span>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#8e1b32]/[0.07] text-[#8e1b32]">
                <reason.icon size={20} />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-[#2a1d17]">
                {reason.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#402820]/65">
                {reason.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseSection;
