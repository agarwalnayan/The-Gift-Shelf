import { Link } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineGift } from 'react-icons/hi2';

const CollectionCard = ({ collection }) => (
  <Link
    to={`/products?collection=${collection.slug}`}
    className="group relative overflow-hidden rounded-[1.75rem] border border-[#8e1b32]/10 bg-[#fffaf4] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_-30px_rgba(142,27,50,.6)]"
  >
    <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#12372a] via-[#166534] to-[#8e1b32]">
      {collection.previewImages?.slice(0, 3).map((url, index) => (
        <img
          key={url}
          src={url}
          alt=""
          className={`absolute h-full w-[62%] object-cover shadow-xl transition-transform duration-700 group-hover:scale-105 ${
            index === 0 ? 'left-[-8%] top-0 -rotate-6' : index === 1 ? 'left-[22%] top-[8%] z-10' : 'right-[-8%] top-0 rotate-6'
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-[#26130e]/75 via-transparent to-transparent" />
      <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur">
        <HiOutlineGift size={13} />
        Curated collection
      </span>
    </div>
    <div className="p-5">
      <h3 className="font-display text-xl font-semibold text-[#402820]">{collection.name}</h3>
      <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#402820]/55">{collection.description || 'Thoughtfully selected gifts for a memorable moment.'}</p>
      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#8e1b32]">
        Explore collection
        <HiOutlineArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
      </span>
    </div>
  </Link>
);

const FeaturedCollections = ({ collections = [] }) => {
  if (collections.length === 0) return null;

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8e1b32]">Curated for you</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-[#402820] sm:text-3xl">Signature Gift Collections</h2>
          <p className="mt-1.5 text-sm text-[#402820]/55">Our finest picks, grouped for effortless gifting.</p>
        </div>
        <Link to="/collections" className="hidden text-sm font-semibold text-[#8e1b32] hover:underline sm:block">
          View all collections
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {collections.slice(0, 6).map((collection) => (
          <CollectionCard key={collection._id} collection={collection} />
        ))}
      </div>
      <Link to="/collections" className="mt-5 inline-flex text-sm font-semibold text-[#8e1b32] hover:underline sm:hidden">
        View all collections
      </Link>
    </div>
  );
};

export default FeaturedCollections;
