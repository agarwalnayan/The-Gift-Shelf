import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight } from 'react-icons/hi2';
import CollectionCard from '../collection/CollectionCard.jsx';

/**
 * Guarantees distinct covers across visible cards when older cached API
 * responses contain overlapping previewImages.
 */
const assignUniqueCovers = (collections) => {
  const used = new Set();

  for (const collection of collections) {
    if (collection.image?.url) used.add(collection.image.url);
  }

  return collections.map((collection) => {
    if (collection.image?.url) {
      return { collection, coverImage: collection.image.url };
    }

    const candidates = (collection.previewImages || []).filter(Boolean);
    const uniqueCandidate = candidates.find((url) => !used.has(url));
    const coverImage = uniqueCandidate || candidates[0] || '';
    if (coverImage) used.add(coverImage);

    return { collection, coverImage };
  });
};

const FeaturedCollections = ({ collections = [] }) => {
  const cards = useMemo(() => {
    const sorted = [...collections].sort((a, b) => (b.productCount || 0) - (a.productCount || 0));
    const populated = sorted.filter((c) => (c.productCount ?? 0) > 0);
    const display = (populated.length > 0 ? populated : sorted).slice(0, 4);
    return assignUniqueCovers(display);
  }, [collections]);

  if (cards.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-[#12372a] text-[#fbf7f1]">
      {/* Quiet engraved-style arch linework */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.35]">
        <div className="absolute -right-24 top-12 h-[420px] w-[420px] rounded-full border border-[#f3d59b]/[0.1]" />
        <div className="absolute -right-10 top-28 h-[300px] w-[300px] rounded-full border border-[#f3d59b]/[0.1]" />
        <div className="absolute -left-28 bottom-0 h-[360px] w-[360px] rounded-full border border-[#f3d59b]/[0.1]" />
      </div>

      <div className="container-tgs relative py-16 sm:py-20 lg:py-24">
        <div className="mb-10 flex flex-col gap-6 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="tgs-kicker-light">Curated editions</p>
            <h2 className="mt-4 font-display text-[2.05rem] font-medium leading-[1.04] tracking-[-0.02em] text-[#fbf7f1] sm:text-[3rem]">
              Collections for every kind of{' '}
              <em className="font-normal italic text-[#f3d59b]">love.</em>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#fbf7f1]/[0.6]">
              Thoughtfully grouped edits for the people, milestones and little moments worth celebrating.
            </p>
          </div>
          <Link to="/collections" className="tgs-link-light shrink-0 self-start sm:self-auto">
            All collections
            <HiOutlineArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-5 gap-y-10 min-[460px]:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
          {cards.map(({ collection, coverImage }, index) => (
            <CollectionCard
              key={collection._id}
              collection={collection}
              coverImage={coverImage}
              index={index}
              tone="dark"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedCollections;
