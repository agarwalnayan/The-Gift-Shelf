import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getFeaturedSectionBySlugApi } from '../api/festivalApi.js';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ProductGrid from '../components/product/ProductGrid.jsx';
import Button from '../components/common/Button.jsx';

const FeaturedSectionPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [section, setSection] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSection = async () => {
      try {
        setIsLoading(true);
        const { data } = await getFeaturedSectionBySlugApi(slug);
        setSection(data.data.featuredSection);
      } catch (err) {
        setError('Featured section not found');
        console.error('Failed to fetch featured section:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSection();
  }, [slug]);

  if (isLoading) {
    return <Loader fullScreen />;
  }

  if (error || !section) {
    return (
      <div className="container-tgs page-shell">
        <EmptyState
          title="Section not found"
          description="This featured section may have been removed or is no longer available."
          action={<Button onClick={() => navigate('/')}>Back to home</Button>}
        />
      </div>
    );
  }

  return (
    <div className="container-tgs page-shell">
      <header className="page-banner">
        <p className="page-eyebrow">A curated edit</p>
        <h1 className="page-title">{section.title}</h1>
        {section.description && (
          <p className="page-lead">{section.description}</p>
        )}
      </header>

      {section.products && section.products.length > 0 ? (
        <ProductGrid products={section.products} />
      ) : (
        <EmptyState
          title="No products available"
          description="This section doesn't have any products yet. Check back later."
        />
      )}
    </div>
  );
};

export default FeaturedSectionPage;
