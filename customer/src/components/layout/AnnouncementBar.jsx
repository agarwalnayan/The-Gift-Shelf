import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiXMark } from 'react-icons/hi2';
import { useMarketing } from '../../context/MarketingContext.jsx';
import { FESTIVE_CAMPAIGN } from '../../config/festiveCampaign.js';

const STORAGE_KEY = 'tgs_announcement_dismissed';

/**
 * Slim, dismissible festive announcement bar above the Navbar.
 * Prefers admin-configured announcementBar when enabled; falls back to
 * the editable FESTIVE_CAMPAIGN banner so marketing hooks stay live.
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
      className="relative z-40 border-b border-[#e8bd67]/25"
      style={{
        background: activeBar.backgroundColor
          ? `linear-gradient(90deg, #3b1019 0%, ${activeBar.backgroundColor} 50%, #3b1019 100%)`
          : '#5c1422',
        color: activeBar.textColor || '#fdf6e7',
      }}
    >
      <div className="container-tgs relative flex items-center justify-center gap-x-2.5 gap-y-1 px-8 py-2 text-center text-[11px] font-medium tracking-[0.02em] sm:text-xs">
        <span className="line-clamp-1 sm:line-clamp-none">{activeBar.message}</span>
        {activeBar.linkText && activeBar.linkUrl && (
          isExternal ? (
            <a
              href={activeBar.linkUrl}
              className="shrink-0 whitespace-nowrap font-semibold text-[#f3d59b] underline decoration-[#f3d59b]/60 underline-offset-4 transition-colors hover:text-white"
              target="_blank"
              rel="noreferrer"
            >
              {activeBar.linkText}
            </a>
          ) : (
            <Link
              to={activeBar.linkUrl}
              className="shrink-0 whitespace-nowrap font-semibold text-[#f3d59b] underline decoration-[#f3d59b]/60 underline-offset-4 transition-colors hover:text-white"
            >
              {activeBar.linkText}
            </Link>
          )
        )}
      </div>

      {activeBar.dismissible && (
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
          className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#fdf6e7]/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <HiXMark size={15} />
        </button>
      )}
    </div>
  );
};

export default AnnouncementBar;
