import { Link } from 'react-router-dom';
import {
  HiOutlineArrowRight,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClock,
  HiOutlineExclamationTriangle,
  HiOutlineQuestionMarkCircle,
} from 'react-icons/hi2';
import { useMarketing } from '../context/MarketingContext.jsx';

const HelpSupportPage = () => {
  const { commerce } = useMarketing();
  const whatsappNumber = commerce?.whatsappNumber || '917872030408';
  const contactMethods = [
    {
      icon: HiOutlineChatBubbleLeftRight,
      title: 'WhatsApp',
      description: 'Chat with us instantly',
      action: `https://wa.me/${whatsappNumber.replace(/\D/g, '')}`,
      label: 'Chat on WhatsApp',
    },
    {
      icon: null,
      title: 'Email',
      description: 'support@thegiftshelf.in',
      action: 'mailto:support@thegiftshelf.in',
      label: 'Send Email',
      customIcon: (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
  ];

  const faqs = [
    {
      question: 'How can I track my order?',
      answer: 'You can track your order from the Orders section in your account. We also send tracking details via email and WhatsApp once your order is shipped.',
    },
    {
      question: 'What is your replacement policy?',
      answer: 'We do not accept returns. A replacement is available only for a manufacturing defect, damage, or an incorrect item. Contact us within 24 hours of delivery and share a complete 360-degree uncut opening video, starting before the package is opened and clearly showing the product. This video is mandatory; claims without it are not eligible for replacement.',
    },
    {
      question: 'How long does delivery take?',
      answer: 'Standard delivery takes 5-7 business days. Express delivery is available in select cities and takes 2-3 business days.',
    },
    {
      question: 'Can I cancel my order?',
      answer: 'Orders cannot be cancelled once placed because personalised products immediately enter production.',
    },
  ];

  return (
    <div className="container-tgs page-shell">
      <header className="page-banner">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#402820]/[0.45]">
          <Link to="/" className="transition-colors hover:text-[#742029]">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#402820]/[0.7]">Help</span>
        </nav>
        <p className="page-eyebrow">At your service</p>
        <h1 className="page-title">
          Help &amp; <em className="font-normal italic text-[#742029]">support.</em>
        </h1>
        <p className="page-lead">We&rsquo;re here to help with any question about a gift or an order.</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className="font-display text-[24px] font-medium tracking-[-0.01em] text-[#2a1d17]">Contact us</h2>
          <div className="mt-5 space-y-3">
            {contactMethods.map((method, index) => (
              <a
                key={index}
                href={method.action}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-4 border border-[#402820]/[0.12] bg-[#fffdf8] p-5 text-left transition-colors duration-300 hover:border-[#742029]/[0.4]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#c9a35a]/[0.5] bg-[#fbf5ea] text-[#742029]">
                  {method.customIcon || <method.icon size={20} />}
                </span>
                <div className="flex-1">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2a1d17]">{method.title}</p>
                  <p className="mt-1 text-[13px] text-[#402820]/[0.6]">{method.description}</p>
                </div>
                <HiOutlineArrowRight size={17} className="mt-1 shrink-0 text-[#742029]" />
              </a>
            ))}
          </div>

          <div className="mt-4 border border-[#402820]/[0.12] bg-[#fffdf8] p-5">
            <div className="flex items-center gap-2.5">
              <HiOutlineClock size={17} className="text-[#b78a3c]" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2a1d17]">Studio hours</p>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[#402820]/[0.6]">
              Monday – Saturday: 10:00 AM – 7:00 PM IST<br />
              Sunday: 11:00 AM – 5:00 PM IST
            </p>
          </div>

          <div className="mt-4 flex items-start gap-3 border border-[#c9a35a]/[0.4] bg-[#fbf5ea] p-5">
            <HiOutlineExclamationTriangle size={19} className="mt-0.5 shrink-0 text-[#8a5a1c]" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a5a1c]">Custom-made order policy</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#402820]/[0.72]">
                Orders cannot be cancelled once placed. Returns are not accepted. Replacements are available only for manufacturing defects, damage, or incorrect items, and require a 360-degree uncut opening video within 24 hours of delivery.
              </p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-display text-[24px] font-medium tracking-[-0.01em] text-[#2a1d17]">Frequently asked</h2>
          <div className="mt-5 divide-y divide-[#402820]/[0.1] border-y border-[#402820]/[0.12]">
            {faqs.map((faq, index) => (
              <details key={faq.question} open={index === 0} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center gap-3 py-4 text-left [&::-webkit-details-marker]:hidden">
                  <HiOutlineQuestionMarkCircle size={18} className="shrink-0 text-[#742029]" />
                  <span className="flex-1 font-display text-[17px] font-medium text-[#2a1d17]">{faq.question}</span>
                  <span className="text-lg text-[#402820]/[0.4] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-4 pl-[30px] text-[13px] leading-relaxed text-[#402820]/[0.65]">{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              to="/returns"
              className="flex items-center justify-between gap-3 border border-[#402820]/[0.12] bg-[#fffdf8] p-4 transition-colors duration-300 hover:border-[#742029]/[0.4]"
            >
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2a1d17]">Replacement policy</p>
                <p className="mt-1 text-[12px] text-[#402820]/[0.6]">Eligible replacement claims</p>
              </div>
              <HiOutlineArrowRight size={16} className="shrink-0 text-[#742029]" />
            </Link>
            <Link
              to="/shipping-policy"
              className="flex items-center justify-between gap-3 border border-[#402820]/[0.12] bg-[#fffdf8] p-4 transition-colors duration-300 hover:border-[#742029]/[0.4]"
            >
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2a1d17]">Shipping policy</p>
                <p className="mt-1 text-[12px] text-[#402820]/[0.6]">Delivery and dispatch details</p>
              </div>
              <HiOutlineArrowRight size={16} className="shrink-0 text-[#742029]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSupportPage;
