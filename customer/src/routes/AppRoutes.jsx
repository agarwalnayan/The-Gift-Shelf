import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout.jsx';
import ProtectedRoute from '../components/layout/ProtectedRoute.jsx';
import ScrollToTop from '../components/common/ScrollToTop.jsx';
import Loader from '../components/common/Loader.jsx';
import { trackPageView } from '../services/analytics';

const HomePage = lazy(() => import('../pages/HomePage.jsx'));
const ProductListingPage = lazy(() => import('../pages/ProductListingPage.jsx'));
const ProductDetailPage = lazy(() => import('../pages/ProductDetailPage.jsx'));
const CategoriesPage = lazy(() => import('../pages/CategoriesPage.jsx'));
const CategoryDetailPage = lazy(() => import('../pages/CategoryDetailPage.jsx'));
const CartPage = lazy(() => import('../pages/CartPage.jsx'));
const CheckoutPage = lazy(() => import('../pages/CheckoutPage.jsx'));
const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('../pages/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage.jsx'));
const AccountPage = lazy(() => import('../pages/AccountPage.jsx'));
const OrdersPage = lazy(() => import('../pages/OrdersPage.jsx'));
const OrderDetailPage = lazy(() => import('../pages/OrderDetailPage.jsx'));
const WishlistPage = lazy(() => import('../pages/WishlistPage.jsx'));
const ProfilePage = lazy(() => import('../pages/ProfilePage.jsx'));
const SavedAddressesPage = lazy(() => import('../pages/SavedAddressesPage.jsx'));
const CouponsPage = lazy(() => import('../pages/CouponsPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/NotificationsPage.jsx'));
const HelpSupportPage = lazy(() => import('../pages/HelpSupportPage.jsx'));
const AboutPage = lazy(() => import('../pages/AboutPage.jsx'));
const StaticInfoPage = lazy(() => import('../pages/StaticInfoPage.jsx'));
const LandingPage = lazy(() => import('../pages/LandingPage.jsx'));
const FeaturedSectionPage = lazy(() => import('../pages/FeaturedSectionPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));
const CollectionsPage = lazy(() => import('../pages/CollectionsPage.jsx'));
const SocialOrderCompletionPage = lazy(() => import('../pages/SocialOrderCompletionPage.jsx'));
const OrderSuccessPage = lazy(() => import('../pages/OrderSuccessPage.jsx'));

const AppRoutes = () => {
  const location = useLocation();

  useEffect(() => {
    trackPageView(location.pathname);
  }, [location]);
  return (
    <Suspense fallback={<Loader fullScreen />}>
      <ScrollToTop />
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path=":slug" element={<LandingPage />} />
          <Route path="featured/:slug" element={<FeaturedSectionPage />} />
          <Route path="products" element={<ProductListingPage />} />
          <Route path="products/:slug" element={<ProductDetailPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="collections" element={<CollectionsPage />} />
          <Route path="categories/:slug" element={<CategoryDetailPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password/:token" element={<ResetPasswordPage />} />

          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<StaticInfoPage slug="contact" />} />
          <Route path="privacy-policy" element={<StaticInfoPage slug="privacy-policy" />} />
          <Route path="shipping-policy" element={<StaticInfoPage slug="shipping-policy" />} />
          <Route path="returns" element={<StaticInfoPage slug="returns" />} />
          <Route path="terms-of-service" element={<StaticInfoPage slug="terms-of-service" />} />
          <Route path="help" element={<HelpSupportPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="account/profile" element={<ProfilePage />} />
            <Route path="account/addresses" element={<SavedAddressesPage />} />
            <Route path="account/coupons" element={<CouponsPage />} />
            <Route path="account/notifications" element={<NotificationsPage />} />
            <Route path="account/help" element={<HelpSupportPage />} />
            <Route path="account/orders" element={<OrdersPage />} />
            <Route path="account/orders/:id" element={<OrderDetailPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="social-order/:token" element={<SocialOrderCompletionPage />} />
        <Route path="order-success/:orderId" element={<OrderSuccessPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;