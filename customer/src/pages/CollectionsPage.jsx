import { Link } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineGift } from 'react-icons/hi2';
import { useMarketing } from '../context/MarketingContext.jsx';

const CollectionsPage = () => {
  const { featuredCollections = [] } = useMarketing();

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#fffaf4] via-white to-[#fff3f5] py-10 sm:py-14">
      <div aria-hidden="true" className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#166534]/10 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-20 h-72 w-72 rounded-full bg-[#8e1b32]/10 blur-3xl" />
      <div className="container-tgs relative">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8e1b32]">The Gift Shelf edit</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#402820] sm:text-4xl">Gift collections, thoughtfully curated.</h1>
          <p className="mt-3 text-sm leading-6 text-[#402820]/60">
            Browse our finest gifts grouped by personality, purpose, and price.
          </p>
        </div>

        {featuredCollections.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-[#402820]/15 bg-white/70 p-10 text-center text-sm text-[#402820]/55">
            Collections are being curated. Please check back soon.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCollections.map((collection) => (
              <Link
                key={collection._id}
                to={`/products?collection=${collection.slug}`}
                className="group overflow-hidden rounded-[1.75rem] border border-[#8e1b32]/10 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#12372a] to-[#8e1b32]">
                  {collection.previewImages?.[0] && (
                    <img src={collection.previewImages[0]} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#26130e]/70 to-transparent" />
                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                    <HiOutlineGift size={14} />
                    Shop the edit
                  </span>
                </div>
                <div className="p-5">
                  <h2 className="font-display text-xl font-semibold text-[#402820]">{collection.name}</h2>
                  <p className="mt-2 text-xs leading-5 text-[#402820]/55">{collection.description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#8e1b32]">
                    View best products
                    <HiOutlineArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CollectionsPage;
