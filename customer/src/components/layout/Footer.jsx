import { Link } from 'react-router-dom';
import { HiOutlineShieldCheck, HiOutlineTruck, HiOutlineGiftTop, HiOutlineEnvelope, HiOutlinePhone } from 'react-icons/hi2';
import { FaFacebook, FaInstagram, FaXTwitter, FaYoutube } from 'react-icons/fa6';
import { useMarketing } from '../../context/MarketingContext.jsx';

const footerLinks = [
  {
    heading: 'Shop',
    links: [
      { label: 'All Products', to: '/products' },
      { label: 'Categories', to: '/categories' },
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
    heading: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'Privacy Policy', to: '/privacy-policy' },
    ],
  },
];

const microTrust = [
  { icon: HiOutlineShieldCheck, label: 'Secure Payments' },
  { icon: HiOutlineGiftTop, label: 'Premium Packaging' },
  { icon: HiOutlineTruck, label: 'Fast Delivery' },
];

// Social links map straight to the admin's Global Site Settings fields —
// only rendered when a URL is actually configured, so nothing broken/empty
// ever shows up on the storefront.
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
    <footer className="relative overflow-hidden border-t border-[#402820]/10 bg-[#f7f1e8]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#c9a35a]/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-[#8e1b32]/[0.06] blur-3xl" />
      </div>
      <div className="relative border-b border-[#8e1b32]/10">
        <div className="container-tgs flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-5 sm:justify-between">
          {microTrust.map((item) => (
            <div key={item.label} className="flex items-center gap-2 text-xs font-medium text-[#402820]/65 sm:text-sm">
              <item.icon size={18} className="text-[#8e1b32]" />
              {item.label}
            </div>
          ))}
        </div>
      </div>

      <div className="relative container-tgs grid grid-cols-1 gap-x-6 gap-y-10 py-10 text-center sm:grid-cols-2 sm:py-14 sm:text-left md:grid-cols-4">
        <div className="flex flex-col items-center sm:col-span-2 sm:items-start md:col-span-1">
          <Link to="/" aria-label={`${brandName} home`} className="inline-flex items-center gap-3">
            <img
              src="/logo.png"
              alt=""
              className="h-11 w-11 rounded-full border border-[#c9a35a]/30 bg-[#fffaf4] object-contain p-0.5"
            />
            <span className="whitespace-nowrap font-display text-lg font-semibold tracking-[-0.01em] text-[#2a1d17] sm:text-xl">{brandName}</span>
          </Link>
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e1b32]">Gifts made to be remembered</p>
          <p className="mt-2 max-w-[220px] text-sm leading-relaxed text-[#402820]/65">
            Thoughtfully curated gifts for every occasion, delivered with care.
          </p>

          {(globalConfig.contactEmail || globalConfig.contactPhone) && (
            <div className="mt-5 space-y-2">
              {globalConfig.contactEmail && (
                <a
                  href={`mailto:${globalConfig.contactEmail}`}
                  className="flex items-center gap-1.5 text-[13px] text-[#402820]/65 transition-colors hover:text-[#8e1b32]"
                >
                  <HiOutlineEnvelope size={16} />
                  {globalConfig.contactEmail}
                </a>
              )}
              {globalConfig.contactPhone && (
                <a
                  href={`tel:${globalConfig.contactPhone}`}
                  className="flex items-center gap-1.5 text-[13px] text-[#402820]/65 transition-colors hover:text-[#8e1b32]"
                >
                  <HiOutlinePhone size={16} />
                  {globalConfig.contactPhone}
                </a>
              )}
            </div>
          )}

          {activeSocialLinks.length > 0 && (
            <div className="mt-4 flex items-center gap-3">
              {activeSocialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  className="text-[#402820]/45 transition-colors hover:text-[#8e1b32]"
                >
                  <item.icon size={18} />
                </a>
              ))}
            </div>
          )}
        </div>

        {footerLinks.map((section) => (
          <div key={section.heading}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#402820]/40">{section.heading}</p>
            <ul className="mt-4 space-y-2.5">
              {section.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-[#402820]/70 transition-colors hover:text-[#8e1b32]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="relative border-t border-[#8e1b32]/10 py-6">
        <p className="container-tgs text-center text-[11px] tracking-[0.04em] text-[#402820]/50">
          &copy; {new Date().getFullYear()} {brandName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;