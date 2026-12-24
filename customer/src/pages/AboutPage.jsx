import { Link } from 'react-router-dom';
import { HiOutlineHeart, HiOutlineSparkles, HiOutlineGift } from 'react-icons/hi2';

const sections = [
  {
    icon: HiOutlineHeart,
    title: 'Our Story',
    paragraphs: [
      "The Gift Shelf was born from a simple belief: every gift should tell a story. Founded with a passion for creating meaningful connections through thoughtful gifting, we've curated a collection of premium personalised gifts that transform ordinary moments into extraordinary memories.",
      'What started as a small idea has grown into a destination for those seeking to express love, gratitude, and celebration through beautifully crafted gifts. Each item in our collection is carefully selected to ensure it meets our standards of quality, craftsmanship, and emotional resonance.',
    ],
  },
  {
    icon: HiOutlineSparkles,
    title: 'Our Mission',
    paragraphs: [
      "To make gifting effortless and meaningful by providing premium personalised gifts that celebrate life's special moments. We believe that the perfect gift exists for every occasion, and we're here to help you find it.",
      'Our mission extends beyond just selling gifts – we aim to be your partner in creating memorable experiences. From the moment you browse our collection to the moment your gift is received, we\'re committed to excellence in every step of the journey.',
    ],
  },
  {
    icon: HiOutlineGift,
    title: 'Our Vision',
    paragraphs: [
      "To become India's most trusted destination for personalised gifting, known for our quality, creativity, and exceptional customer experience. We envision a world where every gift is as unique as the person receiving it.",
      "We're building a community of gift-givers who understand that the thought behind a gift matters as much as the gift itself. Through continuous innovation and unwavering commitment to quality, we're redefining what it means to give with heart.",
    ],
  },
];

const reasons = [
  {
    title: 'Premium quality',
    description: 'Every product is carefully curated for exceptional quality and craftsmanship.',
  },
  {
    title: 'Personalisation',
    description: 'Add your personal touch with custom engravings, prints, and messages.',
  },
  {
    title: 'Thoughtful curation',
    description: 'Our collection is thoughtfully curated to include only the best gifts for every occasion.',
  },
  {
    title: 'Exceptional service',
    description: "From ordering to delivery, we're committed to making your experience seamless.",
  },
];

const AboutPage = () => {
  return (
    <div className="container-tgs page-shell">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#402820]/[0.45]">
        <Link to="/" className="transition-colors hover:text-[#742029]">Home</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#402820]/[0.7]">About</span>
      </nav>

      <header className="page-banner">
        <p className="page-eyebrow">Our story</p>
        <h1 className="page-title">
          Thoughtful gifts, made to be <em className="font-normal italic text-[#742029]">remembered.</em>
        </h1>
        <p className="page-lead">The story, mission and vision behind The Gift Shelf.</p>
      </header>

      <div className="max-w-3xl space-y-6">
        {sections.map((section) => (
          <section key={section.title} className="surface-card p-7 sm:p-9">
            <div className="mb-5 flex items-center gap-4 border-b border-[#402820]/[0.1] pb-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#c9a35a]/[0.5] bg-[#fbf5ea] text-[#742029]">
                <section.icon size={20} />
              </span>
              <h2 className="font-display text-[25px] font-medium tracking-[-0.015em] text-[#2a1d17]">{section.title}</h2>
            </div>
            {section.paragraphs.map((paragraph, index) => (
              <p key={index} className={`text-[14.5px] leading-relaxed text-[#402820]/[0.72] ${index > 0 ? 'mt-4' : ''}`}>
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        <section className="surface-card p-7 sm:p-9">
          <div className="mb-5 flex items-center gap-3 border-b border-[#402820]/[0.1] pb-5">
            <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
            <h2 className="font-display text-[25px] font-medium tracking-[-0.015em] text-[#2a1d17]">Why choose The Gift Shelf?</h2>
          </div>
          <ol className="divide-y divide-[#402820]/[0.08]">
            {reasons.map((reason, index) => (
              <li key={reason.title} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#c9a35a]/[0.45] bg-[#fbf5ea] font-display text-[13px] font-medium text-[#742029]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-[#2a1d17]">{reason.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#402820]/[0.62]">{reason.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
};

export default AboutPage;
