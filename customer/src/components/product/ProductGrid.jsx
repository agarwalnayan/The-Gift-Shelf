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

  // With very few results a full grid leaves awkward empty space; cap the row
  // width so the page still feels intentional.
  if (products.length <= 3) {
    return (
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-10 sm:justify-start sm:gap-x-7">
        {products.map((product) => (
          <div key={product._id} className="w-[calc(50%-0.625rem)] sm:w-[calc(33.333%-1.17rem)]">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-11 md:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
      {products.map((product) => (
        <div key={product._id} className="min-w-0">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
};

export default ProductGrid;
