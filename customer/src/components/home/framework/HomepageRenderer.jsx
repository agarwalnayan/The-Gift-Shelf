import { useEffect, useState, useMemo } from 'react';
import { useMarketing } from '../../../context/MarketingContext.jsx';
import { getSiteSettings } from '../../../api/siteSettingsApi.js';
import EmptyState from './EmptyState.jsx';
import HeroSkeleton from './skeletons/HeroSkeleton.jsx';
import ProductGridSkeleton from './skeletons/ProductGridSkeleton.jsx';
import CategoryGridSkeleton from './skeletons/CategoryGridSkeleton.jsx';

import HeroSlider from '../HeroSlider.jsx';
import TrustStrip from '../TrustStrip.jsx';
import FeaturedCategories from '../FeaturedCategories.jsx';
import BudgetCollections from '../BudgetCollections.jsx';
import WhyChooseSection from '../WhyChooseSection.jsx';
import ProductCarousel from '../ui/ProductCarousel.jsx';
import HomeSection from './HomeSection.jsx';
import FeaturedCollections from '../FeaturedCollections.jsx';

/**
 * Homepage flow — calm, editorial, deliberately short:
 * Hero → promise ticker → Best Loved (4) → Collections (4) → New Arrivals (4)
 * → Categories → Budget edits → The Gift Shelf promise.
 *
 * Outdated campaign blocks and duplicate trust bars are intentionally omitted
 * so the storefront reads as one cohesive premium catalogue.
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

  const config = useMemo(() => homepageConfig || {}, [homepageConfig]);
  const isSectionEnabled = (sectionKey) => config[sectionKey] !== false;
  const hasData = (data) => Array.isArray(data) && data.length > 0;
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
      <HeroSlider banners={heroBanners} isLoading={isMarketingLoading} />

      {isSectionEnabled('trustStrip') && <TrustStrip />}

      {shouldRenderSection('featuredProducts', featuredProducts) && (
        <HomeSection background="white">
          <ProductCarousel
            title="Best Loved Gifts"
            products={featuredProducts}
            viewAllLink="/products?featured=true"
          />
        </HomeSection>
      )}

      {isSectionEnabled('featuredCollections') && hasData(featuredCollections) && (
        <HomeSection background="warm">
          <FeaturedCollections collections={featuredCollections} />
        </HomeSection>
      )}

      {shouldRenderSection('newArrivals', newArrivals) && (
        <HomeSection background="white">
          <ProductCarousel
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
