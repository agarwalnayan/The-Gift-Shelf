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
    <div className="container-tgs max-w-3xl py-10 sm:py-14">
      <Link
        to="/help"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-charcoal/60 transition-colors hover:text-primary-600"
      >
        <HiOutlineArrowLeft size={16} />
        Help & Support
      </Link>

      <div className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            {isReplacementPolicy ? <HiOutlineShieldCheck size={24} /> : <HiOutlineExclamationTriangle size={24} />}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">
              {isReplacementPolicy ? 'Order policy' : 'Information'}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-charcoal sm:text-3xl">
              {page?.title}
            </h1>
            {isReplacementPolicy && (
              <p className="mt-2 text-sm leading-6 text-charcoal/60">
                Clear eligibility requirements for custom-made orders and replacement claims.
              </p>
            )}
          </div>
        </div>

        {slug === 'contact' ? (
          <div className="mt-8 space-y-3 text-charcoal/80">
          {contact?.contactEmail && (
            <p>
              <span className="font-medium text-charcoal">Email: </span>
              <a href={`mailto:${contact.contactEmail}`} className="text-primary-600 hover:underline">
                {contact.contactEmail}
              </a>
            </p>
          )}
          {contact?.contactPhone && (
            <p>
              <span className="font-medium text-charcoal">Phone: </span>
              <a href={`tel:${String(contact.contactPhone).replace(/[^\d+]/g, '')}`} className="text-primary-600 hover:underline">
                {contact.contactPhone}
              </a>
            </p>
          )}
          {contact?.businessAddress && (
            <p className="whitespace-pre-line">
              <span className="font-medium text-charcoal">Address: </span>
              {contact.businessAddress}
            </p>
          )}
          {!contact?.contactEmail && !contact?.contactPhone && !contact?.businessAddress && (
            <p className="text-charcoal/60">Contact details are not available right now.</p>
          )}
        </div>
        ) : (
          <div className="mt-8">
            {isReplacementPolicy && (
              <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
                <p className="font-semibold text-amber-950">Before requesting a replacement</p>
                <ul className="mt-3 grid gap-2 text-sm text-amber-900/75 sm:grid-cols-3">
                  <li>• Contact us within 24 hours of delivery</li>
                  <li>• Record a complete 360-degree uncut opening video</li>
                  <li>• Clearly show the package and product</li>
                </ul>
              </div>
            )}
            <div
              className="prose max-w-none whitespace-pre-line text-charcoal/75"
              dangerouslySetInnerHTML={{ __html: sanitizedContent }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default StaticInfoPage;
