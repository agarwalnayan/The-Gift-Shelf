import { Outlet } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar.jsx';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import MobileBottomNav from './MobileBottomNav.jsx';
import CartDrawer from '../cart/CartDrawer.jsx';
import SeasonalAmbience from './SeasonalAmbience.jsx';
import WhatsAppFab from './WhatsAppFab.jsx';

/**
 * Storefront shell: sticky header, page content, footer, mobile nav and the
 * floating WhatsApp helper. No blocking welcome modal on first visit — premium
 * storefronts let shoppers browse immediately.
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
      <SeasonalAmbience />
    </div>
  );
};

export default MainLayout;
