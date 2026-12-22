import SectionHeader from './framework/SectionHeader.jsx';
import CategoryCard from './ui/CategoryCard.jsx';

const FeaturedCategories = ({ categories }) => {
  if (!categories || categories.length === 0) return null;

  return (
    <>
      <SectionHeader
        title="Shop by Category"
        subtitle="Find the perfect gift type"
        ctaText="View all"
        ctaLink="/categories"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
        {categories.slice(0, 6).map((category) => (
          <CategoryCard
            key={category._id}
            category={category}
            className="w-full"
          />
        ))}
      </div>
    </>
  );
};

export default FeaturedCategories;
