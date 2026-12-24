import { useEffect, useState, useMemo } from 'react';
import { useMarketing } from '../../../context/MarketingContext.jsx';
import { getSiteSettings } from '../../../api/siteSettingsApi.js';
import { getProductsApi } from '../../../api/productApi.js';
import EmptyState from './EmptyState.jsx';
import HeroSkeleton from './skeletons/HeroSkeleton.jsx';
import ProductGridSkeleton from './skeletons/ProductGridSkeleton.jsx';
import CategoryGridSkeleton from './skeletons/CategoryGridSkeleton.jsx';

import EditorialHero from '../EditorialHero.jsx';
import TrustStrip from '../TrustStrip.jsx';
import FeaturedCategories from '../FeaturedCategories.jsx';
import BudgetCollections from '../BudgetCollections.jsx';
import WhyChooseSection from '../WhyChooseSection.jsx';
import PersonalizationProcess from '../PersonalizationProcess.jsx';
import ProductCarousel from '../ui/ProductCarousel.jsx';
import HomeSection from './HomeSection.jsx';
import FeaturedCollections from '../FeaturedCollections.jsx';

/**
 * Homepage flow — calm, editorial, deliberately short:
 * Hero → promise ticker → Best Loved (4) → New Arrivals (4) → Categories
 * → Collections (dark pine edit) → Personalisation ritual → Budget edits
 * → The Gift Shelf promise.
 *
 * Admin section toggles are preserved via site settings.
 */
const HomepageRenderer = () => {
  const {
    heroBanners,
    featuredCollections,
    budgetCollections,
    featuredCategories,
    featuredProducts,
    newArrivals,
    isLoading: isMarketingLoading,
  } = useMarketing();

  const [homepageConfig, setHomepageConfig] = useState({});
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [error, setError] = useState(null);
  const [topRatedFallback, setTopRatedFallback] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const fetchSettings = async () => {
      try {
        const settings = await getSiteSettings();
        if (isMounted) setHomepageConfig(settings?.homepageConfig || {});
      } catch (err) {
        console.error('[HomepageRenderer] Failed to fetch site settings:', err);
        if (isMounted) setError(err);
      } finally {
        if (isMounted) setIsLoadingSettings(false);
      }
    };

    fetchSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  // If admin hasn't curated `featuredProducts`, fall back to the highest
  // rated gifts so the "Best Loved Gifts" edit never disappears silently.
  useEffect(() => {
    if (isMarketingLoading || (featuredProducts && featuredProducts.length > 0)) return undefined;
    let isMounted = true;

    getProductsApi({ sort: 'rating', limit: 4 })
      .then(({ data }) => {
        if (isMounted) setTopRatedFallback(data?.data?.products || []);
      })
      .catch(() => {
        if (isMounted) setTopRatedFallback([]);
      });

    return () => {
      isMounted = false;
    };
  }, [isMarketingLoading, featuredProducts]);

  const config = useMemo(() => homepageConfig || {}, [homepageConfig]);
  const isSectionEnabled = (sectionKey) => config[sectionKey] !== false;
  const hasData = (data) => Array.isArray(data) && data.length > 0;
  const bestLovedProducts = hasData(featuredProducts) ? featuredProducts : topRatedFallback;
  const shouldRenderSection = (sectionKey, data) => isSectionEnabled(sectionKey) && hasData(data);

  const isLoading = isMarketingLoading || isLoadingSettings;

  if (error) {
    return (
      <div className="container-tgs py-12">
        <EmptyState message="Unable to load homepage content. Please try again later." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div>
        <HeroSkeleton />
        <HomeSection>
          <ProductGridSkeleton count={6} />
        </HomeSection>
        <HomeSection background="warm">
          <CategoryGridSkeleton count={4} />
        </HomeSection>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <EditorialHero banners={heroBanners} />

      {isSectionEnabled('trustStrip') && <TrustStrip />}

      {isSectionEnabled('featuredProducts') && hasData(bestLovedProducts) && (
        <HomeSection background="white">
          <ProductCarousel
            eyebrow="Most loved on the shelf"
            title="Best Loved Gifts"
            products={bestLovedProducts}
            viewAllLink="/products?sort=rating"
          />
        </HomeSection>
      )}

      {shouldRenderSection('newArrivals', newArrivals) && (
        <HomeSection background="white">
          <ProductCarousel
            eyebrow="Fresh from the studio"
            title="New Arrivals"
            products={newArrivals}
            viewAllLink="/products?sort=newest"
          />
        </HomeSection>
      )}

      {shouldRenderSection('featuredCategories', featuredCategories) && (
        <HomeSection background="warm">
          <FeaturedCategories categories={featuredCategories} />
        </HomeSection>
      )}

      {isSectionEnabled('featuredCollections') && hasData(featuredCollections) && (
        <FeaturedCollections collections={featuredCollections} />
      )}

      {isSectionEnabled('personalizationProcess') && <PersonalizationProcess />}

      {shouldRenderSection('budgetCollections', budgetCollections) && (
        <HomeSection background="white">
          <BudgetCollections collections={budgetCollections} />
        </HomeSection>
      )}

      {isSectionEnabled('whyChoose') && <WhyChooseSection />}
    </div>
  );
};

export default HomepageRenderer;
