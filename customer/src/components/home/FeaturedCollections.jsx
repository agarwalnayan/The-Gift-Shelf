import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineGift } from 'react-icons/hi2';

/**
 * Guarantees distinct cover images across visible cards even when an older
 * or cached API response contains overlapping previewImages.
 */
const assignUniqueCovers = (collections) => {
  const used = new Set();

  // First reserve explicit admin-uploaded collection images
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

const CollectionCard = ({ collection, coverImage }) => {
  const count = collection.productCount ?? 0;
  const hasProducts = count > 0;
  const collectionSlug = collection.slug || '';

  return (
    <Link
      to={`/products?collection=${encodeURIComponent(collectionSlug)}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#402820]/10 bg-white shadow-[0_6px_24px_-18px_rgba(64,40,32,0.3)] transition-all duration-300 hover:-translate-y-1 hover:border-[#b78a3c]/45 hover:shadow-[0_18px_40px_-22px_rgba(64,40,32,0.42)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f2ece3]">
        {coverImage ? (
          <img
            src={coverImage}
            alt={collection.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#12372a] via-[#1b4332] to-[#4a1c24] text-[#f3d59b]/85">
            <HiOutlineGift size={26} />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">Curating Soon</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1a110d]/60 via-[#1a110d]/15 to-transparent" />
        <span className="absolute bottom-3 left-3 inline-flex h-6 items-center rounded-full border border-[#f3d59b]/40 bg-[#1a110d]/65 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fdf6e7] backdrop-blur-sm">
          {hasProducts ? `${count} ${count === 1 ? 'gift' : 'gifts'}` : 'Coming soon'}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="font-display text-[17px] font-semibold leading-snug text-[#402820] transition-colors group-hover:text-[#8e1b32] sm:text-lg">
          {collection.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.45] text-[#402820]/65">
          {collection.description || 'Thoughtfully curated gifts for a memorable moment.'}
        </p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8e1b32]">
          {hasProducts ? 'Explore collection' : 'View collection'}
          <HiOutlineArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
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
    <div>
      <div className="mb-7 flex flex-col items-center text-center sm:mb-9">
        <span className="inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e1b32]">
          <span aria-hidden="true" className="h-px w-6 bg-[#c9a35a]" />
          Curated Editions
          <span aria-hidden="true" className="h-px w-6 bg-[#c9a35a]" />
        </span>
        <h2 className="mt-2.5 font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.015em] text-[#2a1d17] sm:text-4xl">
          Signature Gift Collections
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#402820]/60">
          Thoughtfully grouped editions for effortless gifting.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {cards.map(({ collection, coverImage }) => (
          <CollectionCard key={collection._id} collection={collection} coverImage={coverImage} />
        ))}
      </div>

      <div className="mt-9 flex justify-center sm:mt-11">
        <Link
          to="/collections"
          className="group inline-flex items-center gap-2.5 rounded-full bg-[#2a1d17] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#fffaf4] shadow-[0_18px_35px_-20px_rgba(42,29,23,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#12372a]"
        >
          View all collections
          <HiOutlineArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
};

export default FeaturedCollections;
