import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiXMark } from 'react-icons/hi2';
import { useMarketing } from '../../context/MarketingContext.jsx';
import { FESTIVE_CAMPAIGN } from '../../config/festiveCampaign.js';

const STORAGE_KEY = 'tgs_announcement_dismissed';

/**
 * Slim editorial announcement bar above the header. Admin-configured copy
 * wins; otherwise the editable campaign message is shown.
 */
const AnnouncementBar = () => {
  const { announcementBar, isLoading } = useMarketing();
  const [isDismissed, setIsDismissed] = useState(false);

  const hasAdminBar = Boolean(!isLoading && announcementBar?.enabled && announcementBar?.message);
  const activeBar = hasAdminBar ? announcementBar : FESTIVE_CAMPAIGN.announcement;

  useEffect(() => {
    if (!activeBar?.message) return;
    try {
      const dismissedMessage = localStorage.getItem(STORAGE_KEY);
      setIsDismissed(Boolean(activeBar.dismissible && dismissedMessage === activeBar.message));
    } catch {
      setIsDismissed(false);
    }
  }, [activeBar?.message, activeBar?.dismissible]);

  if (!activeBar?.message || isDismissed) return null;

  const handleDismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, activeBar.message);
    } catch {
      // Ignore storage errors
    }
    setIsDismissed(true);
  };

  const isExternal = /^https?:\/\//.test(activeBar.linkUrl || '');

  return (
    <div
      className="relative z-40"
      style={{
        backgroundColor: activeBar.backgroundColor || '#5c1422',
        color: activeBar.textColor || '#fdf6e7',
      }}
    >
      <div className="container-tgs flex min-h-[36px] items-center justify-center gap-x-3 gap-y-1 py-2 pl-2 pr-9 text-center text-[10px] font-medium uppercase tracking-[0.15em] sm:min-h-[40px] sm:text-[10.5px]">
        <span aria-hidden="true" className="hidden text-[#e8bd67] sm:inline">
          ✦
        </span>
        <span className="line-clamp-1 sm:line-clamp-none">{activeBar.message}</span>
        {activeBar.linkText && activeBar.linkUrl && (
          <span className="hidden shrink-0 sm:inline">
            {isExternal ? (
              <a
                href={activeBar.linkUrl}
                className="font-semibold text-[#f3d59b] underline decoration-[#f3d59b]/[0.5] underline-offset-[5px] transition-colors hover:text-white"
                target="_blank"
                rel="noreferrer"
              >
                {activeBar.linkText}
              </a>
            ) : (
              <Link
                to={activeBar.linkUrl}
                className="font-semibold text-[#f3d59b] underline decoration-[#f3d59b]/[0.5] underline-offset-[5px] transition-colors hover:text-white"
              >
                {activeBar.linkText}
              </Link>
            )}
          </span>
        )}
      </div>

      {activeBar.dismissible && (
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
          className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center text-[#fdf6e7]/[0.65] transition-colors hover:text-white"
        >
          <HiXMark size={15} />
        </button>
      )}
    </div>
  );
};

export default AnnouncementBar;
