import { useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
import { HiOutlineArrowLeft, HiOutlineExclamationTriangle, HiOutlineShieldCheck } from 'react-icons/hi2';
import { Link } from 'react-router-dom';
import Loader from '../components/common/Loader';
import { getSiteSettings } from '../api/siteSettingsApi';

const StaticInfoPage = ({ slug }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const loadPage = async () => {
    setLoading(true);

    let title = '';
    let content = '';
    let contactInfo = null;

    try {
      const settings = await getSiteSettings();

      switch (slug) {
        case 'about':
          title = 'About Us';
          content = settings.policies?.aboutUs || '';
          break;

        case 'contact':
          title = 'Contact Us';
          contactInfo = settings.globalConfig || {};
          break;

        case 'privacy-policy':
          title = 'Privacy Policy';
          content = settings.policies?.privacyPolicy || '';
          break;

        case 'shipping-policy':
          title = 'Shipping Policy';
          content = settings.policies?.shippingPolicy || '';
          break;

        case 'returns':
          title = 'Replacement Policy';
          content = settings.policies?.returnPolicy || '';
          break;

        case 'terms-of-service':
          title = 'Terms & Conditions';
          content = settings.policies?.termsAndConditions || '';
          break;

        default:
          title = 'About Us';
          content = settings.policies?.aboutUs || '';
      }

      setPage({
        title,
        content,
        contactInfo,
      });
    } catch (error) {
      console.error(error);

      setPage({
        title: 'Error',
        content: '<p>Unable to load content.</p>',
        contactInfo: null,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  const sanitizedContent = DOMPurify.sanitize(
    page?.content || '<p>No content available.</p>',
    { USE_PROFILES: { html: true } }
  );

  const contact = page?.contactInfo;
  const isReplacementPolicy = slug === 'returns';

  return (
    <div className="container-tgs max-w-4xl page-shell">
      <Link
        to="/help"
        className="mb-7 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#402820]/[0.55] transition-colors hover:text-[#742029]"
      >
        <HiOutlineArrowLeft size={14} />
        Help &amp; support
      </Link>

      <header className="page-banner">
        <p className="page-eyebrow">{isReplacementPolicy ? 'Order policy' : 'The fine print'}</p>
        <h1 className="page-title">{page?.title}</h1>
        {isReplacementPolicy && (
          <p className="page-lead">
            Clear eligibility requirements for custom-made orders and replacement claims.
          </p>
        )}
      </header>

      <div className="surface-card p-6 sm:p-9">
        <div className="mb-7 flex items-start gap-4 border-b border-[#402820]/[0.1] pb-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#c9a35a]/[0.5] bg-[#fbf5ea] text-[#742029]">
            {isReplacementPolicy ? <HiOutlineShieldCheck size={20} /> : <HiOutlineExclamationTriangle size={20} />}
          </span>
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#742029]">
              The Gift Shelf
            </p>
            <p className="mt-1 font-display text-[21px] font-medium text-[#2a1d17]">{page?.title}</p>
          </div>
        </div>

        {slug === 'contact' ? (
          <div className="space-y-4 text-[14px] leading-relaxed text-[#402820]/[0.8]">
            {contact?.contactEmail && (
              <p>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#402820]/[0.45]">Email</span>
                <a href={`mailto:${contact.contactEmail}`} className="text-[#742029] underline-offset-4 hover:underline">
                  {contact.contactEmail}
                </a>
              </p>
            )}
            {contact?.contactPhone && (
              <p>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#402820]/[0.45]">Phone</span>
                <a href={`tel:${String(contact.contactPhone).replace(/[^\d+]/g, '')}`} className="text-[#742029] underline-offset-4 hover:underline">
                  {contact.contactPhone}
                </a>
              </p>
            )}
            {contact?.businessAddress && (
              <p className="whitespace-pre-line">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#402820]/[0.45]">Address</span>
                {contact.businessAddress}
              </p>
            )}
            {!contact?.contactEmail && !contact?.contactPhone && !contact?.businessAddress && (
              <p className="text-[#402820]/[0.6]">Contact details are not available right now.</p>
            )}
          </div>
        ) : (
          <div>
            {isReplacementPolicy && (
              <div className="mb-7 border border-[#c9a35a]/[0.45] bg-[#fbf5ea] p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8a5a1c]">
                  Before requesting a replacement
                </p>
                <ul className="mt-3 grid gap-2 text-[13px] leading-relaxed text-[#402820]/[0.75] sm:grid-cols-3">
                  <li>01 · Contact us within 24 hours of delivery</li>
                  <li>02 · Record a 360° uncut opening video</li>
                  <li>03 · Clearly show the package and product</li>
                </ul>
              </div>
            )}
            <div
              className="prose max-w-none whitespace-pre-line text-[14px] leading-relaxed text-[#402820]/[0.75] [&_h2]:font-display [&_h2]:text-[#2a1d17] [&_h3]:font-display [&_h3]:text-[#2a1d17] [&_a]:text-[#742029] [&_li]:my-1"
              dangerouslySetInnerHTML={{ __html: sanitizedContent }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default StaticInfoPage;
