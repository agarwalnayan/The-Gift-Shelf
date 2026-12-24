import { Link } from 'react-router-dom';
import { HiOutlineArrowRight, HiOutlineGift } from 'react-icons/hi2';

/**
 * Editorial collection card used on the homepage (dark tone) and the
 * collections index (light tone). Tall 4:5 imagery, numbered caption.
 */
const CollectionCard = ({ collection, coverImage, index = 0, tone = 'light' }) => {
  const count = collection.productCount ?? 0;
  const hasProducts = count > 0;
  const isDark = tone === 'dark';

  return (
    <Link
      to={`/products?collection=${encodeURIComponent(collection.slug || '')}`}
      className="group flex h-full flex-col"
    >
      <div
        className={`relative aspect-[4/5] w-full overflow-hidden ${
          isDark
            ? 'border border-[#f3d59b]/[0.2] bg-[#0d2a20] p-1.5'
            : 'border border-[#402820]/[0.1] bg-[#efe6da]'
        }`}
      >
        <div className="relative h-full w-full overflow-hidden">
          {coverImage ? (
            <img
              src={coverImage}
              alt={collection.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center transition-transform duration-[1.2s] ease-out group-hover:scale-[1.045]"
            />
          ) : (
            <div
              className={`flex h-full w-full flex-col items-center justify-center gap-2 ${
                isDark ? 'bg-[#0d2a20] text-[#f3d59b]/[0.8]' : 'bg-[#e7dccd] text-[#8e1b32]/[0.7]'
              }`}
            >
              <HiOutlineGift size={26} />
              <span className="text-[9px] font-semibold uppercase tracking-[0.22em]">Curating soon</span>
            </div>
          )}

          <div
            className={`pointer-events-none absolute inset-0 ${
              isDark
                ? 'bg-gradient-to-t from-[#0d2a20]/[0.5] via-transparent to-transparent'
                : 'bg-gradient-to-t from-[#1a110d]/[0.35] via-transparent to-transparent'
            }`}
          />

          <span
            className={`absolute left-3 top-3 inline-flex items-center px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] ${
              isDark
                ? 'bg-[#12372a]/[0.9] text-[#f3d59b]'
                : 'bg-[#fffdf8]/[0.95] text-[#2a1d17]'
            }`}
          >
            {hasProducts ? `${count} ${count === 1 ? 'gift' : 'gifts'}` : 'Coming soon'}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#c9a35a]">
            Edition {String(index + 1).padStart(2, '0')}
          </span>
          <span
            aria-hidden="true"
            className={`h-px flex-1 ${isDark ? 'bg-[#f3d59b]/[0.2]' : 'bg-[#402820]/[0.12]'}`}
          />
        </div>
        <h3
          className={`mt-2.5 font-display text-[21px] font-medium leading-[1.12] transition-colors sm:text-[23px] ${
            isDark
              ? 'text-[#fbf7f1] group-hover:text-[#f3d59b]'
              : 'text-[#2a1d17] group-hover:text-[#742029]'
          }`}
        >
          {collection.name}
        </h3>
        <p
          className={`mt-2 line-clamp-2 text-[12.5px] leading-relaxed ${
            isDark ? 'text-[#fbf7f1]/[0.58]' : 'text-[#402820]/[0.62]'
          }`}
        >
          {collection.description || 'Thoughtfully curated gifts for a memorable moment.'}
        </p>
        <span
          className={`mt-4 inline-flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] ${
            isDark ? 'text-[#f3d59b]' : 'text-[#742029]'
          }`}
        >
          {hasProducts ? 'Explore collection' : 'Preview collection'}
          <HiOutlineArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
};

export default CollectionCard;
