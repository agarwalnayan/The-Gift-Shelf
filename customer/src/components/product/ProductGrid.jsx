import ProductCard from './ProductCard.jsx';
import EmptyState from '../common/EmptyState.jsx';

const ProductGrid = ({ products }) => {
  if (!products || products.length === 0) {
    return (
      <EmptyState
        title="No products found"
        description="Try adjusting your filters, or check back soon — we're always adding new gifts."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-11 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12 xl:gap-x-8">
      {products.map((product) => (
        <div key={product._id} className="min-w-0">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
};

export default ProductGrid;
