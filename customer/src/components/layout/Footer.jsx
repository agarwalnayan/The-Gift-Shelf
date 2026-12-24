import { Link } from 'react-router-dom';
import { HiOutlineShieldCheck, HiOutlineTruck, HiOutlineGiftTop, HiOutlineEnvelope, HiOutlinePhone, HiOutlineSparkles } from 'react-icons/hi2';
import { FaFacebook, FaInstagram, FaXTwitter, FaYoutube } from 'react-icons/fa6';
import { useMarketing } from '../../context/MarketingContext.jsx';

const footerLinks = [
  {
    heading: 'Shop',
    links: [
      { label: 'All Gifts', to: '/products' },
      { label: 'Categories', to: '/categories' },
      { label: 'Collections', to: '/collections' },
      { label: 'New Arrivals', to: '/products?sort=newest' },
    ],
  },
  {
    heading: 'Support',
    links: [
      { label: 'Track Order', to: '/account/orders' },
      { label: 'Shipping Policy', to: '/shipping-policy' },
      { label: 'Replacement Policy', to: '/returns' },
      { label: 'Help & Support', to: '/help' },
    ],
  },
  {
    heading: 'The House',
    links: [
      { label: 'Our Story', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Terms of Service', to: '/terms-of-service' },
    ],
  },
];

const microTrust = [
  { icon: HiOutlineShieldCheck, label: 'Secure payments' },
  { icon: HiOutlineGiftTop, label: 'Gift-ready packaging' },
  { icon: HiOutlineTruck, label: 'Delivered across India' },
  { icon: HiOutlineSparkles, label: 'Hand-personalised to order' },
];

const socialLinks = (globalConfig) => [
  { url: globalConfig.facebookUrl, icon: FaFacebook, label: 'Facebook' },
  { url: globalConfig.instagramUrl, icon: FaInstagram, label: 'Instagram' },
  { url: globalConfig.twitterUrl, icon: FaXTwitter, label: 'Twitter / X' },
  { url: globalConfig.youtubeUrl, icon: FaYoutube, label: 'YouTube' },
];

const Footer = () => {
  const { globalConfig = {} } = useMarketing();
  const brandName = 'The Gift Shelf';
  const activeSocialLinks = socialLinks(globalConfig).filter((item) => item.url);

  return (
    <footer className="relative overflow-hidden bg-[#12372a] text-[#fbf7f1]">
      <div className="border-b border-[#f3d59b]/[0.15]">
        <div className="container-tgs grid grid-cols-2 gap-x-4 gap-y-4 py-6 sm:grid-cols-4 sm:py-7">
          {microTrust.map((item) => (
            <div key={item.label} className="flex items-center gap-2.5">
              <item.icon size={18} className="shrink-0 text-[#d8b36a]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#fbf7f1]/[0.75]">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="container-tgs grid gap-12 py-14 sm:py-16 lg:grid-cols-[1.15fr_1.85fr] lg:gap-20 lg:py-20">
        <div>
          <Link to="/" aria-label={`${brandName} home`} className="inline-flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fbf7f1]">
              <img src="/logo.png" alt="" className="h-11 w-11 rounded-full object-contain" />
            </span>
            <span className="flex flex-col">
              <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.02em] text-[#fbf7f1]">
                {brandName}
              </span>
              <span className="mt-1.5 text-[8px] font-semibold uppercase tracking-[0.25em] text-[#d8b36a]">
                Craft your own box of happiness
              </span>
            </span>
          </Link>

          <p className="mt-7 max-w-md font-display text-[1.9rem] font-medium italic leading-[1.15] tracking-[-0.015em] text-[#fbf7f1] sm:text-[2.2rem]">
            Gifts made to be remembered.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#fbf7f1]/[0.6]">
            Thoughtfully curated keepsakes, personalised with names, photos and words that only you could give.
          </p>

          {(globalConfig.contactEmail || globalConfig.contactPhone) && (
            <div className="mt-7 space-y-2.5">
              {globalConfig.contactEmail && (
                <a
                  href={`mailto:${globalConfig.contactEmail}`}
                  className="flex items-center gap-2 text-[13px] text-[#fbf7f1]/[0.65] transition-colors hover:text-[#f3d59b]"
                >
                  <HiOutlineEnvelope size={15} className="text-[#d8b36a]" />
                  {globalConfig.contactEmail}
                </a>
              )}
              {globalConfig.contactPhone && (
                <a
                  href={`tel:${globalConfig.contactPhone}`}
                  className="flex items-center gap-2 text-[13px] text-[#fbf7f1]/[0.65] transition-colors hover:text-[#f3d59b]"
                >
                  <HiOutlinePhone size={15} className="text-[#d8b36a]" />
                  {globalConfig.contactPhone}
                </a>
              )}
            </div>
          )}

          {activeSocialLinks.length > 0 && (
            <div className="mt-6 flex items-center gap-3">
              {activeSocialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f3d59b]/[0.25] text-[#fbf7f1]/[0.75] transition-colors hover:border-[#f3d59b] hover:text-[#f3d59b]"
                >
                  <item.icon size={15} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-10">
          {footerLinks.map((section) => (
            <div key={section.heading}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d8b36a]">
                {section.heading}
              </p>
              <ul className="mt-5 space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-[13px] text-[#fbf7f1]/[0.7] transition-colors hover:text-[#f3d59b]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[#f3d59b]/[0.15]">
        <div className="container-tgs flex flex-col items-center justify-between gap-2 py-5 text-[10px] uppercase tracking-[0.16em] text-[#fbf7f1]/[0.4] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {brandName}. All rights reserved.</p>
          <p className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="text-[#d8b36a]">✦</span>
            Made with care, sent with meaning
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
