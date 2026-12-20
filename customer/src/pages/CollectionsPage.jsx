import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineGift } from 'react-icons/hi2';
import { useMarketing } from '../context/MarketingContext.jsx';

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
    <div className="relative overflow-hidden bg-gradient-to-b from-[#faf6f0] via-[#fffaf4] to-[#f4efe8] py-10 sm:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#166534]/8 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-16 h-72 w-72 rounded-full bg-[#8e1b32]/8 blur-3xl" />

      <div className="container-tgs relative">
        <div className="mb-8 overflow-hidden rounded-3xl border border-[#b78a3c]/25 bg-gradient-to-r from-[#12372a] via-[#173d2e] to-[#5e1726] p-7 text-[#fffaf4] shadow-[0_24px_60px_-34px_rgba(18,55,42,0.7)] sm:p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f3d59b]">The Gift Shelf</p>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-semibold sm:text-4xl">
            Gift collections, thoughtfully curated.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
            Explore curated edits shaped by occasion, style, and sentiment—every card links straight to matching gifts in stock.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#402820]/5" />
            ))}
          </div>
        ) : cards.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#402820]/15 bg-white/80 p-12 text-center">
            <HiOutlineGift size={32} className="mx-auto text-[#b78a3c]" />
            <p className="mt-3 font-display text-xl font-semibold text-[#402820]">New collections coming soon</p>
            <p className="mt-1.5 text-sm text-[#402820]/60">Browse our full catalog while we curate the next seasonal edit.</p>
            <Link to="/products" className="btn-primary mt-5 inline-flex">
              Shop all gifts
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map(({ collection, coverImage }) => {
              const count = collection.productCount ?? 0;
              const hasProducts = count > 0;
              return (
                <Link
                  key={collection._id}
                  to={`/products?collection=${encodeURIComponent(collection.slug)}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#402820]/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#b78a3c]/45 hover:shadow-xl"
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
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#12372a] to-[#5e1726] text-[#f3d59b]/80">
                        <HiOutlineGift size={28} />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">Curating soon</span>
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1a110d]/60 via-[#1a110d]/15 to-transparent" />
                    <span className="absolute bottom-3 left-3 inline-flex h-6 items-center rounded-full border border-[#f3d59b]/40 bg-[#1a110d]/65 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fdf6e7] backdrop-blur-sm">
                      {hasProducts ? `${count} ${count === 1 ? 'gift' : 'gifts'}` : 'Coming soon'}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <h2 className="font-display text-lg font-semibold leading-snug text-[#402820] transition-colors group-hover:text-[#8e1b32] sm:text-xl">
                      {collection.name}
                    </h2>
                    {collection.description && (
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.45] text-[#402820]/65">{collection.description}</p>
                    )}
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8e1b32]">
                      {hasProducts ? 'Explore collection' : 'View collection'}
                      <HiOutlineArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CollectionsPage;
