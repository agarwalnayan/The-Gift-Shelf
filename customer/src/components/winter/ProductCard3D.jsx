import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiHeart,
  HiOutlineEye,
  HiOutlineHeart,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
  HiOutlineStar,
  HiStar,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { toggleWishlistApi } from '../../api/authApi.js';
import PromotionRibbon from '../product/PromotionRibbon.jsx';
import BadgeChip from '../product/BadgeChip.jsx';
import QuickViewModal from '../product/QuickViewModal.jsx';

const formatINR = (value) => Number(value || 0).toLocaleString('en-IN');

const RatingStars = ({ rating, count }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className="inline-flex items-center gap-0.5 text-[#c9a35a]" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => {
        const filled = index < Math.round(rating);
        return filled ? (
          <HiStar key={index} size={11} />
        ) : (
          <HiOutlineStar key={index} size={11} className="text-[#c9a35a]/[0.45]" />
        );
      })}
    </span>
    {count > 0 ? (
      <span className="text-[10px] font-medium tracking-[0.04em] text-[#402820]/[0.55]">{count}</span>
    ) : (
      <span className="sr-only">Rated {rating.toFixed(1)} out of 5</span>
    )}
  </span>
);

const ProductCard3D = ({ product, compact = false, showBundleBadge = false, alreadyInCart = false, onAddToCart }) => {
  const { user, setUser } = useAuth();
  const { addItem } = useCart();
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const finalPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const savingsPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const isPersonalizable = (product.customizationOptions || []).some((opt) => opt.isEnabled);
  const ratingValue = Number(product.ratingsAverage ?? product.averageRating ?? product.rating ?? 0);
  const reviewCount = Number(product.ratingsCount ?? product.numReviews ?? product.reviewCount ?? 0);

  const topPromotion = (product.promotions || [])
    .filter((p) => p.isActive !== false)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0))[0];

  const topBadge = (product.badges || [])
    .filter((b) => b.active)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0))[0];

  const showPromotion = Boolean(topPromotion);
  const showBadge = !showPromotion && Boolean(topBadge);
  const productUrl = `/products/${product.slug}`;
  const primaryImage = product.images?.[0]?.url;
  const secondaryImage = product.images?.[1]?.url;

  const isWishlisted = (user?.wishlist || []).some(
    (id) => (typeof id === 'string' ? id : id?.toString()) === product._id
  );

  const handleWishlist = async () => {
    if (!user) {
      toast.error('Please sign in to save items');
      return;
    }
    if (isTogglingWishlist) return;

    setIsTogglingWishlist(true);
    try {
      const { data } = await toggleWishlistApi(product._id);
      setUser((prev) => ({ ...prev, wishlist: data.data.wishlist }));
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  const handleQuickAdd = async (targetProduct) => {
    if (isAdding) return;
    setIsAdding(true);
    try {
      await addItem(targetProduct._id, 1, {
        product: {
          ...targetProduct,
          finalPrice:
            targetProduct.discountPrice > 0 ? targetProduct.discountPrice : targetProduct.price,
        },
      });
      setIsQuickViewOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add item to bag');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="group min-w-0">
      <div className="relative aspect-[4/5] overflow-hidden border border-[#402820]/[0.1] bg-[#f1e7da] transition-colors duration-500 group-hover:border-[#c9a35a]/[0.55]">
        <Link
          to={productUrl}
          aria-label={`View ${product.name}`}
          className="relative block h-full w-full overflow-hidden"
        >
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover object-center transition-all duration-1000 ease-out ${
                secondaryImage
                  ? 'group-hover:scale-[1.03] group-hover:opacity-0'
                  : 'group-hover:scale-[1.03]'
              }`}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-display text-3xl text-[#402820]/[0.2]">
              {product.name?.[0]}
            </span>
          )}

          {secondaryImage && (
            <img
              src={secondaryImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-all duration-1000 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
            />
          )}

          {showPromotion && <PromotionRibbon promotion={topPromotion} compact={compact} />}
          {showBadge && <BadgeChip badge={topBadge} compact={compact} />}
        </Link>

        {isPersonalizable && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 border border-[#c9a35a]/[0.4] bg-[#fffaf4]/[0.95] px-2 py-1 text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#14552d]">
            <HiOutlineSparkles size={10} />
            Personalisable
          </span>
        )}

        {showBundleBadge && (
          <span className="pointer-events-none absolute left-2.5 top-9 z-10 bg-[#8e1b32] px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#fffaf4]">
            Bundle saving
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          disabled={isTogglingWishlist}
          className="absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center border border-[#402820]/[0.1] bg-[#fffaf4]/[0.95] text-[#402820]/[0.65] transition-colors hover:border-[#742029] hover:bg-[#742029] hover:text-white md:right-2.5 md:top-2.5 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {isWishlisted ? <HiHeart size={15} className="text-[#8e1b32]" /> : <HiOutlineHeart size={15} />}
        </button>

        {/* Hover actions — sharp editorial bar, always reachable on touch via title link */}
        <div className="absolute inset-x-0 bottom-0 z-10 hidden gap-1.5 p-2 transition-all duration-300 md:flex md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => setIsQuickViewOpen(true)}
            aria-label={`Quick view ${product.name}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#402820]/[0.15] bg-[#fffaf4] text-[#2a1d17] transition-colors hover:bg-[#f3d59b]"
          >
            <HiOutlineEye size={15} />
          </button>

          {isPersonalizable ? (
            <Link
              to={productUrl}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 bg-[#12372a] px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fffaf4] transition-colors hover:bg-[#742029]"
            >
              <HiOutlineSparkles size={12} />
              Personalise
            </Link>
          ) : (
            <button
              type="button"
              disabled={isAdding || alreadyInCart}
              onClick={() => (onAddToCart ? onAddToCart(product) : handleQuickAdd(product))}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 bg-[#742029] px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fffaf4] transition-colors hover:bg-[#12372a] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <HiOutlineShoppingBag size={13} />
              {isAdding ? 'Adding…' : alreadyInCart ? 'In Bag' : 'Quick Add'}
            </button>
          )}
        </div>
      </div>

      {/* Caption block — left-aligned gallery label */}
      <div className="pt-3.5 sm:pt-4">
        <div className="flex items-start justify-between gap-3">
          <Link to={productUrl} className="min-w-0 focus:outline-none focus-visible:underline">
            <h3 className="line-clamp-2 font-display text-[15px] font-medium leading-[1.3] tracking-[-0.005em] text-[#2a1d17] transition-colors group-hover:text-[#742029] sm:text-[16.5px]">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="font-display text-[15px] font-semibold text-[#2a1d17]">
            ₹{formatINR(finalPrice)}
          </span>
          {hasDiscount && (
            <span className="text-[11.5px] text-[#402820]/[0.45] line-through">
              ₹{formatINR(product.price)}
            </span>
          )}
          {hasDiscount && savingsPct > 0 && (
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#742029]">
              Save {savingsPct}%
            </span>
          )}
        </div>

        {ratingValue > 0 && (
          <div className="mt-1.5">
            <RatingStars rating={ratingValue} count={reviewCount} />
          </div>
        )}
      </div>

      <QuickViewModal
        product={product}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        onAddToBag={handleQuickAdd}
      />
    </div>
  );
};

export default ProductCard3D;
