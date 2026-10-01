import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import ProtectedRoute from '../components/layout/ProtectedRoute.jsx';
import Loader from '../components/common/Loader.jsx';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AccountsLayout from '../components/accounts/AccountsLayout.jsx';

const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));
const DashboardPage = lazy(() => import('../pages/DashboardPage.jsx'));
const ProductsPage = lazy(() => import('../pages/ProductsPage.jsx'));
const ProductFormPage = lazy(() => import('../pages/ProductFormPage.jsx'));
const CategoriesPage = lazy(() => import('../pages/CategoriesPage.jsx'));
const OrdersPage = lazy(() => import('../pages/OrdersPage.jsx'));
const OrderDetailPage = lazy(() => import('../pages/OrderDetailPage.jsx'));
const UsersPage = lazy(() => import('../pages/UsersPage.jsx'));
const CustomersPage = lazy(() => import('../pages/CustomersPage.jsx'));
const UserProfilePage = lazy(() => import('../pages/UserProfilePage.jsx'));
const MarketingPage = lazy(() => import('../pages/MarketingPage.jsx'));
const GlobalSettingsPage = lazy(() => import('../pages/GlobalSettingsPage.jsx'));
const CMSPage = lazy(() => import('../pages/CMSPage.jsx'));
const PromotionsPage = lazy(() => import('../pages/PromotionsPage.jsx'));
const PromotionFormPage = lazy(() => import('../pages/PromotionFormPage.jsx'));
const FestivalPage = lazy(() => import('../pages/FestivalPage.jsx'));
const FestivalFormPage = lazy(() => import('../pages/FestivalFormPage.jsx'));
const HomepageManagementPage = lazy(() => import('../pages/HomepageManagementPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));
const CatalogMastersPage = lazy(() => import('../pages/CatalogMastersPage.jsx'));
const CatalogMasterFormPage = lazy(() => import('../pages/CatalogMasterFormPage.jsx'));
const BadgesPage = lazy(() => import('../pages/BadgesPage.jsx'));
const BadgeFormPage = lazy(() => import('../pages/BadgeFormPage.jsx'));
const SocialOrdersPage = lazy(() => import('../pages/SocialOrdersPage.jsx'));
const CreateSocialOrderPage = lazy(() => import('../pages/CreateSocialOrderPage.jsx'));
const CreateManualOrderPage = lazy(() => import('../pages/CreateManualOrderPage.jsx'));
const AccountsPage = lazy(() => import('../pages/AccountsPage.jsx'));
const VendorsPage = lazy(() => import('../pages/VendorsPage.jsx'));

const DashboardRedirect = () => {
  const { user } = useAuth();
  if (user?.role === 'accounts' || window.location.hostname.startsWith('accounts.')) {
    return <Navigate to="/accounts" replace />;
  }
  return <DashboardPage />;
};

const AppRoutes = () => {
  return (
    <Suspense fallback={<Loader fullScreen />}>
      <Routes>
        <Route path="login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardRedirect />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/new" element={<ProductFormPage />} />
            <Route path="products/:id/edit" element={<ProductFormPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="marketing" element={<MarketingPage />} />
            <Route path="promotions" element={<PromotionsPage />} />
            <Route path="promotions/new" element={<PromotionFormPage />} />
            <Route path="promotions/:id" element={<PromotionFormPage />} />
            <Route path="badges" element={<BadgesPage />} />
            <Route path="badges/create" element={<BadgeFormPage />} />
            <Route path="badges/:id/edit" element={<BadgeFormPage />} />
            <Route path="festivals" element={<FestivalPage />} />
            <Route path="festivals/new" element={<FestivalFormPage />} />
            <Route path="festivals/:id" element={<FestivalFormPage />} />
            <Route path="homepage" element={<HomepageManagementPage />} />
            <Route path="/catalog-masters" element={<CatalogMastersPage />} />
            <Route path="/catalog-masters/new" element={<CatalogMasterFormPage />} />
            <Route path="/catalog-masters/:id/edit" element={<CatalogMasterFormPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/create" element={<CreateManualOrderPage />} />
            <Route path="orders/:id" element={<OrderDetailPage />} />
            <Route path="vendors" element={<VendorsPage />} />
            <Route path="social-orders" element={<SocialOrdersPage />} />
            <Route path="social-orders/create" element={<CreateSocialOrderPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:id" element={<UserProfilePage />} />
            <Route path="settings" element={<GlobalSettingsPage />} />
            <Route path="cms" element={<CMSPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AccountsLayout />}>
            <Route path="accounts" element={<AccountsPage />} />
            <Route path="accounts/:section" element={<AccountsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
