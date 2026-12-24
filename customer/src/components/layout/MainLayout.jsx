import { Outlet } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar.jsx';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import MobileBottomNav from './MobileBottomNav.jsx';
import CartDrawer from '../cart/CartDrawer.jsx';
import WhatsAppFab from './WhatsAppFab.jsx';
import CookieConsent from '../common/CookieConsent.jsx';

/**
 * Storefront shell: announcement strip, sticky header, page content, footer,
 * mobile navigation, bag drawer and a quiet WhatsApp helper. No snowfall or
 * blocking welcome modal — the shop itself is the theatre.
 */
const MainLayout = () => {
  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-transparent">
      <AnnouncementBar />
      <Navbar />
      <main className="w-full max-w-full flex-1 overflow-x-clip pb-20 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <WhatsAppFab />
      <CartDrawer />
      <CookieConsent />
    </div>
  );
};

export default MainLayout;
