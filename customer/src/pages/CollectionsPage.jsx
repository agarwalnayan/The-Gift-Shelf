import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineGift } from 'react-icons/hi2';
import { useMarketing } from '../context/MarketingContext.jsx';
import CollectionCard from '../components/collection/CollectionCard.jsx';

const assignUniqueCovers = (collections) => {
  const used = new Set();
  for (const collection of collections) {
    if (collection.image?.url) used.add(collection.image.url);
  }
  return collections.map((collection) => {
    if (collection.image?.url) return { collection, coverImage: collection.image.url };
    const candidates = (collection.previewImages || []).filter(Boolean);
    const uniqueCandidate = candidates.find((url) => !used.has(url));
    const coverImage = uniqueCandidate || candidates[0] || '';
    if (coverImage) used.add(coverImage);
    return { collection, coverImage };
  });
};

const CollectionsPage = () => {
  const { allCollections = [], featuredCollections = [], isLoading } = useMarketing();
  const rawCollections = allCollections.length > 0 ? allCollections : featuredCollections;
  const cards = useMemo(() => assignUniqueCovers(rawCollections), [rawCollections]);

  return (
    <div className="container-tgs page-shell">
      <header className="page-banner">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#402820]/[0.45]">
          <Link to="/" className="transition-colors hover:text-[#8e1b32]">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#402820]/[0.7]">Collections</span>
        </nav>
        <p className="page-eyebrow">Curated editions</p>
        <h1 className="page-title">
          Gift collections, <em className="font-normal italic text-[#742029]">thoughtfully</em> curated.
        </h1>
        <p className="page-lead">
          Curated edits shaped by occasion, style and sentiment — every collection links straight to matching gifts.
        </p>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/5] border border-[#402820]/[0.08] bg-[#efe6da]" />
              <div className="mt-4 h-5 w-2/3 bg-[#402820]/[0.08]" />
              <div className="mt-2 h-3 w-full bg-[#402820]/[0.05]" />
            </div>
          ))}
        </div>
      ) : cards.length === 0 ? (
        <div className="border border-dashed border-[#402820]/[0.2] bg-[#fffdf8] px-8 py-14 text-center">
          <HiOutlineGift size={30} className="mx-auto text-[#b78a3c]" />
          <p className="mt-4 font-display text-2xl font-medium text-[#402820]">New collections coming soon</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#402820]/[0.6]">
            Browse our full catalogue while we curate the next edit.
          </p>
          <Link to="/products" className="btn-primary mt-6 inline-flex">
            Shop all gifts
            <HiOutlineArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-5 gap-y-12 min-[460px]:grid-cols-2 sm:gap-x-7 lg:grid-cols-4">
          {cards.map(({ collection, coverImage }, index) => (
            <CollectionCard
              key={collection._id}
              collection={collection}
              coverImage={coverImage}
              index={index}
              tone="light"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CollectionsPage;
