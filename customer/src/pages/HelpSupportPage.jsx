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
      label: 'Chat on WhatsApp'
    },
    {
      icon: null,
      title: 'Email',
      description: 'support@thegiftshelf.in',
      action: 'mailto:support@thegiftshelf.in',
      label: 'Send Email',
      customIcon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    }
  ];

  const faqs = [
    {
      question: 'How can I track my order?',
      answer: 'You can track your order from the Orders section in your account. We also send tracking details via email and WhatsApp once your order is shipped.'
    },
    {
      question: 'What is your replacement policy?',
      answer: 'We do not accept returns. A replacement is available only for a manufacturing defect, damage, or an incorrect item. Contact us within 24 hours of delivery and share a complete 360-degree uncut opening video, starting before the package is opened and clearly showing the product. This video is mandatory; claims without it are not eligible for replacement.'
    },
    {
      question: 'How long does delivery take?',
      answer: 'Standard delivery takes 5-7 business days. Express delivery is available in select cities and takes 2-3 business days.'
    },
    {
      question: 'Can I cancel my order?',
      answer: 'Orders cannot be cancelled once placed because personalised products immediately enter production.'
    }
  ];

  return (
    <div className="container-tgs page-shell">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-charcoal sm:text-4xl">Help & Support</h1>
        <p className="mt-2 text-sm text-charcoal/60">We're here to help you with any questions</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 font-display text-lg font-semibold text-charcoal">Contact Us</h2>
          <div className="space-y-4">
            {contactMethods.map((method, index) => (
              <a
                key={index}
                href={method.action}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-4 rounded-2xl border border-charcoal/10 bg-white p-6 text-left transition-colors duration-300 hover:border-primary-500 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  {method.customIcon || <method.icon size={24} />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-charcoal">{method.title}</p>
                  <p className="mt-1 text-sm text-charcoal/60">{method.description}</p>
                </div>
                <HiOutlineArrowRight size={20} className="shrink-0 text-charcoal/30" />
              </a>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <HiOutlineClock size={20} className="text-charcoal/60" />
              <p className="font-medium text-charcoal">Business Hours</p>
            </div>
            <p className="text-sm text-charcoal/60">
              Monday - Saturday: 10:00 AM - 7:00 PM IST<br />
              Sunday: 11:00 AM - 5:00 PM IST
            </p>
          </div>
        </div>

        <div>
          <h2 className="mb-4 font-display text-lg font-semibold text-charcoal">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <details
                key={faq.question}
                open={index === 0}
                className="group rounded-2xl border border-charcoal/10 bg-white shadow-sm transition-colors hover:border-primary-200"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 p-5 font-medium text-charcoal [&::-webkit-details-marker]:hidden">
                  <HiOutlineQuestionMarkCircle size={20} className="shrink-0 text-primary-600" />
                  <span className="flex-1">{faq.question}</span>
                  <span className="text-xl text-charcoal/40 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="px-5 pb-5 pl-12 text-sm leading-6 text-charcoal/65">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <HiOutlineExclamationTriangle size={22} className="mt-0.5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold text-amber-950">Custom-made order policy</p>
            <p className="mt-1 text-sm leading-6 text-amber-900/75">
              Orders cannot be cancelled once placed. Returns are not accepted. Replacements are available only for manufacturing defects, damage, or incorrect items, and require a 360-degree uncut opening video within 24 hours of delivery.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          to="/returns"
          className="flex items-center justify-between rounded-2xl border border-charcoal/10 bg-white p-6 text-left transition-colors duration-300 hover:border-primary-500 hover:shadow-lg"
        >
          <div>
            <p className="font-medium text-charcoal">Replacement Policy</p>
            <p className="mt-1 text-sm text-charcoal/60">Learn about eligible replacement claims</p>
          </div>
          <HiOutlineArrowRight size={20} className="shrink-0 text-charcoal/30" />
        </Link>
        <Link
          to="/shipping-policy"
          className="flex items-center justify-between rounded-2xl border border-charcoal/10 bg-white p-6 text-left transition-colors duration-300 hover:border-primary-500 hover:shadow-lg"
        >
          <div>
            <p className="font-medium text-charcoal">Shipping Policy</p>
            <p className="mt-1 text-sm text-charcoal/60">Information about delivery and shipping</p>
          </div>
          <HiOutlineArrowRight size={20} className="shrink-0 text-charcoal/30" />
        </Link>
      </div>
    </div>
  );
};

export default HelpSupportPage;
